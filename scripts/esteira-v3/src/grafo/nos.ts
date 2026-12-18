import { validarEnvelope } from "../contrato/esquemas.ts";
import {
  envelopeSemComando,
  referenciasPermitidas,
} from "../contrato/politica.ts";
import { criarExecutorFalso } from "../efeitos/executor-falso.ts";
import { PortaIdempotenteMock } from "../efeitos/porta-idempotente.ts";
import { obterPonte } from "../ponte/index.ts";
import { ponteirosDe, type EstadoGrafoTipo } from "./estado.ts";

export type DependenciasGrafo = {
  porta: PortaIdempotenteMock;
  admissaoMock: Set<string>;
};

export function criarDependencias(): DependenciasGrafo {
  return {
    porta: new PortaIdempotenteMock(),
    admissaoMock: new Set<string>(),
  };
}

export async function noPreflight(
  estado: EstadoGrafoTipo,
): Promise<Partial<EstadoGrafoTipo>> {
  const bruto = estado.envelope;
  const v = validarEnvelope(bruto);
  if (!v.ok) {
    return { fase: "PARADA", motivoParada: v.motivo, fim: true };
  }
  const cmd = envelopeSemComando(v.valor);
  if (!cmd.ok) {
    return { fase: "PARADA", motivoParada: cmd.motivo, fim: true };
  }
  const refs = referenciasPermitidas(v.valor.referencias);
  if (!refs.ok) {
    return { fase: "PARADA", motivoParada: refs.motivo, fim: true };
  }
  return {
    envelope: v.valor,
    ponteiros: ponteirosDe(v.valor),
    fase: "ADMISSAO",
    motivoParada: null,
  };
}

export async function noAdmissao(
  estado: EstadoGrafoTipo,
  deps: DependenciasGrafo,
): Promise<Partial<EstadoGrafoTipo>> {
  const env = estado.envelope;
  if (!env) {
    return { fase: "PARADA", motivoParada: "ESTADO_AUSENTE", fim: true };
  }
  const chave = PortaIdempotenteMock.chaveLogica("admissao", env.solicitacaoId);
  const r = await deps.porta.executar(chave, () => {
    deps.admissaoMock.add(env.solicitacaoId);
    return { admitido: env.solicitacaoId };
  });
  return {
    fase: "SELECIONAR",
    admissoesMock: [...deps.admissaoMock],
    decisoes: [
      ...estado.decisoes,
      { origem: "ADMISSAO", acao: r.executou ? "ADMITIDO" : "IDEMPOTENTE" },
    ],
  };
}

export async function noSelecionar(
  estado: EstadoGrafoTipo,
): Promise<Partial<EstadoGrafoTipo>> {
  if (!estado.ponteiros?.ticket) {
    return { fase: "PARADA", motivoParada: "TICKET_AUSENTE", fim: true };
  }
  // F1: fixtures fictícios apenas — não lê FILA/estado reais (D11).
  return {
    fase: "DEV",
    decisoes: [...estado.decisoes, { origem: "SELECIONAR", acao: "TICKET_FICTICIO" }],
  };
}

export async function noDev(
  estado: EstadoGrafoTipo,
  deps: DependenciasGrafo,
): Promise<Partial<EstadoGrafoTipo>> {
  const env = estado.envelope;
  if (!env) {
    return { fase: "PARADA", motivoParada: "ESTADO_AUSENTE", fim: true };
  }
  const executor = criarExecutorFalso();
  const chave = PortaIdempotenteMock.chaveLogica(
    "dev-mock",
    `${env.ticket}:${env.objetivo}`,
  );
  const r = await deps.porta.executar(chave, () =>
    executor.executar(env.ticket, env.objetivo),
  );
  return {
    fase: "VERIFICACAO",
    executor: "falso",
    resultadoDev: r.resultado,
    decisoes: [
      ...estado.decisoes,
      { origem: "DEV", acao: r.executou ? "EXECUTOR_FALSO" : "IDEMPOTENTE" },
    ],
  };
}

export async function noVerificacao(
  estado: EstadoGrafoTipo,
): Promise<Partial<EstadoGrafoTipo>> {
  if (estado.executor !== "falso") {
    return { fase: "PARADA", motivoParada: "EXECUTOR_NAO_FALSO", fim: true };
  }
  return {
    fase: "DECIDIR",
    resultadoVerificacao: "PASS_MOCK",
    decisoes: [...estado.decisoes, { origem: "VERIFICACAO", acao: "PASS_MOCK" }],
  };
}

export async function noDecidir(
  estado: EstadoGrafoTipo,
): Promise<Partial<EstadoGrafoTipo>> {
  const env = estado.envelope;
  if (!env) {
    return { fase: "PARADA", motivoParada: "ESTADO_AUSENTE", fim: true };
  }
  const ponte = await obterPonte();
  // Decisão via módulo canônico — nunca regra própria no grafo.
  const roteado = ponte.roteamento.rotearEvento({
    tipo: "GATE",
    status: "PASS",
  });
  if (roteado.acao === "PARAR") {
    const motivo = roteado.motivo ?? "ROTEAMENTO_PARAR";
    return {
      fase: "PARADA",
      motivoParada: motivo,
      decisoes: [
        ...estado.decisoes,
        { origem: "DECIDIR", acao: "PARAR", motivo },
      ],
      fim: true,
    };
  }
  return {
    fase: "FIM",
    fim: true,
    decisoes: [
      ...estado.decisoes,
      { origem: "DECIDIR", acao: String(roteado.acao) },
    ],
  };
}
