import { randomUUID } from "node:crypto";
import { aceitarResposta, chaveResposta, envelopeSemComando, referenciasPermitidas } from "../contrato/politica.ts";
import { RegistroReplayMock } from "../contrato/politica.ts";
import type { EnvelopeSolicitacao } from "../contrato/esquemas.ts";
import {
  autoridadePreservada,
  ctConfereCanonico,
  envelopeConfereRota,
  evidenciasComHash,
  requisitoPresente,
  saldoCanonico,
  saldoCompativel,
  type CtMontadoCanonico,
  type RotaEnvelope,
} from "../comunicacao/autoridade.ts";
import {
  validarCenario,
  type CenarioComunicacao,
} from "../comunicacao/cenario.ts";
import { criarExecutoresMock, type PapelMock } from "../efeitos/executores-mock.ts";
import { obterPonte } from "../ponte/index.ts";
import type { EstadoBloco } from "../ponte/tipos.ts";
import { ponteirosDe } from "./estado.ts";
import type { EstadoComunicacaoTipo } from "./estado-comunicacao.ts";

export type HitlPendente = {
  execucaoId: string;
  threadId: string;
  revisao: string;
  ctId: string | null;
  nonce: string;
  pergunta: string;
  opcoes: string[];
  consumido: boolean;
  decisao: unknown;
};

export type TransicaoPasso = {
  parar: boolean;
  motivo: string | null;
  destino: string | null;
  fase: string;
  proxima: string;
  fim: boolean;
};

export type ConfirmacaoPasso = {
  payload: unknown;
  transicao: TransicaoPasso;
};

export type PassoDuravel = {
  status: "RESERVADO" | "CONFIRMADO";
  payload: unknown;
};

export type FalhaInjetada =
  | "depois-reserva"
  | "depois-efeito"
  | "depois-efeito-2"
  | "depois-ct"
  | "depois-pos"
  | "depois-verificacao"
  | "hitl-emissao-antes-checkpoint"
  | "hitl-emissao-depois-checkpoint"
  | "hitl-consumo-antes-checkpoint"
  | "limpeza-apos-tombstone"
  | "limpeza-apos-checkpoint"
  | "limpeza-apos-metadados"
  | null;

export type DependenciasComunicacao = {
  replay: RegistroReplayMock;
  orcamento: EstadoBloco;
  invocacoesMock: number;
  cenario: CenarioComunicacao | null;
  configCongelada: boolean;
  sessoesPorPapel: { DEV: number; CONSELHO: number; DIAGNOSTICO: number };
  ctMontado: unknown;
  envelopeOriginal: EnvelopeSolicitacao | null;
  executores: ReturnType<typeof criarExecutoresMock> | null;
  seqEmitida: number;
  hitlHabilitado: boolean;
  hitlPendente: HitlPendente | null;
  execucaoId: string | null;
  persistir: (() => void) | null;
  lerPasso: ((chave: string) => PassoDuravel | null) | null;
  reservarPasso: ((chave: string) => { ok: true } | { ok: false; motivo: string }) | null;
  confirmarPasso: ((chave: string, payload: unknown) => void) | null;
  cancelarPasso: ((chave: string) => void) | null;
  ctsRegistrados: string[];
  confirmacoesPasso: number;
  falhaInjetada: FalhaInjetada;
};

const MS_MOCK = 1_000;

export async function criarDependenciasComunicacao(): Promise<DependenciasComunicacao> {
  const ponte = await obterPonte();
  const config = ponte.antiLoop.congelarConfig({});
  if (!config) {
    throw new Error("CONFIG_INVALIDA");
  }
  return {
    replay: new RegistroReplayMock(),
    orcamento: ponte.antiLoop.novoBloco(config),
    invocacoesMock: 0,
    cenario: null,
    configCongelada: true,
    sessoesPorPapel: { DEV: 0, CONSELHO: 0, DIAGNOSTICO: 0 },
    ctMontado: null,
    envelopeOriginal: null,
    executores: null,
    seqEmitida: 0,
    hitlHabilitado: false,
    hitlPendente: null,
    execucaoId: null,
    persistir: null,
    lerPasso: null,
    reservarPasso: null,
    confirmarPasso: null,
    cancelarPasso: null,
    ctsRegistrados: [],
    confirmacoesPasso: 0,
    falhaInjetada: null,
  };
}

function talvezCrash(deps: DependenciasComunicacao, ponto: FalhaInjetada): void {
  if (deps.falhaInjetada === ponto) process.exit(9);
}

function lerConfirmacao(payload: unknown): ConfirmacaoPasso | null {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return null;
  const o = payload as Record<string, unknown>;
  if (!o.transicao || typeof o.transicao !== "object" || Array.isArray(o.transicao)) return null;
  const t = o.transicao as Record<string, unknown>;
  if (
    typeof t.parar !== "boolean" ||
    !(t.motivo === null || typeof t.motivo === "string") ||
    !(t.destino === null || typeof t.destino === "string") ||
    typeof t.fase !== "string" ||
    typeof t.proxima !== "string" ||
    typeof t.fim !== "boolean"
  ) {
    return null;
  }
  return {
    payload: o.payload,
    transicao: {
      parar: t.parar,
      motivo: t.motivo as string | null,
      destino: t.destino as string | null,
      fase: t.fase,
      proxima: t.proxima,
      fim: t.fim,
    },
  };
}

function cancelarReserva(deps: DependenciasComunicacao, chave: string): void {
  deps.cancelarPasso?.(chave);
  persistirDeps(deps);
}

