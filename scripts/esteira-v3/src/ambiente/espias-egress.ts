import http from "node:http";
import https from "node:https";

export type RegistroEgress = {
  via: string;
  alvo: string;
  em: number;
};

export type ControleEspias = {
  registros: RegistroEgress[];
  restaurar: () => void;
};

type FetchLike = typeof globalThis.fetch;

/**
 * Instalar ANTES de importar @langchain/* quando possível.
 * Conta tentativas de egress via fetch/http/https.
 * Não espiona net/dns (quebra listen local e não prova isolamento de SO).
 */
export function instalarEspiasEgress(opcoes?: {
  permitirLocalhost?: boolean;
}): ControleEspias {
  const registros: RegistroEgress[] = [];
  const permitirLocal = opcoes?.permitirLocalhost ?? true;

  const originalFetch = globalThis.fetch;
  const originalHttp = http.request;
  const originalHttps = https.request;

  const eLocal = (alvo: string) =>
    /^(https?:\/\/)?(127\.0\.0\.1|localhost|\[::1\])(:|\/|$)/i.test(alvo) ||
    alvo === "127.0.0.1" ||
    alvo === "localhost";

  const registrar = (via: string, alvo: string) => {
    if (permitirLocal && eLocal(alvo)) return;
    if (!alvo) return;
    registros.push({ via, alvo, em: Date.now() });
  };

  globalThis.fetch = (async (input: Parameters<FetchLike>[0], init?: RequestInit) => {
    const alvo =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.toString()
          : (input as Request).url;
    registrar("fetch", alvo);
    return originalFetch(input, init);
  }) as FetchLike;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (http as any).request = function (...args: any[]) {
    const opt = args[0];
    const alvo =
      typeof opt === "string"
        ? opt
        : String(opt?.href ?? opt?.host ?? opt?.hostname ?? "");
    registrar("http.request", alvo);
    return originalHttp.apply(this, args as never);
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (https as any).request = function (...args: any[]) {
    const opt = args[0];
    const alvo =
      typeof opt === "string"
        ? opt
        : String(opt?.href ?? opt?.host ?? opt?.hostname ?? "");
    registrar("https.request", alvo);
    return originalHttps.apply(this, args as never);
  };

  return {
    registros,
    restaurar: () => {
      globalThis.fetch = originalFetch;
      (http as { request: typeof http.request }).request = originalHttp;
      (https as { request: typeof https.request }).request = originalHttps;
    },
  };
}
