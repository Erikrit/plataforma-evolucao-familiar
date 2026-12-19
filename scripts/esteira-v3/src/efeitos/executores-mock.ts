import { recusarExecutorReal } from "./executor-falso.ts";

export type PapelMock = "DEV" | "CONSELHO" | "DIAGNOSTICO" | "VERIFICACAO";

export type RoteiroMock = {
  DEV?: unknown;
  CONSELHO?: unknown;
  DIAGNOSTICO?: unknown;
};

/** Executores simulados por papel. Nunca ligam sessão real. */
export function criarExecutoresMock(roteiro: RoteiroMock) {
  return {
    rotulo: "falso" as const,
    invocar(papel: PapelMock): unknown {
      if (papel === "VERIFICACAO") {
        throw new Error("VERIFICADOR_NAO_E_EXECUTOR_DE_PAPEL");
      }
      const bruto = roteiro[papel];
      if (bruto === undefined) {
        return { __ausente: true, papel };
      }
      return structuredClone(bruto);
    },
  };
}

export function recusarPapelReal(nome: string): never {
  return recusarExecutorReal(nome);
}
