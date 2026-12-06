/**
 * Cenário da Trilha das Estrelas em código, em retrato (V2-PALCO, ticket 03; PAL-09 e dossiê §3).
 * Noite de lua cheia no Bosque: céu em degradê com estrelas, montanhas com brilho no horizonte e
 * névoa, pinheiros, clareira lilás e cristais e cogumelos só nos cantos. A clareira central fica
 * livre (ali o jogo desenha) e nada importante entra nos 16% de cada lateral, que o palco pode
 * cortar ao cobrir a tela. Cada camada desenha num pincel próprio, para a paralaxe da `vida` (04).
 * Tudo é proporcional ao mundo: serve a qualquer retrato.
 */
import { misturar, type Mundo, type Pincel } from "./pincel";

export const PALETA_TRILHA = {
  ceuAlto: 0x1d2350,
  ceuBaixo: 0x4a3a80,
  brilho: 0xf2a65a,
  brilhoRosa: 0xe57aa0,
  estrelinha: 0xffffff,
  lua: 0xfff4c2,
  luaSombra: 0xeadf9f,
  montanhaFundo: 0x3a3675,
  montanha: 0x2b2a5c,
  nevoa: 0xc9b8f0,
  pinheiro: 0x1a3b3a,
  pinheiroFundo: 0x24365a,
  tronco: 0x3a2620,
  chao: 0x8e7cc3,
  cristal: 0xb07cff,
  cristalClaro: 0xdcc4ff,
  cogumelo: 0x3fd0c9,
  cogumeloClaro: 0xb8f5ef,
  haste: 0xe8e0f5,
  folhagem: 0x2f5a4a,
} as const;

const COR = PALETA_TRILHA;

export type CamadaTrilha = Readonly<{
  id: "ceu" | "montanhas" | "pinheiros" | "chao" | "primeiroPlano";
  /** Quanto a camada acompanha o movimento da câmera: 0 = parada, 1 = junto do jogo. */
  paralaxe: number;
  desenhar: (pincel: Pincel, mundo: Mundo) => void;
}>;

/** Linha do horizonte: o céu fica acima; a clareira, abaixo. Sem horizonte dado, 36% da altura. */
const horizonte = (m: Mundo) => m.horizonte ?? m.altura * 0.36;
/**
 * Altura de referência do céu, das montanhas e dos pinheiros: a que poria o horizonte em 36%.
 * Assim o cenário compõe em volta do campo do jogo (V2-PALCO 04), com o horizonte na borda dele.
 */
const alturaDoCeu = (m: Mundo) => horizonte(m) / 0.36;

/** Fração de cada lateral que o palco pode cortar ao cobrir a tela (dossiê §3). */
export const CORTE_LATERAL = 0.16;

/** Zona onde o jogo desenha: nenhuma camada além do céu e do chão entra nela. */
export function clareiraDe(m: Mundo) {
  return { x0: m.largura * CORTE_LATERAL, x1: m.largura * (1 - CORTE_LATERAL), y0: horizonte(m) + m.altura * 0.04, y1: m.altura * 0.9 };
}

/** Lua cheia no alto à direita, inteira mesmo com 16% de cada lateral cortados. */
export function luaDe(m: Mundo) {
  return { x: m.largura * 0.66, y: alturaDoCeu(m) * 0.12, raio: Math.min(m.largura * 0.075, horizonte(m) * 0.2) };
}

