/**
 * Rig da raposa do Bosque, desenhado em código (V2-PALCO, ticket 03; PAL-06 e PAL-09).
 * Contrato do dossiê de arte (§4.2): vista lateral voltada para a direita, em pose neutra; cada
 * peça desenha a partir do próprio pivô e declara o pai, a posição do pivô no pai e o limite de giro.
 * As emendas são "juntas redondas": o pai cobre um disco de `raioEmenda` em volta do pivô e a filha
 * se ancora nele, então girar até o limite não abre vão. A `vida` (ticket 04) anima; aqui só a forma.
 * Unidades: a raposa mede cerca de 90 de altura, para ler bem a 90 px. O chocalho (peça 15 do
 * dossiê) só é exigido na Orquestra e fica para quando ela entrar no palco.
 */
import { escurecer, type Pincel } from "./pincel";

export const CORES_RAPOSA = {
  pelagem: 0xf28c28,
  sombra: 0xb8561a,
  creme: 0xfbe9d0,
  marrom: 0x4a2a1c,
  olho: 0x7a4a12,
  contorno: 0x1b1530,
  luzLua: 0xdfe8ff,
  lingua: 0xe0607a,
  brilhoOlho: 0xffffff,
} as const;

const COR = CORES_RAPOSA;
/** O traço é centrado na borda e a segunda passada cobre a metade de dentro: sobra cerca de 1,2. */
const TRACO = { width: 2.4, color: COR.contorno } as const;
/** Peças ao fundo: um tom mais escuras que as da frente (dossiê §4.2, peças 11 e 13). */
const FUNDO = 0.28;

export type PecaRaposa =
  | "corpo"
  | "cabeca"
  | "orelhaEsquerda"
  | "orelhaDireita"
  | "olhosAbertos"
  | "olhosFechados"
  | "boca"
  | "caudaBase"
  | "caudaMeio"
  | "caudaPonta"
  | "pataDianteiraFundo"
  | "pataDianteiraFrente"
  | "pataTraseiraFundo"
  | "pataTraseiraFrente";

export type PecaRig = Readonly<{
  peca: PecaRaposa;
  pai: PecaRaposa | null;
  /** Posição do pivô no sistema do pai, em pose neutra. */
  pivo: readonly [number, number];
  /** Giro máximo, em graus, para cada lado; 0 = presa ao pai. */
  giroMax: number;
  /** Raio do disco da emenda que o pai cobre em volta do pivô (0 nas peças presas). */
  raioEmenda: number;
  desenhar: (pincel: Pincel) => void;
}>;

/**
 * Contorno só por fora: as formas são traçadas e depois preenchidas de novo por cima, para a
 * sobreposição entre elas (ombro, quadril, pescoço, juntas) não deixar linhas internas.
 */
function contornado(p: Pincel, cor: number, formas: (p: Pincel) => void) {
  formas(p);
  p.fill(cor).stroke(TRACO);
  formas(p);
  p.fill(cor);
}

function corpo(p: Pincel) {
  // Tronco com ombro e quadril arredondados, que cobrem as emendas de cabeça, patas e cauda.
  contornado(p, COR.pelagem, (f) => f.ellipse(0, 0, 28, 15).ellipse(18, -1, 11, 14).ellipse(-18, -1, 12, 14));
  p.ellipse(22, 3, 8, 8).fill(COR.creme);
  // Sombreado suave por baixo e luz fria da lua no alto do dorso.
  p.ellipse(0, 8, 24, 6).fill({ color: COR.sombra, alpha: 0.35 });
  p.ellipse(6, -10, 16, 4).fill({ color: COR.luzLua, alpha: 0.22 });
}

function cabeca(p: Pincel) {
  contornado(p, COR.pelagem, (f) => f.ellipse(3, -4, 9, 11).circle(9, -16, 13).poly([14, -21, 33, -12, 31, -8, 14, -6]));
  p.poly([16, -11, 31, -9, 28, -6, 15, -5]).ellipse(12, -9, 7, 5).fill(COR.creme);
  p.circle(32, -10.5, 2.4).fill(COR.contorno);
  p.ellipse(8, -24, 9, 3).fill({ color: COR.luzLua, alpha: 0.2 });
}

function orelha(interna: number) {
  return (p: Pincel) => {
    p.poly([-5, 2, 0, -17, 6, 2]).fill(COR.pelagem).stroke(TRACO);
    p.poly([-2, 0, 0, -11, 3, 0]).fill(interna);
  };
}

