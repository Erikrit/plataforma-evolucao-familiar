import { Annotation } from "@langchain/langgraph";
import type { EnvelopeSolicitacao } from "../contrato/esquemas.ts";

export type PonteirosGrafo = {
  ticket: string;
  head: string;
  baseDemanda: string;
  baseTicket: string;
  fingerprint: string;
  demanda: string;
};

export type DecisaoRegistrada = {
  origem: string;
  acao: string;
  motivo?: string;
};

/**
 * Estado do grafo: só ponteiros e resultados de decisão.
 * Nunca fila, orçamento ou conteúdo de ticket.
 */
export const EstadoGrafo = Annotation.Root({
  envelope: Annotation<EnvelopeSolicitacao | null>,
  ponteiros: Annotation<PonteirosGrafo | null>,
  fase: Annotation<string>,
  motivoParada: Annotation<string | null>,
  admissoesMock: Annotation<string[]>,
  decisoes: Annotation<DecisaoRegistrada[]>,
  executor: Annotation<"falso" | null>,
  resultadoDev: Annotation<unknown>,
  resultadoVerificacao: Annotation<"PASS_MOCK" | "FAIL_MOCK" | null>,
  fim: Annotation<boolean>,
});

export type EstadoGrafoTipo = typeof EstadoGrafo.State;

export function ponteirosDe(env: EnvelopeSolicitacao): PonteirosGrafo {
  return {
    ticket: env.ticket,
    head: env.head,
    baseDemanda: env.baseDemanda,
    baseTicket: env.baseTicket,
    fingerprint: env.fingerprint,
    demanda: env.demanda,
  };
}

const FASES = new Set([
  "PREFLIGHT",
  "ADMISSAO",
  "SELECIONAR",
  "DEV",
  "VERIFICACAO",
  "DECIDIR",
  "PARADA",
  "FIM",
]);

/** Validação do estado na retomada — distinta da validação do envelope de entrada. */
export function validarEstadoRetomada(
  estado: unknown,
): { ok: true; valor: EstadoGrafoTipo } | { ok: false; motivo: string } {
  if (estado === null || estado === undefined) {
    return { ok: false, motivo: "ESTADO_AUSENTE" };
  }
  if (typeof estado !== "object" || Array.isArray(estado)) {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  const e = estado as Record<string, unknown>;
  if (e.envelope === undefined && e.ponteiros === undefined && e.fase === undefined) {
    return { ok: false, motivo: "ESTADO_AUSENTE" };
  }
  if (e.envelope === null || e.envelope === undefined) {
    return { ok: false, motivo: "ESTADO_AUSENTE" };
  }
  if (typeof e.envelope !== "object" || Array.isArray(e.envelope)) {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  const versao = (e.envelope as { versao?: unknown }).versao;
  if (versao !== 1) {
    return { ok: false, motivo: versao === undefined ? "ESTADO_CORRUPTO" : "VERSAO_DESCONHECIDA" };
  }
  if (typeof e.fase !== "string" || !FASES.has(e.fase)) {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  if (e.fase !== "PREFLIGHT" && e.fase !== "PARADA") {
    if (e.ponteiros === null || e.ponteiros === undefined) {
      return { ok: false, motivo: "PONTEIROS_AUSENTES" };
    }
    if (typeof e.ponteiros !== "object" || Array.isArray(e.ponteiros)) {
      return { ok: false, motivo: "ESTADO_CORRUPTO" };
    }
    const ticket = (e.ponteiros as { ticket?: unknown }).ticket;
    if (typeof ticket !== "string" || ticket.length === 0) {
      return { ok: false, motivo: "ESTADO_CORRUPTO" };
    }
  }
  return { ok: true, valor: estado as EstadoGrafoTipo };
}

export function estadoParada(motivo: string): EstadoGrafoTipo {
  return {
    envelope: null,
    ponteiros: null,
    fase: "PARADA",
    motivoParada: motivo,
    admissoesMock: [],
    decisoes: [],
    executor: null,
    resultadoDev: null,
    resultadoVerificacao: null,
    fim: true,
  };
}
