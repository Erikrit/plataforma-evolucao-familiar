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