function olhosAbertos(p: Pincel) {
  p.ellipse(0, 0, 2.8, 3.4).fill(COR.olho);
  p.ellipse(0.4, 0.2, 1.6, 2.3).fill(COR.contorno);
  p.circle(0.9, -1.1, 0.9).fill(COR.brilhoOlho);
}

function olhosFechados(p: Pincel) {
  p.roundRect(-3, -0.8, 6, 1.6, 0.8).fill(COR.contorno);
}

function boca(p: Pincel) {
  p.poly([-4, 0, 4, 0, 0, 4]).fill(COR.contorno);
  p.ellipse(0, 2.4, 1.8, 1.2).fill(COR.lingua);
}

/** Segmento da cauda: junta redonda no pivô e gomo alongado para a esquerda. */
function segmentoCauda(centroX: number, centroY: number, raioX: number, ponta: boolean) {
  return (p: Pincel) => {
    contornado(p, COR.pelagem, (f) => f.circle(0, 0, 5).ellipse(centroX, centroY, raioX, 8));
    p.ellipse(centroX, centroY + 4, raioX * 0.8, 3).fill({ color: COR.sombra, alpha: 0.3 });
    if (ponta) p.ellipse(-12, -2.5, 7, 5.5).fill(COR.creme);
  };
}

/** Pata: junta redonda no pivô, perna para baixo, meia e pé marrom-escuros (dossiê §4.1). */
function pata(fundo: boolean) {
  const tom = (cor: number) => (fundo ? escurecer(cor, FUNDO) : cor);
  return (p: Pincel) => {
    p.roundRect(-4.5, -4.5, 9, 30, 4.5).fill(tom(COR.pelagem)).stroke(TRACO);
    p.roundRect(-4, 12, 8, 16, 4).ellipse(2, 26, 6, 3.5).fill(tom(COR.marrom));
  };
}

/** Peças em ordem de desenho, de trás para frente. */
export const RIG_RAPOSA: readonly PecaRig[] = [
  { peca: "pataDianteiraFundo", pai: "corpo", pivo: [22, 5], giroMax: 35, raioEmenda: 4, desenhar: pata(true) },
  { peca: "pataTraseiraFundo", pai: "corpo", pivo: [-14, 5], giroMax: 35, raioEmenda: 4, desenhar: pata(true) },
  { peca: "caudaPonta", pai: "caudaMeio", pivo: [-17, -4], giroMax: 25, raioEmenda: 4, desenhar: segmentoCauda(-8, -2, 10, true) },
  { peca: "caudaMeio", pai: "caudaBase", pivo: [-17, -3], giroMax: 25, raioEmenda: 4, desenhar: segmentoCauda(-11, -3, 13, false) },
  { peca: "caudaBase", pai: "corpo", pivo: [-24, -6], giroMax: 25, raioEmenda: 4, desenhar: segmentoCauda(-11, -2, 13, false) },
  { peca: "corpo", pai: null, pivo: [0, 0], giroMax: 0, raioEmenda: 0, desenhar: corpo },
  { peca: "pataTraseiraFrente", pai: "corpo", pivo: [-20, 6], giroMax: 35, raioEmenda: 4, desenhar: pata(false) },
  { peca: "pataDianteiraFrente", pai: "corpo", pivo: [16, 6], giroMax: 35, raioEmenda: 4, desenhar: pata(false) },
  { peca: "orelhaEsquerda", pai: "cabeca", pivo: [5, -24], giroMax: 25, raioEmenda: 3, desenhar: orelha(COR.marrom) },
  { peca: "cabeca", pai: "corpo", pivo: [20, -9], giroMax: 15, raioEmenda: 4, desenhar: cabeca },
  { peca: "orelhaDireita", pai: "cabeca", pivo: [12, -25], giroMax: 25, raioEmenda: 3, desenhar: orelha(COR.creme) },
  { peca: "olhosAbertos", pai: "cabeca", pivo: [16, -19], giroMax: 0, raioEmenda: 0, desenhar: olhosAbertos },
  { peca: "olhosFechados", pai: "cabeca", pivo: [16, -19], giroMax: 0, raioEmenda: 0, desenhar: olhosFechados },
  { peca: "boca", pai: "cabeca", pivo: [26, -7], giroMax: 0, raioEmenda: 0, desenhar: boca },
];
