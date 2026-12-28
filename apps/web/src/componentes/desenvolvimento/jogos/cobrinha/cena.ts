import { Application, Container, Graphics, Sprite, Texture } from "pixi.js";
import { LADO_GRADE, LADO_PADRAO, celula, direcao, identidades, ponto, type Ponto } from "./partida";

function pose(corpo: number[], passos: number, lado: number): Ponto[] {
  const [dx, dy] = direcao(corpo, lado);
  const [x, y] = ponto(corpo[0], lado);
  function posicao(i: number): Ponto {
    return i < 0 ? [x - i * dx, y - i * dy] : ponto(corpo[i], lado);
  }
  const inteiro = Math.floor(passos);
  const fracao = passos - inteiro;
  return corpo.map((_, i) => {
    const a = posicao(i - inteiro), b = posicao(i - inteiro - 1);
    return [a[0] + (b[0] - a[0]) * fracao, a[1] + (b[1] - a[1]) * fracao];
  });
}

/**
 * Grade alinhada aos botões (celula(lado)/LADO_GRADE em partida).
 * HOM-08F-01: centros das células iguais aos centros dos botões.
 * Segmentos mais finos cabem cobras longas sem deslocar o alvo.
 */
/** Fração do traço do corpo — mais fino que o protótipo original para densidade. */
const TRACO_BORDA = 0.42;
const TRACO_CORPO = 0.34;
/** 14y (UX/Inclusão): contorno do bloqueio com ≥ 0,1 da casa de cada lado do corpo, também na grade 10×10. */
const TRACO_REALCE = 0.56;

/** `reforco` (14y, grade maior que 8): chevron maior e mais grosso, para seguir legível na casa menor. */
function criarRosto(cor: string, tamanho: number, reforco: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Desenho da cabeça indisponível.");
  ctx.setTransform(63, 0, 0, 63, 36, 36);
  function oval(x: number, y: number, rx: number, ry: number, tinta: string | CanvasGradient) {
    if (!ctx) return;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = tinta;
    ctx.fill();
  }
  oval(.07,.02,.49,.38,"#0e2927");
  oval(.08,0,.45,.34,cor);
  const brilho = ctx.createLinearGradient(0,-.36,0,.36);
  brilho.addColorStop(0,"#ffffff80");
  brilho.addColorStop(.46,"#ffffff08");
  brilho.addColorStop(1,"#132d314f");
  oval(.08,0,.45,.34,brilho);
  oval(.43,.076,.038,.032,"#50312d");
  // UX/Inclusão 14x: chevron escuro na frente da cabeça reforça a direção da saída, também em cobras de 2 casas.
  const [recuo, abertura] = reforco ? [.21, .21] : [.25, .16];
  ctx.beginPath();
  ctx.moveTo(recuo,-abertura);
  ctx.lineTo(.4,0);
  ctx.lineTo(recuo,abertura);
  ctx.lineWidth = reforco ? .085 : .065;
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.strokeStyle = "#0e2927";
  ctx.stroke();
  for (const [x,y] of [[.02,-.149],[.1,.09]]) {
    oval(x,y,.12,.13,"#fff8e5");
    oval(x+.042,y,.067,.087,"#1a2428");
    oval(x+.07,y-.029,.027,.031,"white");
  }
  const rosto = new Sprite(Texture.from(canvas, true));
  rosto.anchor.set(.5);
  rosto.width = rosto.height = tamanho * .88;
  return rosto;
}

/** Cauda afilada (UX/Inclusão, 22/12): de 100% a 55% da largura no último segmento, ponta arredondada, sem vértice. */
const AFINA_CAUDA = .55;

