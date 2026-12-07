/**
 * Cena do Jardim dos Cristais em PixiJS (V2-JOGOS-2D, tickets 03/03B; ADR-018).
 * Fundo webp do protótipo; tabuleiro e gemas no estilo da referência aprovada.
 * Importado só por `import()` ao abrir o jogo.
 */
import { Application, Container, Graphics, Sprite, Text, Texture } from "pixi.js";
import { janelaNoAlvo } from "../janela-jogo";
import urlJardim from "../arte/cristais/jardim.webp";
import { CORES_CENA as COR, TIPOS_CRISTAL, type MontarCenaCristais } from "./cena-cristais";
import { gradeNoPalco, type Celula } from "./simulacao-cristais";

/** Endereço de um import estático do Next (objeto com `src`) ou de um bundler que dá a string. */
function enderecoDe(arquivo: string | { src: string }) {
  return typeof arquivo === "string" ? arquivo : arquivo.src;
}

function carregarImagem(url: string) {
  return new Promise<HTMLImageElement>((resolver, rejeitar) => {
    const imagem = new Image();
    imagem.onload = () => resolver(imagem);
    imagem.onerror = () => rejeitar(new Error("Falha ao carregar o cenário do Jardim."));
    imagem.src = url;
  });
}

type Peca = {
  raiz: Container;
  fundo: Graphics;
  simbolo: Text;
};

