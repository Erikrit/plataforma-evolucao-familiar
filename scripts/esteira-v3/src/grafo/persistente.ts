import { existsSync, rmSync } from "node:fs";
import { join } from "node:path";
import {
  Command,
  END,
  INTERRUPT,
  START,
  StateGraph,
  interrupt,
  isGraphInterrupt,
  isInterrupted,
} from "@langchain/langgraph";
import { SqliteSaver } from "@langchain/langgraph-checkpoint-sqlite";
import { sanearAmbienteTelemetria } from "../ambiente/sanear.ts";
import { validarCenario } from "../comunicacao/cenario.ts";
import {
  criarDependenciasComunicacao,
  noClassificar,
  noConselho,
  noDevComunicacao,
  noDiagnostico,
  noPosPapel,
  noPreflightComunicacao,
  noVerificacaoComunicacao,
  type DependenciasComunicacao,
} from "./nos-comunicacao.ts";
import {
  EstadoComunicacao,
  type EstadoComunicacaoTipo,
} from "./estado-comunicacao.ts";
import { LIMITE_ARMAZENAMENTO_BYTES, RETENCAO_MS, VERSAO_ESTADO } from "../persistencia/constantes.ts";
import {
  arquivosRuntime,
  dirExecucao,
  garantirDir,
  raizRuntimePadrao,
  validarExecucaoId,
} from "../persistencia/caminhos.ts";
import { BancoControlador, type StatusExecucao } from "../persistencia/banco.ts";
import {
  restaurarDependencias,
  serializarDependencias,
  validarEstadoDuravel,
} from "../persistencia/estado-duravel.ts";
import { payloadHitlPublico, validarDecisaoHumana } from "../persistencia/hitl.ts";
import {
  adquirirLock,
  liberarLock,
  recuperarLockOrfao,
} from "../persistencia/lock.ts";
import { tamanhoDir } from "../persistencia/tamanho.ts";

export type ResultadoPersistente = {
  ok: boolean;
  execucaoId: string;
  threadId: string;
  fase: string;
  motivoParada: string | null;
  destinoParada: string | null;
  aguardandoHumano: boolean;
  hitl: Record<string, unknown> | null;
  conclusaoReal: false;
  invocacoesMock: number;
  orcamento: {
    sessoes: number;
    ct: Record<string, number>;
    tickets: string[];
    causas: Record<string, number>;
  };
};

type OpcoesRuntime = {
  raizRuntime?: string;
  agora?: () => number;
  falhaInjetada?: "depois-reserva" | "depois-efeito" | null;
};

function snapshotOrcamento(deps: DependenciasComunicacao) {
  const ct: Record<string, number> = {};
  for (const [ticket, v] of Object.entries(deps.orcamento.porTicket)) {
    ct[ticket] = v.ct;
  }
  return {
    sessoes: deps.orcamento.sessoes,
    ct,
    tickets: [...deps.orcamento.tickets],
    causas: { ...deps.orcamento.causas },
  };
}

function resultadoParada(
  execucaoId: string,
  motivo: string,
  extra: Partial<ResultadoPersistente> = {},
): ResultadoPersistente {
  return {
    ok: false,
    execucaoId,
    threadId: execucaoId,
    fase: "PARADA",
    motivoParada: motivo,
    destinoParada: extra.destinoParada ?? null,
    aguardandoHumano: false,
    hitl: null,
    conclusaoReal: false,
    invocacoesMock: extra.invocacoesMock ?? 0,
    orcamento: extra.orcamento ?? { sessoes: 0, ct: {}, tickets: [], causas: {} },
    ...extra,
  };
}

function destino(s: EstadoComunicacaoTipo): string {
  if (s.proxima === "HITL" || s.fase === "AGUARDANDO_HUMANO") return "HITL";
  if (s.fim || s.proxima === "PARADA" || s.fase === "PARADA") return "PARADA";
  if (s.proxima === "FIM" || s.fase === "FIM") return "FIM";
  return s.proxima;
}