function confirmarTransicao(
  deps: DependenciasComunicacao,
  chave: string,
  payload: unknown,
  transicao: TransicaoPasso,
): void {
  deps.confirmarPasso?.(chave, { payload, transicao } satisfies ConfirmacaoPasso);
  deps.confirmacoesPasso += 1;
  persistirDeps(deps);
  if (deps.falhaInjetada === "depois-efeito") process.exit(9);
  if (deps.falhaInjetada === "depois-efeito-2" && deps.confirmacoesPasso >= 2) process.exit(9);
}

function persistirDeps(deps: DependenciasComunicacao): void {
  deps.persistir?.();
}

async function registrarCtIdempotente(
  deps: DependenciasComunicacao,
  ticket: string,
  chave: string,
): Promise<{ acao: string; motivo?: string; destino?: string }> {
  if (deps.ctsRegistrados.includes(chave)) return { acao: "SEGUIR" };
  const ponte = await obterPonte();
  const ct = ponte.antiLoop.registrarCt(deps.orcamento, ticket);
  if (ct.acao === "PARAR") return ct;
  deps.ctsRegistrados.push(chave);
  persistirDeps(deps);
  talvezCrash(deps, "depois-ct");
  return ct;
}

function chavePasso(papel: string, env: EnvelopeSolicitacao): string {
  return `${papel}::${env.solicitacaoId}::${env.sequencia}`;
}

function lerSaidaControle(payload: unknown): Partial<EstadoComunicacaoTipo> | null {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return null;
  const o = payload as Record<string, unknown>;
  if (o.controle !== true || !o.saida || typeof o.saida !== "object" || Array.isArray(o.saida)) {
    return null;
  }
  return o.saida as Partial<EstadoComunicacaoTipo>;
}

async function comPassoControle(
  deps: DependenciasComunicacao,
  chave: string,
  ponto: FalhaInjetada,
  estado: EstadoComunicacaoTipo,
  fn: () => Promise<Partial<EstadoComunicacaoTipo>>,
): Promise<Partial<EstadoComunicacaoTipo>> {
  const passo = deps.lerPasso?.(chave) ?? null;
  if (passo?.status === "CONFIRMADO") {
    const saida = lerSaidaControle(passo.payload);
    if (!saida) return parar(estado, "ESTADO_CORRUPTO");
    return saida;
  }
  if (passo?.status === "RESERVADO") {
    return parar(estado, "EFEITO_INDETERMINADO", "OPERADOR");
  }
  if (deps.reservarPasso) {
    const reserva = deps.reservarPasso(chave);
    if (!reserva.ok) return parar(estado, reserva.motivo, "OPERADOR");
    persistirDeps(deps);
  }
  const saida = await fn();
  if (deps.confirmarPasso) {
    deps.confirmarPasso(chave, { controle: true, saida });
    persistirDeps(deps);
    if (ponto) talvezCrash(deps, ponto);
  }
  return saida;
}

function resultadoExigeHitl(estado: EstadoComunicacaoTipo): "QUESTAO_L3" | "ACEITE_PENDENTE" | null {
  const r = estado.resultadoDev;
  if (!r || typeof r !== "object") return null;
  const resultado = (r as { resultado?: unknown }).resultado;
  if (resultado === "QUESTAO_L3" || resultado === "ACEITE_PENDENTE") return resultado;
  return null;
}

export function emissaoHitlPosReconciliavel(
  estado: EstadoComunicacaoTipo,
  deps: DependenciasComunicacao,
  chaveReservada: string,
): boolean {
  if (!deps.hitlHabilitado || !deps.execucaoId) return false;
  const hitl = deps.hitlPendente;
  if (!hitl || hitl.consumido) return false;
  if (!resultadoExigeHitl(estado)) return false;
  const env = estado.envelope;
  if (!env) return false;
  if (chaveReservada !== chavePasso("POS", env)) return false;
  if (hitl.execucaoId !== deps.execucaoId || hitl.threadId !== deps.execucaoId) return false;
  if (hitl.revisao !== env.fingerprint) return false;
  if (hitl.ctId !== (env.ct?.id ?? null)) return false;
  if (typeof hitl.nonce !== "string" || hitl.nonce.length === 0) return false;
  if (typeof hitl.pergunta !== "string" || hitl.pergunta.length === 0) return false;
  if (!Array.isArray(hitl.opcoes) || hitl.opcoes.length === 0) return false;
  if (hitl.decisao !== null && hitl.decisao !== undefined) return false;
  return true;
}

function encaminharPresidente(
  estado: EstadoComunicacaoTipo,
  deps: DependenciasComunicacao,
  motivo: string,
  extra: Partial<EstadoComunicacaoTipo> = {},
): Partial<EstadoComunicacaoTipo> {
  if (!deps.hitlHabilitado) {
    return parar(estado, motivo, "PRESIDENTE", extra);
  }
  if (deps.hitlPendente && !deps.hitlPendente.consumido) {
    return {
      fase: "AGUARDANDO_HUMANO",
      proxima: "HITL",
      motivoParada: estado.motivoParada ?? motivo,
      destinoParada: "PRESIDENTE",
      fim: false,
      conclusaoReal: false,
      ...extra,
    };
  }
  const env = estado.envelope ?? deps.envelopeOriginal;
  const cenario = deps.cenario;
  const pergunta =
    cenario?.gatilho.tipo === "DUVIDA"
      ? cenario.gatilho.duvida.texto
      : (env?.objetivo ?? "decisao humana ficticia");
  const opcoes =
    cenario?.gatilho.tipo === "DUVIDA"
      ? cenario.gatilho.duvida.opcoes
      : ["aprovar", "recusar"];
  const nonce = randomUUID();
  deps.hitlPendente = {
    execucaoId: deps.execucaoId ?? "",
    threadId: deps.execucaoId ?? "",
    revisao: env?.fingerprint ?? "",
    ctId: env?.ct?.id ?? null,
    nonce,
    pergunta,
    opcoes,
    consumido: false,
    decisao: null,
  };
  persistirDeps(deps);
  talvezCrash(deps, "hitl-emissao-antes-checkpoint");
  return {
    fase: "AGUARDANDO_HUMANO",
    proxima: "HITL",
    motivoParada: motivo,
    destinoParada: "PRESIDENTE",
    fim: false,
    conclusaoReal: false,
    decisoes: [
      ...estado.decisoes,
      { origem: "CONTROLADOR", acao: "HITL", motivo },
    ],
    ...extra,
  };
}

