/**
 * Biblioteca procedural `vida` (V2-PALCO, ticket 04; PAL-06 e decisão A2 "idle vivo"): faíscas da
 * coleta, poeira dos passos e vaga-lumes. Só números no tempo, sem PixiJS: o renderizador aplica.
 * A vida decora, nunca joga: nada aqui move a raposa no campo nem conta estrela. A raposa é o
 * atlas aprovado no V2-PALCO 04B (`estrelas/composicao-trilha.ts`).
 */

const VOLTA = Math.PI * 2;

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

export type Area = Readonly<{ x: number; y: number; largura: number; altura: number }>;

/** Vaga-lume `k`: vagueia dentro da área e acende e apaga devagar. */
export function vagalume(t: number, k: number, area: Area) {
  const u = 0.5 + 0.3 * Math.sin(t * 0.31 * (1 + k * 0.13) + k * 2.1) + 0.15 * Math.sin(t * 0.83 + k);
  const v = 0.5 + 0.3 * Math.sin(t * 0.23 * (1 + k * 0.11) + k * 1.3) + 0.15 * Math.sin(t * 0.67 + 2 * k);
  return { x: area.x + u * area.largura, y: area.y + v * area.altura, alfa: 0.5 + 0.5 * Math.sin(t * 1.3 + k * 0.9) };
}
