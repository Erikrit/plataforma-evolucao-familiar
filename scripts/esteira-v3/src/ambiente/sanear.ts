const PREFIXOS = ["LANGSMITH_", "LANGCHAIN_", "LANGGRAPH_"] as const;

export type SnapshotEnv = Record<string, string | undefined>;

export function eVariavelTelemetria(chave: string): boolean {
  const upper = chave.toUpperCase();
  return PREFIXOS.some((p) => upper.startsWith(p));
}

/** Cópia do ambiente sem telemetria Lang*. Usar no pai antes de spawnar o runtime. */
export function ambienteSemTelemetria(
  env: NodeJS.ProcessEnv = process.env,
): NodeJS.ProcessEnv {
  const limpo: NodeJS.ProcessEnv = { ...env };
  for (const chave of Object.keys(limpo)) {
    if (eVariavelTelemetria(chave)) delete limpo[chave];
  }
  return limpo;
}

/** Remove variáveis de telemetria Lang* do ambiente do processo (inclui herança). Snapshot só com nomes. */
export function sanearAmbienteTelemetria(
  env: NodeJS.ProcessEnv = process.env,
): { removidas: string[]; snapshot: SnapshotEnv } {
  const removidas: string[] = [];
  const snapshot: SnapshotEnv = {};
  for (const chave of Object.keys(env)) {
    if (eVariavelTelemetria(chave)) {
      snapshot[chave] = undefined;
      delete env[chave];
      removidas.push(chave);
    }
  }
  return { removidas, snapshot };
}

export function restaurarAmbiente(snapshot: SnapshotEnv, env: NodeJS.ProcessEnv = process.env): void {
  for (const [k, v] of Object.entries(snapshot)) {
    if (v === undefined) delete env[k];
    else env[k] = v;
  }
}
