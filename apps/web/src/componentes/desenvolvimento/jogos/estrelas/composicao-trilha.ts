/**
 * Composição da Trilha V2 (V2-PALCO 04B; DEC-01 a 04 e VIS-01), sem PixiJS: onde a clareira
 * aprovada entra na tela, qual quadro do atlas da raposa mostrar e os tamanhos do protótipo
 * aprovado (`referencia-04b/Trilha-v2.html`). O renderizador só executa o plano.
 *
 * A arte nunca estica (o protótipo esticava a imagem em 100% × 100%; o ticket pede compor sem
 * esticar). Em pé, a clareira cobre a tela com a altura inteira: lua e copa em cima, cogumelos
 * embaixo. Deitado, a imagem coberta mostraria só um terço da altura; então o chão coberto vem da
 * parte de baixo da arte e copa, lua e cogumelos voltam aos cantos, recortados da mesma imagem e
 * esfumados nas bordas internas. Recorte deitado sujeito à validação do Produto.
 */

export type Tamanho = Readonly<{ largura: number; altura: number }>;
import type { Retangulo } from "../janela-jogo";

export type { Retangulo };
/** Largura do esfumado em px da tela, por borda do recorte. */
export type Esfumado = Readonly<{ topo?: number; base?: number; esquerda?: number; direita?: number }>;

export type Recorte = Readonly<{
  nome: "chao" | "copa" | "lua" | "cogumelosEsquerda" | "cogumelosDireita";
  /** Parte da imagem, em frações de 0 a 1. */
  origem: Retangulo;
  /** Lugar na tela, em px. */
  destino: Retangulo;
  esfumar: Esfumado;
}>;

export type PlanoCenario = Readonly<{ modo: "cobrir" | "composto"; recortes: readonly Recorte[] }>;

/** Abaixo desta fração da altura da arte visível ao cobrir, a tela deitada passa a compor. */
const VISIVEL_MINIMO = 0.75;
/** Ao cobrir com sobra vertical, quanto do corte sai de cima (a lua começa a ~3% da arte). */
const FOCO_VERTICAL = 0.1;
/** Linha da arte onde começa o chão da composição deitada: fileira de árvores do fundo. */
const TOPO_CHAO = 0.16;
/** Centro da lua na tela deitada: entre a placa do título e os botões da direita do HUD. */
const X_LUA = 0.72;
/** Onde a lua fica dentro do recorte "lua" (fração da largura do recorte). */
const LUA_NO_RECORTE = (0.75 - 0.52) / 0.48;
/** Copa, lua e cogumelos juntos ocupam no máximo esta fração da largura em cada faixa. */
const LARGURA_CANTOS = 0.9;

/** Peças dos cantos (frações da imagem) e a altura de cada uma na tela (fração da altura). */
const CANTOS = {
  copa: { origem: { x: 0, y: 0, largura: 0.45, altura: 0.3 }, altura: 0.62 },
  lua: { origem: { x: 0.52, y: 0, largura: 0.48, altura: 0.24 }, altura: 0.46 },
  cogumelosEsquerda: { origem: { x: 0, y: 0.68, largura: 0.32, altura: 0.32 }, altura: 0.5 },
  cogumelosDireita: { origem: { x: 0.74, y: 0.72, largura: 0.26, altura: 0.28 }, altura: 0.44 },
} as const;

function tamanhoNaTela(nome: keyof typeof CANTOS, tela: Tamanho, imagem: Tamanho, fator: number) {
  const { origem, altura } = CANTOS[nome];
  const alto = altura * tela.altura * fator;
  const escala = alto / (origem.altura * imagem.altura);
  return { origem, largura: origem.largura * imagem.largura * escala, altura: alto };
}

/** Fator que encolhe um par de cantos da mesma faixa para não se encostarem. */
function fatorDaFaixa(a: keyof typeof CANTOS, b: keyof typeof CANTOS, tela: Tamanho, imagem: Tamanho) {
  const soma = tamanhoNaTela(a, tela, imagem, 1).largura + tamanhoNaTela(b, tela, imagem, 1).largura;
  return Math.min(1, (LARGURA_CANTOS * tela.largura) / soma);
}

