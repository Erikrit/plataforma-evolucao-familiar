import { recusarExecutorReal } from "./executor-falso.ts";

export type PapelMock = "DEV" | "CONSELHO" | "DIAGNOSTICO" | "VERIFICACAO";

export type RoteiroMock = {
  DEV?: unknown;
  CONSELHO?: unknown;
  DIAGNOSTICO?: unknown;
};

type EnvelopeEco = {
  solicitacaoId: string;
  correlacaoId: string;
  sessaoId: string;
  sequencia: number;
};

function ecoarSeOriginal(
  bruto: unknown,
  atual: EnvelopeEco,
  original: EnvelopeEco,
): unknown {
  if (!bruto || typeof bruto !== "object" || Array.isArray(bruto)) return bruto;
  const obj = structuredClone(bruto) as Record<string, unknown>;
  if (obj.solicitacaoId === original.solicitacaoId) obj.solicitacaoId = atual.solicitacaoId;
  if (obj.correlacaoId === original.correlacaoId) obj.correlacaoId = atual.correlacaoId;
  if (obj.sessaoId === original.sessaoId) obj.sessaoId = atual.sessaoId;
  if (obj.sequencia === original.sequencia) obj.sequencia = atual.sequencia;
  return obj;
}

export type CursoresMock = { DEV: number; CONSELHO: number; DIAGNOSTICO: number };

/** Executores simulados por papel. Nunca ligam sessão real. */
export function criarExecutoresMock(
  roteiro: RoteiroMock,
  cursoresIniciais?: Partial<CursoresMock>,
) {
  const cursores: CursoresMock = {
    DEV: cursoresIniciais?.DEV ?? 0,
    CONSELHO: cursoresIniciais?.CONSELHO ?? 0,
    DIAGNOSTICO: cursoresIniciais?.DIAGNOSTICO ?? 0,
  };
  return {
    rotulo: "falso" as const,
    cursores(): CursoresMock {
      return { ...cursores };
    },
    invocar(papel: PapelMock, atual?: EnvelopeEco, original?: EnvelopeEco): unknown {
      if (papel === "VERIFICACAO") {
        throw new Error("VERIFICADOR_NAO_E_EXECUTOR_DE_PAPEL");
      }
      const bruto = roteiro[papel];
      if (bruto === undefined) {
        return { __ausente: true, papel };
      }
      const escolhido = Array.isArray(bruto)
        ? bruto[Math.min(cursores[papel] ?? 0, Math.max(bruto.length - 1, 0))]
        : bruto;
      cursores[papel] = (cursores[papel] ?? 0) + 1;
      if (escolhido === undefined) {
        return { __ausente: true, papel };
      }
      const copia = structuredClone(escolhido);
      if (atual && original) return ecoarSeOriginal(copia, atual, original);
      return copia;
    },
  };
}

export function recusarPapelReal(nome: string): never {
  return recusarExecutorReal(nome);
}
