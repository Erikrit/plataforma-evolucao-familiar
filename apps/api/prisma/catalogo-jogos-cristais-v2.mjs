/**
 * Jardim dos Cristais, jogo 2D da V2 (V2-JOGOS-2D, ticket 03; CRI-01 a CRI-03; PixiJS pela ADR-018).
 * Troca de vizinhos, combinações, gravidade, reposição e dica. 15 fases: 1–5 em 5×5/4 tipos;
 * 6–10 em 6×6/5 tipos; 11–15 em 6×6/6 tipos. Tabuleiros gerados de forma determinística e
 * congelados; a régua e o check:e5 provam percurso até a meta.
 *
 * INATIVO (ativo: false): a ativação do lote é do ticket 07, após a homologação humana.
 */
export const CATALOGO_JOGO_CRISTAIS_V2 = [{
  id: "jardim-cristais",
  ativo: false,
  nome: "Jardim dos Cristais",
  descricao: "Troque cristais vizinhos e junte três ou mais iguais.",
  categoria: "raciocinio",
  instrucoes: "Toque em dois cristais vizinhos. Junte três ou mais iguais. Use as setas e Enter no teclado. A dica aponta uma troca quando você pedir de novo.",
  tipoMecanica: "cristais",
  versao: 1,
  faixaEtariaMin: 5,
  faixaEtariaMax: 12,
  ordemEditorial: 27,
  fases: [
    {
      numero: 1,
      trilha: "pequenos",
      titulo: "Primeiros brilhos",
      objetivo: "Junte cristais iguais até chegar a 6.",
      dificuldade: "simples",
      configuracao: {
        tamanho: 5,
        tipos: 4,
        meta: 6,
        cenarios: [
          {
              celulas: [
            [0, 3, 2, 2, 1],
            [2, 1, 0, 3, 2],
            [2, 1, 0, 3, 2],
            [0, 3, 2, 1, 0],
            [0, 3, 2, 1, 0]
              ],
              semente: 2951211696,
            },
          {
              celulas: [
            [0, 3, 2, 2, 0],
            [2, 1, 0, 3, 2],
            [2, 1, 0, 3, 2],
            [3, 3, 2, 1, 0],
            [0, 3, 2, 1, 0]
              ],
              semente: 2333199352,
            },
        ],
      },
    },
    {
      numero: 2,
      trilha: "pequenos",
      titulo: "Cristais do jardim",
      objetivo: "Junte cristais iguais até chegar a 9.",
      dificuldade: "simples",
      configuracao: {
        tamanho: 5,
        tipos: 4,
        meta: 9,
        cenarios: [
          {
              celulas: [
            [0, 3, 2, 2, 0],
            [2, 1, 0, 3, 2],
            [2, 1, 0, 3, 2],
            [0, 3, 2, 1, 0],
            [0, 3, 2, 1, 0]
              ],
              semente: 2496891564,
            },
          {
              celulas: [
            [0, 3, 2, 2, 0],
            [2, 1, 0, 3, 2],
            [2, 1, 0, 3, 2],
            [0, 3, 2, 1, 1],
            [0, 3, 2, 1, 0]
              ],
              semente: 2916423480,
            },
        ],
      },
    },
    {
      numero: 3,
      trilha: "pequenos",
      titulo: "Fileira curta",
      objetivo: "Junte cristais iguais até chegar a 10.",
      dificuldade: "media",
      configuracao: {
        tamanho: 5,
        tipos: 4,
        meta: 10,
        cenarios: [
          {
              celulas: [
            [0, 3, 2, 2, 1],
            [2, 1, 0, 3, 2],
            [2, 1, 0, 3, 2],
            [3, 3, 2, 1, 1],
            [0, 3, 2, 1, 0]
              ],
              semente: 1455286888,
            },
          {
              celulas: [
            [0, 3, 2, 2, 1],
            [2, 1, 0, 3, 2],
            [2, 1, 0, 3, 2],
            [0, 3, 2, 1, 1],
            [0, 3, 2, 1, 0]
              ],
              semente: 1482909060,
            },
        ],
      },
    },
    {
      numero: 4,
      trilha: "pequenos",
      titulo: "Queda leve",
      objetivo: "Junte cristais iguais até chegar a 11.",
      dificuldade: "media",
      configuracao: {
        tamanho: 5,
        tipos: 4,
        meta: 11,
        cenarios: [
          {
              celulas: [
            [0, 3, 2, 2, 1],
            [2, 1, 0, 3, 2],
            [2, 1, 0, 3, 2],
            [3, 3, 2, 1, 0],
            [0, 3, 2, 1, 0]
              ],
              semente: 790464828,
            },
          {
              celulas: [
            [3, 2, 1, 0, 3],
            [2, 1, 0, 3, 2],
            [1, 0, 3, 2, 0],
            [0, 3, 1, 1, 2],
            [2, 1, 0, 3, 1]
              ],
              semente: 2519813327,
            },
        ],
      },
    },
    {
      numero: 5,
      trilha: "pequenos",
      titulo: "Meta doce",
      objetivo: "Junte cristais iguais até chegar a 12.",
      dificuldade: "avancada",
      configuracao: {
        tamanho: 5,
        tipos: 4,
        meta: 12,
        cenarios: [
          {
              celulas: [
            [0, 3, 2, 2, 1],
            [2, 1, 0, 3, 2],
            [2, 1, 0, 3, 2],
            [3, 3, 2, 1, 3],
            [0, 3, 2, 1, 0]
              ],
              semente: 2309271044,
            },
          {
              celulas: [
            [0, 3, 2, 2, 1],
            [2, 1, 0, 3, 2],
            [2, 1, 0, 3, 2],
            [0, 3, 2, 1, 3],
            [0, 3, 2, 1, 0]
              ],
              semente: 176052460,
            },
        ],
      },
    },
    {
      numero: 6,
      trilha: "medios",
      titulo: "Jardim maior",
      objetivo: "Junte cristais iguais até chegar a 12.",
      dificuldade: "simples",
      configuracao: {
        tamanho: 6,
        tipos: 5,
        meta: 12,
        cenarios: [
          {
              celulas: [
            [0, 3, 1, 4, 0, 0],
            [2, 0, 1, 2, 3, 1],
            [1, 3, 0, 1, 1, 2],
            [2, 1, 3, 0, 0, 4],
            [0, 1, 1, 4, 1, 1],
            [2, 3, 3, 1, 3, 1]
              ],
              semente: 2401488651,
            },
          {
              celulas: [
            [0, 2, 3, 2, 3, 1],
            [1, 4, 2, 3, 2, 3],
            [4, 0, 0, 1, 3, 2],
            [2, 1, 2, 1, 0, 2],
            [1, 1, 4, 4, 0, 1],
            [2, 4, 3, 1, 4, 4]
              ],
              semente: 1056020524,
            },
        ],
      },
    },
    {
      numero: 7,
      trilha: "medios",
      titulo: "Cinco cores",
      objetivo: "Junte cristais iguais até chegar a 14.",
      dificuldade: "simples",
      configuracao: {
        tamanho: 6,
        tipos: 5,
        meta: 14,
        cenarios: [
          {
              celulas: [
            [3, 3, 0, 0, 3, 0],
            [1, 2, 2, 4, 2, 3],
            [3, 1, 3, 2, 3, 4],
            [0, 2, 0, 1, 3, 3],
            [4, 3, 4, 3, 2, 0],
            [4, 1, 0, 2, 2, 4]
              ],
              semente: 1969877947,
            },
          {
              celulas: [
            [4, 0, 2, 0, 0, 3],
            [3, 4, 1, 1, 2, 2],
            [1, 0, 1, 4, 2, 4],
            [2, 0, 4, 4, 0, 4],
            [4, 2, 0, 3, 4, 2],
            [1, 2, 3, 2, 4, 2]
              ],
              semente: 4273150612,
            },
        ],
      },
    },
    {
      numero: 8,
      trilha: "medios",
      titulo: "Trilha de luz",
      objetivo: "Junte cristais iguais até chegar a 15.",
      dificuldade: "media",
      configuracao: {
        tamanho: 6,
        tipos: 5,
        meta: 15,
        cenarios: [
          {
              celulas: [
            [3, 1, 4, 1, 1, 2],
            [3, 3, 2, 1, 0, 3],
            [2, 4, 4, 0, 0, 2],
            [2, 4, 4, 3, 4, 0],
            [1, 0, 3, 4, 4, 1],
            [4, 1, 3, 4, 0, 2]
              ],
              semente: 2343373807,
            },
          {
              celulas: [
            [2, 2, 1, 4, 1, 2],
            [4, 4, 3, 4, 0, 0],
            [3, 0, 3, 0, 4, 1],
            [2, 3, 4, 4, 0, 2],
            [2, 1, 3, 2, 4, 1],
            [1, 2, 0, 1, 1, 0]
              ],
              semente: 3195313404,
            },
        ],
      },
    },
    {
      numero: 9,
      trilha: "medios",
      titulo: "Cascata curta",
      objetivo: "Junte cristais iguais até chegar a 16.",
      dificuldade: "media",
      configuracao: {
        tamanho: 6,
        tipos: 5,
        meta: 16,
        cenarios: [
          {
              celulas: [
            [0, 0, 1, 1, 3, 3],
            [1, 0, 0, 2, 3, 2],
            [1, 2, 2, 4, 1, 1],
            [4, 3, 0, 2, 2, 4],
            [0, 0, 1, 2, 0, 4],
            [3, 1, 1, 3, 1, 3]
              ],
              semente: 3462944323,
            },
          {
              celulas: [
            [1, 4, 0, 3, 2, 4],
            [0, 0, 4, 2, 2, 0],
            [0, 3, 0, 0, 1, 4],
            [1, 0, 3, 1, 0, 1],
            [4, 1, 2, 1, 2, 4],
            [1, 2, 2, 4, 4, 0]
              ],
              semente: 2117476196,
            },
        ],
      },
    },
    {
      numero: 10,
      trilha: "medios",
      titulo: "Meta firme",
      objetivo: "Junte cristais iguais até chegar a 18.",
      dificuldade: "avancada",
      configuracao: {
        tamanho: 6,
        tipos: 5,
        meta: 18,
        cenarios: [
          {
              celulas: [
            [4, 3, 2, 0, 4, 3],
            [0, 0, 3, 1, 3, 3],
            [1, 3, 2, 1, 1, 2],
            [4, 2, 0, 2, 3, 4],
            [1, 0, 0, 4, 3, 2],
            [4, 4, 3, 0, 0, 4]
              ],
              semente: 3084780847,
            },
          {
              celulas: [
            [4, 1, 4, 2, 4, 2],
            [1, 0, 0, 3, 3, 0],
            [1, 4, 0, 0, 1, 1],
            [0, 4, 3, 1, 0, 0],
            [2, 2, 1, 4, 2, 2],
            [4, 1, 3, 3, 1, 3]
              ],
              semente: 1039638988,
            },
        ],
      },
    },
    {
      numero: 11,
      trilha: "grandes",
      titulo: "Seis brilhos",
      objetivo: "Junte cristais iguais até chegar a 18.",
      dificuldade: "simples",
      configuracao: {
        tamanho: 6,
        tipos: 6,
        meta: 18,
        cenarios: [
          {
              celulas: [
            [0, 1, 4, 5, 2, 5],
            [0, 3, 2, 3, 4, 1],
            [1, 2, 2, 3, 5, 4],
            [3, 4, 5, 2, 2, 3],
            [0, 3, 0, 5, 2, 1],
            [4, 5, 2, 3, 1, 5]
              ],
              semente: 1307269907,
            },
          {
              celulas: [
            [3, 2, 5, 0, 3, 4],
            [1, 0, 3, 2, 3, 2],
            [1, 0, 3, 3, 5, 3],
            [3, 4, 4, 1, 3, 2],
            [3, 0, 3, 0, 1, 4],
            [1, 0, 3, 4, 3, 4]
              ],
              semente: 4256769076,
            },
        ],
      },
    },
    {
      numero: 12,
      trilha: "grandes",
      titulo: "Gruta viva",
      objetivo: "Junte cristais iguais até chegar a 20.",
      dificuldade: "simples",
      configuracao: {
        tamanho: 6,
        tipos: 6,
        meta: 20,
        cenarios: [
          {
              celulas: [
            [4, 3, 0, 3, 2, 5],
            [4, 0, 0, 1, 5, 0],
            [1, 0, 5, 0, 4, 1],
            [2, 2, 5, 1, 0, 5],
            [0, 5, 4, 1, 4, 5],
            [2, 5, 0, 5, 2, 4]
              ],
              semente: 229432699,
            },
          {
              celulas: [
            [3, 0, 1, 4, 3, 4],
            [1, 2, 5, 5, 2, 1],
            [4, 3, 4, 1, 5, 2],
            [3, 2, 3, 2, 5, 0],
            [3, 4, 5, 2, 2, 3],
            [4, 0, 1, 0, 3, 0]
              ],
              semente: 3178931868,
            },
        ],
      },
    },
    {
      numero: 13,
      trilha: "grandes",
      titulo: "Desafio violeta",
      objetivo: "Junte cristais iguais até chegar a 21.",
      dificuldade: "media",
      configuracao: {
        tamanho: 6,
        tipos: 6,
        meta: 21,
        cenarios: [
          {
              celulas: [
            [2, 3, 4, 3, 0, 5],
            [0, 3, 4, 5, 2, 1],
            [4, 4, 5, 1, 4, 5],
            [2, 1, 0, 3, 4, 3],
            [4, 2, 2, 3, 3, 2],
            [1, 4, 5, 2, 2, 3]
              ],
              semente: 3974807527,
            },
          {
              celulas: [
            [1, 4, 3, 4, 3, 0],
            [1, 4, 3, 3, 0, 5],
            [0, 3, 0, 1, 3, 4],
            [1, 2, 1, 2, 5, 4],
            [1, 2, 1, 4, 5, 0],
            [2, 1, 4, 4, 1, 2]
              ],
              semente: 2101094660,
            },
        ],
      },
    },
    {
      numero: 14,
      trilha: "grandes",
      titulo: "Cascata longa",
      objetivo: "Junte cristais iguais até chegar a 23.",
      dificuldade: "media",
      configuracao: {
        tamanho: 6,
        tipos: 6,
        meta: 23,
        cenarios: [
          {
              celulas: [
            [2, 5, 4, 5, 2, 1],
            [4, 0, 0, 2, 3, 2],
            [3, 0, 3, 0, 0, 3],
            [2, 3, 0, 5, 2, 5],
            [4, 1, 2, 5, 2, 3],
            [2, 5, 4, 2, 5, 3]
              ],
              semente: 2368725579,
            },
          {
              celulas: [
            [1, 0, 5, 2, 1, 0],
            [5, 4, 1, 1, 4, 3],
            [2, 5, 2, 1, 1, 4],
            [1, 2, 5, 5, 0, 0],
            [1, 0, 5, 0, 1, 0],
            [4, 0, 0, 3, 5, 3]
              ],
              semente: 1023257452,
            },
        ],
      },
    },
    {
      numero: 15,
      trilha: "grandes",
      titulo: "Jardim completo",
      objetivo: "Junte cristais iguais até chegar a 24.",
      dificuldade: "avancada",
      configuracao: {
        tamanho: 6,
        tipos: 6,
        meta: 24,
        cenarios: [
          {
              celulas: [
            [2, 4, 4, 5, 1, 0],
            [3, 0, 3, 4, 2, 5],
            [0, 5, 2, 3, 0, 1],
            [0, 1, 4, 5, 2, 3],
            [2, 5, 0, 1, 4, 1],
            [4, 1, 2, 1, 0, 5]
              ],
              semente: 1290888371,
            },
          {
              celulas: [
            [5, 3, 5, 5, 1, 1],
            [0, 1, 2, 5, 5, 1],
            [5, 4, 5, 3, 1, 4],
            [5, 2, 5, 2, 1, 4],
            [0, 2, 1, 2, 4, 0],
            [5, 1, 3, 1, 5, 4]
              ],
              semente: 4240387540,
            },
        ],
      },
    }
  ],
}];