function slugId(prefixo: string, n: number): string {
  return `${prefixo}${n}`.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 128);
}

function saldoReal(deps: DependenciasComunicacao, ticket: string): number {
  return saldoCanonico(deps.orcamento, ticket);
}

function reemitirEnvelope(
  deps: DependenciasComunicacao,
  atual: EnvelopeSolicitacao,
  papel: EnvelopeSolicitacao["destino"],
): EnvelopeSolicitacao {
  deps.seqEmitida += 1;
  const n = deps.seqEmitida;
  const proximo: EnvelopeSolicitacao = {
    ...atual,
    sessaoId: slugId("ses-", n),
    solicitacaoId: slugId("sol-", n),
    sequencia: atual.sequencia + 1,
    destino: papel,
    origem: papel === "CONSELHO" ? "DEV" : atual.origem,
    saldo: saldoReal(deps, atual.ticket),
  };
  const emitido = deps.replay.emitir(proximo.solicitacaoId);
  if (!emitido.ok) {
    throw new Error("REPLAY_ID_DUPLICADO");
  }
  const aceito = deps.replay.aceitarEntrada(proximo.solicitacaoId);
  if (!aceito.ok) {
    throw new Error(aceito.motivo);
  }
  return proximo;
}

function comoMontado(bruto: unknown): CtMontadoCanonico | null {
  if (!bruto || typeof bruto !== "object" || Array.isArray(bruto)) return null;
  const o = bruto as Record<string, unknown>;
  const req = o.requisito;
  if (typeof o.pergunta !== "string" || !Array.isArray(o.opcoes) || !req || typeof req !== "object") {
    return null;
  }
  const r = req as Record<string, unknown>;
  if (typeof r.id !== "string" || typeof r.caminho !== "string") return null;
  return {
    pergunta: o.pergunta,
    opcoes: o.opcoes.map(String),
    requisito: { id: r.id, caminho: r.caminho },
  };
}

function parar(
  estado: EstadoComunicacaoTipo,
  motivo: string,
  destino: string | null = null,
  extra: Partial<EstadoComunicacaoTipo> = {},
): Partial<EstadoComunicacaoTipo> {
  return {
    fase: "PARADA",
    motivoParada: motivo,
    destinoParada: destino,
    proxima: "PARADA",
    fim: true,
    conclusaoReal: false,
    decisoes: [
      ...estado.decisoes,
      { origem: "CONTROLADOR", acao: "PARAR", motivo },
    ],
    ...extra,
  };
}

async function garantirConfig(
  deps: DependenciasComunicacao,
  limites: Record<string, number> | undefined,
): Promise<{ ok: true } | { ok: false; motivo: string }> {
  if (!limites) return { ok: true };
  if (deps.orcamento.sessoes > 0 || deps.orcamento.tickets.length > 0) {
    return { ok: true };
  }
  const ponte = await obterPonte();
  const config = ponte.antiLoop.congelarConfig(limites);
  if (!config) return { ok: false, motivo: "CONFIG_INVALIDA" };
  deps.orcamento = ponte.antiLoop.novoBloco(config);
  deps.configCongelada = true;
  return { ok: true };
}

export async function noPreflightComunicacao(
  estado: EstadoComunicacaoTipo,
  deps: DependenciasComunicacao,
  bruto: unknown,
): Promise<Partial<EstadoComunicacaoTipo>> {
  const v = validarCenario(bruto);
  if (!v.ok) return parar(estado, v.motivo);
  const cenario = v.valor;
  return comPassoControle(
    deps,
    chavePasso("PREFLIGHT", cenario.envelope),
    null,
    estado,
    () => executarPreflight(estado, deps, cenario),
  );
}

async function executarPreflight(
  estado: EstadoComunicacaoTipo,
  deps: DependenciasComunicacao,
  cenario: NonNullable<DependenciasComunicacao["cenario"]>,
): Promise<Partial<EstadoComunicacaoTipo>> {
  deps.cenario = cenario;
  deps.ctMontado = null;
  deps.envelopeOriginal = cenario.envelope;
  deps.executores = criarExecutoresMock(cenario.roteiro);
  deps.seqEmitida = 0;

  const cfg = await garantirConfig(deps, cenario.limites);
  if (!cfg.ok) return parar(estado, cfg.motivo);

  const cmd = envelopeSemComando(cenario.envelope);
  if (!cmd.ok) return parar(estado, cmd.motivo);
  const refs = referenciasPermitidas(cenario.envelope.referencias);
  if (!refs.ok) return parar(estado, refs.motivo);
  const req = requisitoPresente(cenario.envelope);
  if (!req.ok) return parar(estado, req.motivo);

  const saldo = saldoCompativel(cenario.envelope, saldoReal(deps, cenario.envelope.ticket));
  if (!saldo.ok) return parar(estado, saldo.motivo);

  const emitido = deps.replay.emitir(cenario.envelope.solicitacaoId);
  if (!emitido.ok) return parar(estado, "REPLAY_REJEITADO");
  const aceito = deps.replay.aceitarEntrada(cenario.envelope.solicitacaoId);
  if (!aceito.ok) return parar(estado, aceito.motivo);

  return {
    envelope: { ...cenario.envelope, saldo: saldoReal(deps, cenario.envelope.ticket) },
    ponteiros: ponteirosDe(cenario.envelope),
    fase: "CLASSIFICAR",
    proxima: "CLASSIFICAR",
    motivoParada: null,
    destinoParada: null,
    executor: "falso",
    conclusaoReal: false,
  };
}

