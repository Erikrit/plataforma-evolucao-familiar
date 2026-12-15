/**
 * Trilha das Estrelas, jogo 2D da V2 (V2-JOGOS-2D, ticket 02; RAP-01 a RAP-04; PixiJS pela ADR-018).
 * Sem vidas e sem perder progresso: a pedra só bloqueia. O tempo da tentativa vem da partida
 * compartilhada (V2-PALCO 05, DIF; tempos-jogos.mjs). 15 fases em três trilhas:
 * 1–5 área aberta e percurso de coleta mais longo; 6–10 com 1, 2, 3, 3 e 3 pedras e mais contorno;
 * 11–15 com três pedras fixas e uma que rola, de alcance crescente.
 * Coordenadas normalizadas na área 4:3, origem no alto à esquerda; pedras em (x, y, raio).
 * Referência do Laboratório na variante 1 da fase 1 (Exploração).
 *
 * PILOTO-01, ticket 03 (M03 §18, PIL-P03-01/04): Médio, Difícil e Expert com cenários próprios em cada
 * fase, no lugar do deslocamento com teto; as fases com pedras do Fácil (6–15) também passam a sair de
 * `catalogo-jogos-estrelas-niveis.mjs`, onde toda pedra fica no caminho (nenhuma decorativa); a saída
 * fica congelada em `catalogo-jogos-estrelas-niveis-dados.mjs` (npm run estrelas:gerar -w @pef/api).
 * Régua: npm run regua:niveis -w @pef/api -- --jogo trilha-estrelas (estrita) e regua:jogos (raiz).
 *
 * Ativo no ticket 07 (ensaio local / carga oficial do lote 2D).
 */
import { CENARIOS_ESTRELAS_NIVEIS } from "./catalogo-jogos-estrelas-niveis-dados.mjs";

/** Cenários congelados da fase no nível. */
const cenariosDe = (nivel, numero) => ({ cenarios: CENARIOS_ESTRELAS_NIVEIS[nivel][numero - 1] });

const OBJETIVO_ABERTO = "Leve a raposa até as cinco estrelas.";
const OBJETIVO_PEDRAS = "Recolha as cinco estrelas contornando as pedras.";
const OBJETIVO_MOVEL = "Recolha as cinco estrelas. Espere a pedra que rola passar.";

/** Fase com pedras do Fácil, gerada como os níveis de cima. */
const comPedras = (numero, trilha, titulo, objetivo, dificuldade) => ({
  numero,
  trilha,
  titulo,
  objetivo,
  dificuldade,
  configuracao: cenariosDe("facil", numero),
});

const FASES_FACIL = [
  {
    numero: 1,
    trilha: "pequenos",
    titulo: "Clareira aberta",
    objetivo: OBJETIVO_ABERTO,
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
    objetivo: OBJETIVO_ABERTO,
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
    objetivo: OBJETIVO_ABERTO,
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
    objetivo: OBJETIVO_ABERTO,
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
    objetivo: OBJETIVO_ABERTO,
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
  comPedras(6, "medios", "Uma pedra no caminho", OBJETIVO_PEDRAS, "simples"),
  comPedras(7, "medios", "Duas pedras", OBJETIVO_PEDRAS, "simples"),
  comPedras(8, "medios", "Rotas entre pedras", OBJETIVO_PEDRAS, "media"),
  comPedras(9, "medios", "Contorno maior", OBJETIVO_PEDRAS, "media"),
  comPedras(10, "medios", "Pedras no meio", OBJETIVO_PEDRAS, "avancada"),
  comPedras(11, "grandes", "Pedra que rola", OBJETIVO_MOVEL, "simples"),
  comPedras(12, "grandes", "Passagem curta", OBJETIVO_MOVEL, "simples"),
  comPedras(13, "grandes", "Desafio da pedra móvel", OBJETIVO_MOVEL, "media"),
  comPedras(14, "grandes", "Passagem longa", OBJETIVO_MOVEL, "media"),
  comPedras(15, "grandes", "Grande travessia", OBJETIVO_MOVEL, "avancada"),
];

export const CATALOGO_JOGO_ESTRELAS_V2 = [{
  id: "trilha-estrelas",
  nome: "Trilha das Estrelas",
  descricao: "Guie a raposa pela floresta e recolha as cinco estrelas.",
  categoria: "coordenacao",
  instrucoes: "Toque no chão para a raposa andar até lá, ou use as setas (ou W, A, S, D). Contorne as pedras e recolha as cinco estrelas antes de o tempo acabar. A pausa para o tempo.",
  tipoMecanica: "estrelas",
  versao: 1,
  faixaEtariaMin: 5,
  faixaEtariaMax: 12,
  ordemEditorial: 26,
  fases: FASES_FACIL.map((fase) => ({
    ...fase,
    configuracao: {
      ...fase.configuracao,
      niveis: {
        medio: cenariosDe("medio", fase.numero),
        dificil: cenariosDe("dificil", fase.numero),
        expert: cenariosDe("expert", fase.numero),
      },
    },
  })),
}];
