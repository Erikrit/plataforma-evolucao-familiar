export type ResultadoExecutorFalso = {
  tipo: "falso";
  ticket: string;
  resumo: string;
  efeitos: number;
};

/** Executor rotulado `falso` — nunca liga sessão real (D10). */
export function criarExecutorFalso() {
  return {
    rotulo: "falso" as const,
    async executar(ticket: string, objetivo: string): Promise<ResultadoExecutorFalso> {
      return {
        tipo: "falso",
        ticket,
        resumo: `dry-run falso: ${objetivo.slice(0, 120)}`,
        efeitos: 0,
      };
    },
  };
}

export type ExecutorFalso = ReturnType<typeof criarExecutorFalso>;

export function recusarExecutorReal(nome: string): never {
  throw new Error(`EXECUTOR_REAL_RECUSADO:${nome}`);
}
