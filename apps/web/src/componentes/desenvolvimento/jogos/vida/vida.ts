/**
 * Biblioteca procedural `vida` (V2-PALCO, ticket 04; PAL-06 e decisão A2 "idle vivo").
 * Só números no tempo, sem PixiJS: o renderizador aplica. A vida decora, nunca joga: nada aqui
 * move a raposa no campo nem conta estrela; o relógio da vida corre desde a abertura, também antes
 * de Começar e na pausa, e para com a aba escondida (o palco para o laço de quadros).
 * Com movimento reduzido (PAL-ACE-05), pose neutra e parada; a alegria continua legível pela boca.
 */
import type { PecaRaposa } from "../arte/raposa";

const VOLTA = Math.PI * 2;

/** Curva de suavização (entra e sai devagar), de 0 a 1. */
export function suavizar(t: number) {
  const u = Math.min(Math.max(t, 0), 1);
  return 0.5 - Math.cos(Math.PI * u) / 2;
}

export type EstadoVidaRaposa = Readonly<{
  /** Relógio da vida, em segundos. */
  relogio: number;
  andando: boolean;
  /** Segundos desde a última estrela recolhida, ou null. */
  desdeColeta: number | null;
  /** Fase concluída: a raposa comemora. */
  alegre: boolean;
  reduzido: boolean;
}>;

export type PoseRaposa = Readonly<{
  /** Giro de cada peça, em graus, dentro do limite do rig. */
  giros: Readonly<Partial<Record<PecaRaposa, number>>>;
  /** Deslocamento vertical (negativo = para cima, em unidades do rig) e squash e stretch. */
  corpo: Readonly<{ dy: number; escalaX: number; escalaY: number }>;
  olhosFechados: boolean;
  boca: boolean;
  sombra: Readonly<{ escala: number; alfa: number }>;
}>;

const PISCAR_A_CADA = 3.7;
const PISCAR_DURA = 0.12;
const CADENCIA_MARCHA = 2.2;
const PASSADA = 28;
// Pulo da coleta: antecipação, voo e aterrissagem, em segundos.
const AGACHAR = 0.08;
const VOO = 0.4;
const ATERRISSAR = 0.12;
const ALTURA_PULO = 14;
const SOMBRA_ALFA = 0.35;

function pulo(t: number) {
  if (t < AGACHAR) {
    const u = suavizar(t / AGACHAR);
    return { dy: 0, escalaX: 1 + 0.08 * u, escalaY: 1 - 0.12 * u, patas: 0 };
  }
  if (t < AGACHAR + VOO) {
    const u = (t - AGACHAR) / VOO;
    return { dy: -ALTURA_PULO * Math.sin(Math.PI * u), escalaX: 1 - 0.05 * (1 - u), escalaY: 1 + 0.1 * (1 - u), patas: 20 * Math.sin(Math.PI * u) };
  }
  if (t < AGACHAR + VOO + ATERRISSAR) {
    const amassado = 0.08 * Math.sin((Math.PI * (t - AGACHAR - VOO)) / ATERRISSAR);
    return { dy: 0, escalaX: 1 + amassado, escalaY: 1 - amassado, patas: 0 };
  }
  return null;
}