async function noHitl(
  estado: EstadoComunicacaoTipo,
  deps: DependenciasComunicacao,
): Promise<Partial<EstadoComunicacaoTipo>> {
  const pendente = deps.hitlPendente;
  if (!pendente) {
    return {
      fase: "PARADA",
      motivoParada: "HITL_AUSENTE",
      proxima: "PARADA",
      fim: true,
    };
  }
  if (pendente.consumido) {
    const d = pendente.decisao as { acao?: string } | null;
    if (d?.acao === "RECUSAR") {
      return {
        fase: "PARADA",
        motivoParada: "RECUSA_HUMANA",
        destinoParada: "PRESIDENTE",
        proxima: "PARADA",
        fim: true,
      };
    }
    return {
      fase: "FIM",
      proxima: "FIM",
      fim: true,
      conclusaoReal: false,
      registroMock: { tipo: "HITL", mock: true, resumo: "decisao humana ficticia registrada" },
    };
  }

  const bruto = interrupt(payloadHitlPublico(pendente));
  const validado = validarDecisaoHumana(pendente, bruto);
  if (!validado.ok) {
    interrupt({ ...payloadHitlPublico(pendente), ultimoErro: validado.motivo });
    return {
      fase: "AGUARDANDO_HUMANO",
      proxima: "HITL",
      fim: false,
    };
  }
  pendente.consumido = true;
  pendente.decisao = validado.valor;
  deps.hitlPendente = pendente;
  deps.persistir?.();
  if (validado.valor.acao === "RECUSAR") {
    return {
      fase: "PARADA",
      motivoParada: "RECUSA_HUMANA",
      destinoParada: "PRESIDENTE",
      proxima: "PARADA",
      fim: true,
      decisoes: [...estado.decisoes, { origem: "PRESIDENTE", acao: "RECUSAR" }],
    };
  }
  return {
    fase: "FIM",
    proxima: "FIM",
    fim: true,
    conclusaoReal: false,
    registroMock: {
      tipo: "HITL",
      mock: true,
      resumo: "decisao humana ficticia registrada",
    },
    decisoes: [...estado.decisoes, { origem: "PRESIDENTE", acao: "APROVAR" }],
  };
}

function montarGrafoPersistente(deps: DependenciasComunicacao, cenario: unknown) {
  const persistir = () => deps.persistir?.();
  return new StateGraph(EstadoComunicacao)
    .addNode("PREFLIGHT", async (s) => {
      const out = await noPreflightComunicacao(s, deps, cenario);
      persistir();
      return out;
    })
    .addNode("CLASSIFICAR", async (s) => {
      const out = await noClassificar(s, deps);
      persistir();
      return out;
    })
    .addNode("DEV", async (s) => {
      const out = await noDevComunicacao(s, deps);
      persistir();
      return out;
    })
    .addNode("CONSELHO", async (s) => {
      const out = await noConselho(s, deps);
      persistir();
      return out;
    })
    .addNode("DIAGNOSTICO", async (s) => {
      const out = await noDiagnostico(s, deps);
      persistir();
      return out;
    })
    .addNode("POS", async (s) => {
      const out = await noPosPapel(s, deps);
      persistir();
      return out;
    })
    .addNode("VERIFICACAO", async (s) => {
      const out = await noVerificacaoComunicacao(s, deps);
      persistir();
      return out;
    })
    .addNode("HITL", async (s) => {
      const out = await noHitl(s, deps);
      persistir();
      return out;
    })
    .addEdge(START, "PREFLIGHT")
    .addConditionalEdges("PREFLIGHT", destino, {
      CLASSIFICAR: "CLASSIFICAR",
      PARADA: END,
      FIM: END,
      DEV: "DEV",
      CONSELHO: "CONSELHO",
      DIAGNOSTICO: "DIAGNOSTICO",
      VERIFICACAO: "VERIFICACAO",
      HITL: "HITL",
    })
    .addConditionalEdges("CLASSIFICAR", destino, {
      CLASSIFICAR: "CLASSIFICAR",
      PARADA: END,
      FIM: END,
      DEV: "DEV",
      CONSELHO: "CONSELHO",
      DIAGNOSTICO: "DIAGNOSTICO",
      VERIFICACAO: "VERIFICACAO",
      HITL: "HITL",
    })
    .addConditionalEdges("DEV", (s) => (s.fim ? "PARADA" : "POS"), {
      POS: "POS",
      PARADA: END,
    })
    .addConditionalEdges("CONSELHO", (s) => (s.fim ? "PARADA" : "POS"), {
      POS: "POS",
      PARADA: END,
    })
    .addConditionalEdges("DIAGNOSTICO", (s) => (s.fim ? "PARADA" : "POS"), {
      POS: "POS",
      PARADA: END,
    })
    .addConditionalEdges("POS", destino, {
      CLASSIFICAR: "CLASSIFICAR",
      PARADA: END,
      FIM: END,
      DEV: "DEV",
      CONSELHO: "CONSELHO",
      DIAGNOSTICO: "DIAGNOSTICO",
      VERIFICACAO: "VERIFICACAO",
      HITL: "HITL",
    })
    .addConditionalEdges("VERIFICACAO", destino, {
      CLASSIFICAR: "CLASSIFICAR",
      PARADA: END,
      FIM: END,
      DEV: "DEV",
      CONSELHO: "CONSELHO",
      DIAGNOSTICO: "DIAGNOSTICO",
      VERIFICACAO: "VERIFICACAO",
      HITL: "HITL",
    })
    .addConditionalEdges("HITL", destino, {
      CLASSIFICAR: "CLASSIFICAR",
      PARADA: END,
      FIM: END,
      DEV: "DEV",
      CONSELHO: "CONSELHO",
      DIAGNOSTICO: "DIAGNOSTICO",
      VERIFICACAO: "VERIFICACAO",
      HITL: "HITL",
    });
}

