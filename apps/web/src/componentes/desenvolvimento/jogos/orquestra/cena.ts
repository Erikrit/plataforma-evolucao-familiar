import { Application, Container, Graphics } from "pixi.js";
import { MUSICOS_FACIL, type CodigoMusico } from "./partida";

const LARGURA = 520;
const ALTURA = 360;
const CORES: Record<CodigoMusico, number> = {
  S: 0x3f8f5a,
  O: 0x7a6bb5,
  C: 0x4a7fb5,
  R: 0xd0783a,
  T: 0x2f8f8a,
  E: 0xc9a227,
};

export type PinturaOrquestra = {
  aceso: CodigoMusico | null;
  resposta: { codigo: CodigoMusico; certo: boolean } | null;
  marcaEstatica: CodigoMusico | null;
};

/** Cartão só com fundo — nota/instrumento/nome ficam no botão HTML (H10, sem sobreposição). */
function cartao(codigo: CodigoMusico, x: number, y: number, w: number, h: number) {
  const grupo = new Container();
  grupo.position.set(x, y);
  const fundo = new Graphics();
  grupo.addChild(fundo);
  return { grupo, fundo, w, h, codigo };
}

export async function montarCena(
  alvo: HTMLDivElement,
  elenco: readonly CodigoMusico[] = MUSICOS_FACIL,
) {
  const app = new Application();
  await app.init({
    width: LARGURA,
    height: ALTURA,
    backgroundAlpha: 0,
    antialias: true,
    autoStart: false,
    preference: "webgl",
  });
  alvo.appendChild(app.canvas);
  const camada = new Container();
  app.stage.addChild(camada);
  const colunas = elenco.length > 4 ? 3 : 2;
  const linhas = Math.ceil(elenco.length / colunas);
  const gap = 12;
  const w = (LARGURA - gap * (colunas + 1)) / colunas;
  const h = (ALTURA - gap * (linhas + 1)) / linhas;
  const pecas = elenco.map((codigo, i) => {
    const col = i % colunas;
    const lin = Math.floor(i / colunas);
    const peca = cartao(codigo, gap + col * (w + gap), gap + lin * (h + gap), w, h);
    camada.addChild(peca.grupo);
    return peca;
  });

  function pintar({ aceso, resposta, marcaEstatica }: PinturaOrquestra) {
    for (const peca of pecas) {
      const { fundo, w: lw, h: lh, codigo } = peca;
      fundo.clear();
      let cor = CORES[codigo];
      let borda = 0xfff0c7;
      let traco = 3;
      let alpha = 0.92;
      if (aceso === codigo) {
        cor = 0xbc7a26;
        borda = 0xfff0ad;
        traco = 5;
      } else if (marcaEstatica === codigo) {
        cor = 0x8a6230;
        borda = 0xffe08a;
        traco = 4;
      } else if (resposta?.codigo === codigo) {
        if (resposta.certo) {
          cor = 0x558a43;
          borda = 0xd7ff9d;
        } else {
          cor = 0x9f553d;
          borda = 0xffd1a3;
          traco = 4;
        }
      } else {
        alpha = 0.88;
      }
      fundo.roundRect(0, 0, lw, lh, 16).fill({ color: cor, alpha });
      if (resposta?.codigo === codigo && !resposta.certo) {
        fundo.stroke({ width: traco, color: borda, alpha: 1 });
        fundo.roundRect(4, 4, lw - 8, lh - 8, 12).stroke({ width: 2, color: borda, alpha: 0.9 });
      } else {
        fundo.stroke({ width: traco, color: borda, alpha: 1 });
      }
    }
    app.render();
  }

  pintar({ aceso: null, resposta: null, marcaEstatica: null });
  return {
    pintar,
    /** Solta o Pixi sem tocar no canvas depois do destroy (evita exceção no unmount ao concluir). */
    destruir() {
      try {
        app.destroy(true, { children: true, texture: true, textureSource: true });
      } catch {
        // WebGL/canvas já soltos: a partida segue para a comemoração.
      }
    },
  };
}
