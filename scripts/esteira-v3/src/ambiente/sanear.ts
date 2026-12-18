const PREFIXOS = ["LANGSMITH_", "LANGCHAIN_", "LANGGRAPH_"] as const;

export type SnapshotEnv = Record<string, string | undefined>;

/** Remove variáveis de telemetria Lang* do ambiente do processo (inclui herança). */
export function sanearAmbienteTelemetria(
  env: NodeJS.ProcessEnv = process.env,
): { removidas: string[]; snapshot: SnapshotEnv } {
  const removidas: string[] = [];
  const snapshot: SnapshotEnv = {};
  for (const chave of Object.keys(env)) {
    if (PREFIXOS.some((p) => chave.startsWith(p))) {
      snapshot[chave] = env[chave];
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
