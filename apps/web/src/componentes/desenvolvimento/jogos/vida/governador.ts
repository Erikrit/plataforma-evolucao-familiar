/**
 * Governador de qualidade do palco e estatística de quadros (V2-PALCO, ticket 04; PAL-10).
 * Se o p95 do quadro passa de 33 ms por 3 s seguidos, rebaixa um nível: resolução 2 → 1,5 → 1,
 * e as partículas desligam no primeiro rebaixamento. A regra do jogo não muda.
 * atalho: só desce, nunca volta a subir na mesma partida (evita oscilar); evoluir se a medição no
 * aparelho mostrar rebaixamentos por picos passageiros.
 */

export type NivelQualidade = Readonly<{ resolucao: number; particulas: boolean }>;

export type EstatisticaQuadros = Readonly<{
  quadros: number;
  mediaFps: number;
  p95Ms: number;
  piorMs: number;
  acimaDe100: number;
}>;

const LIMITE_P95_MS = 33;
const SUSTENTADO_MS = 3000;
/** Janela curta da qual se tira o p95 corrente. */
const JANELA_MS = 500;
const RESOLUCOES = [2, 1.5, 1];

function percentil95(quadros: readonly number[]) {
  const ordenados = [...quadros].sort((a, b) => a - b);
  return ordenados[Math.min(ordenados.length - 1, Math.ceil(ordenados.length * 0.95) - 1)];
}

/** PAL-ACE-06: média em fps, p95 e pior quadro, e quantos passaram de 100 ms. */
export function estatisticaQuadros(quadros: readonly number[]): EstatisticaQuadros {
  if (quadros.length === 0) return { quadros: 0, mediaFps: 0, p95Ms: 0, piorMs: 0, acimaDe100: 0 };
  const soma = quadros.reduce((total, ms) => total + ms, 0);
  return {
    quadros: quadros.length,
    mediaFps: (1000 * quadros.length) / soma,
    p95Ms: percentil95(quadros),
    piorMs: Math.max(...quadros),
    acimaDe100: quadros.filter((ms) => ms > 100).length,
  };
}

export type Governador = {
  readonly nivel: NivelQualidade;
  registrar(ms: number): void;
};

/** `resolucaoInicial` é o DPR do aparelho já limitado a 2. */
export function criarGovernador(resolucaoInicial: number, aoMudar?: (nivel: NivelQualidade) => void): Governador {
  const niveis: NivelQualidade[] = [
    { resolucao: resolucaoInicial, particulas: true },
    ...RESOLUCOES.filter((r) => r < resolucaoInicial).map((resolucao) => ({ resolucao, particulas: false })),
  ];
  if (niveis.length === 1) niveis.push({ resolucao: resolucaoInicial, particulas: false });
  let indice = 0;
  let janela: number[] = [];
  let somaJanela = 0;
  let acima = 0;

  return {
    get nivel() {
      return niveis[indice];
    },
    registrar(ms) {
      janela.push(ms);
      somaJanela += ms;
      while (somaJanela - janela[0] >= JANELA_MS) somaJanela -= janela.shift() as number;
      acima = percentil95(janela) > LIMITE_P95_MS ? acima + ms : 0;
      if (acima < SUSTENTADO_MS || indice === niveis.length - 1) return;
      indice += 1;
      acima = 0;
      janela = [];
      somaJanela = 0;
      aoMudar?.(niveis[indice]);
    },
  };
}
