import { RegistroReplayMock, type SnapshotReplay } from "../contrato/politica.ts";
import type { CenarioComunicacao } from "../comunicacao/cenario.ts";
import {
  criarExecutoresMock,
  type CursoresMock,
} from "../efeitos/executores-mock.ts";
import type { EnvelopeSolicitacao } from "../contrato/esquemas.ts";
import type { EstadoBloco } from "../ponte/tipos.ts";
import type { DependenciasComunicacao, HitlPendente } from "../grafo/nos-comunicacao.ts";
import { validarCenario } from "../comunicacao/cenario.ts";
import { VERSAO_ESTADO } from "./constantes.ts";

export type EstadoDuravel = {
  versao: number;
  replay: SnapshotReplay;
  orcamento: EstadoBloco;
  invocacoesMock: number;
  cenario: CenarioComunicacao | null;
  configCongelada: boolean;
  sessoesPorPapel: { DEV: number; CONSELHO: number; DIAGNOSTICO: number };
  ctMontado: unknown;
  envelopeOriginal: EnvelopeSolicitacao | null;
  cursores: CursoresMock | null;
  seqEmitida: number;
  hitlPendente: HitlPendente | null;
};

export function serializarDependencias(deps: DependenciasComunicacao): EstadoDuravel {
  return {
    versao: VERSAO_ESTADO,
    replay: deps.replay.snapshot(),
    orcamento: structuredClone(deps.orcamento),
    invocacoesMock: deps.invocacoesMock,
    cenario: deps.cenario,
    configCongelada: deps.configCongelada,
    sessoesPorPapel: { ...deps.sessoesPorPapel },
    ctMontado: deps.ctMontado,
    envelopeOriginal: deps.envelopeOriginal,
    cursores: deps.executores?.cursores() ?? null,
    seqEmitida: deps.seqEmitida,
    hitlPendente: deps.hitlPendente,
  };
}

export function validarEstadoDuravel(
  bruto: unknown,
): { ok: true; valor: EstadoDuravel } | { ok: false; motivo: string } {
  if (bruto === null || bruto === undefined) return { ok: false, motivo: "ESTADO_AUSENTE" };
  if (typeof bruto !== "object" || Array.isArray(bruto)) {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  const o = bruto as Record<string, unknown>;
  if (o.versao !== VERSAO_ESTADO) {
    return {
      ok: false,
      motivo: o.versao === undefined ? "ESTADO_CORRUPTO" : "VERSAO_DESCONHECIDA",
    };
  }
  if (!o.replay || typeof o.replay !== "object") return { ok: false, motivo: "ESTADO_CORRUPTO" };
  const replay = o.replay as { emitidos?: unknown; historico?: unknown };
  if (!Array.isArray(replay.emitidos) || !Array.isArray(replay.historico)) {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  if (!o.orcamento || typeof o.orcamento !== "object") {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  if (typeof o.invocacoesMock !== "number" || typeof o.seqEmitida !== "number") {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  const orc = o.orcamento as {
    sessoes?: unknown;
    tickets?: unknown;
    ms?: unknown;
    porTicket?: unknown;
    causas?: unknown;
    config?: unknown;
  };
  if (
    typeof orc.sessoes !== "number" ||
    typeof orc.ms !== "number" ||
    !Array.isArray(orc.tickets) ||
    !orc.porTicket ||
    typeof orc.porTicket !== "object" ||
    Array.isArray(orc.porTicket) ||
    !orc.causas ||
    typeof orc.causas !== "object" ||
    Array.isArray(orc.causas) ||
    !orc.config ||
    typeof orc.config !== "object" ||
    Array.isArray(orc.config)
  ) {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  if (o.hitlPendente !== null && o.hitlPendente !== undefined) {
    if (typeof o.hitlPendente !== "object" || Array.isArray(o.hitlPendente)) {
      return { ok: false, motivo: "ESTADO_CORRUPTO" };
    }
    const h = o.hitlPendente as Record<string, unknown>;
    if (
      typeof h.execucaoId !== "string" ||
      typeof h.threadId !== "string" ||
      typeof h.revisao !== "string" ||
      typeof h.nonce !== "string" ||
      typeof h.pergunta !== "string" ||
      !Array.isArray(h.opcoes) ||
      typeof h.consumido !== "boolean"
    ) {
      return { ok: false, motivo: "ESTADO_CORRUPTO" };
    }
  }
  if (o.sessoesPorPapel && typeof o.sessoesPorPapel === "object") {
    const s = o.sessoesPorPapel as Record<string, unknown>;
    if (
      typeof s.DEV !== "number" ||
      typeof s.CONSELHO !== "number" ||
      typeof s.DIAGNOSTICO !== "number"
    ) {
      return { ok: false, motivo: "ESTADO_CORRUPTO" };
    }
  } else {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  if (o.cenario !== null && o.cenario !== undefined) {
    const c = validarCenario(o.cenario);
    if (!c.ok) return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  return { ok: true, valor: bruto as EstadoDuravel };
}

export function restaurarDependencias(
  deps: DependenciasComunicacao,
  estado: EstadoDuravel,
): void {
  deps.replay = RegistroReplayMock.restaurar(estado.replay);
  deps.orcamento = estado.orcamento;
  deps.invocacoesMock = estado.invocacoesMock;
  deps.cenario = estado.cenario;
  deps.configCongelada = estado.configCongelada;
  deps.sessoesPorPapel = { ...estado.sessoesPorPapel };
  deps.ctMontado = estado.ctMontado;
  deps.envelopeOriginal = estado.envelopeOriginal;
  deps.seqEmitida = estado.seqEmitida;
  deps.hitlPendente = estado.hitlPendente;
  if (estado.cenario) {
    deps.executores = criarExecutoresMock(estado.cenario.roteiro, estado.cursores ?? undefined);
  }
}
