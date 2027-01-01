import { existsSync, lstatSync, readdirSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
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
  emissaoHitlPosReconciliavel,
  type DependenciasComunicacao,
  type FalhaInjetada,
} from "./nos-comunicacao.ts";
import {
  EstadoComunicacao,
  type EstadoComunicacaoTipo,
} from "./estado-comunicacao.ts";
import { RETENCAO_METADADOS_MS, RETENCAO_MS, VERSAO_ESTADO } from "../persistencia/constantes.ts";
import {
  arquivosRuntime,
  caminhoDentroDaRaiz,
  dirExecucao,
  dirGuardas,
  garantirDir,
  raizRuntimePadrao,
  sidecarsSqlite,
  validarDirExecucao,
  validarExecucaoId,
  validarRaizRuntime,
} from "../persistencia/caminhos.ts";
import { BancoControlador, validarMeta, type MetaExecucao, type StatusExecucao } from "../persistencia/banco.ts";
import {
  configsCongeladasIguais,
  restaurarDependencias,
  serializarDependencias,
  validarEstadoDuravel,
} from "../persistencia/estado-duravel.ts";
import { obterPonte } from "../ponte/index.ts";
import {
  copiasHitlIguais,
  payloadHitlPublico,
  validarDecisaoArmazenada,
  validarDecisaoHumana,
} from "../persistencia/hitl.ts";
import {
  adquirirGuarda,
  adquirirLock,
  liberarGuarda,
  liberarLock,
  recuperarLockOrfao,
} from "../persistencia/lock.ts";
import { conferirLimiteArmazenamento } from "../persistencia/tamanho.ts";
import { conferirCrescimento, liberarReserva, reservarQuota } from "../persistencia/quota.ts";
import { metadadosRedigidos } from "../persistencia/redigir.ts";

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
  falhaInjetada?: FalhaInjetada;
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
    const armazenada = validarDecisaoArmazenada(pendente, pendente.decisao);
    if (!armazenada.ok) {
      return {
        fase: "PARADA",
        motivoParada: "ESTADO_CORRUPTO",
        proxima: "PARADA",
        fim: true,
      };
    }
    if (armazenada.valor.acao === "RECUSAR") {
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
  if (deps.falhaInjetada === "hitl-consumo-antes-checkpoint") {
    process.exit(9);
  }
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
  dir: string,
): void {
  deps.persistir = () => {
    const estado = serializarDependencias(deps);
    const previstos =
      Buffer.byteLength(JSON.stringify(estado)) + Buffer.byteLength(JSON.stringify(deps.hitlPendente ?? null));
    const antes = conferirCrescimento(resolve(dir, ".."), dir, previstos);
    if (!antes.ok) {
      throw new Error(antes.motivo);
    }
    banco.gravarEstadoEHitl(estado, deps.hitlPendente);
    const tam = conferirCrescimento(resolve(dir, ".."), dir);
    if (!tam.ok) {
      throw new Error(tam.motivo);
    }
  };
  deps.lerPasso = (chave) => banco.lerPasso(chave);
  deps.reservarPasso = (chave) => banco.reservarPasso(chave, agora());
  deps.confirmarPasso = (chave, payload) => banco.confirmarPasso(chave, payload, agora());
  deps.cancelarPasso = (chave) => {
    banco.cancelarPassoReservado(chave);
  };
}