export async function noClassificar(
  estado: EstadoComunicacaoTipo,
  deps: DependenciasComunicacao,
): Promise<Partial<EstadoComunicacaoTipo>> {
  const cenario = deps.cenario;
  if (!cenario || !estado.envelope) return parar(estado, "ESTADO_AUSENTE");
  const ponte = await obterPonte();
  const gatilho = cenario.gatilho;

  if (gatilho.tipo === "DUVIDA") {
    if (!ponte.roteamento.duvidaBemFormada(gatilho.duvida)) {
      return parar(estado, "DUVIDA_MALFORMADA");
    }
    const classif = ponte.roteamento.classificarDuvida({
      ticket: cenario.ticketTexto,
      duvida: gatilho.duvida,
    });
    const rota = {
      saida: String(classif.saida ?? classif.acao ?? ""),
      acao: String(classif.acao ?? classif.saida ?? ""),
      ...(typeof classif.motivo === "string" ? { motivo: classif.motivo } : {}),
      ...(typeof classif.destino === "string" ? { destino: classif.destino } : {}),
      abreCt: classif.abreCt === true,
      ...(typeof classif.dono === "string" ? { dono: classif.dono } : {}),
    };
    if (classif.saida === "ESTEIRA_VIGENTE") {
      return parar(estado, "ESTEIRA_VIGENTE", null, { rota });
    }
    if (classif.saida === "PARAR" || classif.acao === "PARAR") {
      const destinoHumano =
        classif.destino === "PRESIDENTE" || classif.saida === "PRESIDENTE";
      if (destinoHumano) {
        const classeOk =
          cenario.envelope.classe === "L3" || cenario.envelope.classe === "ACEITE";
        if (!classeOk) return parar(estado, "CLASSE_DIVERGENTE", "PRESIDENTE", { rota });
        return encaminharPresidente(
          estado,
          deps,
          String(classif.motivo ?? "DUVIDA_INVALIDA"),
          { rota },
        );
      }
      return parar(
        estado,
        String(classif.motivo ?? "DUVIDA_INVALIDA"),
        classif.destino ?? null,
        { rota },
      );
    }
    if (classif.saida === "DECIDIR_NO_TICKET") {
      const papel = envelopeConfereRota(cenario.envelope, {
        origem: "DEV",
        destino: "DEV",
        classes: ["TECNICA", "GOVERNANCA"],
        exigeCt: false,
      });
      if (!papel.ok) return parar(estado, papel.motivo, null, { rota });
      return {
        fase: "DEV",
        proxima: "DEV",
        rota,
        decisoes: [...estado.decisoes, { origem: "CLASSIFICAR", acao: "DECIDIR_NO_TICKET" }],
      };
    }
    if (classif.saida === "CT_CURTO") {
      const papel = envelopeConfereRota(cenario.envelope, {
        origem: "DEV",
        destino: "CONSELHO",
        classes: ["GOVERNANCA"],
        exigeCt: true,
      });
      if (!papel.ok) return parar(estado, papel.motivo, null, { rota });
      const montado = ponte.roteamento.montarCtCurto({
        ticket: cenario.envelope.ticket,
        pergunta: gatilho.duvida.texto,
        opcoes: gatilho.duvida.opcoes,
        requisito: gatilho.duvida.requisito,
        dono: classif.dono ?? "diretor-produto",
        areasAfetadas: [],
        criaPadrao: false,
        pareceresValidos: [],
      }) as { acao?: string; motivo?: string };
      if (montado.acao === "PARAR") {
        return parar(estado, montado.motivo ?? "CT_INVALIDO", null, { rota });
      }
      const canon = comoMontado(montado);
      if (!canon) return parar(estado, "CT_INVALIDO", null, { rota });
      const ctOk = ctConfereCanonico(cenario.envelope.ct, canon);
      if (!ctOk.ok) return parar(estado, ctOk.motivo, null, { rota });
      const ct = await registrarCtIdempotente(
        deps,
        cenario.envelope.ticket,
        `${cenario.envelope.ticket}::${cenario.envelope.solicitacaoId}::${cenario.envelope.sequencia}`,
      );
      if (ct.acao === "PARAR") {
        return parar(estado, ct.motivo ?? "LIMITE_CT", ct.destino ?? "OPERADOR", { rota });
      }
      deps.ctMontado = montado;
      return {
        fase: "CONSELHO",
        proxima: "CONSELHO",
        rota,
        decisoes: [...estado.decisoes, { origem: "CLASSIFICAR", acao: "CT_CURTO" }],
      };
    }
    if (classif.saida === "DIAGNOSTICO_TECNICO") {
      const papel = envelopeConfereRota(cenario.envelope, {
        origem: "DEV",
        destino: "DEV",
        classes: ["TECNICA"],
        exigeCt: false,
      });
      if (!papel.ok) return parar(estado, papel.motivo, null, { rota });
      return {
        fase: "DIAGNOSTICO",
        proxima: "DIAGNOSTICO",
        rota,
        decisoes: [...estado.decisoes, { origem: "CLASSIFICAR", acao: "DIAGNOSTICO_TECNICO" }],
      };
    }
    return parar(estado, "CLASSIFICACAO_INCONCLUSIVA", null, { rota });
  }

  const roteado = ponte.roteamento.rotearEvento(gatilho.evento);
  const rota = {
    acao: String(roteado.acao),
    saida: String(roteado.acao),
    ...(roteado.motivo ? { motivo: roteado.motivo } : {}),
    ...(roteado.destino ? { destino: roteado.destino } : {}),
  };
  if (roteado.acao === "PARAR") {
    const destino =
      roteado.destino ??
      (roteado.motivo === "DECISAO_HUMANA" || roteado.motivo === "CRITERIO_EM_EXECUCAO"
        ? "PRESIDENTE"
        : null);
    if (gatilho.evento.tipo === "SEGURANCA" && cenario.envelope.classe !== "SEGURANCA") {
      return parar(estado, "CLASSE_DIVERGENTE", destino, { rota });
    }
    if (
      (gatilho.evento.tipo === "L3" || gatilho.evento.tipo === "ACEITE") &&
      cenario.envelope.classe !== "L3" &&
      cenario.envelope.classe !== "ACEITE"
    ) {
      return parar(estado, "CLASSE_DIVERGENTE", "PRESIDENTE", { rota });
    }
    if (destino === "PRESIDENTE") {
      return encaminharPresidente(estado, deps, roteado.motivo ?? "ROTEAMENTO_PARAR", { rota });
    }
    return parar(estado, roteado.motivo ?? "ROTEAMENTO_PARAR", destino, { rota });
  }
  const conferir = (rotaEnv: RotaEnvelope) => envelopeConfereRota(cenario.envelope, rotaEnv);

  if (roteado.acao === "DESENVOLVIMENTO") {
    const papel = conferir({
      origem: "DEV",
      destino: "DEV",
      classes: ["TECNICA"],
      exigeCt: false,
    });
    if (!papel.ok) return parar(estado, papel.motivo, null, { rota });
    return {
      fase: "DEV",
      proxima: "DEV",
      rota,
      decisoes: [...estado.decisoes, { origem: "CLASSIFICAR", acao: "DESENVOLVIMENTO" }],
    };
  }
  if (roteado.acao === "DIAGNOSTICO_LOCAL") {
    const papel = conferir({
      origem: "DEV",
      destino: "DEV",
      classes: ["AMBIENTE"],
      exigeCt: false,
    });
    if (!papel.ok) return parar(estado, papel.motivo, null, { rota });
    return {
      fase: "DIAGNOSTICO",
      proxima: "DIAGNOSTICO",
      rota,
      decisoes: [...estado.decisoes, { origem: "CLASSIFICAR", acao: "DIAGNOSTICO_LOCAL" }],
    };
  }
  if (roteado.acao === "CONSELHO") {
    const papel = conferir({
      origem: "DEV",
      destino: "CONSELHO",
      classes: ["GOVERNANCA"],
      exigeCt: true,
    });
    if (!papel.ok) return parar(estado, papel.motivo, null, { rota });
    const conferido = await conferirCtEvento(cenario, ponte);
    if (!conferido.ok) return parar(estado, conferido.motivo, null, { rota });
    const ct = await registrarCtIdempotente(
      deps,
      cenario.envelope.ticket,
      `${cenario.envelope.ticket}::${cenario.envelope.solicitacaoId}::${cenario.envelope.sequencia}`,
    );
    if (ct.acao === "PARAR") {
      return parar(estado, ct.motivo ?? "LIMITE_CT", ct.destino ?? "OPERADOR", { rota });
    }
    deps.ctMontado = conferido.montado;
    return {
      fase: "CONSELHO",
      proxima: "CONSELHO",
      rota,
      decisoes: [...estado.decisoes, { origem: "CLASSIFICAR", acao: "CONSELHO" }],
    };
  }
  if (roteado.acao === "VERIFICACAO_INDEPENDENTE") {
    const papel = conferir({
      origem: "DEV",
      destino: "DEV",
      classes: ["TECNICA"],
      exigeCt: false,
    });
    if (!papel.ok) return parar(estado, papel.motivo, null, { rota });
    return {
      fase: "DEV",
      proxima: "DEV",
      rota,
      decisoes: [
        ...estado.decisoes,
        { origem: "CLASSIFICAR", acao: "VERIFICACAO_INDEPENDENTE" },
      ],
    };
  }
  if (roteado.acao === "CT_CURTO") {
    const papel = conferir({
      origem: "DEV",
      destino: "CONSELHO",
      classes: ["GOVERNANCA"],
      exigeCt: true,
    });
    if (!papel.ok) return parar(estado, papel.motivo, null, { rota });
    const conferido = await conferirCtEvento(cenario, ponte);
    if (!conferido.ok) return parar(estado, conferido.motivo, null, { rota });
    const ct = await registrarCtIdempotente(
      deps,
      cenario.envelope.ticket,
      `${cenario.envelope.ticket}::${cenario.envelope.solicitacaoId}::${cenario.envelope.sequencia}`,
    );
    if (ct.acao === "PARAR") {
      return parar(estado, ct.motivo ?? "LIMITE_CT", ct.destino ?? "OPERADOR", { rota });
    }
    deps.ctMontado = conferido.montado;
    return {
      fase: "CONSELHO",
      proxima: "CONSELHO",
      rota,
      decisoes: [...estado.decisoes, { origem: "CLASSIFICAR", acao: "CT_CURTO" }],
    };
  }
  return parar(estado, "EVENTO_DESCONHECIDO", null, { rota });
}