export function planoDoCenario(tela: Tamanho, imagem: Tamanho): PlanoCenario {
  const cobrir = Math.max(tela.largura / imagem.largura, tela.altura / imagem.altura);
  const [largura, altura] = [imagem.largura * cobrir, imagem.altura * cobrir];
  if (tela.altura / altura >= VISIVEL_MINIMO) {
    const destino = { x: Math.min(0, (tela.largura - largura) / 2), y: Math.min(0, -(altura - tela.altura) * FOCO_VERTICAL), largura, altura };
    return { modo: "cobrir", recortes: [{ nome: "chao", origem: { x: 0, y: 0, largura: 1, altura: 1 }, destino, esfumar: {} }] };
  }

  // Chão: parte de baixo da arte cobrindo a tela pela largura (ou pela altura, se faltar).
  const escalaChao = Math.max(tela.largura / imagem.largura, tela.altura / ((1 - TOPO_CHAO) * imagem.altura));
  const chao: Recorte = {
    nome: "chao",
    origem: { x: 0, y: TOPO_CHAO, largura: 1, altura: 1 - TOPO_CHAO },
    destino: {
      x: (tela.largura - imagem.largura * escalaChao) / 2,
      y: 0,
      largura: imagem.largura * escalaChao,
      altura: (1 - TOPO_CHAO) * imagem.altura * escalaChao,
    },
    esfumar: {},
  };
  const fatorCima = fatorDaFaixa("copa", "lua", tela, imagem);
  // A lua não fica sob Pausa e Dica: o recorte anda para a esquerda e esfuma também à direita.
  const xDaLua = (l: number) => Math.min(tela.largura - l, X_LUA * tela.largura - LUA_NO_RECORTE * l);
  const fatorBaixo = fatorDaFaixa("cogumelosEsquerda", "cogumelosDireita", tela, imagem);
  const canto = (nome: keyof typeof CANTOS, x: (l: number) => number, y: (a: number) => number, esfumar: (l: number, a: number) => Esfumado): Recorte => {
    const fator = nome === "copa" || nome === "lua" ? fatorCima : fatorBaixo;
    const { origem, largura: l, altura: a } = tamanhoNaTela(nome, tela, imagem, fator);
    return { nome, origem, destino: { x: x(l), y: y(a), largura: l, altura: a }, esfumar: esfumar(l, a) };
  };
  return {
    modo: "composto",
    recortes: [
      chao,
      canto("copa", () => 0, () => 0, (l, a) => ({ direita: 0.25 * l, base: 0.25 * a })),
      canto("lua", (l) => xDaLua(l), () => 0, (l, a) => ({ esquerda: 0.3 * l, base: 0.3 * a, ...(xDaLua(l) + l < tela.largura ? { direita: 0.3 * l } : {}) })),
      canto("cogumelosEsquerda", () => 0, (a) => tela.altura - a, (l, a) => ({ topo: 0.3 * a, direita: 0.25 * l })),
      canto("cogumelosDireita", (l) => tela.largura - l, (a) => tela.altura - a, (l, a) => ({ topo: 0.3 * a, esquerda: 0.3 * l })),
    ],
  };
}

/** Atlas da raposa: 3 colunas × 2 linhas, repouso no quadro 0; patas a 80% da altura do quadro. */
export const ATLAS_RAPOSA = { colunas: 3, linhas: 2, quadros: 6, pe: 0.8 } as const;

/** Repouso no quadro 0; correndo, quadros 1 a 5, um a cada 19% da largura percorrida (protótipo). */
export function quadroDaRaposa({ passos, largura, andando, reduzido }: { passos: number; largura: number; andando: boolean; reduzido: boolean }) {
  if (!andando || reduzido || largura <= 0) return 0;
  const passada = (largura * 19) / 100;
  return 1 + (Math.floor(passos / passada) % 5);
}

const limitar = (minimo: number, valor: number, maximo: number) => Math.min(Math.max(valor, minimo), maximo);

/** Lado do quadro da raposa em px: clamp(86px, 28vmin, 158px), como no protótipo. */
export function tamanhoDaRaposa(tela: Tamanho) {
  return limitar(86, 0.28 * Math.min(tela.largura, tela.altura), 158);
}

/** Raio externo da estrela em px: o ★ do protótipo tem clamp(42px, 10vmin, 65px) de corpo. */
export function raioDaEstrela(tela: Tamanho) {
  return 0.45 * limitar(42, 0.1 * Math.min(tela.largura, tela.altura), 65);
}

/**
 * Aproxima `atual` de `alvo` com decaimento exponencial (desaceleração da chegada). Só desenho:
 * a simulação segue com a posição exata. Taxa zero vai direto ao alvo (movimento reduzido).
 */
export function aproximar(atual: number, alvo: number, dt: number, taxa: number) {
  if (taxa <= 0) return alvo;
  return alvo + (atual - alvo) * Math.exp(-taxa * dt);
}
