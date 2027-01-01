import { RegistroReplayMock, type SnapshotReplay } from "../contrato/politica.ts";
import type { CenarioComunicacao } from "../comunicacao/cenario.ts";
import {
  criarExecutoresMock,
  type CursoresMock,
} from "../efeitos/executores-mock.ts";
import { validarEnvelope, type EnvelopeSolicitacao } from "../contrato/esquemas.ts";
import type { EstadoBloco } from "../ponte/tipos.ts";
import type { DependenciasComunicacao, HitlPendente } from "../grafo/nos-comunicacao.ts";
import { validarCenario } from "../comunicacao/cenario.ts";
import { VERSAO_ESTADO } from "./constantes.ts";
import { hitlPendenteIntegro } from "./hitl.ts";

const LIMITES_TETO = Object.freeze({
  correcoes: 3,
  ctTicket: 2,
  sessoesTicket: 6,
  sessoesBloco: 16,
  tickets: 3,
  msBloco: 4 * 60 * 60 * 1000,
  aceitesAbertos: 2,
  msDev: 75 * 60 * 1000,
  msConselho: 15 * 60 * 1000,
});

const CHAVES_ESTADO = [
  "versao",
  "replay",
  "orcamento",
  "invocacoesMock",
  "cenario",
  "configCongelada",
  "sessoesPorPapel",
  "ctMontado",
  "envelopeOriginal",
  "cursores",
  "seqEmitida",
  "hitlPendente",
  "ctsRegistrados",
] as const;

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
  ctsRegistrados: string[];
};

function inteiroNaoNegativo(v: unknown): v is number {
  return typeof v === "number" && Number.isInteger(v) && v >= 0 && Number.isSafeInteger(v);
}

const CHAVES_CONFIG = [
  "correcoes",
  "ctTicket",
  "sessoesTicket",
  "sessoesBloco",
  "tickets",
  "msBloco",
  "msSessaoPorPapel",
  "aceitesAbertos",
] as const;

const CHAVES_ORCAMENTO = [
  "config",
  "sessoes",
  "ms",
  "tickets",
  "porTicket",
  "causas",
  "aceitesAbertos",
  "parada",
] as const;

const CHAVES_TICKET = ["sessoes", "ct", "anterior", "melhor", "pendentes", "verificador"] as const;
const CHAVES_HITL = [
  "execucaoId",
  "threadId",
  "revisao",
  "ctId",
  "nonce",
  "pergunta",
  "opcoes",
  "consumido",
  "decisao",
] as const;

function chavesFechadas(bruto: Record<string, unknown>, esperadas: readonly string[]): boolean {
  return (
    esperadas.every((k) => Object.hasOwn(bruto, k)) &&
    Object.keys(bruto).every((k) => esperadas.includes(k))
  );
}

function validarConfig(bruto: unknown): boolean {
  if (!bruto || typeof bruto !== "object" || Array.isArray(bruto)) return false;
  const c = bruto as Record<string, unknown>;
  if (!chavesFechadas(c, CHAVES_CONFIG)) return false;
  const tetos: Record<string, number> = {
    correcoes: LIMITES_TETO.correcoes,
    ctTicket: LIMITES_TETO.ctTicket,
    sessoesTicket: LIMITES_TETO.sessoesTicket,
    sessoesBloco: LIMITES_TETO.sessoesBloco,
    tickets: LIMITES_TETO.tickets,
    msBloco: LIMITES_TETO.msBloco,
    aceitesAbertos: LIMITES_TETO.aceitesAbertos,
  };
  for (const [k, teto] of Object.entries(tetos)) {
    const v = c[k];
    if (!inteiroNaoNegativo(v) || v < 1 || v > teto) return false;
  }
  const p = c.msSessaoPorPapel;
  if (!p || typeof p !== "object" || Array.isArray(p)) return false;
  const pr = p as Record<string, unknown>;
  if (!chavesFechadas(pr, ["DEV", "CONSELHO"])) return false;
  if (
    !inteiroNaoNegativo(pr.DEV) ||
    pr.DEV < 1 ||
    pr.DEV > LIMITES_TETO.msDev ||
    !inteiroNaoNegativo(pr.CONSELHO) ||
    pr.CONSELHO < 1 ||
    pr.CONSELHO > LIMITES_TETO.msConselho
  ) {
    return false;
  }
  return true;
}

