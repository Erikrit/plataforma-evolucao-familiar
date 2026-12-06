/**
 * O que o renderizador 2D da Trilha das Estrelas (PixiJS, ADR-018) recebe e devolve, e a geometria
 * do campo no palco (V2-PALCO, ticket 02). A cena só desenha: as regras ficam na simulação e o
 * estado no controlador. Arte original desenhada em código (J2D-VIS-01): sem imagens externas.
 */
import type { ControladorEstrelas } from "./controlador-estrelas";
import type { Retangulo } from "../janela-jogo";
import type { FormatoCampo } from "./simulacao-estrelas";

export type CenaEstrelas = Readonly<{
  /** Elemento que o palco cobre inteiro; o canvas acompanha o tamanho dele. */
  alvo: HTMLElement;
  controlador: ControladorEstrelas;
  /** Avisado ao montar e a cada mudança de tamanho ou de orientação. */
  aoRedimensionar?: (campo: Campo) => void;
}>;

export type RenderizadorEstrelas = Readonly<{ destruir: () => void }>;

export type MontarCenaEstrelas = (cena: CenaEstrelas) => Promise<RenderizadorEstrelas>;

/*
 * PAL-11: deitado, o campo é 4:3 como a simulação; em pé, é o mesmo campo com x e y trocados
 * (3:4). A troca é um espelho na diagonal: preserva distâncias e, portanto, a solução da fase.
 */

/** Lados do campo em unidades do mundo; uma altura da simulação vale LADO_CURTO unidades. */
export const LADO_LONGO = 400;
export const LADO_CURTO = 300;
/** Faixa de céu acima do campo, dentro do mundo que precisa caber na tela. */
export const FAIXA_CEU = 44;

/** Retângulo do campo na tela, em px do palco, e a escala do mundo. */
export type Campo = Readonly<{
  formato: FormatoCampo;
  escala: number;
  x: number;
  y: number;
  largura: number;
  altura: number;
}>;

/** Tamanho do mundo (céu + campo) em unidades. */
export function tamanhoDoMundo(formato: FormatoCampo): readonly [number, number] {
  return formato === "retrato" ? [LADO_CURTO, FAIXA_CEU + LADO_LONGO] : [LADO_LONGO, FAIXA_CEU + LADO_CURTO];
}

/**
 * PAL-05: o mundo cabe inteiro e centrado na janela jogável; o cenário cobre o palco todo, também
 * atrás do HUD (V2-PALCO 01B, PAL-IM-02). Janela mais alta que larga usa o campo em pé. Sem janela,
 * vale o palco inteiro.
 */
export function campoNoPalco(largura: number, altura: number, janela?: Retangulo): Campo {
  const area = janela ?? { x: 0, y: 0, largura, altura };
  const formato: FormatoCampo = area.altura > area.largura ? "retrato" : "paisagem";
  const [mundoL, mundoA] = tamanhoDoMundo(formato);
  const escala = Math.min(area.largura / mundoL, area.altura / mundoA);
  const x = area.x + (area.largura - mundoL * escala) / 2;
  const y = area.y + (area.altura - mundoA * escala) / 2 + FAIXA_CEU * escala;
  const [campoL, campoA] = formato === "retrato" ? [LADO_CURTO, LADO_LONGO] : [LADO_LONGO, LADO_CURTO];
  return { formato, escala, x, y, largura: campoL * escala, altura: campoA * escala };
}

/** Ponto normalizado da simulação → unidades do mundo (origem no canto do mundo, céu incluído). */
export function naMundo(formato: FormatoCampo, [x, y]: readonly [number, number]): [number, number] {
  return formato === "retrato"
    ? [y * LADO_CURTO, FAIXA_CEU + x * LADO_LONGO]
    : [x * LADO_LONGO, FAIXA_CEU + y * LADO_CURTO];
}

/** Ponto normalizado da simulação → px do palco. */
export function naTela(campo: Campo, ponto: readonly [number, number]): [number, number] {
  const [u, v] = campo.formato === "retrato" ? [ponto[1], ponto[0]] : ponto;
  return [campo.x + u * campo.largura, campo.y + v * campo.altura];
}

/** Toque em px do palco → ponto normalizado da simulação (fora do campo, a simulação limita). */
export function naArea(campo: Campo, px: number, py: number): [number, number] {
  const u = (px - campo.x) / campo.largura;
  const v = (py - campo.y) / campo.altura;
  return campo.formato === "retrato" ? [v, u] : [u, v];
}

/** Setas valem na direção da tela: em pé, trocam os eixos como o campo. */
export function direcaoNaArea(formato: FormatoCampo, [x, y]: readonly [number, number]): [number, number] {
  return formato === "retrato" ? [y, x] : [x, y];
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
