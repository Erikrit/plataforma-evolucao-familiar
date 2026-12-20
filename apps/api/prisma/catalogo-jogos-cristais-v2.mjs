/**
 * Jardim dos Cristais, jogo 2D da V2 (V2-JOGOS-2D, ticket 03; CRI-01 a CRI-03; PixiJS pela ADR-018).
 * Troca de vizinhos, combinações, gravidade, reposição e dica. 15 fases: 1–5 em 5×5/4 tipos;
 * 6–10 em 6×6/5 tipos; 11–15 em 6×6/6 tipos. Tabuleiros gerados de forma determinística e
 * congelados; a régua e o check:e5 provam percurso até a meta.
 *
 * Ativo no ticket 07 (ensaio local / carga oficial do lote 2D).
 * PILOTO-01, ticket 14h: Médio, Difícil e Expert com tabuleiros próprios (scripts/gerar-cristais-niveis.mjs).
 */
import { CRISTAIS_NIVEIS } from "./catalogo-jogos-cristais-niveis-dados.mjs";
import { comConfiguracoesProprias } from "./niveis-catalogo.mjs";

const JARDIM_CRISTAIS = {
  id: "jardim-cristais",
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
      objetivo: "Junte cristais iguais até completar a meta.",
      dificuldade: "simples",
      configuracao: {
        tamanho: 5,
        tipos: 4,
        meta: 6,
        cenarios: [
          {
              celulas: [
            [3, 2, 1, 0, 3],
            [2, 1, 0, 3, 2],
            [1, 3, 1, 2, 1],
            [1, 1, 0, 0, 3],
            [2, 1, 1, 2, 3]
              ],
              semente: 185053515,
            },
          {
              celulas: [
            [2, 1, 0, 3, 2],
            [1, 0, 3, 2, 1],
            [0, 0, 2, 0, 3],
            [2, 1, 0, 0, 2],
            [2, 1, 0, 1, 2]
              ],
              semente: 39281510,
            },
        ],
      },
    },
    {
      numero: 2,
      trilha: "pequenos",
      titulo: "Cristais do jardim",
      objetivo: "Junte cristais iguais até completar a meta.",
      dificuldade: "simples",
      configuracao: {
        tamanho: 5,
        tipos: 4,
        meta: 9,
        cenarios: [
          {
              celulas: [
            [0, 2, 2, 1, 3],
            [2, 1, 0, 2, 3],
            [2, 1, 0, 3, 2],
            [3, 0, 2, 2, 3],
            [0, 3, 2, 1, 0]
              ],
              semente: 3875035116,
            },
          {
              celulas: [
            [3, 2, 1, 0, 3],
            [2, 1, 0, 3, 2],
            [1, 0, 3, 2, 1],
            [1, 1, 2, 0, 3],
            [3, 1, 1, 3, 3]
              ],
              semente: 4205418195,
            },
        ],
      },
    },
    {
      numero: 3,
      trilha: "pequenos",
      titulo: "Fileira curta",
      objetivo: "Junte cristais iguais até completar a meta.",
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
              semente: 2500406663,
            },
          {
              celulas: [
            [0, 3, 2, 2, 1],
            [2, 1, 0, 3, 2],
            [2, 1, 0, 3, 2],
            [0, 3, 2, 1, 1],
            [0, 3, 2, 1, 0]
              ],
              semente: 2162740483,
            },
        ],
      },
    },
    {
      numero: 4,
      trilha: "pequenos",
      titulo: "Queda leve",
      objetivo: "Junte cristais iguais até completar a meta.",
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
              semente: 1716316179,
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
      objetivo: "Junte cristais iguais até completar a meta.",
      dificuldade: "avancada",
      configuracao: {
        tamanho: 5,
        tipos: 4,
        meta: 12,
        cenarios: [
          {
              celulas: [
            [2, 1, 0, 3, 2],
            [1, 0, 3, 2, 1],
            [0, 3, 0, 0, 3],
            [2, 1, 0, 3, 0],
            [2, 1, 2, 3, 2]
              ],
              semente: 2669555422,
            },
          {
              celulas: [
            [3, 2, 1, 0, 3],
            [2, 1, 0, 3, 2],
            [1, 0, 3, 2, 1],
            [1, 1, 2, 0, 3],
            [3, 1, 1, 0, 3]
              ],
              semente: 857782099,
            },
        ],
      },
    },
    {
      numero: 6,
      trilha: "medios",
      titulo: "Jardim maior",
      objetivo: "Junte cristais iguais até completar a meta.",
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
              semente: 2570237173,
            },
          {
              celulas: [
            [4, 2, 4, 2, 1, 3],
            [1, 2, 2, 4, 1, 4],
            [4, 0, 3, 2, 3, 0],
            [0, 2, 2, 1, 0, 1],
            [4, 3, 2, 2, 3, 4],
            [0, 0, 1, 1, 0, 3]
              ],
              semente: 4287353803,
            },
        ],
      },
    },
    {
      numero: 7,
      trilha: "medios",
      titulo: "Cores do jardim",
      objetivo: "Junte cristais iguais até completar a meta.",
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
      objetivo: "Junte cristais iguais até completar a meta.",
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
      objetivo: "Junte cristais iguais até completar a meta.",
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
      objetivo: "Junte cristais iguais até completar a meta.",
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
      objetivo: "Junte cristais iguais até completar a meta.",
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
              semente: 255901371,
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
              semente: 3689589732,
            },
        ],
      },
    },
    {
      numero: 12,
      trilha: "grandes",
      titulo: "Gruta viva",
      objetivo: "Junte cristais iguais até completar a meta.",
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
              semente: 615847363,
            },
          {
              celulas: [
            [2, 5, 4, 5, 0, 3],
            [2, 3, 2, 4, 4, 1],
            [3, 0, 3, 2, 1, 4],
            [4, 1, 2, 3, 2, 3],
            [4, 3, 2, 1, 0, 1],
            [5, 3, 1, 5, 2, 1]
              ],
              semente: 2901864097,
            },
        ],
      },
    },
    {
      numero: 13,
      trilha: "grandes",
      titulo: "Desafio violeta",
      objetivo: "Junte cristais iguais até completar a meta.",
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
              semente: 1530249807,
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
              semente: 2243763331,
            },
        ],
      },
    },
    {
      numero: 14,
      trilha: "grandes",
      titulo: "Cascata longa",
      objetivo: "Junte cristais iguais até completar a meta.",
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
              semente: 1612789064,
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
              semente: 2335169633,
            },
        ],
      },
    },
    {
      numero: 15,
      trilha: "grandes",
      titulo: "Jardim completo",
      objetivo: "Junte cristais iguais até completar a meta.",
      dificuldade: "avancada",
      configuracao: {
        tamanho: 6,
        tipos: 6,
        meta: 24,
        cenarios: [
          {
              celulas: [
            [1, 2, 1, 1, 3, 1],
            [0, 5, 2, 1, 1, 3],
            [5, 2, 1, 2, 3, 4],
            [1, 2, 5, 2, 5, 2],
            [5, 0, 3, 3, 4, 0],
            [5, 2, 1, 4, 3, 4]
              ],
              semente: 106625716,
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
};

export const CATALOGO_JOGO_CRISTAIS_V2 = [comConfiguracoesProprias(JARDIM_CRISTAIS, (nivel, i) => CRISTAIS_NIVEIS[nivel][i])];