function statusDeSaida(
  s: EstadoComunicacaoTipo,
  interrompido: boolean,
  banco: BancoControlador,
): StatusExecucao {
  if (banco.temPassoReservado()) return "INDETERMINADA";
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

const RESERVA_PASSO_BYTES = 2 * 1024 * 1024;

function exigirFolga(raiz: string, dir: string, extra = RESERVA_PASSO_BYTES): void {
  const tam = conferirCrescimento(raiz, dir, extra);
  if (!tam.ok) throw new Error(tam.motivo);
}

function conferirSidecars(raiz: string, dir: string): { ok: true } | { ok: false; motivo: string } {
  const arqs = arquivosRuntime(dir);
  for (const caminho of [
    ...sidecarsSqlite(arqs.controlador),
    ...sidecarsSqlite(arqs.checkpoints),
    arqs.lock,
    join(dir, "lock.op"),
  ]) {
    if (!existsSync(caminho)) continue;
    try {
      const st = lstatSync(caminho);
      if (st.isSymbolicLink()) return { ok: false, motivo: "CAMINHO_LINK" };
      const real = realpathSync(caminho);
      if (resolve(real).toLowerCase() !== resolve(caminho).toLowerCase()) {
        return { ok: false, motivo: "CAMINHO_LINK" };
      }
      if (!caminhoDentroDaRaiz(raiz, caminho) || !caminhoDentroDaRaiz(raiz, real)) {
        return { ok: false, motivo: "CAMINHO_FORA_DA_RAIZ" };
      }
    } catch {
      return { ok: false, motivo: "ESTADO_CORRUPTO" };
    }
  }
  return { ok: true };
}

function abrirRuntime(raiz: string, execucaoId: string) {
  const dir = dirExecucao(raiz, execucaoId);
  garantirDir(dir);
  const sid = conferirSidecars(raiz, dir);
  if (!sid.ok) throw new Error(sid.motivo);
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

function resolverRaiz(
  opcoes: OpcoesRuntime,
): { ok: true; raiz: string } | { ok: false; motivo: string } {
  return validarRaizRuntime(opcoes.raizRuntime ?? raizRuntimePadrao());
}

function metaBase(
  execucaoId: string,
  ticket: string,
  status: StatusExecucao,
  terminoEm: number | null,
): MetaExecucao {
  return {
    versaoEstado: VERSAO_ESTADO,
    execucaoId,
    threadId: execucaoId,
    ticket,
    status,
    terminoEm,
    referenciaAceite: false,
    referenciaIncidente: false,
  };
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

  const raizOk = resolverRaiz(opcoes);
  if (!raizOk.ok) return resultadoParada(execucaoId, raizOk.motivo);
  const raiz = raizOk.raiz;
  const agora = opcoes.agora ?? Date.now;
  garantirDir(raiz);
  garantirDir(dirGuardas(raiz));
  const quota = reservarQuota(raiz, execucaoId);
  if (!quota.ok) return resultadoParada(execucaoId, quota.motivo);
  const guarda = adquirirGuarda(dirGuardas(raiz), execucaoId);
  if (!guarda.ok) {
    liberarReserva(raiz, execucaoId, quota.token);
    return resultadoParada(execucaoId, guarda.motivo);
  }

  try {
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

    const dirCheck = validarDirExecucao(raiz, execucaoId);
    if (!dirCheck.ok) return resultadoParada(execucaoId, dirCheck.motivo);
    const dir = dirCheck.dir;
    garantirDir(dir);
    const lock = adquirirLock(dir, execucaoId);
    if (!lock.ok) return resultadoParada(execucaoId, lock.motivo);
    try {
      tombs = bancoTombstone(raiz);
      const expirada = tombs.temTombstone(execucaoId);
      tombs.fechar();
      if (expirada) {
        liberarLock(dir, execucaoId, lock.token);
        return resultadoParada(execucaoId, "EXECUCAO_EXPIRADA");
      }
      const tam = conferirCrescimento(raiz, dir);
      if (!tam.ok) {
        liberarLock(dir, execucaoId, lock.token);
        return resultadoParada(execucaoId, tam.motivo);
      }
      if (existsSync(join(dir, "controlador.sqlite"))) {
        liberarLock(dir, execucaoId, lock.token);
        return resultadoParada(execucaoId, "EXECUCAO_JA_EXISTE");
      }

      let banco: BancoControlador;
      let saver: SqliteSaver;
      try {
        ({ banco, saver } = abrirRuntime(raiz, execucaoId));
      } catch {
        liberarLock(dir, execucaoId, lock.token);
        return resultadoParada(execucaoId, "ESTADO_CORRUPTO");
      }
      try {
        const deps = await criarDependenciasComunicacao();
        deps.hitlHabilitado = true;
        deps.execucaoId = execucaoId;
        deps.falhaInjetada = opcoes.falhaInjetada ?? null;
        ligarPersistencia(deps, banco, agora, dir);
        exigirFolga(raiz, dir);
        banco.gravarMeta(metaBase(execucaoId, v.valor.envelope.ticket, "ATIVA", null));
        banco.registrarJournal(agora(), { acao: "INICIAR", ticket: v.valor.envelope.ticket });
        deps.persistir?.();

        exigirFolga(raiz, dir);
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
        const status = statusDeSaida(saida, interrompido, banco);
        exigirFolga(raiz, dir);
        banco.gravarMeta(
          metaBase(
            execucaoId,
            v.valor.envelope.ticket,
            status,
            status === "TERMINADA" || status === "INDETERMINADA" ? agora() : null,
          ),
        );
        banco.registrarJournal(agora(), {
          acao: interrompido ? "HITL" : "FIM_PASSO",
          fase: status,
        });
        deps.persistir?.();
        if (interrompido && deps.falhaInjetada === "hitl-emissao-depois-checkpoint") {
          process.exit(9);
        }
        const tamFim = conferirCrescimento(raiz, dir);
        if (!tamFim.ok) {
          return resultadoParada(execucaoId, tamFim.motivo, {
            orcamento: snapshotOrcamento(deps),
            invocacoesMock: deps.invocacoesMock,
          });
        }
        return resultadoDe(execucaoId, saida, deps, interrompido);
      } catch (e) {
        if (isGraphInterrupt(e)) {
          return resultadoParada(execucaoId, "HITL_NAO_CAPTURADO");
        }
        const msg = e instanceof Error ? e.message : "";
        if (msg === "LIMITE_ARMAZENAMENTO" || msg === "QUOTA_GLOBAL" || msg === "MEDICAO_ARMAZENAMENTO" || msg === "CAMINHO_LINK" || msg === "LOCK_OCUPADO") {
          return resultadoParada(execucaoId, msg);
        }
        return resultadoParada(execucaoId, "FALHA_RUNTIME");
      } finally {
        fecharRuntime(banco, saver);
        liberarLock(dir, execucaoId, lock.token);
      }
    } catch {
      try {
        liberarLock(dir, execucaoId, lock.token);
      } catch {
        /* lock já liberado */
      }
      return resultadoParada(execucaoId, "FALHA_RUNTIME");
    }
  } finally {
    liberarGuarda(dirGuardas(raiz), execucaoId, guarda.token);
    liberarReserva(raiz, execucaoId, quota.token);
  }
}

function residuoSqlite(dir: string): boolean {
  const arqs = arquivosRuntime(dir);
  return [
    ...sidecarsSqlite(arqs.controlador),
    ...sidecarsSqlite(arqs.checkpoints),
    arqs.lock,
    join(dir, "lock.op"),
  ].some((c) => existsSync(c));
}

function temTombstoneRaiz(raiz: string, execucaoId: string): boolean {
  try {
    const tombs = bancoTombstone(raiz);
    const tem = tombs.temTombstone(execucaoId);
    tombs.fechar();
    return tem;
  } catch {
    return false;
  }
}

function limparSemControlador(
  raiz: string,
  dir: string,
  execucaoId: string,
  agora: () => number,
): { ok: true } | { ok: false; motivo: string } {
  if (!existsSync(dir)) return { ok: false, motivo: "THREAD_DESCONHECIDO" };
  const sid = conferirSidecars(raiz, dir);
  if (!sid.ok) return sid;
  const metaPath = join(dir, "metadados.json");
  if (existsSync(metaPath)) {
    try {
      const st = lstatSync(metaPath);
      if (st.isSymbolicLink()) return { ok: false, motivo: "CAMINHO_LINK" };
    } catch {
      return { ok: false, motivo: "ESTADO_CORRUPTO" };
    }
  }
  if (!temTombstoneRaiz(raiz, execucaoId)) {
    if (residuoSqlite(dir) || existsSync(metaPath)) return { ok: false, motivo: "ESTADO_CORRUPTO" };
    return { ok: false, motivo: "THREAD_DESCONHECIDO" };
  }
  if (residuoSqlite(dir) && !existsSync(metaPath)) {
    // Sem metadado redigido não se apaga resíduo: o id permanece tombstoned e o estado fica bloqueado.
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  if (!existsSync(metaPath)) return { ok: false, motivo: "ESTADO_CORRUPTO" };
  try {
    const bruto = JSON.parse(readFileSync(metaPath, "utf8")) as unknown;
    const metaOk = validarMeta(bruto);
    if (!metaOk.ok) return { ok: false, motivo: "ESTADO_CORRUPTO" };
    const meta = metaOk.valor;
    if (meta.execucaoId !== execucaoId || meta.threadId !== execucaoId) {
      return { ok: false, motivo: "ESTADO_CORRUPTO" };
    }
    if (meta.versaoEstado !== VERSAO_ESTADO) return { ok: false, motivo: "VERSAO_DESCONHECIDA" };
    if (meta.status !== "TERMINADA") return { ok: false, motivo: "ESTADO_CORRUPTO" };
    if (meta.referenciaAceite || meta.referenciaIncidente) return { ok: false, motivo: "EVIDENCIA_REFERENCIADA" };
    if (meta.terminoEm === null || !Number.isFinite(meta.terminoEm)) return { ok: false, motivo: "ESTADO_CORRUPTO" };
    if (residuoSqlite(dir)) {
      for (const nome of readdirSync(dir)) {
        if (nome === "metadados.json") continue;
        rmSync(join(dir, nome), { recursive: true, force: true });
      }
    }
    if (agora() - meta.terminoEm < RETENCAO_METADADOS_MS) return { ok: false, motivo: "RETENCAO_VIGENTE" };
    if (!caminhoDentroDaRaiz(raiz, dir) || dir === raiz) return { ok: false, motivo: "CAMINHO_FORA_DA_RAIZ" };
    rmSync(dir, { recursive: true, force: true });
    return { ok: true };
  } catch {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
}

function journalIntegro(banco: BancoControlador): boolean {
  const j = banco.lerJournal();
  if ("corrupto" in j) return false;
  return j.every((e) => e.evento && typeof e.evento === "object");
}

function journalCoerente(
  banco: BancoControlador,
  meta: MetaExecucao,
  estado: { envelopeOriginal: { ticket?: string } | null },
): boolean {
  if (!journalIntegro(banco)) return false;
  const j = banco.lerJournal();
  if ("corrupto" in j) return false;
  const iniciou = j.some((e) => {
    const ev = e.evento as { acao?: unknown };
    return ev.acao === "INICIAR";
  });
  if (!iniciou) return false;
  if (estado.envelopeOriginal?.ticket && estado.envelopeOriginal.ticket !== meta.ticket) {
    return false;
  }
  return true;
}

function snapshotInterrompido(snap: { tasks?: Array<{ interrupts?: unknown[] }> }): boolean {
  return (
    Array.isArray(snap.tasks) &&
    snap.tasks.some((t) => Array.isArray(t.interrupts) && t.interrupts.length > 0)
  );
}

function checkpointTerminal(
  snap: {
    next?: unknown;
    tasks?: Array<{ interrupts?: unknown[] }>;
    values?: unknown;
    config?: { configurable?: { checkpoint_id?: unknown; thread_id?: unknown } };
  },
  execucaoId: string,
): boolean {
  if (snap.config?.configurable?.thread_id && snap.config.configurable.thread_id !== execucaoId) {
    return false;
  }
  const valores = (snap.values ?? {}) as EstadoComunicacaoTipo;
  return (
    !snapshotInterrompido(snap) &&
    Array.isArray(snap.next) &&
    snap.next.length === 0 &&
    Boolean(valores.fim)
  );
}

function hitlTerminalCoerente(
  hitl: DependenciasComunicacao["hitlPendente"],
  hitlDb: unknown,
): boolean {
  if (!hitl) return hitlDb === null;
  if (!hitlDb || typeof hitlDb !== "object" || "corrupto" in (hitlDb as object)) return false;
  if (!copiasHitlIguais(hitl, hitlDb)) return false;
  if (!hitl.consumido) return false;
  return validarDecisaoArmazenada(hitl, hitl.decisao).ok;
}

function passosPosHitlReconciliaveis(
  banco: BancoControlador,
  deps: DependenciasComunicacao,
  snap: { values?: unknown },
): boolean {
  const reservados = banco.listarPassosReservados();
  if (reservados.length !== 1) return false;
  const valores = (snap.values ?? {}) as EstadoComunicacaoTipo;
  return emissaoHitlPosReconciliavel(valores, deps, reservados[0] ?? "");
}

async function configAindaCongelada(estado: {
  cenario: { limites?: Record<string, number> | undefined } | null;
  orcamento: { config: unknown };
}): Promise<boolean> {
  const ponte = await obterPonte();
  const esperado = ponte.antiLoop.congelarConfig(estado.cenario?.limites ?? {});
  if (!esperado) return false;
  return configsCongeladasIguais(esperado, estado.orcamento.config);
}

export async function retomarExecucaoPersistente(
  execucaoId: string,
  opcoes: OpcoesRuntime & { decisaoHumana?: unknown } = {},
): Promise<ResultadoPersistente> {
  sanearAmbienteTelemetria();
  const idOk = validarExecucaoId(execucaoId);
  if (!idOk.ok) return resultadoParada(execucaoId, idOk.motivo);
  const raizOk = resolverRaiz(opcoes);
  if (!raizOk.ok) return resultadoParada(execucaoId, raizOk.motivo);
  const raiz = raizOk.raiz;
  const agora = opcoes.agora ?? Date.now;
  garantirDir(dirGuardas(raiz));
  const quota = reservarQuota(raiz, execucaoId);
  if (!quota.ok) return resultadoParada(execucaoId, quota.motivo);
  const guarda = adquirirGuarda(dirGuardas(raiz), execucaoId);
  if (!guarda.ok) {
    liberarReserva(raiz, execucaoId, quota.token);
    return resultadoParada(execucaoId, guarda.motivo);
  }

  try {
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

    const dirCheck = validarDirExecucao(raiz, execucaoId);
    if (!dirCheck.ok) return resultadoParada(execucaoId, dirCheck.motivo);
    const dir = dirCheck.dir;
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
    const tam = conferirCrescimento(raiz, dir);
    if (!tam.ok) {
      liberarLock(dir, execucaoId, lock.token);
      return resultadoParada(execucaoId, tam.motivo);
    }

    let banco: BancoControlador;
    let saver: SqliteSaver;
    try {
      ({ banco, saver } = abrirRuntime(raiz, execucaoId));
    } catch {
      liberarLock(dir, execucaoId, lock.token);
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
      if (!meta) return resultadoParada(execucaoId, banco.temMeta() ? "ESTADO_CORRUPTO" : "ESTADO_AUSENTE");
      if (meta.versaoEstado !== VERSAO_ESTADO) {
        return resultadoParada(execucaoId, "VERSAO_DESCONHECIDA");
      }
      if (meta.execucaoId !== execucaoId || meta.threadId !== execucaoId) {
        return resultadoParada(execucaoId, "THREAD_DESCONHECIDO");
      }
      if (!journalIntegro(banco)) return resultadoParada(execucaoId, "ESTADO_CORRUPTO");
      if (meta.status === "INDETERMINADA") {
        exigirFolga(raiz, dir);
        banco.gravarMeta({
          ...meta,
          status: "INDETERMINADA",
          terminoEm: meta.terminoEm ?? agora(),
        });
        return resultadoParada(execucaoId, "EFEITO_INDETERMINADO", { destinoParada: "OPERADOR" });
      }
      const lido = banco.lerEstado();
      if (!lido) return resultadoParada(execucaoId, "ESTADO_AUSENTE");
      if ("corrupto" in lido) return resultadoParada(execucaoId, "ESTADO_CORRUPTO");
      if (lido.versao !== VERSAO_ESTADO) return resultadoParada(execucaoId, "VERSAO_DESCONHECIDA");
      const estadoOk = validarEstadoDuravel(lido.json);
      if (!estadoOk.ok) return resultadoParada(execucaoId, estadoOk.motivo);
      if (!journalCoerente(banco, meta, estadoOk.valor)) {
        return resultadoParada(execucaoId, "ESTADO_CORRUPTO");
      }
      if (!(await configAindaCongelada(estadoOk.valor))) {
        return resultadoParada(execucaoId, "ESTADO_CORRUPTO");
      }

      const deps = await criarDependenciasComunicacao();
      deps.hitlHabilitado = true;
      deps.execucaoId = execucaoId;
      deps.falhaInjetada = opcoes.falhaInjetada ?? null;
      ligarPersistencia(deps, banco, agora, dir);
      exigirFolga(raiz, dir);
      restaurarDependencias(deps, estadoOk.valor);
      const hitlDb = banco.lerHitl();
      if (hitlDb && typeof hitlDb === "object" && "corrupto" in hitlDb) {
        return resultadoParada(execucaoId, "ESTADO_CORRUPTO");
      }
      if (deps.hitlPendente) {
        if (!hitlDb || !copiasHitlIguais(deps.hitlPendente, hitlDb)) {
          return resultadoParada(execucaoId, "ESTADO_CORRUPTO");
        }
        if (deps.hitlPendente.execucaoId !== execucaoId || deps.hitlPendente.threadId !== execucaoId) {
          return resultadoParada(execucaoId, "ESTADO_CORRUPTO");
        }
        if (deps.hitlPendente.consumido) {
          const arm = validarDecisaoArmazenada(deps.hitlPendente, deps.hitlPendente.decisao);
          if (!arm.ok) return resultadoParada(execucaoId, "ESTADO_CORRUPTO");
        }
      } else if (hitlDb) {
        return resultadoParada(execucaoId, "ESTADO_CORRUPTO");
      }
      if (meta.status === "AGUARDANDO_HUMANO" && (!deps.hitlPendente || deps.hitlPendente.consumido)) {
        if (!deps.hitlPendente?.consumido) {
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
      if (banco.temPassoReservado()) {
        if (!passosPosHitlReconciliaveis(banco, deps, snap)) {
          exigirFolga(raiz, dir);
          banco.gravarMeta({
            ...meta,
            status: "INDETERMINADA",
            terminoEm: meta.terminoEm ?? agora(),
          });
          return resultadoParada(execucaoId, "EFEITO_INDETERMINADO", { destinoParada: "OPERADOR" });
        }
      }
      const valoresSnap = (snap.values ?? {}) as EstadoComunicacaoTipo;
      const checkpointFim =
        !snapshotInterrompido(snap) &&
        Array.isArray(snap.next) &&
        snap.next.length === 0 &&
        Boolean(valoresSnap.fim);
      if (meta.status === "TERMINADA") {
        if (!checkpointFim) return resultadoParada(execucaoId, "ESTADO_CORRUPTO");
        return resultadoParada(execucaoId, "EXECUCAO_TERMINADA");
      }
      if (checkpointFim) {
        const statusFim = statusDeSaida(valoresSnap, false, banco);
        exigirFolga(raiz, dir);
        banco.gravarMeta({
          ...meta,
          status: statusFim,
          terminoEm: statusFim === "TERMINADA" || statusFim === "INDETERMINADA" ? agora() : meta.terminoEm,
        });
        return resultadoDe(execucaoId, valoresSnap, deps, false);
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
      if (!aguardando && !consumidoPendente && opcoes.decisaoHumana !== undefined) {
        return resultadoParada(execucaoId, "DECISAO_INESPERADA", {
          orcamento: snapshotOrcamento(deps),
          invocacoesMock: deps.invocacoesMock,
        });
      }

      const cfg = { configurable: { thread_id: execucaoId } };
      if (aguardando && deps.hitlPendente && !snapshotInterrompido(snap)) {
        let saidaPrep;
        try {
          saidaPrep = await app.invoke(null, cfg);
        } catch (e) {
          if (isGraphInterrupt(e)) {
            return resultadoParada(execucaoId, "HITL_NAO_CAPTURADO");
          }
          throw e;
        }
        if (!isInterrupted(saidaPrep)) {
          return resultadoParada(execucaoId, "ESTADO_CORRUPTO");
        }
        exigirFolga(raiz, dir);
        banco.gravarMeta({ ...meta, status: "AGUARDANDO_HUMANO", terminoEm: null });
        banco.registrarJournal(agora(), { acao: "HITL", fase: "AGUARDANDO_HUMANO" });
        deps.persistir?.();
        snap = await app.getState({ configurable: { thread_id: execucaoId } });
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
          exigirFolga(raiz, dir);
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

      exigirFolga(raiz, dir);
      let saidaBruta;
      try {
        saidaBruta = consumidoPendente
          ? await app.invoke(null, cfg)
          : aguardando
            ? await app.invoke(new Command({ resume: opcoes.decisaoHumana }), cfg)
            : await app.invoke(null, cfg);
      } catch (e) {
        if (aguardando && deps.hitlPendente && !deps.hitlPendente.consumido) {
          return resultadoDe(
            execucaoId,
            { fase: "AGUARDANDO_HUMANO", proxima: "HITL" } as EstadoComunicacaoTipo,
            deps,
            true,
          );
        }
        throw e;
      }
      const interrompido = isInterrupted(saidaBruta);
      const saida = saidaBruta as EstadoComunicacaoTipo;
      if (interrompido && deps.hitlPendente && !deps.hitlPendente.consumido) {
        exigirFolga(raiz, dir);
        banco.gravarMeta({ ...meta, status: "AGUARDANDO_HUMANO", terminoEm: null });
        deps.persistir?.();
        const interrupcoes = (saidaBruta as unknown as Record<string, unknown>)[INTERRUPT];
        const erro = Array.isArray(interrupcoes)
          ? ((interrupcoes[0] as { value?: { ultimoErro?: string } } | undefined)?.value
              ?.ultimoErro ?? null)
          : null;
        const r = resultadoDe(execucaoId, saida, deps, true);
        if (erro) r.motivoParada = erro;
        r.ok = false;
        return r;
      }
      const status = statusDeSaida(saida, interrompido, banco);
      exigirFolga(raiz, dir);
      banco.gravarMeta({
        ...meta,
        status,
        terminoEm: status === "TERMINADA" || status === "INDETERMINADA" ? agora() : null,
      });
      banco.registrarJournal(agora(), { acao: "RETOMAR", fase: status });
      deps.persistir?.();
      const tamFim = conferirCrescimento(raiz, dir);
      if (!tamFim.ok) {
        return resultadoParada(execucaoId, tamFim.motivo, {
          orcamento: snapshotOrcamento(deps),
          invocacoesMock: deps.invocacoesMock,
        });
      }
      return resultadoDe(execucaoId, saida, deps, interrompido);
    } catch (e) {
      if (isGraphInterrupt(e)) {
        return resultadoParada(execucaoId, "HITL_NAO_CAPTURADO");
      }
      const msg = e instanceof Error ? e.message : "";
      if (msg === "LIMITE_ARMAZENAMENTO" || msg === "QUOTA_GLOBAL" || msg === "MEDICAO_ARMAZENAMENTO" || msg === "CAMINHO_LINK" || msg === "LOCK_OCUPADO") {
        return resultadoParada(execucaoId, msg);
      }
      return resultadoParada(execucaoId, "FALHA_RUNTIME");
    } finally {
      fecharRuntime(banco, saver);
      liberarLock(dir, execucaoId, lock.token);
    }
  } finally {
    liberarGuarda(dirGuardas(raiz), execucaoId, guarda.token);
    liberarReserva(raiz, execucaoId, quota.token);
  }
}

export async function recuperarExecucaoOrfa(
  execucaoId: string,
  opcoes: OpcoesRuntime = {},
): Promise<{ ok: true } | { ok: false; motivo: string }> {
  const idOk = validarExecucaoId(execucaoId);
  if (!idOk.ok) return idOk;
  const raizOk = resolverRaiz(opcoes);
  if (!raizOk.ok) return raizOk;
  const raiz = raizOk.raiz;
  garantirDir(dirGuardas(raiz));
  const guarda = adquirirGuarda(dirGuardas(raiz), execucaoId);
  if (!guarda.ok) return guarda;
  try {
    const dirCheck = validarDirExecucao(raiz, execucaoId);
    if (!dirCheck.ok) return dirCheck;
    return recuperarLockOrfao(dirCheck.dir, execucaoId);
  } finally {
    liberarGuarda(dirGuardas(raiz), execucaoId, guarda.token);
  }
}

export async function limparExecucaoElegivel(
  execucaoId: string,
  opcoes: OpcoesRuntime = {},
): Promise<{ ok: true } | { ok: false; motivo: string }> {
  const idOk = validarExecucaoId(execucaoId);
  if (!idOk.ok) return idOk;
  const raizOk = resolverRaiz(opcoes);
  if (!raizOk.ok) return raizOk;
  const raiz = raizOk.raiz;
  const agora = opcoes.agora ?? Date.now;
  garantirDir(dirGuardas(raiz));
  const guarda = adquirirGuarda(dirGuardas(raiz), execucaoId);
  if (!guarda.ok) return guarda;
  try {
    const dirCheck = validarDirExecucao(raiz, execucaoId);
    if (!dirCheck.ok) return dirCheck;
    const dir = dirCheck.dir;
    if (!existsSync(join(dir, "controlador.sqlite"))) {
      return limparSemControlador(raiz, dir, execucaoId, agora);
    }
    const sid = conferirSidecars(raiz, dir);
    if (!sid.ok) return sid;
    const varredura = conferirLimiteArmazenamento(dir, Number.MAX_SAFE_INTEGER);
    if (!varredura.ok) return { ok: false, motivo: varredura.motivo };
    let lock: ReturnType<typeof adquirirLock>;
    try {
      lock = adquirirLock(dir, execucaoId);
    } catch {
      return { ok: false, motivo: "THREAD_DESCONHECIDO" };
    }
    if (!lock.ok && lock.motivo === "LOCK_ORFAO") {
      const recuperado = recuperarLockOrfao(dir, execucaoId);
      if (!recuperado.ok) return recuperado;
      try {
        lock = adquirirLock(dir, execucaoId);
      } catch {
        return { ok: false, motivo: "THREAD_DESCONHECIDO" };
      }
    }
    if (!lock.ok) return { ok: false, motivo: lock.motivo };
    let banco: BancoControlador | null = null;
    try {
      banco = new BancoControlador(arquivosRuntime(dir).controlador);
      if (banco.metaCorrupta()) return { ok: false, motivo: "ESTADO_CORRUPTO" };
      const meta = banco.lerMeta();
      if (!meta) return { ok: false, motivo: banco.temMeta() ? "ESTADO_CORRUPTO" : "ESTADO_AUSENTE" };
      if (meta.execucaoId !== execucaoId || meta.threadId !== execucaoId) {
        return { ok: false, motivo: "ESTADO_CORRUPTO" };
      }
      if (meta.versaoEstado !== VERSAO_ESTADO) return { ok: false, motivo: "VERSAO_DESCONHECIDA" };
      if (banco.temPassoReservado() || meta.status === "INDETERMINADA") {
        return { ok: false, motivo: "RECONCILIACAO_INCERTA" };
      }
      if (meta.status === "ATIVA") return { ok: false, motivo: "EXECUCAO_ATIVA" };
      if (meta.status === "AGUARDANDO_HUMANO") return { ok: false, motivo: "AGUARDANDO_HUMANO" };
      if (meta.status !== "TERMINADA") return { ok: false, motivo: "ESTADO_CORRUPTO" };
      if (meta.referenciaAceite || meta.referenciaIncidente) {
        return { ok: false, motivo: "EVIDENCIA_REFERENCIADA" };
      }
      if (meta.terminoEm === null || !Number.isFinite(meta.terminoEm) || agora() - meta.terminoEm < RETENCAO_MS) {
        return { ok: false, motivo: "RETENCAO_VIGENTE" };
      }
      const idade = agora() - meta.terminoEm;
      if (!journalIntegro(banco)) return { ok: false, motivo: "ESTADO_CORRUPTO" };
      const lido = banco.lerEstado();
      if (!lido || "corrupto" in lido) return { ok: false, motivo: "ESTADO_CORRUPTO" };
      const estadoOk = validarEstadoDuravel(lido.json);
      if (!estadoOk.ok) return { ok: false, motivo: estadoOk.motivo };
      if (!journalCoerente(banco, meta, estadoOk.valor)) {
        return { ok: false, motivo: "ESTADO_CORRUPTO" };
      }
      const hitlDb = banco.lerHitl();
      if (!hitlTerminalCoerente(estadoOk.valor.hitlPendente, hitlDb)) {
        return { ok: false, motivo: "ESTADO_CORRUPTO" };
      }
      const retomandoExpurgo = temTombstoneRaiz(raiz, execucaoId);
      if (!retomandoExpurgo && !existsSync(arquivosRuntime(dir).checkpoints)) {
        return { ok: false, motivo: "ESTADO_CORRUPTO" };
      }
      if (!retomandoExpurgo) {
        const depsLimpeza = await criarDependenciasComunicacao();
        depsLimpeza.hitlHabilitado = true;
        depsLimpeza.execucaoId = execucaoId;
        restaurarDependencias(depsLimpeza, estadoOk.valor);
        let saverLimpeza: SqliteSaver | null = null;
        try {
          saverLimpeza = SqliteSaver.fromConnString(arquivosRuntime(dir).checkpoints);
          saverLimpeza.db.pragma("busy_timeout = 5000");
          const appLimpeza = montarGrafoPersistente(depsLimpeza, depsLimpeza.cenario).compile({
            checkpointer: saverLimpeza,
          });
          const snapLimpeza = await appLimpeza.getState({ configurable: { thread_id: execucaoId } });
          if (!snapLimpeza?.config?.configurable?.checkpoint_id) {
            return { ok: false, motivo: "ESTADO_CORRUPTO" };
          }
          if (!checkpointTerminal(snapLimpeza, execucaoId)) {
            return { ok: false, motivo: "ESTADO_CORRUPTO" };
          }
        } catch {
          return { ok: false, motivo: "ESTADO_CORRUPTO" };
        } finally {
          try {
            saverLimpeza?.db.close();
          } catch {
            /* checkpoint já fechado */
          }
        }
      }
      banco.auditar(agora(), `limpeza execucao=${execucaoId} status=${meta.status}`);
      banco.fechar();
      banco = null;
      if (!retomandoExpurgo) {
        const tombs = bancoTombstone(raiz);
        tombs.gravarTombstone(execucaoId, agora(), "RETENCAO");
        tombs.auditar(agora(), `tombstone execucao=${execucaoId}`);
        tombs.fechar();
      }
      if (opcoes.falhaInjetada === "limpeza-apos-tombstone") {
        process.exit(9);
      }
      if (existsSync(arquivosRuntime(dir).checkpoints)) {
        const saver = SqliteSaver.fromConnString(arquivosRuntime(dir).checkpoints);
        await saver.deleteThread(execucaoId);
        saver.db.close();
      }
      if (opcoes.falhaInjetada === "limpeza-apos-checkpoint") {
        process.exit(9);
      }
      if (!caminhoDentroDaRaiz(raiz, dir) || dir === raiz) {
        return { ok: false, motivo: "CAMINHO_FORA_DA_RAIZ" };
      }
      if (idade < RETENCAO_METADADOS_MS) {
        const metaPath = join(dir, "metadados.json");
        if (existsSync(metaPath)) {
          try {
            if (lstatSync(metaPath).isSymbolicLink()) return { ok: false, motivo: "CAMINHO_LINK" };
          } catch {
            return { ok: false, motivo: "ESTADO_CORRUPTO" };
          }
        }
        const tmpMeta = `${metaPath}.${process.pid}.tmp`;
        writeFileSync(tmpMeta, JSON.stringify(metadadosRedigidos(meta)));
        renameSync(tmpMeta, metaPath);
        if (opcoes.falhaInjetada === "limpeza-apos-metadados") {
          process.exit(9);
        }
        for (const nome of readdirSync(dir)) {
          if (nome === "metadados.json") continue;
          rmSync(join(dir, nome), { recursive: true, force: true });
        }
        return { ok: true };
      }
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
      if (existsSync(dir)) liberarLock(dir, execucaoId, lock.token);
    }
  } finally {
    liberarGuarda(dirGuardas(raiz), execucaoId, guarda.token);
  }
}
