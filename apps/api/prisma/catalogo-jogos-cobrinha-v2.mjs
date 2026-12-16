// Cada linha segue da cabeça à cauda. As cores têm ordem estável para a referência COB-03.
// HOM-08F-03: Médio inicia com 6. Produto aceitou Fácil 11–15 com 6 (régua; 2026-12-08).

const tabuleiros = [
  [ // Fase 1
    [[2,3,11], [37,29,21], [43,42,41], [63,55,54]],
    [[2,10,9], [63,62,61], [4,12,20], [41,40,32]],
  ],
  [ // Fase 2
    [[5,13,14], [15,23,31], [53,54,55], [57,49,48,56]],
    [[24,25,33], [20,12,13], [4,3,2,1], [48,56,57]],
  ],
  [ // Fase 3
    [[56,57,58], [63,55,47], [3,4,5], [16,8,0]],
    [[27,26,18], [41,49,50], [56,57,58,59], [19,11,3]],
  ],
  [ // Fase 4 — v1 trocada (PILOTO-01 04): repetia a fase 3 v2; mesmas métricas, outro tabuleiro.
    [[17,16,8], [11,19,27], [46,38,30,22], [33,34,42]],
    [[57,56,48], [34,42,41], [21,22,14], [24,16,8,0]],
  ],
  [ // Fase 5
    [[11,10,2], [5,6,7], [0,8,9], [15,14,13,12]],
    [[8,16,17], [44,45,37], [20,12,11], [36,28,27,26]],
  ],
  [ // Fase 6 — 5 cobras
    [[56,48,40,32,33], [14,15,7], [2,3,4], [28,20,12], [52,51,50]],
    [[57,58,50,49,48], [46,47,55], [32,40,41], [9,17,25], [39,31,23]],
  ],
  [ // Fase 7
    [[8,16,24], [18,10,2], [63,62,61,53], [29,30,31], [60,59,58,50]],
    [[61,62,63,55,54], [52,51,43], [19,27,26], [50,58,59,60], [36,44,45]],
  ],
  [ // Fase 8
    [[44,52,60], [3,2,10], [33,41,42], [36,37,45], [40,32,24,25]],
    [[38,30,22,14], [15,23,31,39], [47,46,54], [7,6,5], [21,20,12,13]],
  ],
  [ // Fase 9 — v1 trocada (PILOTO-01 04): repetia a fase 8 v2; mesmas métricas, outro tabuleiro.
    [[45,46,47], [26,34,42,50], [44,36,28,20], [11,10,9,1], [59,60,61]],
    [[42,43,35], [36,44,45], [54,55,47], [48,40,32,24], [52,53,61,62,63]],
  ],
  [ // Fase 10
    [[61,60,59,58], [35,27,19], [36,37,29,21], [50,51,43], [42,41,33,32]],
    [[33,25,24], [2,1,9,17], [34,42,43,51], [35,36,28,27], [10,18,26]],
  ],
  [ // Fase 11 — 6 cobras (régua; teto Fácil=5 em NEEDS_DECISION)
    [[10,2,1], [20,12,4], [58,59,60], [17,16,24,32], [27,35,34,42], [0,8,9]],
    [[36,35,27], [30,38,37,45], [51,43,42,50], [12,4,3], [60,61,53], [23,22,14]],
  ],
  [ // Fase 12
    [[54,53,45,37], [49,50,42], [25,17,18], [35,43,51], [3,2,10], [34,33,41]],
    [[27,19,18], [32,40,41], [17,16,8,9,10], [37,38,46,45], [33,34,26], [15,7,6]],
  ],
  [ // Fase 13 — Nó de saída (também no Médio[0])
    [[43,44,45,53,61,62,54,55,47,46], [0,8,16,17,25,33,32,40,41], [56,48,49,57,58,59,51,50,42], [9,10,18,26,27,35,34], [19,20,12,13,21,29,28,36], [15,14,22,23,31,30,38,39]],
    [[43,44,45,53,61,62,54,55,47,46], [0,8,16,17,25,33,32,40,41], [56,48,49,57,58,59,51,50,42], [9,10,18,26,27,35,34], [19,20,12,13,21,29,28,36], [15,14,22,23,31,30,38]],
  ],
  [ // Fase 14
    [[49,48,40], [55,47,46], [16,8,9], [29,37,38,39,31], [54,62,61,60], [56,57,58,50]],
    [[41,40,32,24,16,17], [51,43,35], [47,46,54,53], [31,23,15,14,6], [37,38,39], [50,58,59]],
  ],
  [ // Fase 15
    [[14,6,7], [40,48,49,50], [13,5,4], [59,51,43,44,45,46], [58,57,56], [52,53,61,62,54,55,47]],
    [[29,28,20,19,18], [35,43,42,50,58], [52,53,54,55,47,46], [21,22,14], [13,5,6,7,15,23], [27,26,34,33]],
  ],
];

/**
 * Médio começa com 6 cobras (HOM-08F-03).
 * Primeira entrada = referência "Nó de saída" (bloqueio casa 34).
 */
const tabuleirosMedio = [
  tabuleiros[12],
  tabuleiros[10],
  tabuleiros[11],
  tabuleiros[13],
  tabuleiros[14],
];

/** Referência de bloqueio/solução usada por check e e2e (HOM-08F-02). */
export const COBRINHA_REFERENCIA_SEIS = tabuleiros[12][0];

function cenariosMedio(indiceFacil) {
  return tabuleirosMedio[Math.min(indiceFacil, tabuleirosMedio.length - 1)];
}

export const CATALOGO_JOGO_COBRINHA_V2 = [{
  id: "cobrinha-no-saida",
  nome: "Cobrinha · Nó de Saída",
  descricao: "Observe as cabeças e encontre a ordem para liberar as cobras.",
  instrucoes: "Toque em uma cobra para ela sair. Libere primeiro quem está na frente.",
  categoria: "raciocinio",
  tipoMecanica: "cobrinha",
  versao: 1,
  faixaEtariaMin: 5,
  faixaEtariaMax: 12,
  ordemEditorial: 28,
  fases: tabuleiros.map((cenarios, i) => ({
    numero: i + 1,
    trilha: i < 5 ? "pequenos" : i < 10 ? "medios" : "grandes",
    titulo: i === 12 ? "Nó de saída" : `Caminhos da clareira ${i + 1}`,
    objetivo: `Libere as ${cenarios[0].length} cobras.`,
    dificuldade: i < 5 ? "simples" : i < 10 ? "media" : "avancada",
    configuracao: {
      cenarios,
      niveis: { medio: { cenarios: cenariosMedio(i) } },
    },
  })),
}];