function ligarPersistencia(
  deps: DependenciasComunicacao,
  banco: BancoControlador,
  agora: () => number,
): void {
  deps.persistir = () => {
    banco.gravarEstadoEHitl(serializarDependencias(deps), deps.hitlPendente);
  };
  deps.lerPasso = (chave) => banco.lerPasso(chave);
  deps.reservarPasso = (chave) => banco.reservarPasso(chave, agora());
  deps.confirmarPasso = (chave, payload) => banco.confirmarPasso(chave, payload, agora());
}

function statusDeSaida(
  s: EstadoComunicacaoTipo,
  interrompido: boolean,
): StatusExecucao {
  if (interrompido || s.fase === "AGUARDANDO_HUMANO" || s.proxima === "HITL") {
    return "AGUARDANDO_HUMANO";
  }
  if (s.motivoParada === "EFEITO_INDETERMINADO") return "INDETERMINADA";
  if (s.fim || s.fase === "FIM" || s.fase === "PARADA") return "TERMINADA";
  return "ATIVA";
}

function resultadoDe(
  execucaoId: string,
  s: EstadoComunicacaoTipo,
  deps: DependenciasComunicacao,
  interrompido: boolean,
): ResultadoPersistente {
  const aguardando = interrompido || Boolean(deps.hitlPendente && !deps.hitlPendente.consumido);
  return {
    ok: !s.motivoParada || aguardando,
    execucaoId,
    threadId: execucaoId,
    fase: aguardando ? "AGUARDANDO_HUMANO" : s.fase,
    motivoParada: aguardando ? (s.motivoParada ?? "DECISAO_HUMANA") : s.motivoParada,
    destinoParada: s.destinoParada,
    aguardandoHumano: aguardando,
    hitl: deps.hitlPendente ? payloadHitlPublico(deps.hitlPendente) : null,
    conclusaoReal: false,
    invocacoesMock: deps.invocacoesMock,
    orcamento: snapshotOrcamento(deps),
  };
}

function bancoTombstone(raiz: string): BancoControlador {
  garantirDir(raiz);
  const caminho = join(raiz, "tombstones.sqlite");
  const fim = Date.now() + 5000;
  for (;;) {
    try {
      return new BancoControlador(caminho);
    } catch (e) {
      const codigo = (e as { code?: string }).code;
      if (codigo !== "SQLITE_BUSY" || Date.now() >= fim) throw e;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 20);
    }
  }
}

function abrirRuntime(raiz: string, execucaoId: string) {
  const dir = dirExecucao(raiz, execucaoId);
  garantirDir(dir);
  const arqs = arquivosRuntime(dir);
  const banco = new BancoControlador(arqs.controlador);
  const saver = SqliteSaver.fromConnString(arqs.checkpoints);
  saver.db.pragma("busy_timeout = 5000");
  return { dir, arqs, banco, saver };
}

