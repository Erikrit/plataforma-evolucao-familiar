import { END, MemorySaver, START, StateGraph } from "@langchain/langgraph";
import { sanearAmbienteTelemetria } from "../ambiente/sanear.ts";
import {
  criarDependenciasComunicacao,
  noClassificar,
  noConselho,
  noDevComunicacao,
  noDiagnostico,
  noPosPapel,
  noPreflightComunicacao,
  noVerificacaoComunicacao,
  type DependenciasComunicacao,
} from "./nos-comunicacao.ts";
import {
  EstadoComunicacao,
  paradaComunicacao,
  type EstadoComunicacaoTipo,
  type ResultadoComunicacao,
} from "./estado-comunicacao.ts";

export type GrafoComunicacao = {
  deps: DependenciasComunicacao;
  checkpointer: MemorySaver;
  app: ReturnType<ReturnType<typeof montarGrafoComunicacao>["compile"]>;
  entradaBruta: unknown;
};

function destino(s: EstadoComunicacaoTipo): string {
  if (s.fim || s.proxima === "PARADA" || s.fase === "PARADA") return "PARADA";
  if (s.proxima === "FIM" || s.fase === "FIM") return "FIM";
  return s.proxima;
}

function montarGrafoComunicacao(g: { deps: DependenciasComunicacao; entradaBruta: unknown }) {
  return new StateGraph(EstadoComunicacao)
    .addNode("PREFLIGHT", (s) => noPreflightComunicacao(s, g.deps, g.entradaBruta))
    .addNode("CLASSIFICAR", (s) => noClassificar(s, g.deps))
    .addNode("DEV", (s) => noDevComunicacao(s, g.deps))
    .addNode("CONSELHO", (s) => noConselho(s, g.deps))
    .addNode("DIAGNOSTICO", (s) => noDiagnostico(s, g.deps))
    .addNode("POS", (s) => noPosPapel(s, g.deps))
    .addNode("VERIFICACAO", (s) => noVerificacaoComunicacao(s, g.deps))
    .addEdge(START, "PREFLIGHT")
    .addConditionalEdges("PREFLIGHT", destino, {
      CLASSIFICAR: "CLASSIFICAR",
      PARADA: END,
      FIM: END,
      DEV: "DEV",
      CONSELHO: "CONSELHO",
      DIAGNOSTICO: "DIAGNOSTICO",
      VERIFICACAO: "VERIFICACAO",
    })
    .addConditionalEdges("CLASSIFICAR", destino, {
      CLASSIFICAR: "CLASSIFICAR",
      PARADA: END,
      FIM: END,
      DEV: "DEV",
      CONSELHO: "CONSELHO",
      DIAGNOSTICO: "DIAGNOSTICO",
      VERIFICACAO: "VERIFICACAO",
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
    })
    .addConditionalEdges("VERIFICACAO", destino, {
      CLASSIFICAR: "CLASSIFICAR",
      PARADA: END,
      FIM: END,
      DEV: "DEV",
      CONSELHO: "CONSELHO",
      DIAGNOSTICO: "DIAGNOSTICO",
      VERIFICACAO: "VERIFICACAO",
    });
}

export async function criarGrafoComunicacao(): Promise<GrafoComunicacao> {
  const deps = await criarDependenciasComunicacao();
  const checkpointer = new MemorySaver();
  const holder: GrafoComunicacao = {
    deps,
    checkpointer,
    entradaBruta: null,
    app: null as unknown as GrafoComunicacao["app"],
  };
  holder.app = montarGrafoComunicacao(holder).compile({ checkpointer });
  return holder;
}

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

function resultadoDeEstado(
  s: EstadoComunicacaoTipo,
  deps: DependenciasComunicacao,
): ResultadoComunicacao & { orcamento: ReturnType<typeof snapshotOrcamento> } {
  return {
    fase: s.fase,
    motivoParada: s.motivoParada,
    destinoParada: s.destinoParada,
    executor: s.executor,
    conclusaoReal: false,
    resultadoVerificacao: s.resultadoVerificacao,
    decisoes: s.decisoes ?? [],
    rota: s.rota,
    registroMock: s.registroMock,
    ponteiros: s.ponteiros,
    fim: s.fim,
    orcamento: snapshotOrcamento(deps),
  };
}

let seq = 0;

export async function executarComunicacao(
  bruto: unknown,
  opcoes?: { grafo?: GrafoComunicacao },
): Promise<ResultadoComunicacao & { orcamento: ReturnType<typeof snapshotOrcamento> }> {
  sanearAmbienteTelemetria();
  const g = opcoes?.grafo ?? (await criarGrafoComunicacao());
  g.entradaBruta = bruto;
  seq += 1;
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
  try {
    const saida = (await g.app.invoke(entrada, {
      configurable: { thread_id: `f2-${seq}` },
    })) as EstadoComunicacaoTipo;
    return resultadoDeEstado(saida, g.deps);
  } catch {
    return {
      ...paradaComunicacao("ESTADO_CORRUPTO"),
      orcamento: snapshotOrcamento(g.deps),
    };
  }
}