export function configsCongeladasIguais(a: unknown, b: unknown): boolean {
  if (!validarConfig(a) || !validarConfig(b)) return false;
  const x = a as Record<string, unknown>;
  const y = b as Record<string, unknown>;
  for (const k of CHAVES_CONFIG) {
    if (k === "msSessaoPorPapel") {
      const px = x.msSessaoPorPapel as Record<string, unknown>;
      const py = y.msSessaoPorPapel as Record<string, unknown>;
      if (px.DEV !== py.DEV || px.CONSELHO !== py.CONSELHO) return false;
      continue;
    }
    if (x[k] !== y[k]) return false;
  }
  return true;
}

function validarPorTicket(bruto: unknown, tickets: string[], config: Record<string, unknown>): boolean {
  if (!bruto || typeof bruto !== "object" || Array.isArray(bruto)) return false;
  const pt = bruto as Record<string, unknown>;
  const chaves = Object.keys(pt);
  if (chaves.length > (config.tickets as number)) return false;
  if (!tickets.every((t) => Object.hasOwn(pt, t))) return false;
  let soma = 0;
  for (const t of chaves) {
    const item = pt[t];
    if (!item || typeof item !== "object" || Array.isArray(item)) return false;
    const o = item as Record<string, unknown>;
    if (!chavesFechadas(o, CHAVES_TICKET)) return false;
    if (!inteiroNaoNegativo(o.sessoes) || o.sessoes > (config.sessoesTicket as number)) return false;
    if (!inteiroNaoNegativo(o.ct) || o.ct > (config.ctTicket as number)) return false;
    if (!(o.anterior === null || (Array.isArray(o.anterior) && o.anterior.every((x) => typeof x === "string")))) {
      return false;
    }
    if (!(o.melhor === null || inteiroNaoNegativo(o.melhor))) return false;
    if (!Array.isArray(o.pendentes) || !o.pendentes.every((x) => typeof x === "string")) return false;
    if (!(o.verificador === null || (typeof o.verificador === "object" && !Array.isArray(o.verificador)))) {
      return false;
    }
    soma += o.sessoes;
  }
  return soma >= 0;
}

function validarCausas(bruto: unknown, teto: number): boolean {
  if (!bruto || typeof bruto !== "object" || Array.isArray(bruto)) return false;
  for (const v of Object.values(bruto as Record<string, unknown>)) {
    if (!inteiroNaoNegativo(v) || v > teto) return false;
  }
  return true;
}

function causasCompativeisComPendentes(
  causas: Record<string, unknown>,
  porTicket: Record<string, { sessoes: number; pendentes: unknown }>,
): boolean {
  for (const item of Object.values(porTicket)) {
    if (!Array.isArray(item.pendentes)) return false;
    for (const causa of item.pendentes) {
      if (typeof causa !== "string") return false;
      const n = causas[causa];
      if (item.sessoes >= 2) {
        if (!inteiroNaoNegativo(n) || n < item.sessoes - 1) return false;
      } else if (n !== undefined && !inteiroNaoNegativo(n)) {
        return false;
      }
    }
  }
  return true;
}

