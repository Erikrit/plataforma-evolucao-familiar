/**
 * Trilha das Estrelas, jogo 2D da V2 (V2-JOGOS-2D, ticket 02; RAP-01 a RAP-04; PixiJS pela ADR-018).
 * Sem vidas e sem perder progresso: a pedra só bloqueia. O tempo da tentativa vem da partida
 * compartilhada (V2-PALCO 05, DIF; tempos-jogos.mjs). 15 fases em três trilhas:
 * 1–5 área aberta e percurso de coleta mais longo; 6–10 com 1, 2, 3, 3 e 3 pedras e mais contorno;
 * 11–15 com três pedras fixas e uma que rola, de alcance crescente.
 * Coordenadas normalizadas na área 4:3, origem no alto à esquerda; pedras em (x, y, raio).
 * Referências do Laboratório na variante 1: Exploração na fase 1, Rotas na 8 e Desafio na 13.
 * Demais variantes geradas de forma determinística e congeladas; a régua prova caminho para as
 * cinco estrelas e a progressão (npm run regua:jogos -w @pef/api -- --estrito).
 *
 * INATIVO (ativo: false): a ativação do lote é do ticket 07, após a homologação humana.
 */
export const CATALOGO_JOGO_ESTRELAS_V2 = [{
  id: "trilha-estrelas",
  ativo: false,
  nome: "Trilha das Estrelas",
  descricao: "Guie a raposa pela floresta e recolha as cinco estrelas.",
  categoria: "coordenacao",
  instrucoes: "Toque no chão para a raposa andar até lá, ou use as setas (ou W, A, S, D). Contorne as pedras e recolha as cinco estrelas antes de o tempo acabar. A pausa para o tempo.",
  tipoMecanica: "estrelas",
  versao: 1,
  faixaEtariaMin: 5,
  faixaEtariaMax: 12,
  ordemEditorial: 26,
  fases: [
    {
      numero: 1,
      trilha: "pequenos",
      titulo: "Clareira aberta",
      objetivo: "Leve a raposa até as cinco estrelas.",
      dificuldade: "simples",
      configuracao: {
        cenarios: [
          {
            raposa: [0.11, 0.81],
            estrelas: [[0.18, 0.67], [0.33, 0.29], [0.51, 0.53], [0.71, 0.31], [0.85, 0.68]],
            pedras: [],
          },
          {
            raposa: [0.16, 0.77],
            estrelas: [[0.44, 0.59], [0.56, 0.54], [0.9, 0.55], [0.12, 0.42], [0.32, 0.81]],
            pedras: [],
          },
        ],
      },
    },
    {
      numero: 2,
      trilha: "pequenos",
      titulo: "Estrelas espalhadas",
      objetivo: "Leve a raposa até as cinco estrelas.",
      dificuldade: "simples",
      configuracao: {
        cenarios: [
          {
            raposa: [0.4, 0.12],
            estrelas: [[0.55, 0.79], [0.85, 0.71], [0.9, 0.36], [0.29, 0.79], [0.66, 0.64]],
            pedras: [],
          },
          {
            raposa: [0.83, 0.6],
            estrelas: [[0.44, 0.51], [0.13, 0.52], [0.87, 0.35], [0.59, 0.68], [0.88, 0.11]],
            pedras: [],
          },
        ],
      },
    },
    {
      numero: 3,
      trilha: "pequenos",
      titulo: "Volta pela clareira",
      objetivo: "Leve a raposa até as cinco estrelas.",
      dificuldade: "media",
      configuracao: {
        cenarios: [
          {
            raposa: [0.82, 0.27],
            estrelas: [[0.84, 0.78], [0.62, 0.78], [0.48, 0.17], [0.18, 0.6], [0.81, 0.6]],
            pedras: [],
          },
          {
            raposa: [0.61, 0.83],
            estrelas: [[0.26, 0.31], [0.87, 0.24], [0.58, 0.49], [0.84, 0.75], [0.61, 0.17]],
            pedras: [],
          },
        ],
      },
    },
    {
      numero: 4,
      trilha: "pequenos",
      titulo: "Caminho comprido",
      objetivo: "Leve a raposa até as cinco estrelas.",
      dificuldade: "media",
      configuracao: {
        cenarios: [
          {
            raposa: [0.63, 0.83],
            estrelas: [[0.86, 0.57], [0.48, 0.84], [0.17, 0.15], [0.71, 0.33], [0.32, 0.7]],
            pedras: [],
          },
          {
            raposa: [0.88, 0.59],
            estrelas: [[0.65, 0.89], [0.49, 0.64], [0.72, 0.33], [0.78, 0.17], [0.09, 0.84]],
            pedras: [],
          },
        ],
      },
    },
    {
      numero: 5,
      trilha: "pequenos",
      titulo: "Clareira inteira",
      objetivo: "Leve a raposa até as cinco estrelas.",
      dificuldade: "avancada",
      configuracao: {
        cenarios: [
          {
            raposa: [0.81, 0.43],
            estrelas: [[0.16, 0.14], [0.11, 0.87], [0.77, 0.75], [0.89, 0.89], [0.53, 0.88]],
            pedras: [],
          },
          {
            raposa: [0.91, 0.73],
            estrelas: [[0.53, 0.25], [0.64, 0.1], [0.13, 0.46], [0.86, 0.5], [0.6, 0.88]],
            pedras: [],
          },
        ],
      },
    },
    {
      numero: 6,
      trilha: "medios",
      titulo: "Uma pedra no caminho",
      objetivo: "Recolha as cinco estrelas contornando as pedras.",
      dificuldade: "simples",
      configuracao: {
        cenarios: [
          {
            raposa: [0.44, 0.19],
            estrelas: [[0.55, 0.44], [0.5, 0.75], [0.17, 0.26], [0.82, 0.23], [0.26, 0.62]],
            pedras: [[0.37, 0.71, 0.06]],
          },
          {
            raposa: [0.14, 0.71],
            estrelas: [[0.89, 0.57], [0.44, 0.7], [0.78, 0.73], [0.68, 0.48], [0.12, 0.47]],
            pedras: [[0.75, 0.55, 0.055]],
          },
        ],
      },
    },
    {
      numero: 7,
      trilha: "medios",
      titulo: "Duas pedras",
      objetivo: "Recolha as cinco estrelas contornando as pedras.",
      dificuldade: "simples",
      configuracao: {
        cenarios: [
          {
            raposa: [0.12, 0.53],
            estrelas: [[0.91, 0.61], [0.54, 0.2], [0.52, 0.68], [0.26, 0.6], [0.76, 0.4]],
            pedras: [[0.43, 0.63, 0.065], [0.67, 0.51, 0.054]],
          },
          {
            raposa: [0.27, 0.81],
            estrelas: [[0.72, 0.89], [0.47, 0.84], [0.29, 0.22], [0.77, 0.59], [0.91, 0.67]],
            pedras: [[0.64, 0.85, 0.053], [0.55, 0.36, 0.057]],
          },
        ],
      },
    },
    {
      numero: 8,
      trilha: "medios",
      titulo: "Rotas entre pedras",
      objetivo: "Recolha as cinco estrelas contornando as pedras.",
      dificuldade: "media",
      configuracao: {
        cenarios: [
          {
            raposa: [0.11, 0.81],
            estrelas: [[0.18, 0.67], [0.33, 0.29], [0.51, 0.53], [0.71, 0.31], [0.85, 0.68]],
            pedras: [[0.42, 0.4, 0.053], [0.65, 0.65, 0.067], [0.77, 0.5, 0.047]],
          },
          {
            raposa: [0.11, 0.77],
            estrelas: [[0.5, 0.38], [0.24, 0.53], [0.89, 0.44], [0.59, 0.75], [0.11, 0.35]],
            pedras: [[0.26, 0.36, 0.068], [0.54, 0.6, 0.063], [0.18, 0.67, 0.051]],
          },
        ],
      },
    },
    {
      numero: 9,
      trilha: "medios",
      titulo: "Contorno maior",
      objetivo: "Recolha as cinco estrelas contornando as pedras.",
      dificuldade: "media",
      configuracao: {
        cenarios: [
          {
            raposa: [0.37, 0.89],
            estrelas: [[0.83, 0.63], [0.83, 0.88], [0.14, 0.83], [0.35, 0.65], [0.34, 0.3]],
            pedras: [[0.84, 0.73, 0.047], [0.52, 0.46, 0.05], [0.2, 0.62, 0.048]],
          },
          {
            raposa: [0.72, 0.86],
            estrelas: [[0.71, 0.28], [0.57, 0.62], [0.43, 0.12], [0.17, 0.57], [0.48, 0.87]],
            pedras: [[0.55, 0.22, 0.053], [0.35, 0.27, 0.058], [0.63, 0.78, 0.063]],
          },
        ],
      },
    },
    {
      numero: 10,
      trilha: "medios",
      titulo: "Pedras no meio",
      objetivo: "Recolha as cinco estrelas contornando as pedras.",
      dificuldade: "avancada",
      configuracao: {
        cenarios: [
          {
            raposa: [0.81, 0.18],
            estrelas: [[0.27, 0.86], [0.64, 0.59], [0.32, 0.16], [0.11, 0.29], [0.14, 0.5]],
            pedras: [[0.14, 0.4, 0.045], [0.75, 0.36, 0.067], [0.19, 0.72, 0.058]],
          },
          {
            raposa: [0.89, 0.8],
            estrelas: [[0.44, 0.28], [0.61, 0.74], [0.62, 0.12], [0.89, 0.16], [0.38, 0.12]],
            pedras: [[0.78, 0.14, 0.046], [0.53, 0.49, 0.064], [0.77, 0.78, 0.046]],
          },
        ],
      },
    },
    {
      numero: 11,
      trilha: "grandes",
      titulo: "Pedra que rola",
      objetivo: "Recolha as cinco estrelas. Espere a pedra que rola passar.",
      dificuldade: "simples",
      configuracao: {
        cenarios: [
          {
            raposa: [0.7, 0.11],
            estrelas: [[0.52, 0.18], [0.3, 0.64], [0.34, 0.19], [0.89, 0.27], [0.73, 0.77]],
            pedras: [[0.61, 0.15, 0.069], [0.79, 0.59, 0.063], [0.45, 0.71, 0.064]],
            pedraMovel: { centro: 0.32, y: 0.49, alcance: 0.14, raio: 0.043, velocidade: 1.19 },
          },
          {
            raposa: [0.87, 0.74],
            estrelas: [[0.4, 0.21], [0.69, 0.47], [0.56, 0.68], [0.92, 0.42], [0.6, 0.26]],
            pedras: [[0.46, 0.39, 0.068], [0.91, 0.55, 0.047], [0.65, 0.38, 0.053]],
            pedraMovel: { centro: 0.45, y: 0.58, alcance: 0.14, raio: 0.049, velocidade: 1.22 },
          },
        ],
      },
    },
    {
      numero: 12,
      trilha: "grandes",
      titulo: "Passagem curta",
      objetivo: "Recolha as cinco estrelas. Espere a pedra que rola passar.",
      dificuldade: "simples",
      configuracao: {
        cenarios: [
          {
            raposa: [0.51, 0.11],
            estrelas: [[0.75, 0.59], [0.09, 0.48], [0.35, 0.62], [0.42, 0.36], [0.29, 0.14]],
            pedras: [[0.44, 0.25, 0.058], [0.18, 0.32, 0.056], [0.37, 0.49, 0.058]],
            pedraMovel: { centro: 0.76, y: 0.43, alcance: 0.18, raio: 0.047, velocidade: 1.22 },
          },
          {
            raposa: [0.81, 0.61],
            estrelas: [[0.19, 0.49], [0.9, 0.16], [0.39, 0.6], [0.34, 0.75], [0.6, 0.66]],
            pedras: [[0.49, 0.64, 0.059], [0.52, 0.33, 0.048], [0.72, 0.62, 0.064]],
            pedraMovel: { centro: 0.74, y: 0.25, alcance: 0.18, raio: 0.043, velocidade: 1.13 },
          },
        ],
      },
    },
    {
      numero: 13,
      trilha: "grandes",
      titulo: "Desafio da pedra móvel",
      objetivo: "Recolha as cinco estrelas. Espere a pedra que rola passar.",
      dificuldade: "media",
      configuracao: {
        cenarios: [
          {
            raposa: [0.11, 0.81],
            estrelas: [[0.18, 0.67], [0.33, 0.29], [0.51, 0.53], [0.71, 0.31], [0.85, 0.68]],
            pedras: [[0.42, 0.4, 0.053], [0.65, 0.65, 0.067], [0.77, 0.5, 0.047]],
            pedraMovel: { centro: 0.55, y: 0.77, alcance: 0.22, raio: 0.046, velocidade: 1.2 },
          },
          {
            raposa: [0.09, 0.38],
            estrelas: [[0.41, 0.71], [0.63, 0.13], [0.59, 0.79], [0.5, 0.44], [0.21, 0.23]],
            pedras: [[0.29, 0.34, 0.053], [0.61, 0.44, 0.065], [0.45, 0.59, 0.059]],
            pedraMovel: { centro: 0.59, y: 0.29, alcance: 0.22, raio: 0.046, velocidade: 1.09 },
          },
        ],
      },
    },
    {
      numero: 14,
      trilha: "grandes",
      titulo: "Passagem longa",
      objetivo: "Recolha as cinco estrelas. Espere a pedra que rola passar.",
      dificuldade: "media",
      configuracao: {
        cenarios: [
          {
            raposa: [0.17, 0.8],
            estrelas: [[0.35, 0.73], [0.8, 0.14], [0.33, 0.44], [0.91, 0.84], [0.71, 0.76]],
            pedras: [[0.26, 0.77, 0.052], [0.56, 0.66, 0.055], [0.86, 0.45, 0.063]],
            pedraMovel: { centro: 0.63, y: 0.26, alcance: 0.24, raio: 0.041, velocidade: 1.24 },
          },
          {
            raposa: [0.7, 0.84],
            estrelas: [[0.59, 0.36], [0.3, 0.62], [0.27, 0.88], [0.09, 0.4], [0.91, 0.89]],
            pedras: [[0.39, 0.54, 0.069], [0.82, 0.84, 0.064], [0.2, 0.68, 0.047]],
            pedraMovel: { centro: 0.71, y: 0.46, alcance: 0.24, raio: 0.041, velocidade: 1.2 },
          },
        ],
      },
    },
    {
      numero: 15,
      trilha: "grandes",
      titulo: "Grande travessia",
      objetivo: "Recolha as cinco estrelas. Espere a pedra que rola passar.",
      dificuldade: "avancada",
      configuracao: {
        cenarios: [
          {
            raposa: [0.92, 0.81],
            estrelas: [[0.35, 0.56], [0.78, 0.46], [0.26, 0.89], [0.21, 0.29], [0.11, 0.87]],
            pedras: [[0.14, 0.64, 0.052], [0.28, 0.43, 0.046], [0.85, 0.56, 0.05]],
            pedraMovel: { centro: 0.62, y: 0.66, alcance: 0.26, raio: 0.048, velocidade: 1.12 },
          },
          {
            raposa: [0.89, 0.22],
            estrelas: [[0.48, 0.19], [0.53, 0.57], [0.87, 0.89], [0.36, 0.77], [0.34, 0.43]],
            pedras: [[0.43, 0.48, 0.061], [0.53, 0.82, 0.061], [0.64, 0.21, 0.055]],
            pedraMovel: { centro: 0.51, y: 0.67, alcance: 0.26, raio: 0.042, velocidade: 1.22 },
          },
        ],
      },
    },
  ],
}];