async function conferirCtEvento(
  cenario: CenarioComunicacao,
  ponte: Awaited<ReturnType<typeof obterPonte>>,
): Promise<{ ok: true; montado: unknown } | { ok: false; motivo: string }> {
  const ref = cenario.envelope.referencias.find((r) => r.requisitoId);
  if (!ref?.requisitoId) return { ok: false, motivo: "REQUISITO_AUSENTE" };
  const montado = ponte.roteamento.montarCtCurto({
    ticket: cenario.envelope.ticket,
    pergunta: cenario.envelope.objetivo,
    opcoes: ["seguir regra vigente", "pedir esclarecimento"],
    requisito: { id: ref.requisitoId, caminho: ref.caminho, linhas: [1, 20] },
    dono: "diretor-produto",
    areasAfetadas: [],
    criaPadrao: false,
    pareceresValidos: [],
  }) as { acao?: string; motivo?: string };
  if (montado.acao === "PARAR") return { ok: false, motivo: montado.motivo ?? "CT_INVALIDO" };
  const canon = comoMontado(montado);
  if (!canon) return { ok: false, motivo: "CT_INVALIDO" };
  const ctOk = ctConfereCanonico(cenario.envelope.ct, canon);
  if (!ctOk.ok) return ctOk;
  return { ok: true, montado };
}

