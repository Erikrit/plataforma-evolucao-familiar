/**
 * Cena do Jardim dos Cristais em PixiJS (V2-JOGOS-2D, ticket 03; ADR-018).
 * Importado só por `import()` ao abrir o jogo.
 */
import { Application, Container, Graphics } from "pixi.js";
import {
  CORES_CENA as COR,
  TIPOS_CRISTAL,
  type FormaCristal,
  type MontarCenaCristais,
} from "./cena-cristais";
import type { Celula } from "./simulacao-cristais";

function desenharForma(g: Graphics, forma: FormaCristal, r: number, cor: number) {
  g.clear();
  switch (forma) {
    case "hexagono": {
      const pts = [0, -r, r * 0.87, -r * 0.5, r * 0.87, r * 0.5, 0, r, -r * 0.87, r * 0.5, -r * 0.87, -r * 0.5];
      g.poly(pts).fill(cor);
      break;
    }
    case "losango":
      g.poly([0, -r, r * 0.7, 0, 0, r, -r * 0.7, 0]).fill(cor);
      break;
    case "gota":
      g.ellipse(0, r * 0.15, r * 0.65, r * 0.8).fill(cor);
      g.circle(0, -r * 0.45, r * 0.35).fill(cor);
      break;
    case "triangulo":
      g.poly([0, -r, r * 0.9, r * 0.75, -r * 0.9, r * 0.75]).fill(cor);
      break;
    case "estrela": {
      const pts: number[] = [];
      for (let i = 0; i < 5; i += 1) {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
        const b = a + Math.PI / 5;
        pts.push(Math.cos(a) * r, Math.sin(a) * r, Math.cos(b) * r * 0.45, Math.sin(b) * r * 0.45);
      }
      g.poly(pts).fill(cor);
      break;
    }
    case "circulo":
      g.circle(0, 0, r * 0.85).fill(cor);
      break;
  }
  g.circle(-r * 0.25, -r * 0.3, r * 0.18).fill({ color: 0xffffff, alpha: 0.45 });
}

export const montarCenaPixi: MontarCenaCristais = async (cena) => {
  const { controlador } = cena;
  const { fase, movimentoReduzido } = controlador;
  const tamanho = fase.tamanho;
  const app = new Application();
  await app.init({
    resizeTo: cena.alvo,
    background: COR.ceu,
    resolution: Math.min(window.devicePixelRatio || 1, 2),
    autoDensity: true,
    antialias: true,
    preference: "webgl",
  });
  cena.alvo.appendChild(app.canvas);

  const fundo = new Graphics();
  const grade = new Graphics();
  const pecas = new Container();
  const realces = new Graphics();
  app.stage.addChild(fundo, grade, pecas, realces);

  const sprites: Graphics[] = [];
  for (let i = 0; i < tamanho * tamanho; i += 1) {
    const g = new Graphics();
    pecas.addChild(g);
    sprites.push(g);
  }

  let margem = 0;
  let celula = 0;
  let origemX = 0;
  let origemY = 0;

  const medir = () => {
    const largura = app.screen.width;
    const altura = app.screen.height;
    const lado = Math.min(largura, altura) * 0.92;
    celula = lado / tamanho;
    margem = celula * 0.08;
    origemX = (largura - lado) / 2;
    origemY = (altura - lado) / 2 + altura * 0.02;
    cena.aoRedimensionar?.({ largura, altura });

    fundo.clear();
    fundo.rect(0, 0, largura, altura).fill(COR.ceu);
    fundo.ellipse(largura * 0.7, altura * 0.12, largura * 0.35, altura * 0.1).fill({ color: COR.ceuClaro, alpha: 0.5 });
    fundo.rect(0, origemY + lado * 0.85, largura, altura).fill(COR.chao);

    grade.clear();
    grade.roundRect(origemX, origemY, lado, lado, celula * 0.12).fill(COR.grade);
    for (let l = 0; l <= tamanho; l += 1) {
      const y = origemY + l * celula;
      const x = origemX + l * celula;
      grade.moveTo(origemX, y).lineTo(origemX + lado, y);
      grade.moveTo(x, origemY).lineTo(x, origemY + lado);
    }
    grade.stroke({ width: 1, color: 0x5a4080, alpha: 0.5 });
  };

  const chave = (celulaPos: Celula) => celulaPos[0] * tamanho + celulaPos[1];

  const redesenhar = () => {
    const estado = controlador.estado;
    const combinadas = new Set(estado.combinacao.map((c) => chave(c)));
    const dica = new Set((estado.dica ?? []).map((c) => chave(c)));
    const selecionada = estado.selecionada ? chave(estado.selecionada) : -1;
    const foco = chave(estado.foco);
    const raio = (celula - margem * 2) * 0.38;

    for (let linha = 0; linha < tamanho; linha += 1) {
      for (let coluna = 0; coluna < tamanho; coluna += 1) {
        const i = linha * tamanho + coluna;
        const tipo = estado.celulas[linha][coluna];
        const meta = TIPOS_CRISTAL[tipo] ?? TIPOS_CRISTAL[0];
        const g = sprites[i];
        desenharForma(g, meta.forma, raio, meta.cor);
        g.position.set(origemX + (coluna + 0.5) * celula, origemY + (linha + 0.5) * celula);
        if (movimentoReduzido) {
          g.scale.set(1);
        } else if (combinadas.has(i)) {
          g.scale.set(1.12);
        } else {
          g.scale.set(1);
        }
      }
    }

    realces.clear();
    const marcar = (i: number, cor: number, espessura: number) => {
      const linha = Math.floor(i / tamanho);
      const coluna = i % tamanho;
      const x = origemX + coluna * celula + margem * 0.5;
      const y = origemY + linha * celula + margem * 0.5;
      const lado = celula - margem;
      realces.roundRect(x, y, lado, lado, lado * 0.18).stroke({ width: espessura, color: cor });
    };
    if (selecionada >= 0) marcar(selecionada, COR.selecao, 3);
    if (foco >= 0 && foco !== selecionada) marcar(foco, 0xc8b8ff, 2);
    for (const i of dica) marcar(i, COR.dica, 3);
    for (const i of combinadas) marcar(i, COR.combinacao, 2);
  };

  medir();
  redesenhar();

  const aoResize = () => {
    medir();
    redesenhar();
  };
  window.addEventListener("resize", aoResize);

  // Como na Trilha: o ticker lê o estado; não sobrescreve aoMudar do React.
  app.ticker.add((ticker) => {
    controlador.passo(ticker.deltaMS);
    redesenhar();
    if (!movimentoReduzido && controlador.estado.situacao === "jogando") {
      const t = performance.now() / 1000;
      for (let i = 0; i < sprites.length; i += 1) {
        sprites[i].rotation = Math.sin(t * 1.2 + i * 0.4) * 0.04;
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
      app.destroy(true, { children: true });
    },
  };
};
