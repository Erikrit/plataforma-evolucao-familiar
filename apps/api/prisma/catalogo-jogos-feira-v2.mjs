/**
 * Feira do Quintal (V2-JOGOS-2D 06). Duas variantes × três pedidos [M,C,P]; matriz FEI-03.
 * Referências: fases 3, 8 e 13 (primeira variante).
 */
const CENARIOS = [
  [ // 1 — um tipo por pedido
    [[1, 0, 0], [0, 2, 0], [0, 0, 1]],
    [[0, 1, 0], [0, 0, 2], [2, 0, 0]],
  ],
  [ // 2 — terceiro com dois tipos
    [[2, 0, 0], [0, 2, 0], [1, 0, 1]],
    [[0, 2, 0], [0, 0, 2], [0, 1, 1]],
  ],
  [ // 3 — referência FEI-03
    [[3, 0, 0], [0, 4, 0], [2, 0, 2]],
    [[0, 3, 0], [0, 0, 4], [0, 2, 2]],
  ],
  [ // 4
    [[4, 0, 0], [0, 4, 0], [3, 0, 1]],
    [[0, 4, 0], [0, 0, 4], [0, 3, 1]],
  ],
  [ // 5 — um tipo nos dois primeiros; terceiro com três tipos
    [[4, 0, 0], [0, 4, 0], [2, 1, 1]],
    [[0, 4, 0], [0, 0, 4], [1, 2, 1]],
  ],
  [ // 6 — totais 5+
    [[5, 0, 0], [0, 5, 0], [3, 0, 2]],
    [[0, 5, 0], [0, 0, 5], [0, 3, 2]],
  ],
  [ // 7
    [[5, 0, 0], [2, 0, 3], [0, 4, 2]],
    [[0, 5, 0], [0, 2, 3], [4, 0, 2]],
  ],
  [ // 8 — referência FEI-03
    [[0, 0, 5], [3, 0, 2], [0, 4, 3]],
    [[5, 0, 0], [0, 3, 2], [4, 0, 3]],
  ],
  [ // 9
    [[0, 0, 6], [4, 0, 2], [0, 5, 2]],
    [[6, 0, 0], [0, 4, 2], [5, 0, 2]],
  ],
  [ // 10
    [[0, 0, 6], [4, 0, 3], [2, 5, 0]],
    [[6, 0, 0], [0, 4, 3], [0, 2, 5]],
  ],
  [ // 11 — três tipos no terceiro
    [[4, 3, 0], [5, 0, 2], [2, 3, 2]],
    [[3, 0, 4], [0, 5, 2], [3, 2, 2]],
  ],
  [ // 12
    [[4, 3, 0], [5, 0, 3], [2, 3, 3]],
    [[3, 0, 4], [0, 5, 3], [3, 2, 3]],
  ],
  [ // 13 — referência FEI-03
    [[4, 3, 0], [5, 0, 3], [2, 3, 4]],
    [[3, 0, 4], [0, 5, 3], [3, 2, 4]],
  ],
  [ // 14
    [[5, 3, 0], [4, 0, 4], [3, 3, 3]],
    [[3, 0, 5], [0, 4, 4], [3, 3, 3]],
  ],
  [ // 15
    [[5, 4, 0], [6, 0, 3], [3, 4, 4]],
    [[4, 0, 5], [0, 6, 3], [4, 3, 4]],
  ],
];

export const CATALOGO_JOGO_FEIRA_V2 = [{
  id: "feira-quintal",
  ativo: false,
  nome: "Feira do Quintal",
  descricao: "Coloque na cesta o que está no pedido.",
  instrucoes: "Coloque na cesta o que está no pedido.",
  categoria: "numeros",
  tipoMecanica: "feira",
  versao: 1,
  faixaEtariaMin: 4,
  faixaEtariaMax: 10,
  ordemEditorial: 30,
  fases: CENARIOS.map((cenarios, i) => ({
    numero: i + 1,
    trilha: i < 5 ? "pequenos" : i < 10 ? "medios" : "grandes",
    titulo: i === 12 ? "Cesta cheia" : `Pedido ${i + 1}`,
    objetivo: "Conferir os três pedidos da feira.",
    dificuldade: i < 5 ? "simples" : i < 10 ? "media" : "avancada",
    configuracao: { cenarios },
  })),
}];