function desenhar(g: Graphics, rosto: Sprite, corpo: Ponto[], cor: string, borda: string, angulo: number, casaPx: number, tracoBorda: number) {
  /** Os detalhes em px foram desenhados para a casa de 64; escalam com a casa da grade (14y). */
  const k = casaPx / 64;
  const pontos: Ponto[] = corpo.map(([x, y]) => [(x + .5) * casaPx, (y + .5) * casaPx]);
  const cabeca = pontos[0], cauda = pontos[pontos.length - 1], anterior = pontos[pontos.length - 2];
  const dx = anterior[0] - cauda[0], dy = anterior[1] - cauda[1];
  const comprimento = Math.hypot(dx, dy) || 1;
  /** Trapézio do meio do último segmento até a cauda, mais o arremate redondo na ponta. */
  function caudaAfilada(traco: number, tinta: string) {
    const nx = -dy / comprimento, ny = dx / comprimento;
    const inicio: Ponto = [cauda[0] + dx * .5, cauda[1] + dy * .5];
    const largo = traco * casaPx / 2, fino = largo * AFINA_CAUDA;
    g.poly([inicio[0] + nx * largo, inicio[1] + ny * largo, cauda[0] + nx * fino, cauda[1] + ny * fino,
      cauda[0] - nx * fino, cauda[1] - ny * fino, inicio[0] - nx * largo, inicio[1] - ny * largo]).fill(tinta);
    g.circle(cauda[0], cauda[1], fino).fill(tinta);
  }
  function caminho() {
    g.moveTo(...cabeca);
    for (let i = 1; i < pontos.length - 1; i++) {
      const [x, y] = pontos[i], a = pontos[i - 1], b = pontos[i + 1];
      g.lineTo(x + (a[0] - x) * .25, y + (a[1] - y) * .25);
      g.quadraticCurveTo(x, y, x + (b[0] - x) * .25, y + (b[1] - y) * .25);
    }
    g.lineTo(cauda[0] + dx * .5, cauda[1] + dy * .5);
  }
  caminho();
  g.stroke({ width: tracoBorda * casaPx, color: borda, cap: "round" });
  caudaAfilada(tracoBorda, borda);
  caminho();
  g.stroke({ width: TRACO_CORPO * casaPx, color: cor, cap: "round" });
  caudaAfilada(TRACO_CORPO, cor);
  for (const [x, y] of pontos.slice(1, -1)) {
    g.ellipse(x - 3 * k, y + 6 * k, 7.7 * k, 4.5 * k).fill({ color: "#183537", alpha: .24 });
    g.ellipse(x + 4.5 * k, y + 9 * k, 4.2 * k, 2.8 * k).fill({ color: "white", alpha: .22 });
  }
  rosto.position.set(...cabeca);
  rosto.rotation = angulo;
}


export async function montarCena(alvo: HTMLDivElement, corpos: number[][], lado = LADO_PADRAO) {
  const casaPx = celula(lado);
  const app = new Application();
  await app.init({
    width: LADO_GRADE,
    height: LADO_GRADE,
    backgroundAlpha: 0,
    antialias: true,
    autoStart: false,
    preference: "webgl",
  });
  alvo.appendChild(app.canvas);
  const camada = new Container();
  app.stage.addChild(camada);
  const cores = identidades(corpos, lado).map(({ cor }) => cor);
  const pecas = corpos.map((_, id) => {
    const g = new Graphics();
    const rosto = criarRosto(cores[id], casaPx, lado > LADO_PADRAO);
    const grupo = new Container();
    grupo.addChild(g, rosto);
    camada.addChild(grupo);
    return { g, rosto, grupo, bordaAnterior: "", passosAnteriores: -1 };
  });
  /** `avancos`: passos já andados por cobra em saída (várias podem sair ao mesmo tempo). */
  function pintar(presentes: number[], realces: number[], avancos: ReadonlyMap<number, number> = new Map()) {
    for (const [i, peca] of pecas.entries()) {
      const { g, rosto, grupo } = peca;
      grupo.visible = presentes.includes(i);
      if (!grupo.visible) continue;
      const realcada = realces.includes(i);
      const borda = realcada ? "#fff0ba" : "#0e2927";
      const avanco = avancos.get(i) ?? 0;
      if (borda === peca.bordaAnterior && avanco === peca.passosAnteriores) continue;
      peca.bordaAnterior = borda;
      peca.passosAnteriores = avanco;
      g.clear();
      const [dx, dy] = direcao(corpos[i], lado);
      desenhar(g, rosto, pose(corpos[i], avanco, lado), cores[i], borda, Math.atan2(dy, dx), casaPx, realcada ? TRACO_REALCE : TRACO_BORDA);
    }
    app.render();
  }
  return { pintar, destruir: () => app.destroy(true, { children: true, texture: true, textureSource: true }) };
}
