/**
 * Janela jogável do palco (V2-PALCO, ticket 01B; PAL-IM-02 e PAL-IM-ACE-03). O cenário cobre a tela
 * inteira e o HUD flutua por cima; a janela é a parte que o HUD não cobre, onde ficam as peças.
 * O palco mede o HUD e publica `--hud-topo` e `--hud-base`; o elemento `[data-janela-jogo]` segue
 * essas medidas, e as cenas encaixam o campo nele. Sem PixiJS: serve aos jogos DOM e às cenas.
 */

/** Caixa como a de `getBoundingClientRect`, só com o que interessa aqui. */
export type Caixa = Readonly<{ top: number; bottom: number; left: number; right: number }>;

export type Retangulo = Readonly<{ x: number; y: number; largura: number; altura: number }>;

/**
 * Quanto o HUD toma do palco em cima e embaixo, em px CSS, contado das bordas do palco (a área
 * segura já entra na faixa). Faixa vazia não conta; faixa na metade de cima soma no topo.
 */
export function folgasDoHud(palco: Caixa, faixas: readonly Caixa[]): { topo: number; base: number } {
  const meio = (palco.top + palco.bottom) / 2;
  let topo = 0;
  let base = 0;
  for (const faixa of faixas) {
    if (faixa.bottom - faixa.top <= 0) continue;
    if ((faixa.top + faixa.bottom) / 2 < meio) topo = Math.max(topo, faixa.bottom - palco.top);
    else base = Math.max(base, palco.bottom - faixa.top);
  }
  return { topo, base };
}

/** Janela em px do alvo (origem no canto dele), presa dentro do alvo. Sem janela, o alvo inteiro. */
export function retanguloRelativo(alvo: Caixa, janela: Caixa | null): Retangulo {
  const [largura, altura] = [alvo.right - alvo.left, alvo.bottom - alvo.top];
  if (!janela) return { x: 0, y: 0, largura, altura };
  const x = Math.min(Math.max(janela.left - alvo.left, 0), largura);
  const y = Math.min(Math.max(janela.top - alvo.top, 0), altura);
  return {
    x,
    y,
    largura: Math.max(Math.min(janela.right - alvo.left, largura) - x, 0),
    altura: Math.max(Math.min(janela.bottom - alvo.top, altura) - y, 0),
  };
}

/** Elemento da janela do palco que contém `alvo`, ou `null` fora do palco. */
export function elementoDaJanela(alvo: Element): HTMLElement | null {
  return alvo.closest("[data-palco-partida]")?.querySelector<HTMLElement>("[data-janela-jogo]") ?? null;
}

/** Janela jogável em px do alvo, lida do DOM no momento (toque, redimensionamento). */
export function janelaNoAlvo(alvo: Element): Retangulo {
  const janela = elementoDaJanela(alvo);
  return retanguloRelativo(alvo.getBoundingClientRect(), janela?.getBoundingClientRect() ?? null);
}
