import type { HitlPendente } from "../grafo/nos-comunicacao.ts";

export type DecisaoHumana = {
  execucaoId: string;
  threadId: string;
  revisao: string;
  nonce: string;
  ctId: string | null;
  acao: "APROVAR" | "RECUSAR";
  opcao?: string;
};

export function payloadHitlPublico(p: HitlPendente): Record<string, unknown> {
  return {
    tipo: "HITL",
    execucaoId: p.execucaoId,
    threadId: p.threadId,
    revisao: p.revisao,
    ctId: p.ctId,
    nonce: p.nonce,
    pergunta: p.pergunta,
    opcoes: p.opcoes,
  };
}

function ctIdDe(d: Record<string, unknown>): string | null | undefined {
  if (d.ctId === undefined) return null;
  if (d.ctId === null) return null;
  if (typeof d.ctId === "string") return d.ctId;
  return undefined;
}

function formaDecisao(
  bruto: unknown,
): { ok: true; valor: Record<string, unknown> } | { ok: false; motivo: string } {
  if (!bruto || typeof bruto !== "object" || Array.isArray(bruto)) {
    return { ok: false, motivo: "DECISAO_INVALIDA" };
  }
  const d = bruto as Record<string, unknown>;
  if (d.acao !== "APROVAR" && d.acao !== "RECUSAR") {
    return { ok: false, motivo: "DECISAO_INVALIDA" };
  }
  if (
    typeof d.execucaoId !== "string" ||
    typeof d.threadId !== "string" ||
    typeof d.revisao !== "string" ||
    typeof d.nonce !== "string"
  ) {
    return { ok: false, motivo: "DECISAO_INVALIDA" };
  }
  if (ctIdDe(d) === undefined) return { ok: false, motivo: "DECISAO_INVALIDA" };
  return { ok: true, valor: d };
}

function vinculoConfere(pendente: HitlPendente, d: Record<string, unknown>): boolean {
  return (
    d.execucaoId === pendente.execucaoId &&
    d.threadId === pendente.threadId &&
    d.revisao === pendente.revisao &&
    d.nonce === pendente.nonce &&
    ctIdDe(d) === pendente.ctId
  );
}

function montarDecisao(d: Record<string, unknown>): DecisaoHumana {
  const ctId = ctIdDe(d) ?? null;
  return {
    execucaoId: String(d.execucaoId),
    threadId: String(d.threadId),
    revisao: String(d.revisao),
    nonce: String(d.nonce),
    ctId,
    acao: d.acao as "APROVAR" | "RECUSAR",
    ...(typeof d.opcao === "string" ? { opcao: d.opcao } : {}),
  };
}

export function validarDecisaoHumana(
  pendente: HitlPendente,
  bruto: unknown,
): { ok: true; valor: DecisaoHumana } | { ok: false; motivo: string } {
  const forma = formaDecisao(bruto);
  if (!forma.ok) return forma;
  const d = forma.valor;
  if (!vinculoConfere(pendente, d)) return { ok: false, motivo: "DECISAO_DIVERGENTE" };
  if (pendente.consumido) {
    return { ok: false, motivo: "REPLAY_DECISAO" };
  }
  if (d.acao === "APROVAR") {
    if (typeof d.opcao !== "string" || !pendente.opcoes.includes(d.opcao)) {
      return { ok: false, motivo: "DECISAO_INVALIDA" };
    }
  }
  return { ok: true, valor: montarDecisao(d) };
}

export function validarDecisaoArmazenada(
  pendente: HitlPendente,
  bruto: unknown,
): { ok: true; valor: DecisaoHumana } | { ok: false; motivo: string } {
  const forma = formaDecisao(bruto);
  if (!forma.ok) return { ok: false, motivo: "ESTADO_CORRUPTO" };
  const d = forma.valor;
  if (!vinculoConfere(pendente, d)) return { ok: false, motivo: "ESTADO_CORRUPTO" };
  if (d.acao === "APROVAR") {
    if (typeof d.opcao !== "string" || !pendente.opcoes.includes(d.opcao)) {
      return { ok: false, motivo: "ESTADO_CORRUPTO" };
    }
  }
  return { ok: true, valor: montarDecisao(d) };
}

export function hitlPendenteIntegro(p: HitlPendente): boolean {
  if (p.consumido) {
    return validarDecisaoArmazenada(p, p.decisao).ok;
  }
  return p.decisao === null || p.decisao === undefined;
}

export function copiasHitlIguais(a: unknown, b: unknown): boolean {
  if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;
  const x = a as Record<string, unknown>;
  const y = b as Record<string, unknown>;
  const campos = [
    "execucaoId",
    "threadId",
    "revisao",
    "ctId",
    "nonce",
    "pergunta",
    "consumido",
  ] as const;
  for (const c of campos) {
    if (x[c] !== y[c]) return false;
  }
  if (!Array.isArray(x.opcoes) || !Array.isArray(y.opcoes)) return false;
  if (x.opcoes.length !== y.opcoes.length) return false;
  for (let i = 0; i < x.opcoes.length; i++) {
    if (x.opcoes[i] !== y.opcoes[i]) return false;
  }
  return JSON.stringify(x.decisao ?? null) === JSON.stringify(y.decisao ?? null);
}
