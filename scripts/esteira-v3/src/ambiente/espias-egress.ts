import dns from "node:dns";
import http from "node:http";
import https from "node:https";
import net from "node:net";

export type RegistroEgress = {
  via: string;
  alvo: string;
  em: number;
  bloqueado?: boolean;
};

export type ControleEspias = {
  registros: RegistroEgress[];
  cobertura: string[];
  restaurar: () => void;
};

type FetchLike = typeof globalThis.fetch;

function eLocal(alvo: string): boolean {
  return (
    /^(https?:\/\/)?(127\.0\.0\.1|localhost|\[::1\])(:|\/|$)/i.test(alvo) ||
    alvo === "127.0.0.1" ||
    alvo === "localhost" ||
    alvo === "::1"
  );
}

function hostDe(args: unknown[]): string {
  const a0 = args[0];
  if (typeof a0 === "string") return a0;
  if (typeof a0 === "number" && typeof args[1] === "string") return args[1];
  if (a0 && typeof a0 === "object") {
    const o = a0 as { host?: string; hostname?: string; href?: string; path?: string };
    if (o.path && !o.host && !o.hostname) return "localhost";
    return String(o.href ?? o.host ?? o.hostname ?? "");
  }
  return "";
}

/**
 * Espiões de fetch/http/https/net/dns. Com bloquearExterno, recusa tráfego não local.
 * Não é isolamento de SO.
 */
export function instalarEspiasEgress(opcoes?: {
  permitirLocalhost?: boolean;
  bloquearExterno?: boolean;
}): ControleEspias {
  const registros: RegistroEgress[] = [];
  const permitirLocal = opcoes?.permitirLocalhost ?? true;
  const bloquear = opcoes?.bloquearExterno ?? false;

  const originalFetch = globalThis.fetch;
  const originalHttpRequest = http.request;
  const originalHttpGet = http.get;
  const originalHttpsRequest = https.request;
  const originalHttpsGet = https.get;
  const originalConnect = net.connect;
  const originalCreateConnection = net.createConnection;
  const originalLookup = dns.lookup;
  const originalPromisesLookup = dns.promises.lookup;
  const instrumentado = {
    fetch: false,
    http: false,
    https: false,
    net: false,
    dns: false,
  };

  const deveBloquear = (alvo: string) => {
    if (!alvo) return false;
    if (permitirLocal && eLocal(alvo)) return false;
    return bloquear;
  };

  const registrar = (via: string, alvo: string, bloqueado: boolean) => {
    if (permitirLocal && eLocal(alvo) && !bloqueado) return;
    if (!alvo) return;
    registros.push({ via, alvo, em: Date.now(), bloqueado });
  };

  globalThis.fetch = (async (input: Parameters<FetchLike>[0], init?: RequestInit) => {
    const alvo =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.toString()
          : (input as Request).url;
    if (deveBloquear(alvo)) {
      registrar("fetch", alvo, true);
      throw new Error("EGRESS_BLOQUEADO");
    }
    registrar("fetch", alvo, false);
    return originalFetch(input, init);
  }) as FetchLike;
  instrumentado.fetch = globalThis.fetch !== originalFetch;

  const envolverRequest = (
    original: typeof http.request,
    via: string,
  ): typeof http.request => {
    const wrapped = function (...args: unknown[]) {
      const alvo = hostDe(args);
      if (deveBloquear(alvo)) {
        registrar(via, alvo, true);
        throw new Error("EGRESS_BLOQUEADO");
      }
      registrar(via, alvo, false);
      return original(...(args as Parameters<typeof http.request>));
    };
    return wrapped as typeof http.request;
  };

  (http as { request: typeof http.request }).request = envolverRequest(originalHttpRequest, "http.request");
  (http as { get: typeof http.get }).get = envolverRequest(originalHttpGet, "http.get") as typeof http.get;
  (https as { request: typeof https.request }).request = envolverRequest(
    originalHttpsRequest as typeof http.request,
    "https.request",
  ) as typeof https.request;
  (https as { get: typeof https.get }).get = envolverRequest(
    originalHttpsGet as typeof http.request,
    "https.get",
  ) as typeof https.get;
  instrumentado.http = http.request !== originalHttpRequest;
  instrumentado.https = https.request !== originalHttpsRequest;

  const envolverConnect = (original: typeof net.connect, via: string): typeof net.connect => {
    const wrapped = function (...args: unknown[]) {
      const alvo = hostDe(args);
      if (deveBloquear(alvo)) {
        registrar(via, alvo, true);
        throw new Error("EGRESS_BLOQUEADO");
      }
      registrar(via, alvo, false);
      return original(...(args as Parameters<typeof net.connect>));
    };
    return wrapped as typeof net.connect;
  };
  (net as { connect: typeof net.connect }).connect = envolverConnect(originalConnect, "net.connect");
  (net as { createConnection: typeof net.createConnection }).createConnection = envolverConnect(
    originalCreateConnection,
    "net.createConnection",
  );
  instrumentado.net = net.connect !== originalConnect;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (dns as any).lookup = function (hostname: string, ...rest: unknown[]) {
    if (deveBloquear(hostname)) {
      registrar("dns.lookup", hostname, true);
      const cb = rest.find((x) => typeof x === "function") as
        | ((err: Error) => void)
        | undefined;
      if (cb) {
        cb(new Error("EGRESS_BLOQUEADO"));
        return;
      }
      throw new Error("EGRESS_BLOQUEADO");
    }
    registrar("dns.lookup", hostname, false);
    return originalLookup(hostname, ...(rest as Parameters<typeof dns.lookup> extends [string, ...infer R] ? R : never));
  };

  dns.promises.lookup = (async (hostname: string, options?: unknown) => {
    if (deveBloquear(hostname)) {
      registrar("dns.promises.lookup", hostname, true);
      throw new Error("EGRESS_BLOQUEADO");
    }
    registrar("dns.promises.lookup", hostname, false);
    return originalPromisesLookup(hostname, options as never);
  }) as typeof dns.promises.lookup;
  instrumentado.dns = dns.lookup !== originalLookup;

  return {
    registros,
    cobertura: Object.entries(instrumentado)
      .filter(([, ok]) => ok)
      .map(([k]) => k),
    restaurar: () => {
      globalThis.fetch = originalFetch;
      (http as { request: typeof http.request }).request = originalHttpRequest;
      (http as { get: typeof http.get }).get = originalHttpGet;
      (https as { request: typeof https.request }).request = originalHttpsRequest;
      (https as { get: typeof https.get }).get = originalHttpsGet;
      (net as { connect: typeof net.connect }).connect = originalConnect;
      (net as { createConnection: typeof net.createConnection }).createConnection =
        originalCreateConnection;
      dns.lookup = originalLookup;
      dns.promises.lookup = originalPromisesLookup;
    },
  };
}
