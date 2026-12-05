/**
 * O que o renderizador 2D da Trilha das Estrelas (PixiJS, ADR-018) recebe e devolve.
 * A cena só desenha: as regras ficam na simulação e o estado no controlador.
 * Arte original desenhada em código (J2D-VIS-01): sem imagens externas.
 */
import type { ControladorEstrelas } from "./controlador-estrelas";

export type CenaEstrelas = Readonly<{
  alvo: HTMLElement;
  controlador: ControladorEstrelas;
  /** Largura em pixels; a altura segue a proporção da cena (ALTURA_CENA / LARGURA_CENA). */
  largura: number;
}>;

export type RenderizadorEstrelas = Readonly<{
  redimensionar: (largura: number) => void;
  destruir: () => void;
}>;

export type MontarCenaEstrelas = (cena: CenaEstrelas) => Promise<RenderizadorEstrelas>;

/**
 * A cena é desenhada nesta grade e escalada para a largura real. Uma faixa de céu decorativa fica
 * acima da área jogável (o chão), que tem a proporção 4:3 da simulação.
 */
export const LARGURA_CENA = 400;
export const FAIXA_CEU = 44;
export const ALTURA_AREA = 300;
export const ALTURA_CENA = FAIXA_CEU + ALTURA_AREA;

/** Ponto normalizado da área jogável → coordenada da cena. */
export function naCena([x, y]: readonly [number, number]): [number, number] {
  return [x * LARGURA_CENA, FAIXA_CEU + y * ALTURA_AREA];
}

/** Toque na cena (fração da largura e da altura do elemento) → ponto normalizado da área jogável. */
export function naArea(fracaoX: number, fracaoY: number): [number, number] {
  return [fracaoX, (fracaoY * ALTURA_CENA - FAIXA_CEU) / ALTURA_AREA];
}

export const CORES_ESTRELAS = {
  ceu: 0x1d2350,
  ceuBaixo: 0x3b3470,
  brilho: 0xf2a65a,
  lua: 0xfff4c2,
  luaSombra: 0xeadf9f,
  montanha: 0x2b2a5c,
  montanhaClara: 0x3a3675,
  arvore: 0x1f4d3a,
  tronco: 0x4a2f22,
  chao: 0x8e7cc3,
  chaoEscuro: 0x7a68b0,
  cristal: 0xb07cff,
  cristalClaro: 0xdcc4ff,
  raposa: 0xf28c28,
  creme: 0xfbe9d0,
  contorno: 0x1b1530,
  estrela: 0xffd23f,
  estrelaContorno: 0x8a5a00,
  pedra: 0x6b6880,
  pedraClara: 0x9d99b3,
  marca: 0xffffff,
} as const;
