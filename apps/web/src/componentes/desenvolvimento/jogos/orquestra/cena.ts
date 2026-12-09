import { Application, Container, Graphics, Text } from "pixi.js";
import {
  EMOJIS,
  INSTRUMENTOS,
  MUSICOS_FACIL,
  NOTAS,
  NOMES,
  SIMBOLOS,
  type CodigoMusico,
} from "./partida";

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

function cartao(codigo: CodigoMusico, x: number, y: number, w: number, h: number) {
  const grupo = new Container();
  grupo.position.set(x, y);
  const fundo = new Graphics();
  const emoji = new Text({
    text: EMOJIS[codigo],
    style: { fontSize: Math.min(56, h * 0.36), align: "center" },
  });
  emoji.anchor.set(0.5);
  emoji.position.set(w / 2, h * 0.32);
  const titulo = new Text({
    text: `${NOTAS[codigo].toUpperCase()}\n${INSTRUMENTOS[codigo]}\n${NOMES[codigo]} ${SIMBOLOS[codigo]}`,
    style: {
      fill: 0xfff0c7,
      fontFamily: "Segoe UI, system-ui, sans-serif",
      fontSize: Math.min(13, h * 0.1),
      align: "center",
      lineHeight: 15,
      fontWeight: "700",
    },
  });
  titulo.anchor.set(0.5);
  titulo.position.set(w / 2, h * 0.78);
  const marca = new Text({
    text: "",
    style: { fill: 0xffffff, fontFamily: "Segoe UI, system-ui, sans-serif", fontSize: 18 },
  });
  marca.anchor.set(1, 0);
  marca.position.set(w - 10, 8);
  grupo.addChild(fundo, emoji, titulo, marca);
  return { grupo, fundo, marca, emoji, w, h, codigo };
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
      const { fundo, marca, emoji, w: lw, h: lh, codigo } = peca;
      fundo.clear();
      let cor = CORES[codigo];
      let borda = 0xfff0c7;
      let traco = 3;
      let alpha = 0.92;
      emoji.scale.set(1);
      if (aceso === codigo) {
        cor = 0xbc7a26;
        borda = 0xfff0ad;
        traco = 5;
        emoji.scale.set(1.12);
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
      if (resposta?.codigo === codigo) {
        marca.text = resposta.certo ? "✓" : "×";
        marca.style.fill = resposta.certo ? 0xd7ff9d : 0xffd1a3;
      } else if (marcaEstatica === codigo) {
        marca.text = "♪";
        marca.style.fill = 0xffe08a;
      } else {
        marca.text = "";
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