export const montarCenaPixi: MontarCenaCristais = async (cena) => {
  const { controlador } = cena;
  const { fase, movimentoReduzido } = controlador;
  const tamanho = fase.tamanho;
  const imagemFundo = await carregarImagem(enderecoDe(urlJardim));
  const app = new Application();
  await app.init({
    resizeTo: cena.alvo,
    background: COR.ceu,
    backgroundAlpha: 0,
    resolution: Math.min(window.devicePixelRatio || 1, 2),
    autoDensity: true,
    antialias: true,
    preference: "webgl",
  });
  cena.alvo.appendChild(app.canvas);

  const texturaFundo = Texture.from(imagemFundo, true);
  const fundo = new Sprite(texturaFundo);
  const grade = new Graphics();
  const pecas = new Container();
  const realces = new Graphics();
  app.stage.addChild(fundo, grade, pecas, realces);

  const sprites: Peca[] = [];
  for (let i = 0; i < tamanho * tamanho; i += 1) {
    const raiz = new Container();
    const fundoPeca = new Graphics();
    const simbolo = new Text({
      text: "◆",
      style: {
        fontFamily: "system-ui, sans-serif",
        fontSize: 28,
        fontWeight: "700",
        fill: 0xfffaff,
        align: "center",
        dropShadow: {
          alpha: 0.55,
          blur: 2,
          distance: 2,
          color: 0x000000,
        },
      },
    });
    simbolo.anchor.set(0.5);
    raiz.addChild(fundoPeca, simbolo);
    pecas.addChild(raiz);
    sprites.push({ raiz, fundo: fundoPeca, simbolo });
  }

  let margem = 0;
  let celula = 0;
  let origemX = 0;
  let origemY = 0;
  let gap = 0;
  let padding = 0;

  const medir = () => {
    const largura = app.screen.width;
    const altura = app.screen.height;
    const encaixe = gradeNoPalco(largura, altura, janelaNoAlvo(cena.alvo));
    const lado = encaixe.lado;
    celula = lado / tamanho;
    gap = Math.max(3, Math.min(7, celula * 0.06));
    padding = Math.max(4, celula * 0.05);
    margem = gap * 0.5;
    origemX = encaixe.origemX;
    origemY = encaixe.origemY;
    cena.aoRedimensionar?.({ largura, altura });

    // Cenário até as bordas (cover); a grade fica na janela livre do HUD.
    const escala = Math.max(largura / imagemFundo.naturalWidth, altura / imagemFundo.naturalHeight);
    fundo.width = imagemFundo.naturalWidth * escala;
    fundo.height = imagemFundo.naturalHeight * escala;
    fundo.x = (largura - fundo.width) / 2;
    fundo.y = 0;

    grade.clear();
    grade
      .roundRect(origemX, origemY, lado, lado, 14)
      .fill({ color: COR.tabuleiro, alpha: 0.85 })
      .stroke({ width: 2, color: COR.bordaTabuleiro });
  };

  const chave = (celulaPos: Celula) => celulaPos[0] * tamanho + celulaPos[1];

  const desenharPeca = (peca: Peca, tipo: number, ladoPeca: number) => {
    const meta = TIPOS_CRISTAL[tipo] ?? TIPOS_CRISTAL[0];
    const raio = Math.max(4, ladoPeca * 0.22);
    peca.fundo.clear();
    peca.fundo.roundRect(-ladoPeca / 2, -ladoPeca / 2, ladoPeca, ladoPeca, raio).fill(meta.gema);
    // Brilho no canto, no lugar do gradiente 145deg do protótipo.
    peca.fundo
      .roundRect(-ladoPeca / 2, -ladoPeca / 2, ladoPeca, ladoPeca * 0.55, raio)
      .fill({ color: meta.brilho, alpha: 0.55 });
    peca.fundo.roundRect(-ladoPeca / 2, -ladoPeca / 2, ladoPeca, ladoPeca, raio).stroke({
      width: 1,
      color: 0xede6c2,
      alpha: 0.65,
    });
    peca.simbolo.text = meta.simbolo;
    peca.simbolo.style.fontSize = Math.max(16, ladoPeca * 0.48);
  };

  const redesenhar = () => {
    const estado = controlador.estado;
    const combinadas = new Set(estado.combinacao.map((c) => chave(c)));
    const dica = new Set((estado.dica ?? []).map((c) => chave(c)));
    const selecionada = estado.selecionada ? chave(estado.selecionada) : -1;
    const foco = chave(estado.foco);
    const ladoPeca = Math.max(8, celula - gap - padding * 0.15);

    for (let linha = 0; linha < tamanho; linha += 1) {
      for (let coluna = 0; coluna < tamanho; coluna += 1) {
        const i = linha * tamanho + coluna;
        const tipo = estado.celulas[linha][coluna];
        const peca = sprites[i];
        desenharPeca(peca, tipo, ladoPeca);
        peca.raiz.position.set(origemX + (coluna + 0.5) * celula, origemY + (linha + 0.5) * celula);
        if (movimentoReduzido) {
          peca.raiz.scale.set(1);
        } else if (combinadas.has(i)) {
          peca.raiz.scale.set(1.08);
        } else {
          peca.raiz.scale.set(1);
        }
      }
    }

    realces.clear();
    const marcar = (i: number, cor: number, espessura: number) => {
      const linha = Math.floor(i / tamanho);
      const coluna = i % tamanho;
      const ladoMarca = celula - margem;
      const x = origemX + coluna * celula + margem * 0.5;
      const y = origemY + linha * celula + margem * 0.5;
      realces.roundRect(x, y, ladoMarca, ladoMarca, ladoMarca * 0.18).stroke({
        width: espessura,
        color: cor,
      });
    };
    if (selecionada >= 0) marcar(selecionada, COR.selecao, 3);
    if (foco >= 0 && foco !== selecionada) marcar(foco, COR.foco, 2);
    for (const i of dica) {
      // Protótipo: borda tracejada na dica — contorno duplo claro.
      marcar(i, COR.dica, 3);
      const linha = Math.floor(i / tamanho);
      const coluna = i % tamanho;
      const ladoMarca = celula - margem;
      const x = origemX + coluna * celula + margem * 0.5 + 2;
      const y = origemY + linha * celula + margem * 0.5 + 2;
      realces.roundRect(x, y, ladoMarca - 4, ladoMarca - 4, ladoMarca * 0.16).stroke({
        width: 2,
        color: COR.dica,
        alpha: 0.85,
      });
    }
    for (const i of combinadas) marcar(i, COR.combinacao, 2);
  };

  medir();
  redesenhar();

  const aoResize = () => {
    medir();
    redesenhar();
  };
  window.addEventListener("resize", aoResize);

  app.ticker.add((ticker) => {
    controlador.passo(ticker.deltaMS);
    redesenhar();
    if (!movimentoReduzido && controlador.estado.situacao === "jogando") {
      const t = performance.now() / 1000;
      for (let i = 0; i < sprites.length; i += 1) {
        sprites[i].raiz.rotation = Math.sin(t * 1.2 + i * 0.4) * 0.03;
      }
    }
  });

  return {
    celulaNoPonto(clientX, clientY) {
      const ret = app.canvas.getBoundingClientRect();
      const x = ((clientX - ret.left) / ret.width) * app.screen.width;
      const y = ((clientY - ret.top) / ret.height) * app.screen.height;
      const coluna = Math.floor((x - origemX) / celula);
      const linha = Math.floor((y - origemY) / celula);
      if (linha < 0 || coluna < 0 || linha >= tamanho || coluna >= tamanho) return null;
      return [linha, coluna];
    },
    destruir() {
      window.removeEventListener("resize", aoResize);
      texturaFundo.destroy(true);
      app.destroy(true, { children: true });
    },
  };
};
