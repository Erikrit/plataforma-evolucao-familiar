/**
 * Interface mínima de desenho da arte em código (V2-PALCO, ticket 03; PAL-09).
 * É o subconjunto do `Graphics` do PixiJS que a arte usa: o palco passa um `Graphics` direto,
 * e os testes passam um pincel falso que grava as formas. Não há texto nem imagem: só formas.
 * Semântica do Pixi: `fill` e `stroke` valem para as formas abertas desde o último `fill`.
 */
import type { Graphics } from "pixi.js";

export type Cor = number;
export type Preenchimento = Cor | Readonly<{ color: Cor; alpha?: number }>;
export type Traco = Readonly<{ width: number; color: Cor; alpha?: number }>;

export interface Pincel {
  rect(x: number, y: number, largura: number, altura: number): Pincel;
  roundRect(x: number, y: number, largura: number, altura: number, raio?: number): Pincel;
  circle(x: number, y: number, raio: number): Pincel;
  ellipse(x: number, y: number, raioX: number, raioY: number): Pincel;
  poly(pontos: number[]): Pincel;
  fill(estilo: Preenchimento): Pincel;
  stroke(estilo: Traco): Pincel;
}

/**
 * Mundo virtual da cena, em retrato (largura menor que a altura). `horizonte`, opcional, põe a
 * linha do horizonte numa altura dada, em unidades do mundo: o palco a alinha à borda do campo.
 */
export type Mundo = Readonly<{ largura: number; altura: number; horizonte?: number }>;

/** Garante, no typecheck, que um `Graphics` do Pixi serve de pincel (só tipo: nada entra no pacote). */
export type GraphicsServeDePincel = Graphics extends Pincel ? true : never;
const graphicsServeDePincel: GraphicsServeDePincel = true;
void graphicsServeDePincel;

/** Escurece uma cor 0xRRGGBB pelo fator (0 a 1): "um tom mais escuro" das peças ao fundo. */
export function escurecer(cor: Cor, fator: number): Cor {
  const canal = (deslocamento: number) => Math.round(((cor >> deslocamento) & 255) * (1 - fator));
  return (canal(16) << 16) | (canal(8) << 8) | canal(0);
}

/** Mistura duas cores 0xRRGGBB (t = 0 dá `a`, t = 1 dá `b`): faixas de degradê sem textura. */
export function misturar(a: Cor, b: Cor, t: number): Cor {
  const canal = (deslocamento: number) => {
    const ca = (a >> deslocamento) & 255;
    const cb = (b >> deslocamento) & 255;
    return Math.round(ca + (cb - ca) * t);
  };
  return (canal(16) << 16) | (canal(8) << 8) | canal(0);
}