function fecharRuntime(banco: BancoControlador, saver: SqliteSaver): void {
  banco.fechar();
  saver.db.close();
}

export async function iniciarExecucaoPersistente(
  execucaoId: string,
  cenario: unknown,
  opcoes: OpcoesRuntime = {},
): Promise<ResultadoPersistente> {
  sanearAmbienteTelemetria();
  const idOk = validarExecucaoId(execucaoId);
  if (!idOk.ok) return resultadoParada(execucaoId, idOk.motivo);
  const v = validarCenario(cenario);
  if (!v.ok) return resultadoParada(execucaoId, v.motivo);

  const raiz = opcoes.raizRuntime ?? raizRuntimePadrao();
  const agora = opcoes.agora ?? Date.now;
  garantirDir(raiz);
  let tombs: BancoControlador;
  try {
    tombs = bancoTombstone(raiz);
  } catch {
    return resultadoParada(execucaoId, "ESTADO_CORRUPTO");
  }
  if (tombs.temTombstone(execucaoId)) {
    tombs.fechar();
    return resultadoParada(execucaoId, "EXECUCAO_EXPIRADA");
  }
  tombs.fechar();

  const dir = dirExecucao(raiz, execucaoId);
  garantirDir(dir);
  const lock = adquirirLock(dir, execucaoId);
  if (!lock.ok) return resultadoParada(execucaoId, lock.motivo);
  if (tamanhoDir(dir) > LIMITE_ARMAZENAMENTO_BYTES) {
    liberarLock(dir, execucaoId);
    return resultadoParada(execucaoId, "LIMITE_ARMAZENAMENTO");
  }
  if (existsSync(join(dir, "controlador.sqlite"))) {
    liberarLock(dir, execucaoId);
    return resultadoParada(execucaoId, "EXECUCAO_JA_EXISTE");
  }

  let banco: BancoControlador;
  let saver: SqliteSaver;
  try {
    ({ banco, saver } = abrirRuntime(raiz, execucaoId));
  } catch {
    liberarLock(dir, execucaoId);
    return resultadoParada(execucaoId, "ESTADO_CORRUPTO");
  }
  try {
    const deps = await criarDependenciasComunicacao();
    deps.hitlHabilitado = true;
    deps.execucaoId = execucaoId;
    deps.falhaInjetada = opcoes.falhaInjetada ?? null;
    ligarPersistencia(deps, banco, agora);
    banco.gravarMeta({
      versaoEstado: VERSAO_ESTADO,
      execucaoId,
      threadId: execucaoId,
      ticket: v.valor.envelope.ticket,
      status: "ATIVA",
      terminoEm: null,
      referenciaAceite: false,
    });
    banco.registrarJournal(agora(), { acao: "INICIAR", ticket: v.valor.envelope.ticket });
    deps.persistir?.();

    const app = montarGrafoPersistente(deps, cenario).compile({ checkpointer: saver });
    const entrada: Partial<EstadoComunicacaoTipo> = {
      envelope: null,
      ponteiros: null,
      fase: "PREFLIGHT",
      motivoParada: null,
      destinoParada: null,
      decisoes: [],
      executor: null,
      resultadoDev: null,
      resultadoVerificacao: null,
      conclusaoReal: false,
      rota: null,
      registroMock: null,
      proxima: "PREFLIGHT",
      fim: false,
    };
    const saidaBruta = await app.invoke(entrada, {
      configurable: { thread_id: execucaoId },
    });
    const interrompido = isInterrupted(saidaBruta);
    const saida = (interrompido ? saidaBruta : saidaBruta) as EstadoComunicacaoTipo;
    const status = statusDeSaida(saida, interrompido);
    banco.gravarMeta({
      versaoEstado: VERSAO_ESTADO,
      execucaoId,
      threadId: execucaoId,
      ticket: v.valor.envelope.ticket,
      status,
      terminoEm: status === "TERMINADA" || status === "INDETERMINADA" ? agora() : null,
      referenciaAceite: false,
    });
    banco.registrarJournal(agora(), {
      acao: interrompido ? "HITL" : "FIM_PASSO",
      fase: status,
    });
    deps.persistir?.();
    if (tamanhoDir(dir) > LIMITE_ARMAZENAMENTO_BYTES) {
      return resultadoParada(execucaoId, "LIMITE_ARMAZENAMENTO", {
        orcamento: snapshotOrcamento(deps),
        invocacoesMock: deps.invocacoesMock,
      });
    }
    return resultadoDe(execucaoId, saida, deps, interrompido);
  } catch (e) {
    if (isGraphInterrupt(e)) {
      return resultadoParada(execucaoId, "HITL_NAO_CAPTURADO");
    }
    return resultadoParada(execucaoId, "FALHA_RUNTIME");
  } finally {
    fecharRuntime(banco, saver);
    liberarLock(dir, execucaoId);
  }
}

