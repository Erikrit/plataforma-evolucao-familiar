/**
 * Trilha das Estrelas, jogo 2D da V2 (V2-JOGOS-2D, ticket 02; RAP-01 a RAP-04; PixiJS pela ADR-018).
 * Sem vidas e sem perder progresso: a pedra só bloqueia. O tempo da tentativa vem da partida
 * compartilhada (V2-PALCO 05, DIF; tempos-jogos.mjs). 15 fases em três trilhas:
 * 1–2 área aberta; 3–5 uma pedra e ordem de coleta que pesa cada vez mais (PILOTO-01, ticket 14k); 6–10 com 1, 2, 3, 3 e 3 pedras e mais contorno;
 * 11–15 com três pedras fixas e uma que rola, de alcance crescente.
 * Coordenadas normalizadas na área 4:3, origem no alto à esquerda; pedras em (x, y, raio).
 * Referência do Laboratório na variante 1 da fase 1 (Exploração).
 *
 * PILOTO-01, ticket 03 (M03 §18, PIL-P03-01/04): Médio, Difícil e Expert com cenários próprios em cada
 * fase, no lugar do deslocamento com teto; as fases com pedras do Fácil (3–15) também passam a sair de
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
  comPedras(3, "pequenos", "Volta pela clareira", OBJETIVO_PEDRAS, "media"),
  comPedras(4, "pequenos", "Caminho comprido", OBJETIVO_PEDRAS, "media"),
  comPedras(5, "pequenos", "Clareira inteira", OBJETIVO_PEDRAS, "avancada"),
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
