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

export function validarDecisaoHumana(
  pendente: HitlPendente,
  bruto: unknown,
): { ok: true; valor: DecisaoHumana } | { ok: false; motivo: string } {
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
  const ctId = d.ctId === undefined ? null : d.ctId;
  if (ctId !== null && typeof ctId !== "string") {
    return { ok: false, motivo: "DECISAO_INVALIDA" };
  }
  if (
    d.execucaoId !== pendente.execucaoId ||
    d.threadId !== pendente.threadId ||
    d.revisao !== pendente.revisao ||
    d.nonce !== pendente.nonce ||
    ctId !== pendente.ctId
  ) {
    return { ok: false, motivo: "DECISAO_DIVERGENTE" };
  }
  if (pendente.consumido) {
    return { ok: false, motivo: "REPLAY_DECISAO" };
  }
  if (d.acao === "APROVAR") {
    if (typeof d.opcao !== "string" || !pendente.opcoes.includes(d.opcao)) {
      return { ok: false, motivo: "DECISAO_INVALIDA" };
    }
  }
  return {
    ok: true,
    valor: {
      execucaoId: d.execucaoId,
      threadId: d.threadId,
      revisao: d.revisao,
      nonce: d.nonce,
      ctId,
      acao: d.acao,
      ...(typeof d.opcao === "string" ? { opcao: d.opcao } : {}),
    },
  };
}