/** Sequência fixa entre 0 e 1: as estrelas ficam no mesmo lugar em toda partida. */
function semente(k: number) {
  const x = Math.sin(k * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function ceu(p: Pincel, m: Mundo) {
  const ref = alturaDoCeu(m);
  const h = horizonte(m);
  p.rect(0, 0, m.largura, m.altura).fill(COR.ceuAlto);
  // Degradê em faixas, do azul-noite ao roxo, sem textura.
  const faixas = 12;
  for (let k = 0; k < faixas; k += 1) {
    p.rect(0, (h * k) / faixas, m.largura, h / faixas + 1).fill(misturar(COR.ceuAlto, COR.ceuBaixo, k / (faixas - 1)));
  }
  // Brilho rosa-laranja no horizonte, alto o bastante para aparecer entre os picos.
  p.ellipse(m.largura / 2, h * 0.82, m.largura * 0.75, ref * 0.11).fill({ color: COR.brilhoRosa, alpha: 0.28 });
  p.ellipse(m.largura / 2, h * 0.86, m.largura * 0.55, ref * 0.06).fill({ color: COR.brilho, alpha: 0.38 });
  // atalho: estrelas desenhadas juntas no céu; a `vida` do ticket 04 separa as que cintilam.
  for (let k = 0; k < 28; k += 1) {
    const raio = 0.6 + semente(k + 50) * 1.1;
    p.circle(semente(k) * m.largura, semente(k + 100) * h * 0.7, raio).fill({ color: COR.estrelinha, alpha: 0.5 + semente(k + 200) * 0.5 });
  }
  const lua = luaDe(m);
  p.circle(lua.x, lua.y, lua.raio * 2).fill({ color: COR.lua, alpha: 0.08 });
  p.circle(lua.x, lua.y, lua.raio * 1.4).fill({ color: COR.lua, alpha: 0.14 });
  p.circle(lua.x, lua.y, lua.raio).fill(COR.lua);
  p.circle(lua.x - lua.raio * 0.3, lua.y - lua.raio * 0.2, lua.raio * 0.22).fill(COR.luaSombra);
  p.circle(lua.x + lua.raio * 0.35, lua.y + lua.raio * 0.3, lua.raio * 0.16).fill(COR.luaSombra);
}

function montanhas(p: Pincel, m: Mundo) {
  const ref = alturaDoCeu(m);
  const h = horizonte(m);
  const pico = (x: number, y: number, meiaBase: number) =>
    p.poly([(x - meiaBase) * m.largura, h, x * m.largura, y * ref, (x + meiaBase) * m.largura, h]);
  // Fileira de trás, mais clara pela distância; fileira da frente, mais escura.
  pico(0.2, 0.19, 0.32).fill(COR.montanhaFundo);
  pico(0.56, 0.16, 0.3).fill(COR.montanhaFundo);
  pico(0.92, 0.21, 0.28).fill(COR.montanhaFundo);
  pico(0.06, 0.26, 0.24).fill(COR.montanha);
  pico(0.42, 0.24, 0.26).fill(COR.montanha);
  pico(0.78, 0.27, 0.24).fill(COR.montanha);
  p.rect(0, h - ref * 0.05, m.largura, ref * 0.05).fill({ color: COR.nevoa, alpha: 0.18 });
}

/** Pinheiro em três andares, de base em `y` e ponta em `y - altura`. */
function pinheiro(p: Pincel, x: number, y: number, largura: number, altura: number, cor: number) {
  p.rect(x - largura * 0.07, y - altura * 0.12, largura * 0.14, altura * 0.12).fill(COR.tronco);
  for (let k = 0; k < 3; k += 1) {
    const base = y - altura * (0.1 + k * 0.27);
    const meia = (largura / 2) * (1 - k * 0.22);
    p.poly([x - meia, base, x, base - altura * 0.42, x + meia, base]);
  }
  p.fill(cor);
}

function pinheiros(p: Pincel, m: Mundo) {
  const ref = alturaDoCeu(m);
  const h = horizonte(m);
  // Faixa de pinheiros pequenos no horizonte.
  for (let k = 0; k <= 12; k += 1) {
    const altura = ref * (0.05 + semente(k + 300) * 0.04);
    pinheiro(p, (k / 12) * m.largura, h, altura * 0.6, altura, COR.pinheiroFundo);
  }
  // Árvores grandes nas bordas, de pé no horizonte (o chão vem na camada da frente),
  // dentro dos 16% laterais e fora da clareira.
  const largura = Math.min(m.largura * 0.26, ref * 0.25);
  pinheiro(p, m.largura * 0.02, h + 1, largura, ref * 0.3, COR.pinheiro);
  pinheiro(p, m.largura * 0.98, h + 1, largura, ref * 0.27, COR.pinheiro);
}

function chao(p: Pincel, m: Mundo) {
  const h = horizonte(m);
  p.rect(0, h, m.largura, m.altura - h).fill(COR.chao);
}

function grupoDeCristais(p: Pincel, x: number, y: number, tamanho: number, lado: 1 | -1) {
  const ponta = (dx: number, largura: number, altura: number) =>
    p.poly([x + lado * dx, y, x + lado * (dx + largura / 2), y - altura, x + lado * (dx + largura), y]);
  ponta(0, tamanho * 0.5, tamanho * 1.2);
  ponta(tamanho * 0.4, tamanho * 0.45, tamanho * 0.8);
  ponta(-tamanho * 0.15, tamanho * 0.35, tamanho * 0.6);
  p.fill(COR.cristal);
  ponta(tamanho * 0.12, tamanho * 0.18, tamanho * 0.9);
  p.fill(COR.cristalClaro);
}

function cogumelo(p: Pincel, x: number, y: number, tamanho: number) {
  p.ellipse(x, y - tamanho * 0.6, tamanho * 0.9, tamanho * 0.6).fill({ color: COR.cogumelo, alpha: 0.22 });
  p.roundRect(x - tamanho * 0.12, y - tamanho * 0.6, tamanho * 0.24, tamanho * 0.6, tamanho * 0.1).fill(COR.haste);
  p.ellipse(x, y - tamanho * 0.62, tamanho * 0.45, tamanho * 0.25).fill(COR.cogumelo);
  p.circle(x - tamanho * 0.15, y - tamanho * 0.7, tamanho * 0.06).circle(x + tamanho * 0.14, y - tamanho * 0.66, tamanho * 0.05).fill(COR.cogumeloClaro);
}

function folhagem(p: Pincel, x: number, y: number, tamanho: number, lado: 1 | -1) {
  for (let k = 0; k < 3; k += 1) {
    const dx = lado * tamanho * 0.3 * k;
    p.poly([x + dx, y, x + dx + lado * tamanho * 0.25, y - tamanho * (0.9 - k * 0.2), x + dx + lado * tamanho * 0.45, y]);
  }
  p.fill(COR.folhagem);
}

function primeiroPlano(p: Pincel, m: Mundo) {
  const t = Math.min(m.largura * 0.1, m.altura * 0.08);
  const fundo = m.altura;
  // Canto de baixo à esquerda.
  folhagem(p, 0, fundo, t * 1.2, 1);
  grupoDeCristais(p, m.largura * 0.02, fundo - m.altura * 0.01, t * 0.8, 1);
  cogumelo(p, m.largura * 0.11, fundo - m.altura * 0.035, t * 0.55);
  // Canto de baixo à direita.
  folhagem(p, m.largura, fundo, t * 1.2, -1);
  grupoDeCristais(p, m.largura * 0.98, fundo - m.altura * 0.01, t, -1);
  cogumelo(p, m.largura * 0.88, fundo - m.altura * 0.04, t * 0.5);
  // Moitas e um cogumelo pequeno nas bordas, ao longo da clareira.
  folhagem(p, 0, m.altura * 0.55, t * 0.8, 1);
  folhagem(p, m.largura, m.altura * 0.68, t * 0.9, -1);
  cogumelo(p, m.largura * 0.07, m.altura * 0.72, t * 0.4);
}

/** Camadas de trás para frente. */
export const CAMADAS_TRILHA: readonly CamadaTrilha[] = [
  { id: "ceu", paralaxe: 0.05, desenhar: ceu },
  { id: "montanhas", paralaxe: 0.15, desenhar: montanhas },
  { id: "pinheiros", paralaxe: 0.3, desenhar: pinheiros },
  { id: "chao", paralaxe: 0.6, desenhar: chao },
  { id: "primeiroPlano", paralaxe: 1, desenhar: primeiroPlano },
];