async function invocarPapel(
  estado: EstadoComunicacaoTipo,
  deps: DependenciasComunicacao,
  papel: PapelMock,
  papelOrcamento: "DEV" | "CONSELHO" | "DIAGNOSTICO",
): Promise<Partial<EstadoComunicacaoTipo>> {
  const cenario = deps.cenario;
  const env = estado.envelope;
  if (!cenario || !env) return parar(estado, "ESTADO_AUSENTE");
  const chave = chavePasso(papel, env);
  const passo = deps.lerPasso?.(chave) ?? null;
  if (passo?.status === "CONFIRMADO") {
    const conf = lerConfirmacao(passo.payload);
    if (!conf) return parar(estado, "ESTADO_CORRUPTO");
    if (conf.transicao.parar) {
      return parar(
        estado,
        conf.transicao.motivo ?? "ORCAMENTO",
        conf.transicao.destino,
        {
          resultadoDev: conf.payload,
          decisoes: [...estado.decisoes, { origem: papel, acao: "EXECUTOR_FALSO" }],
        },
      );
    }
    return {
      resultadoDev: conf.payload,
      executor: "falso",
      decisoes: [...estado.decisoes, { origem: papel, acao: "EXECUTOR_FALSO" }],
      proxima: conf.transicao.proxima,
      fase: conf.transicao.fase,
    };
  }
  if (passo?.status === "RESERVADO") {
    return parar(estado, "EFEITO_INDETERMINADO", "OPERADOR");
  }

  if (deps.reservarPasso) {
    const reserva = deps.reservarPasso(chave);
    if (!reserva.ok) return parar(estado, reserva.motivo, "OPERADOR");
    persistirDeps(deps);
    if (deps.falhaInjetada === "depois-reserva") {
      process.exit(9);
    }
  }

  const ponte = await obterPonte();
  const inicio = ponte.antiLoop.iniciarSessao(deps.orcamento, {
    ticket: env.ticket,
    papel: papelOrcamento,
  });
  if (inicio.acao === "PARAR") {
    cancelarReserva(deps, chave);
    return parar(estado, inicio.motivo ?? "LIMITE", inicio.destino ?? "OPERADOR");
  }
  deps.sessoesPorPapel[papelOrcamento] += 1;
  persistirDeps(deps);

  const exec = deps.executores ?? criarExecutoresMock(cenario.roteiro);
  deps.executores = exec;
  deps.invocacoesMock += 1;
  const original = deps.envelopeOriginal ?? env;
  const bruto = exec.invocar(papel, env, original);
  const transicaoParar = (motivo: string, destino: string | null = null): TransicaoPasso => ({
    parar: true,
    motivo,
    destino,
    fase: "PARADA",
    proxima: "PARADA",
    fim: true,
  });
  if (bruto && typeof bruto === "object" && "__ausente" in (bruto as object)) {
    confirmarTransicao(deps, chave, bruto, transicaoParar("ROTEIRO_AUSENTE"));
    return parar(estado, "ROTEIRO_AUSENTE");
  }

  const aut = autoridadePreservada(bruto);
  if (!aut.ok) {
    confirmarTransicao(deps, chave, bruto, transicaoParar(aut.motivo));
    return parar(estado, aut.motivo);
  }

  const aceita = aceitarResposta(env, bruto);
  if (!aceita.ok) {
    confirmarTransicao(deps, chave, bruto, transicaoParar(aceita.motivo));
    return parar(estado, aceita.motivo);
  }
  const consumo = deps.replay.aceitarResposta(chaveResposta(aceita.valor));
  if (!consumo.ok) {
    confirmarTransicao(deps, chave, aceita.valor, transicaoParar(consumo.motivo));
    return parar(estado, consumo.motivo);
  }
  const falhas = cenario.falhas ?? [];
  const registro = ponte.antiLoop.registrarSessao(deps.orcamento, {
    ticket: env.ticket,
    papel: papelOrcamento,
    ms: MS_MOCK,
    evidencia: { falhas },
    semEvidencia: papelOrcamento !== "DEV",
  });
  persistirDeps(deps);
  if (registro.acao === "PARAR") {
    confirmarTransicao(
      deps,
      chave,
      aceita.valor,
      transicaoParar(registro.motivo ?? "ORCAMENTO", registro.destino ?? "OPERADOR"),
    );
    return parar(estado, registro.motivo ?? "ORCAMENTO", registro.destino ?? "OPERADOR", {
      resultadoDev: aceita.valor,
      decisoes: [
        ...estado.decisoes,
        { origem: papel, acao: "EXECUTOR_FALSO" },
      ],
    });
  }
  confirmarTransicao(deps, chave, aceita.valor, {
    parar: false,
    motivo: null,
    destino: null,
    fase: papel,
    proxima: "POS_" + papel,
    fim: false,
  });

  return {
    resultadoDev: aceita.valor,
    executor: "falso",
    decisoes: [...estado.decisoes, { origem: papel, acao: "EXECUTOR_FALSO" }],
    proxima: "POS_" + papel,
    fase: papel,
  };
}

