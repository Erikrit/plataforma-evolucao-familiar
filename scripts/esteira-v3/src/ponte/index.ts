import { carregarCanônico } from "./carregar-mjs.ts";
import type {
  ModuloAntiLoop,
  ModuloFaixa,
  ModuloFalhaHerdada,
  ModuloRoteamento,
} from "./tipos.ts";

export type PonteCanonica = {
  roteamento: ModuloRoteamento;
  antiLoop: ModuloAntiLoop;
  faixa: ModuloFaixa;
  falhaHerdada: ModuloFalhaHerdada;
};

let cache: PonteCanonica | null = null;

/** Ponte tipada: reutiliza funções puras canônicas; sem efeito próprio. */
export async function obterPonte(): Promise<PonteCanonica> {
  if (cache) return cache;
  const [roteamento, antiLoop, faixa, falhaHerdada] = await Promise.all([
    carregarCanônico<ModuloRoteamento>("roteamento.mjs"),
    carregarCanônico<ModuloAntiLoop>("anti-loop.mjs"),
    carregarCanônico<ModuloFaixa>("faixa-delegada.mjs"),
    carregarCanônico<ModuloFalhaHerdada>("falha-herdada.mjs"),
  ]);
  cache = { roteamento, antiLoop, faixa, falhaHerdada };
  return cache;
}

export function limparCachePonte(): void {
  cache = null;
}
