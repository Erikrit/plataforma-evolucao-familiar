/**
 * Palco Pixi comum dos jogos 2D (V2-PALCO, ticket 02; PAL-05 e ADR-020, item 2).
 * Importado só pelas cenas, que já chegam por `import()`: não entra no download das outras telas.
 *
 * Uma `Application` por partida, do tamanho do elemento alvo; acompanha o tamanho por
 * `ResizeObserver` e a rotação por `orientationchange`; DPR até 2; aba oculta ou página saindo
 * param o laço de quadros e avisam o jogo; `destruir` solta tudo ao sair.
 */
import { Application } from "pixi.js";

export type OpcoesPalcoPixi = Readonly<{
  alvo: HTMLElement;
  fundo: number;
  /** Chamado ao montar e a cada mudança de tamanho, em px CSS. */
  aoRedimensionar: (largura: number, altura: number) => void;
  /** Aba escondida ou página saindo: o jogo pausa (retomar é ação da criança). */
  aoOcultar: () => void;
}>;

export type PalcoPixi = Readonly<{ app: Application; destruir: () => void }>;

export const RESOLUCAO_MAXIMA = 2;

export async function criarPalcoPixi(opcoes: OpcoesPalcoPixi): Promise<PalcoPixi> {
  const { alvo } = opcoes;
  const app = new Application();
  await app.init({
    width: Math.max(alvo.clientWidth, 1),
    height: Math.max(alvo.clientHeight, 1),
    background: opcoes.fundo,
    resolution: Math.min(window.devicePixelRatio || 1, RESOLUCAO_MAXIMA),
    autoDensity: true,
    antialias: true,
    preference: "webgl",
  });
  alvo.appendChild(app.canvas);

  let largura = 0;
  let altura = 0;
  const medir = () => {
    const [novaL, novaA] = [Math.max(alvo.clientWidth, 1), Math.max(alvo.clientHeight, 1)];
    if (novaL === largura && novaA === altura) return;
    [largura, altura] = [novaL, novaA];
    app.renderer.resize(largura, altura);
    opcoes.aoRedimensionar(largura, altura);
  };
  const ocultar = () => {
    app.ticker.stop();
    opcoes.aoOcultar();
  };
  const aoMudarVisibilidade = () => (document.hidden ? ocultar() : app.ticker.start());
  const aoMostrarPagina = () => app.ticker.start();

  const observador = new ResizeObserver(medir);
  observador.observe(alvo);
  window.addEventListener("orientationchange", medir);
  document.addEventListener("visibilitychange", aoMudarVisibilidade);
  window.addEventListener("pagehide", ocultar);
  window.addEventListener("pageshow", aoMostrarPagina);
  medir();

  return {
    app,
    destruir: () => {
      observador.disconnect();
      window.removeEventListener("orientationchange", medir);
      document.removeEventListener("visibilitychange", aoMudarVisibilidade);
      window.removeEventListener("pagehide", ocultar);
      window.removeEventListener("pageshow", aoMostrarPagina);
      app.destroy(true, { children: true });
    },
  };
}