export async function noDevComunicacao(
  estado: EstadoComunicacaoTipo,
  deps: DependenciasComunicacao,
): Promise<Partial<EstadoComunicacaoTipo>> {
  return invocarPapel(estado, deps, "DEV", "DEV");
}

export async function noConselho(
  estado: EstadoComunicacaoTipo,
  deps: DependenciasComunicacao,
): Promise<Partial<EstadoComunicacaoTipo>> {
  return invocarPapel(estado, deps, "CONSELHO", "CONSELHO");
}

export async function noDiagnostico(
  estado: EstadoComunicacaoTipo,
  deps: DependenciasComunicacao,
): Promise<Partial<EstadoComunicacaoTipo>> {
  return invocarPapel(estado, deps, "DIAGNOSTICO", "DIAGNOSTICO");
}

function resultadoDe(estado: EstadoComunicacaoTipo): string | null {
  const r = estado.resultadoDev;
  if (!r || typeof r !== "object") return null;
  const resultado = (r as { resultado?: unknown }).resultado;
  return typeof resultado === "string" ? resultado : null;
}

export async function noPosPapel(
  estado: EstadoComunicacaoTipo,
  deps: DependenciasComunicacao,
): Promise<Partial<EstadoComunicacaoTipo>> {
  if (estado.fim) return {};
  const env = estado.envelope;
  if (!env) return parar(estado, "ESTADO_AUSENTE");
  const chave = chavePasso("POS", env);
  const passo = deps.lerPasso?.(chave) ?? null;
  if (passo?.status === "RESERVADO") {
    if (!emissaoHitlPosReconciliavel(estado, deps, chave)) {
      return parar(estado, "EFEITO_INDETERMINADO", "OPERADOR");
    }
    const saida = encaminharPresidente(
      estado,
      deps,
      estado.motivoParada ?? "DECISAO_HUMANA",
    );
    if (deps.confirmarPasso) {
      deps.confirmarPasso(chave, { controle: true, saida });
      persistirDeps(deps);
    }
    return saida;
  }
  return comPassoControle(deps, chave, "depois-pos", estado, () =>
    executarPosPapel(estado, deps),
  );
}