function validarHitl(bruto: unknown): bruto is HitlPendente | null {
  if (bruto === null) return true;
  if (!bruto || typeof bruto !== "object" || Array.isArray(bruto)) return false;
  const h = bruto as Record<string, unknown>;
  if (!chavesFechadas(h, CHAVES_HITL)) return false;
  if (
    typeof h.execucaoId !== "string" ||
    typeof h.threadId !== "string" ||
    typeof h.revisao !== "string" ||
    !(h.ctId === null || typeof h.ctId === "string") ||
    typeof h.nonce !== "string" ||
    h.nonce.length < 8 ||
    typeof h.pergunta !== "string" ||
    !Array.isArray(h.opcoes) ||
    h.opcoes.length < 1 ||
    !h.opcoes.every((x) => typeof x === "string") ||
    typeof h.consumido !== "boolean"
  ) {
    return false;
  }
  return hitlPendenteIntegro(h as HitlPendente);
}

function validarCursores(bruto: unknown): boolean {
  if (bruto === null) return true;
  if (!bruto || typeof bruto !== "object" || Array.isArray(bruto)) return false;
  const c = bruto as Record<string, unknown>;
  if (!chavesFechadas(c, ["DEV", "CONSELHO", "DIAGNOSTICO"])) return false;
  return (
    inteiroNaoNegativo(c.DEV) &&
    c.DEV <= 17 &&
    inteiroNaoNegativo(c.CONSELHO) &&
    c.CONSELHO <= 17 &&
    inteiroNaoNegativo(c.DIAGNOSTICO) &&
    c.DIAGNOSTICO <= 17
  );
}

function validarParada(bruto: unknown): boolean {
  if (bruto === null) return true;
  if (!bruto || typeof bruto !== "object" || Array.isArray(bruto)) return false;
  const p = bruto as Record<string, unknown>;
  if (p.acao !== "PARAR" || typeof p.motivo !== "string" || p.motivo.length < 1) return false;
  const permitidas = ["acao", "motivo", "destino", "teto", "causa"];
  if (Object.keys(p).some((k) => !permitidas.includes(k))) return false;
  if (p.destino !== undefined && typeof p.destino !== "string") return false;
  if (p.teto !== undefined && typeof p.teto !== "string") return false;
  if (p.causa !== undefined && typeof p.causa !== "string") return false;
  return true;
}

function validarReplay(bruto: unknown): boolean {
  if (!bruto || typeof bruto !== "object" || Array.isArray(bruto)) return false;
  const r = bruto as Record<string, unknown>;
  if (!chavesFechadas(r, ["emitidos", "historico"])) return false;
  if (!Array.isArray(r.emitidos) || !Array.isArray(r.historico)) return false;
  if (!r.emitidos.every((x) => typeof x === "string" && x.length > 0 && x.length <= 128)) return false;
  if (new Set(r.emitidos).size !== r.emitidos.length) return false;
  if (!r.historico.every((x) => typeof x === "string" && x.length > 0 && x.length <= 256)) return false;
  return true;
}