export async function retomarExecucaoPersistente(
  execucaoId: string,
  opcoes: OpcoesRuntime & { decisaoHumana?: unknown } = {},
): Promise<ResultadoPersistente> {
  sanearAmbienteTelemetria();
  const idOk = validarExecucaoId(execucaoId);
  if (!idOk.ok) return resultadoParada(execucaoId, idOk.motivo);
  const raiz = opcoes.raizRuntime ?? raizRuntimePadrao();
  const agora = opcoes.agora ?? Date.now;
  let tombs: BancoControlador;
  try {
    tombs = bancoTombstone(raiz);
  } catch {
    return resultadoParada(execucaoId, "ESTADO_CORRUPTO");
  }
  if (tombs.temTombstone(execucaoId)) {
    tombs.fechar();
    return resultadoParada(execucaoId, "EXECUCAO_EXPIRADA");
  }
  tombs.fechar();

  const dir = dirExecucao(raiz, execucaoId);
  if (!existsSync(join(dir, "controlador.sqlite"))) {
    return resultadoParada(execucaoId, "THREAD_DESCONHECIDO");
  }
  let lock: ReturnType<typeof adquirirLock>;
  try {
    lock = adquirirLock(dir, execucaoId);
  } catch {
    return resultadoParada(execucaoId, "THREAD_DESCONHECIDO");
  }
  if (!lock.ok) return resultadoParada(execucaoId, lock.motivo);
  if (tamanhoDir(dir) > LIMITE_ARMAZENAMENTO_BYTES) {
    liberarLock(dir, execucaoId);
    return resultadoParada(execucaoId, "LIMITE_ARMAZENAMENTO");
  }

  let banco: BancoControlador;
  let saver: SqliteSaver;
  try {
    ({ banco, saver } = abrirRuntime(raiz, execucaoId));
  } catch {
    liberarLock(dir, execucaoId);
    return resultadoParada(execucaoId, "ESTADO_CORRUPTO");
  }
  try {
    try {
      if (!banco.integridadeOk()) return resultadoParada(execucaoId, "ESTADO_CORRUPTO");
    } catch {
      return resultadoParada(execucaoId, "ESTADO_CORRUPTO");
    }
    if (banco.metaCorrupta()) return resultadoParada(execucaoId, "ESTADO_CORRUPTO");
    const meta = banco.lerMeta();
    if (!meta) return resultadoParada(execucaoId, "ESTADO_AUSENTE");
    if (meta.versaoEstado !== VERSAO_ESTADO) {
      return resultadoParada(execucaoId, "VERSAO_DESCONHECIDA");
    }
    if (meta.threadId !== execucaoId) return resultadoParada(execucaoId, "THREAD_DESCONHECIDO");
    if (meta.status === "INDETERMINADA") {
      return resultadoParada(execucaoId, "EFEITO_INDETERMINADO", { destinoParada: "OPERADOR" });
    }
    if (meta.status === "TERMINADA") {
      return resultadoParada(execucaoId, "EXECUCAO_TERMINADA");
    }

    const lido = banco.lerEstado();
    if (!lido) return resultadoParada(execucaoId, "ESTADO_AUSENTE");
    if ("corrupto" in lido) return resultadoParada(execucaoId, "ESTADO_CORRUPTO");
    if (lido.versao !== VERSAO_ESTADO) return resultadoParada(execucaoId, "VERSAO_DESCONHECIDA");
    const estadoOk = validarEstadoDuravel(lido.json);
    if (!estadoOk.ok) return resultadoParada(execucaoId, estadoOk.motivo);

    const deps = await criarDependenciasComunicacao();
    deps.hitlHabilitado = true;
    deps.execucaoId = execucaoId;
    deps.falhaInjetada = opcoes.falhaInjetada ?? null;
    ligarPersistencia(deps, banco, agora);
    restaurarDependencias(deps, estadoOk.valor);
    const hitlDb = banco.lerHitl();
    if (hitlDb && typeof hitlDb === "object" && "corrupto" in hitlDb) {
      return resultadoParada(execucaoId, "ESTADO_CORRUPTO");
    }
    if (deps.hitlPendente && hitlDb && typeof hitlDb === "object") {
      const n = (hitlDb as { nonce?: unknown }).nonce;
      if (n !== deps.hitlPendente.nonce) {
        return resultadoParada(execucaoId, "ESTADO_CORRUPTO");
      }
    }

    const app = montarGrafoPersistente(deps, deps.cenario).compile({ checkpointer: saver });
    let snap;
    try {
      snap = await app.getState({ configurable: { thread_id: execucaoId } });
    } catch {
      return resultadoParada(execucaoId, "THREAD_DESCONHECIDO");
    }
    if (!snap?.config?.configurable?.checkpoint_id) {
      return resultadoParada(execucaoId, "THREAD_DESCONHECIDO");
    }

    const consumidoPendente = Boolean(deps.hitlPendente?.consumido);
    const aguardando =
      !consumidoPendente &&
      (meta.status === "AGUARDANDO_HUMANO" ||
        Boolean(deps.hitlPendente && !deps.hitlPendente.consumido));
    if (consumidoPendente && opcoes.decisaoHumana !== undefined) {
      banco.registrarJournal(agora(), { acao: "HITL_REPLAY", motivo: "REPLAY_DECISAO" });
      const r = resultadoDe(
        execucaoId,
        (snap.values ?? {}) as EstadoComunicacaoTipo,
        deps,
        true,
      );
      r.ok = false;
      r.fase = "AGUARDANDO_HUMANO";
      r.aguardandoHumano = true;
      r.motivoParada = "REPLAY_DECISAO";
      return r;
    }
    if (aguardando && opcoes.decisaoHumana === undefined) {
      return resultadoDe(
        execucaoId,
        (snap.values ?? {}) as EstadoComunicacaoTipo,
        deps,
        true,
      );
    }
    if (aguardando && deps.hitlPendente && opcoes.decisaoHumana !== undefined) {
      const previa = validarDecisaoHumana(deps.hitlPendente, opcoes.decisaoHumana);
      if (!previa.ok) {
        banco.registrarJournal(agora(), { acao: "HITL_REJEITADO", motivo: previa.motivo });
        const r = resultadoDe(
          execucaoId,
          (snap.values ?? {}) as EstadoComunicacaoTipo,
          deps,
          true,
        );
        r.ok = false;
        r.motivoParada = previa.motivo;
        return r;
      }
    }
    if (!aguardando && !consumidoPendente && opcoes.decisaoHumana !== undefined) {
      return resultadoParada(execucaoId, "DECISAO_INESPERADA", {
        orcamento: snapshotOrcamento(deps),
        invocacoesMock: deps.invocacoesMock,
      });
    }

    const cfg = { configurable: { thread_id: execucaoId } };
    const saidaBruta = consumidoPendente
      ? await app.invoke(null, cfg)
      : aguardando
        ? await app.invoke(new Command({ resume: opcoes.decisaoHumana }), cfg)
        : await app.invoke(null, cfg);
    const interrompido = isInterrupted(saidaBruta);
    const saida = saidaBruta as EstadoComunicacaoTipo;
    if (interrompido && deps.hitlPendente && !deps.hitlPendente.consumido) {
      banco.gravarMeta({ ...meta, status: "AGUARDANDO_HUMANO", terminoEm: null });
      deps.persistir?.();
      const erro =
        Array.isArray((saidaBruta as Record<string, unknown>)[INTERRUPT])
          ? ((saidaBruta as { [INTERRUPT]: Array<{ value?: { ultimoErro?: string } }> })[
              INTERRUPT
            ][0]?.value?.ultimoErro ?? null)
          : null;
      const r = resultadoDe(execucaoId, saida, deps, true);
      if (erro) r.motivoParada = erro;
      r.ok = false;
      return r;
    }
    const status = statusDeSaida(saida, interrompido);
    banco.gravarMeta({
      ...meta,
      status,
      terminoEm: status === "TERMINADA" || status === "INDETERMINADA" ? agora() : null,
    });
    banco.registrarJournal(agora(), { acao: "RETOMAR", fase: status });
    deps.persistir?.();
    return resultadoDe(execucaoId, saida, deps, interrompido);
  } catch (e) {
    if (isGraphInterrupt(e)) {
      return resultadoParada(execucaoId, "HITL_NAO_CAPTURADO");
    }
    return resultadoParada(execucaoId, "FALHA_RUNTIME");
  } finally {
    fecharRuntime(banco, saver);
    liberarLock(dir, execucaoId);
  }
}

