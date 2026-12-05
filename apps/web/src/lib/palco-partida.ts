/** Ambiente do aparelho no gesto da criança (V2-PALCO, PAL-04). */
export type AmbienteTelaCheia = {
  /** `document.fullscreenEnabled`: falso no iPhone, onde o ganho vem do PWA e do `dvh`. */
  suportada: boolean;
  emTelaCheia: boolean;
  /** PWA aberto da tela inicial (`display-mode: standalone`): já sem barra do navegador. */
  instalado: boolean;
  /** `pointer: coarse`: celular ou tablet; no computador a partida não toma a tela. */
  toqueGrosso: boolean;
};

/** Fullscreen API só no navegador comum de aparelho de toque que a ofereça (Android). */
export function deveEntrarEmTelaCheia({ suportada, emTelaCheia, instalado, toqueGrosso }: AmbienteTelaCheia) {
  return suportada && !emTelaCheia && !instalado && toqueGrosso;
}
