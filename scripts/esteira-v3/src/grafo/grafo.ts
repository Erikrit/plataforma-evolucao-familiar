import { END, MemorySaver, START, StateGraph } from "@langchain/langgraph";
import { sanearAmbienteTelemetria } from "../ambiente/sanear.ts";
import { EstadoGrafo, estadoParada, validarEstadoRetomada, type EstadoGrafoTipo } from "./estado.ts";
import {
  criarDependencias,
  noAdmissao,
  noDecidir,
  noDev,
  noPreflight,
  noSelecionar,
  noVerificacao,
  type DependenciasGrafo,
} from "./nos.ts";
import type { EnvelopeSolicitacao } from "../contrato/esquemas.ts";

export type GrafoCompilado = {
  deps: DependenciasGrafo;
  checkpointer: MemorySaver;
  app: ReturnType<ReturnType<typeof montarGrafo>["compile"]>;
};

function montarGrafo(deps: DependenciasGrafo) {
  return new StateGraph(EstadoGrafo)
    .addNode("PREFLIGHT", (s) => noPreflight(s))
    .addNode("ADMISSAO", (s) => noAdmissao(s, deps))
    .addNode("SELECIONAR", (s) => noSelecionar(s))
    .addNode("DEV", (s) => noDev(s, deps))
    .addNode("VERIFICACAO", (s) => noVerificacao(s))
    .addNode("DECIDIR", (s) => noDecidir(s))
    .addEdge(START, "PREFLIGHT")
    .addConditionalEdges("PREFLIGHT", (s) => (s.fim ? "PARADA" : "ADMISSAO"), {
      ADMISSAO: "ADMISSAO",
      PARADA: END,
    })
    .addConditionalEdges("ADMISSAO", (s) => (s.fim ? "PARADA" : "SELECIONAR"), {
      SELECIONAR: "SELECIONAR",
      PARADA: END,
    })
    .addConditionalEdges("SELECIONAR", (s) => (s.fim ? "PARADA" : "DEV"), {
      DEV: "DEV",
      PARADA: END,
    })
    .addConditionalEdges("DEV", (s) => (s.fim ? "PARADA" : "VERIFICACAO"), {
      VERIFICACAO: "VERIFICACAO",
      PARADA: END,
    })
    .addConditionalEdges("VERIFICACAO", (s) => (s.fim ? "PARADA" : "DECIDIR"), {
      DECIDIR: "DECIDIR",
      PARADA: END,
    })
    .addEdge("DECIDIR", END);
}

export function criarGrafoDryRun(opcoes?: {
  interruptBefore?: Array<
    "PREFLIGHT" | "ADMISSAO" | "SELECIONAR" | "DEV" | "VERIFICACAO" | "DECIDIR"
  >;
}): GrafoCompilado {
  const deps = criarDependencias();
  const checkpointer = new MemorySaver();
  const app = montarGrafo(deps).compile({
    checkpointer,
    ...(opcoes?.interruptBefore ? { interruptBefore: opcoes.interruptBefore } : {}),
  });
  return { deps, checkpointer, app };
}

export async function executarDryRun(
  envelope: EnvelopeSolicitacao | null,
  opcoes?: { threadId?: string; grafo?: GrafoCompilado },
): Promise<EstadoGrafoTipo> {
  sanearAmbienteTelemetria();
  const g = opcoes?.grafo ?? criarGrafoDryRun();
  const threadId = opcoes?.threadId ?? `f1-${Date.now()}`;
  const entrada: Partial<EstadoGrafoTipo> = {
    envelope,
    ponteiros: null,
    fase: "PREFLIGHT",
    motivoParada: null,
    admissoesMock: [],
    decisoes: [],
    executor: null,
    resultadoDev: null,
    resultadoVerificacao: null,
    fim: false,
  };
  const saida = (await g.app.invoke(entrada, {
    configurable: { thread_id: threadId },
  })) as EstadoGrafoTipo;
  return saida;
}

export async function retomarDryRun(
  grafo: GrafoCompilado,
  threadId: string,
): Promise<EstadoGrafoTipo> {
  const antes = grafo.deps.porta.contador;
  let snap;
  try {
    snap = await grafo.app.getState({ configurable: { thread_id: threadId } });
  } catch {
    return estadoParada("THREAD_DESCONHECIDO");
  }
  const checkpointId = snap?.config?.configurable?.checkpoint_id;
  if (!checkpointId) {
    if (grafo.deps.porta.contador !== antes) {
      return estadoParada("EFEITO_INDEVIDO_NA_RETOMADA");
    }
    return estadoParada("THREAD_DESCONHECIDO");
  }
  const validacao = validarEstadoRetomada(snap.values);
  if (!validacao.ok) {
    return estadoParada(validacao.motivo);
  }
  const saida = (await grafo.app.invoke(null, {
    configurable: { thread_id: threadId },
  })) as EstadoGrafoTipo;
  return saida;
}