export async function recuperarExecucaoOrfa(
  execucaoId: string,
  opcoes: OpcoesRuntime = {},
): Promise<{ ok: true } | { ok: false; motivo: string }> {
  const idOk = validarExecucaoId(execucaoId);
  if (!idOk.ok) return idOk;
  const raiz = opcoes.raizRuntime ?? raizRuntimePadrao();
  const dir = dirExecucao(raiz, execucaoId);
  return recuperarLockOrfao(dir, execucaoId);
}

export async function limparExecucaoElegivel(
  execucaoId: string,
  opcoes: OpcoesRuntime = {},
): Promise<{ ok: true } | { ok: false; motivo: string }> {
  const idOk = validarExecucaoId(execucaoId);
  if (!idOk.ok) return idOk;
  const raiz = opcoes.raizRuntime ?? raizRuntimePadrao();
  const agora = opcoes.agora ?? Date.now;
  const dir = dirExecucao(raiz, execucaoId);
  if (!existsSync(join(dir, "controlador.sqlite"))) {
    return { ok: false, motivo: "THREAD_DESCONHECIDO" };
  }
  let lock: ReturnType<typeof adquirirLock>;
  try {
    lock = adquirirLock(dir, execucaoId);
  } catch {
    return { ok: false, motivo: "THREAD_DESCONHECIDO" };
  }
  if (!lock.ok) return { ok: false, motivo: lock.motivo };
  let banco: BancoControlador | null = null;
  try {
    banco = new BancoControlador(arquivosRuntime(dir).controlador);
    if (banco.metaCorrupta()) return { ok: false, motivo: "ESTADO_CORRUPTO" };
    const meta = banco.lerMeta();
    if (!meta) return { ok: false, motivo: "ESTADO_AUSENTE" };
    if (meta.status === "ATIVA") return { ok: false, motivo: "EXECUCAO_ATIVA" };
    if (meta.status === "AGUARDANDO_HUMANO") return { ok: false, motivo: "AGUARDANDO_HUMANO" };
    if (meta.status === "INDETERMINADA") return { ok: false, motivo: "RECONCILIACAO_INCERTA" };
    if (meta.referenciaAceite) return { ok: false, motivo: "EVIDENCIA_REFERENCIADA" };
    if (meta.terminoEm === null || agora() - meta.terminoEm < RETENCAO_MS) {
      return { ok: false, motivo: "RETENCAO_VIGENTE" };
    }
    banco.auditar(agora(), `limpeza execucao=${execucaoId} status=${meta.status}`);
    banco.fechar();
    banco = null;
    const tombs = bancoTombstone(raiz);
    tombs.gravarTombstone(execucaoId, agora(), "RETENCAO");
    tombs.auditar(agora(), `tombstone execucao=${execucaoId}`);
    tombs.fechar();
    const saver = SqliteSaver.fromConnString(arquivosRuntime(dir).checkpoints);
    await saver.deleteThread(execucaoId);
    saver.db.close();
    rmSync(dir, { recursive: true, force: true });
    return { ok: true };
  } catch {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  } finally {
    try {
      banco?.fechar();
    } catch {
      /* já fechado após limpeza */
    }
    if (existsSync(dir)) liberarLock(dir, execucaoId);
  }
}
