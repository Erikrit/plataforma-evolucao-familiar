/**
 * Palco Pixi comum dos jogos 2D (V2-PALCO, ticket 02; PAL-05 e ADR-020, item 2).
 * Importado só pelas cenas, que já chegam por `import()`: não entra no download das outras telas.
 *
 * Uma `Application` por partida, do tamanho do elemento alvo; acompanha o tamanho por
 * `ResizeObserver` e a rotação por `orientationchange`; DPR até 2; aba oculta ou página saindo
 * param o laço de quadros e avisam o jogo; `destruir` solta tudo ao sair.
 */
import { Application } from "pixi.js";
import { elementoDaJanela, retanguloRelativo, type Retangulo } from "./janela-jogo";

export type OpcoesPalcoPixi = Readonly<{
  alvo: HTMLElement;
  fundo: number;
  /**
   * Chamado ao montar e a cada mudança de tamanho, em px CSS. `janela` é a parte do alvo que o HUD
   * não cobre (V2-PALCO 01B): o canvas cobre o alvo inteiro e o jogo encaixa as peças na janela.
   */
  aoRedimensionar: (largura: number, altura: number, janela: Retangulo) => void;
  /** Aba escondida ou página saindo: o jogo pausa (retomar é ação da criança). */
  aoOcultar: () => void;
}>;

export type PalcoPixi = Readonly<{
  app: Application;
  /** Resolução de partida: o DPR do aparelho, até 2. */
  resolucaoInicial: number;
  /** Governador de qualidade (PAL-10): troca a resolução sem mudar o tamanho em px CSS. */
  definirResolucao: (resolucao: number) => void;
  destruir: () => void;
}>;

export const RESOLUCAO_MAXIMA = 2;

export async function criarPalcoPixi(opcoes: OpcoesPalcoPixi): Promise<PalcoPixi> {
  const { alvo } = opcoes;
  const app = new Application();
  const resolucaoInicial = Math.min(window.devicePixelRatio || 1, RESOLUCAO_MAXIMA);
  await app.init({
    width: Math.max(alvo.clientWidth, 1),
    height: Math.max(alvo.clientHeight, 1),
    background: opcoes.fundo,
    resolution: resolucaoInicial,
    autoDensity: true,
    antialias: true,
    preference: "webgl",
  });
  alvo.appendChild(app.canvas);

  let largura = 0;
  let altura = 0;
  let medidaJanela = "";
  // O HUD muda de altura sem mudar o alvo (giro, controles que chegam): a janela também é observada.
  const janela = elementoDaJanela(alvo);
  const medir = () => {
    const [novaL, novaA] = [Math.max(alvo.clientWidth, 1), Math.max(alvo.clientHeight, 1)];
    const retangulo = retanguloRelativo(alvo.getBoundingClientRect(), janela?.getBoundingClientRect() ?? null);
    const novaJanela = JSON.stringify(retangulo);
    if (novaL === largura && novaA === altura && novaJanela === medidaJanela) return;
    if (novaL !== largura || novaA !== altura) app.renderer.resize(novaL, novaA);
    [largura, altura, medidaJanela] = [novaL, novaA, novaJanela];
    opcoes.aoRedimensionar(largura, altura, retangulo.largura > 0 && retangulo.altura > 0 ? retangulo : { x: 0, y: 0, largura, altura });
  };
  const ocultar = () => {
    app.ticker.stop();
    opcoes.aoOcultar();
  };
  const aoMudarVisibilidade = () => (document.hidden ? ocultar() : app.ticker.start());
  const aoMostrarPagina = () => app.ticker.start();

  const observador = new ResizeObserver(medir);
  observador.observe(alvo);
  if (janela) observador.observe(janela);
  window.addEventListener("orientationchange", medir);
  document.addEventListener("visibilitychange", aoMudarVisibilidade);
  window.addEventListener("pagehide", ocultar);
  window.addEventListener("pageshow", aoMostrarPagina);
  medir();

  return {
    app,
    resolucaoInicial,
    definirResolucao: (resolucao) => app.renderer.resize(Math.max(largura, 1), Math.max(altura, 1), resolucao),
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
