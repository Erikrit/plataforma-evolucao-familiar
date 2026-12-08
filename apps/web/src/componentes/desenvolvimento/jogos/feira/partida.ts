/** Feira do Quintal — lógica pura (FEI-01 / FEI-02 / FEI-ACE). */

export const PRODUTOS = [0, 1, 2] as const;
export type CodigoProduto = (typeof PRODUTOS)[number];
export type Pedido = readonly [number, number, number];

export type EstadoFeira = "editando" | "pedido_ok" | "concluida";

export const NOMES: Record<CodigoProduto, readonly [string, string, string]> = {
  0: ["maçã", "maçãs", "🍎"],
  1: ["cenoura", "cenouras", "🥕"],
  2: ["pera", "peras", "🍐"],
};

export const LIMITE_CESTA = 12;
export const INSTRUCAO = "Coloque na cesta o que está no pedido.";

export function rotuloQuantidade(tipo: CodigoProduto, n: number) {
  return `${n} ${NOMES[tipo][n === 1 ? 0 : 1]}`;
}

export function contarCesta(cesta: readonly number[]) {
  const contagem: [number, number, number] = [0, 0, 0];
  for (const item of cesta) contagem[item as CodigoProduto] += 1;
  return contagem;
}

/** Primeiro ajuste na ordem maçã → cenoura → pera (FEI-02). */
export function diferencaPedido(pedido: Pedido, cesta: readonly number[]) {
  const contagem = contarCesta(cesta);
  for (const tipo of PRODUTOS) {
    const delta = pedido[tipo] - contagem[tipo];
    if (delta > 0) return `Acrescente ${rotuloQuantidade(tipo, delta)}.`;
    if (delta < 0) return `Retire ${rotuloQuantidade(tipo, -delta)}.`;
  }
  return null;
}

export function criarPartida(pedidos: readonly Pedido[]) {
  if (pedidos.length !== 3) throw new Error("Feira precisa de três pedidos.");
  let rodada = 0;
  let cesta: number[] = [];
  let estado: EstadoFeira = "editando";
  let dicas = 0;

  return {
    estado: () => estado,
    rodada: () => rodada,
    cesta: () => cesta.slice(),
    pedido: () => pedidos[rodada],
    dicasUsadas: () => dicas,
    acrescentar(tipo: number): string | null {
      if (estado !== "editando") return null;
      if (tipo !== 0 && tipo !== 1 && tipo !== 2) return null;
      if (cesta.length >= LIMITE_CESTA) {
        return "Cesta cheia. Retire um item para liberar espaço.";
      }
      cesta.push(tipo);
      return `Na cesta: ${cesta.length} ${cesta.length === 1 ? "item." : "itens."}`;
    },
    remover(indice: number): string | null {
      if (estado !== "editando") return null;
      if (indice < 0 || indice >= cesta.length) return null;
      cesta.splice(indice, 1);
      return "Item retirado.";
    },
    diferenca() {
      return diferencaPedido(pedidos[rodada], cesta);
    },
    /** Conferir pedido; com pedido já aceito, avança exatamente uma rodada. */
    conferir(): "erro" | "ok" | "proximo" | "concluida" | null {
      if (estado === "concluida") return null;
      if (estado === "pedido_ok") {
        rodada += 1;
        cesta = [];
        dicas = 0;
        estado = "editando";
        return "proximo";
      }
      const ajuste = diferencaPedido(pedidos[rodada], cesta);
      if (ajuste) return "erro";
      if (rodada === pedidos.length - 1) {
        estado = "concluida";
        return "concluida";
      }
      estado = "pedido_ok";
      return "ok";
    },
    dica() {
      dicas += 1;
      if (dicas === 1) return "Compare cada figura do pedido com as da cesta.";
      return diferencaPedido(pedidos[rodada], cesta) || "O pedido está certo. Confira a cesta.";
    },
    reiniciar() {
      rodada = 0;
      cesta = [];
      estado = "editando";
      dicas = 0;
    },
  };
}

export type PartidaFeira = ReturnType<typeof criarPartida>;
