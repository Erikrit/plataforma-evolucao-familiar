import { Annotation } from "@langchain/langgraph";
import type { EnvelopeSolicitacao } from "../contrato/esquemas.ts";
import type { DecisaoRegistrada, PonteirosGrafo } from "./estado.ts";

export type RotaComunicacao = {
  saida?: string;
  acao?: string;
  motivo?: string;
  destino?: string;
  abreCt?: boolean;
  dono?: string;
};

export type ResultadoComunicacao = {
  fase: string;
  motivoParada: string | null;
  destinoParada: string | null;
  executor: "falso" | null;
  conclusaoReal: false;
  resultadoVerificacao: "PASS_MOCK" | "FAIL_MOCK" | "BLOCKED_MOCK" | null;
  decisoes: DecisaoRegistrada[];
  rota: RotaComunicacao | null;
  registroMock: unknown;
  ponteiros: PonteirosGrafo | null;
  fim: boolean;
};

export const EstadoComunicacao = Annotation.Root({
  envelope: Annotation<EnvelopeSolicitacao | null>,
  ponteiros: Annotation<PonteirosGrafo | null>,
  fase: Annotation<string>,
  motivoParada: Annotation<string | null>,
  destinoParada: Annotation<string | null>,
  decisoes: Annotation<DecisaoRegistrada[]>,
  executor: Annotation<"falso" | null>,
  resultadoDev: Annotation<unknown>,
  resultadoVerificacao: Annotation<"PASS_MOCK" | "FAIL_MOCK" | "BLOCKED_MOCK" | null>,
  conclusaoReal: Annotation<boolean>,
  rota: Annotation<RotaComunicacao | null>,
  registroMock: Annotation<unknown>,
  proxima: Annotation<string>,
  fim: Annotation<boolean>,
});

export type EstadoComunicacaoTipo = typeof EstadoComunicacao.State;

export function paradaComunicacao(
  motivo: string,
  destino: string | null = null,
): ResultadoComunicacao {
  return {
    fase: "PARADA",
    motivoParada: motivo,
    destinoParada: destino,
    executor: null,
    conclusaoReal: false,
    resultadoVerificacao: null,
    decisoes: [],
    rota: null,
    registroMock: null,
    ponteiros: null,
    fim: true,
  };
}
