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
  const [roteamento, antiLoop, faixa, falhaMod] = await Promise.all([
    carregarCanônico<ModuloRoteamento>("roteamento.mjs"),
    carregarCanônico<ModuloAntiLoop>("anti-loop.mjs"),
    carregarCanônico<ModuloFaixa>("faixa-delegada.mjs"),
    carregarCanônico<ModuloFalhaHerdada & Record<string, unknown>>("falha-herdada.mjs"),
  ]);
  // O módulo canônico inteiro é carregado (imports de fs/child_process no arquivo);
  // a ponte expõe só a operação pura elegivelHerdada.
  const falhaHerdada: ModuloFalhaHerdada = {
    elegivelHerdada: falhaMod.elegivelHerdada,
  };
  cache = { roteamento, antiLoop, faixa, falhaHerdada };
  return cache;
}

export function limparCachePonte(): void {
  cache = null;
}