async function executarPosPapel(
  estado: EstadoComunicacaoTipo,
  deps: DependenciasComunicacao,
): Promise<Partial<EstadoComunicacaoTipo>> {
  const resultado = resultadoDe(estado);
  if (!resultado) return parar(estado, "RESULTADO_INVALIDO");
  const ponte = await obterPonte();
  const cenario = deps.cenario;
  const confirmado =
    cenario?.gatilho.tipo === "EVENTO" &&
    cenario.gatilho.evento.tipo === "GATE" &&
    cenario.gatilho.evento.status === "BLOCKED" &&
    cenario.gatilho.evento.ambienteConfirmado === true;

  if (resultado === "QUESTAO_L3" || resultado === "ACEITE_PENDENTE") {
    const ev = ponte.roteamento.rotearEvento({
      tipo: resultado === "ACEITE_PENDENTE" ? "ACEITE" : "L3",
    });
    return encaminharPresidente(estado, deps, ev.motivo ?? "DECISAO_HUMANA");
  }
  if (resultado === "IMPEDIMENTO_SEGURANCA") {
    const ev = ponte.roteamento.rotearEvento({ tipo: "SEGURANCA" });
    return parar(estado, ev.motivo ?? "SEGURANCA");
  }
  if (resultado === "IMPEDIMENTO_OPERACIONAL") {
    const ev = ponte.roteamento.rotearEvento({ tipo: "OPERACIONAL" });
    return parar(estado, ev.motivo ?? "OPERACIONAL");
  }
  if (resultado === "IMPEDIMENTO_AMBIENTE") {
    const ev = ponte.roteamento.rotearEvento({
      tipo: "GATE",
      status: "BLOCKED",
      ambienteConfirmado: confirmado,
    });
    if (ev.acao === "PARAR") {
      return parar(estado, ev.motivo ?? "BLOQUEIO_NAO_CLASSIFICADO");
    }
    if (estado.fase === "DIAGNOSTICO" || estado.proxima === "POS_DIAGNOSTICO") {
      return parar(estado, "IMPEDIMENTO_AMBIENTE");
    }
    return {
      fase: "DIAGNOSTICO",
      proxima: "DIAGNOSTICO",
      decisoes: [...estado.decisoes, { origem: "POS", acao: String(ev.acao) }],
    };
  }
  if (resultado === "IMPEDIMENTO_TECNICO") {
    const ev = ponte.roteamento.rotearEvento({ tipo: "GATE", status: "FAIL" });
    if (ev.acao !== "DESENVOLVIMENTO") {
      return parar(estado, ev.motivo ?? "IMPEDIMENTO_TECNICO");
    }
    if (!estado.envelope) return parar(estado, "ESTADO_AUSENTE");
    return {
      envelope: reemitirEnvelope(deps, estado.envelope, "DEV"),
      fase: "DEV",
      proxima: "DEV",
      decisoes: [
        ...estado.decisoes,
        { origem: "POS", acao: String(ev.acao) },
      ],
    };
  }
  if (resultado === "PROPOSTA_L1_L2") {
    if (estado.proxima === "POS_CONSELHO" || estado.fase === "CONSELHO") {
      if (!estado.envelope) return parar(estado, "ESTADO_AUSENTE");
      return {
        envelope: reemitirEnvelope(deps, estado.envelope, "DEV"),
        fase: "DEV",
        proxima: "DEV",
        decisoes: [...estado.decisoes, { origem: "CONSELHO", acao: "PROPOSTA_L1_L2" }],
      };
    }
    return {
      fase: "FIM",
      proxima: "FIM",
      fim: true,
      conclusaoReal: false,
      registroMock: {
        tipo: "TICKET",
        mock: true,
        resumo: "decisao registrada no ticket ficticio",
      },
      decisoes: [...estado.decisoes, { origem: "DEV", acao: "REGISTRO_MOCK" }],
    };
  }
  if (resultado === "CANDIDATO_TECNICO") {
    const ev = ponte.roteamento.rotearEvento({ tipo: "GATE", status: "PASS" });
    return {
      fase: "VERIFICACAO",
      proxima: "VERIFICACAO",
      decisoes: [
        ...estado.decisoes,
        { origem: "DEV", acao: "CANDIDATO_TECNICO" },
        { origem: "POS", acao: String(ev.acao) },
      ],
    };
  }
  return parar(estado, "RESULTADO_INVALIDO");
}

export async function noVerificacaoComunicacao(
  estado: EstadoComunicacaoTipo,
  deps: DependenciasComunicacao,
): Promise<Partial<EstadoComunicacaoTipo>> {
  const env = estado.envelope;
  if (!env) return parar(estado, "ESTADO_AUSENTE");
  return comPassoControle(deps, chavePasso("VERIFICACAO", env), "depois-verificacao", estado, () =>
    executarVerificacao(estado, deps),
  );
}

async function executarVerificacao(
  estado: EstadoComunicacaoTipo,
  deps: DependenciasComunicacao,
): Promise<Partial<EstadoComunicacaoTipo>> {
  const cenario = deps.cenario;
  const env = estado.envelope;
  if (!cenario || !env) return parar(estado, "ESTADO_AUSENTE");
  const hashes = evidenciasComHash(env);
  if (!hashes.ok) return parar(estado, hashes.motivo);
  const ver = cenario.verificador;
  if (!ver) return parar(estado, "VERIFICADOR_AUSENTE");
  if (ver.independente !== true) return parar(estado, "VERIFICADOR_NAO_INDEPENDENTE");

  const ponte = await obterPonte();
  if (ver.status === "BLOCKED") {
    const rota = ponte.roteamento.rotearEvento({ tipo: "VERIFICADOR", status: "BLOCKED" });
    return parar(estado, rota.motivo ?? "VERIFICACAO_INCONCLUSIVA", null, {
      resultadoVerificacao: "BLOCKED_MOCK",
    });
  }
  if (ver.status === "FAIL") {
    const aplicado = ponte.antiLoop.aplicarEvento(deps.orcamento, {
      tipo: "VERIFICADOR",
      ticket: env.ticket,
      status: "FAIL",
      evidencia: { falhas: ver.falhas ?? cenario.falhas ?? [] },
    });
    const rota = ponte.roteamento.rotearEvento({ tipo: "VERIFICADOR", status: "FAIL" });
    if (aplicado.acao === "PARAR") {
      return parar(estado, aplicado.motivo ?? "SEM_PROGRESSO", aplicado.destino ?? "OPERADOR", {
        resultadoVerificacao: "FAIL_MOCK",
        decisoes: [
          ...estado.decisoes,
          { origem: "VERIFICACAO", acao: "FAIL_MOCK" },
        ],
      });
    }
    if (!estado.envelope) return parar(estado, "ESTADO_AUSENTE");
    return {
      envelope: reemitirEnvelope(deps, estado.envelope, "DEV"),
      fase: "DEV",
      proxima: "DEV",
      resultadoVerificacao: "FAIL_MOCK",
      conclusaoReal: false,
      decisoes: [
        ...estado.decisoes,
        { origem: "VERIFICACAO", acao: String(rota.acao) },
      ],
    };
  }

  const rota = ponte.roteamento.rotearEvento({ tipo: "VERIFICADOR", status: "PASS" });
  return {
    fase: "FIM",
    proxima: "FIM",
    fim: true,
    conclusaoReal: false,
    resultadoVerificacao: "PASS_MOCK",
    decisoes: [
      ...estado.decisoes,
      { origem: "VERIFICACAO", acao: String(rota.acao) },
      { origem: "VERIFICACAO", acao: "PASS_MOCK" },
    ],
  };
}