export function poseRaposa(estado: EstadoVidaRaposa): PoseRaposa {
  const { relogio: t, andando, desdeColeta, alegre } = estado;
  if (estado.reduzido) {
    return { giros: {}, corpo: { dy: 0, escalaX: 1, escalaY: 1 }, olhosFechados: false, boca: alegre, sombra: { escala: 1, alfa: SOMBRA_ALFA } };
  }
  const respiro = Math.sin((VOLTA * t) / 2.4);
  // Cauda em onda: cada segmento atrasa um pouco; mais solta na alegria, mais curta na marcha.
  const voltasCauda = alegre ? 1.6 : 0.55;
  const abertura = alegre ? 22 : andando ? 8 : 14;
  const onda = (atraso: number, escala: number) => abertura * escala * Math.sin(VOLTA * voltasCauda * t - atraso);
  // Orelha: leve balanço e uma contração rápida de tempos em tempos.
  const contracao = t % 4.3 < 0.25 ? 15 * Math.sin((Math.PI * (t % 4.3)) / 0.25) : 0;
  const salto = desdeColeta == null ? null : pulo(desdeColeta);
  // No ar, as patas se recolhem em vez de marchar (a soma passaria do limite de 35°).
  const marcha = andando && !salto ? PASSADA * Math.sin(VOLTA * CADENCIA_MARCHA * t) : 0;
  const passo = andando && !salto ? -1.5 * Math.abs(Math.sin(VOLTA * CADENCIA_MARCHA * t)) : 0;
  const dy = (salto?.dy ?? 0) + passo;
  const patasNoAr = salto?.patas ?? 0;
  return {
    giros: {
      cabeca: andando ? 4 * Math.sin(2 * VOLTA * CADENCIA_MARCHA * t) : 3 * Math.sin((VOLTA * t) / 5),
      orelhaEsquerda: 3 * Math.sin((VOLTA * t) / 3.1),
      orelhaDireita: 3 * Math.sin((VOLTA * t) / 2.7 + 1) - contracao,
      caudaBase: onda(0, 1),
      caudaMeio: onda(0.6, 1),
      caudaPonta: onda(1.2, 25 / 22),
      pataDianteiraFrente: marcha - patasNoAr,
      pataDianteiraFundo: -marcha - patasNoAr,
      pataTraseiraFrente: -marcha + patasNoAr,
      pataTraseiraFundo: marcha + patasNoAr,
    },
    corpo: {
      dy,
      escalaX: (salto?.escalaX ?? 1) * (1 - 0.006 * respiro),
      escalaY: (salto?.escalaY ?? 1) * (1 + 0.015 * respiro),
    },
    olhosFechados: t % PISCAR_A_CADA < PISCAR_DURA,
    boca: alegre,
    sombra: { escala: 1 + dy / 30, alfa: SOMBRA_ALFA * (1 + dy / 30) },
  };
}

export type Particula = Readonly<{
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Gravidade, em unidades/s² (para baixo). */
  gravidade: number;
  vida: number;
  duracao: number;
  raio: number;
  cor: number;
}>;

/** Faíscas que saem da estrela recolhida para todos os lados. */
export function explosaoDeColeta(x: number, y: number, cor = 0xffd23f): Particula[] {
  return Array.from({ length: 10 }, (_, k) => {
    const angulo = (k * VOLTA) / 10 + 0.3;
    const velocidade = 60 + (k % 3) * 15;
    return { x, y, vx: Math.cos(angulo) * velocidade, vy: Math.sin(angulo) * velocidade, gravidade: 120, vida: 0, duracao: 0.6 + (k % 4) * 0.1, raio: 1.5 + (k % 3) * 0.5, cor };
  });
}

/** Nuvenzinha de poeira no pé da raposa, a cada passada. */
export function poeiraDePasso(x: number, y: number, cor = 0xe8e0f5): Particula[] {
  return [-1, 0, 1].map((lado) => ({ x: x + lado * 2, y, vx: lado * 8, vy: -12, gravidade: 0, vida: 0, duracao: 0.45, raio: 1.8, cor }));
}

export function avancarParticulas(lista: readonly Particula[], dt: number): Particula[] {
  const vivas: Particula[] = [];
  for (const p of lista) {
    const vida = p.vida + dt;
    if (vida >= p.duracao) continue;
    vivas.push({ ...p, vida, x: p.x + p.vx * dt, y: p.y + p.vy * dt, vy: p.vy + p.gravidade * dt });
  }
  return vivas;
}

export function alfaDaParticula(p: Particula) {
  return 1 - p.vida / p.duracao;
}

/** Brilho de uma estrelinha do céu, entre 0,35 e 1, cada uma no seu ritmo. */
export function cintilar(t: number, k: number) {
  return 0.675 + 0.325 * Math.sin((VOLTA * t) / (1.6 + 0.37 * (k % 5)) + k * 1.7);
}

/** Paralaxe lenta: deslocamento horizontal da camada, proporcional à sua profundidade. */
export function deslocamentoParalaxe(t: number, paralaxe: number, amplitude: number) {
  return Math.sin((VOLTA * t) / 14) * amplitude * paralaxe;
}

export type Area = Readonly<{ x: number; y: number; largura: number; altura: number }>;

/** Vaga-lume `k`: vagueia dentro da área e acende e apaga devagar. */
export function vagalume(t: number, k: number, area: Area) {
  const u = 0.5 + 0.3 * Math.sin(t * 0.31 * (1 + k * 0.13) + k * 2.1) + 0.15 * Math.sin(t * 0.83 + k);
  const v = 0.5 + 0.3 * Math.sin(t * 0.23 * (1 + k * 0.11) + k * 1.3) + 0.15 * Math.sin(t * 0.67 + 2 * k);
  return { x: area.x + u * area.largura, y: area.y + v * area.altura, alfa: 0.5 + 0.5 * Math.sin(t * 1.3 + k * 0.9) };
}