function validarCtMontado(bruto: unknown): boolean {
  if (bruto === null) return true;
  return Boolean(bruto) && typeof bruto === "object" && !Array.isArray(bruto);
}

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
    ctsRegistrados: [...deps.ctsRegistrados],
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
  if (!CHAVES_ESTADO.every((c) => Object.hasOwn(o, c))) {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  if (Object.keys(o).some((k) => !(CHAVES_ESTADO as readonly string[]).includes(k))) {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  if (!validarReplay(o.replay)) return { ok: false, motivo: "ESTADO_CORRUPTO" };
  if (!validarCtMontado(o.ctMontado)) return { ok: false, motivo: "ESTADO_CORRUPTO" };
  if (!o.orcamento || typeof o.orcamento !== "object" || Array.isArray(o.orcamento)) {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  const orc = o.orcamento as Record<string, unknown>;
  if (!chavesFechadas(orc, CHAVES_ORCAMENTO)) return { ok: false, motivo: "ESTADO_CORRUPTO" };
  if (!validarConfig(orc.config)) return { ok: false, motivo: "ESTADO_CORRUPTO" };
  const config = orc.config as Record<string, unknown>;
  if (!inteiroNaoNegativo(orc.sessoes) || orc.sessoes > (config.sessoesBloco as number)) {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  if (!inteiroNaoNegativo(orc.ms) || orc.ms > (config.msBloco as number) + LIMITES_TETO.msDev) {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  if (!Array.isArray(orc.tickets) || !orc.tickets.every((t) => typeof t === "string")) {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  const tickets = orc.tickets as string[];
  if (tickets.length > (config.tickets as number)) return { ok: false, motivo: "ESTADO_CORRUPTO" };
  if (!validarPorTicket(orc.porTicket, tickets, config)) {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  const porTicket = orc.porTicket as Record<string, { sessoes: number; ct: number; pendentes: unknown }>;
  const soma = Object.values(porTicket).reduce((acc, item) => acc + (item?.sessoes ?? 0), 0);
  if (soma !== orc.sessoes) return { ok: false, motivo: "ESTADO_CORRUPTO" };
  if (!validarCausas(orc.causas, config.correcoes as number)) {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  if (!causasCompativeisComPendentes(orc.causas as Record<string, unknown>, porTicket)) {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  if (!Array.isArray(orc.aceitesAbertos) || !orc.aceitesAbertos.every((x) => typeof x === "string")) {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  if (orc.aceitesAbertos.length > (config.aceitesAbertos as number)) {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  if (!validarParada(orc.parada)) return { ok: false, motivo: "ESTADO_CORRUPTO" };
  if (!inteiroNaoNegativo(o.invocacoesMock) || o.invocacoesMock > 64) {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  if (!inteiroNaoNegativo(o.seqEmitida) || o.seqEmitida > 64) {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  if (o.configCongelada !== true) return { ok: false, motivo: "ESTADO_CORRUPTO" };
  if (!o.sessoesPorPapel || typeof o.sessoesPorPapel !== "object" || Array.isArray(o.sessoesPorPapel)) {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  const s = o.sessoesPorPapel as Record<string, unknown>;
  if (!chavesFechadas(s, ["DEV", "CONSELHO", "DIAGNOSTICO"])) {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  if (
    !inteiroNaoNegativo(s.DEV) ||
    !inteiroNaoNegativo(s.CONSELHO) ||
    !inteiroNaoNegativo(s.DIAGNOSTICO)
  ) {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  if (s.DEV + s.CONSELHO + s.DIAGNOSTICO !== orc.sessoes) {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  if (!validarCursores(o.cursores)) return { ok: false, motivo: "ESTADO_CORRUPTO" };
  if (!validarHitl(o.hitlPendente === undefined ? null : o.hitlPendente)) {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  if (!Array.isArray(o.ctsRegistrados) || !o.ctsRegistrados.every((x) => typeof x === "string" && x.length > 0)) {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  if (new Set(o.ctsRegistrados).size !== o.ctsRegistrados.length) {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  const somaCt = Object.values(porTicket).reduce((acc, item) => acc + (item?.ct ?? 0), 0);
  if (o.ctsRegistrados.length !== somaCt) return { ok: false, motivo: "ESTADO_CORRUPTO" };
  if (o.cenario !== null && o.cenario !== undefined) {
    const c = validarCenario(o.cenario);
    if (!c.ok) return { ok: false, motivo: "ESTADO_CORRUPTO" };
  } else if (orc.sessoes > 0 || (o.invocacoesMock as number) > 0) {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  if (o.envelopeOriginal !== null && o.envelopeOriginal !== undefined) {
    const env = validarEnvelope(o.envelopeOriginal);
    if (!env.ok) return { ok: false, motivo: "ESTADO_CORRUPTO" };
  } else if (orc.sessoes > 0 || (o.invocacoesMock as number) > 0) {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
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
  deps.ctsRegistrados = [...estado.ctsRegistrados];
  if (estado.cenario) {
    deps.executores = criarExecutoresMock(estado.cenario.roteiro, estado.cursores ?? undefined);
  }
}
