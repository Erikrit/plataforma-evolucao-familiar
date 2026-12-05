/**
 * Cena da Trilha das Estrelas em PixiJS (V2-JOGOS-2D, ticket 02; J2D-VIS-01 e 02).
 * Importado só por `import()` ao abrir o jogo: não entra no download das outras telas (ADR-018).
 * Floresta noturna em camadas, raposa, estrelas e pedras desenhadas em código (arte original).
 * Com movimento reduzido: sem caminhada, brilho nem explosão; a pedra móvel muda em passos e
 * um contorno pontilhado mostra o próximo trecho que ela vai ocupar.
 */
import { Application, Container, Graphics } from "pixi.js";
import {
  ALTURA_AREA,
  ALTURA_CENA,
  CORES_ESTRELAS as COR,
  FAIXA_CEU,
  LARGURA_CENA,
  naCena,
  type MontarCenaEstrelas,
} from "./cena-estrelas";
import { RAIO_RAPOSA, pedraMovelEm, proximaPedraMovel, type Pedra } from "./simulacao-estrelas";

const DURACAO_EXPLOSAO = 0.45;
const TRACO = 1.6;

function pontosEstrela(raioFora: number, raioDentro: number) {
  const pontos: number[] = [];
  for (let k = 0; k < 10; k += 1) {
    const angulo = -Math.PI / 2 + (k * Math.PI) / 5;
    const raio = k % 2 ? raioDentro : raioFora;
    pontos.push(Math.cos(angulo) * raio, Math.sin(angulo) * raio);
  }
  return pontos;
}

function desenharFundo() {
  const fundo = new Graphics();
  // Céu, brilho do pôr do sol atrás das montanhas e lua cheia no alto à direita.
  fundo.rect(0, 0, LARGURA_CENA, ALTURA_CENA).fill(COR.ceu);
  fundo.rect(0, FAIXA_CEU * 0.45, LARGURA_CENA, FAIXA_CEU * 0.55).fill({ color: COR.ceuBaixo, alpha: 0.8 });
  fundo.ellipse(LARGURA_CENA / 2, FAIXA_CEU, LARGURA_CENA * 0.55, FAIXA_CEU * 0.45).fill({ color: COR.brilho, alpha: 0.35 });
  for (let k = 0; k < 14; k += 1) {
    fundo.circle((k * 97) % LARGURA_CENA, 4 + ((k * 37) % (FAIXA_CEU * 0.5)), 0.8).fill({ color: COR.marca, alpha: 0.7 });
  }
  // A lua fica longe do selo do contador (canto superior direito, de tamanho fixo em px), entre as montanhas.
  const lua = LARGURA_CENA * 0.4;
  fundo.circle(lua, 16, 11).fill(COR.lua);
  fundo.circle(lua - 3, 13, 2.4).fill(COR.luaSombra);
  fundo.circle(lua + 4, 19, 1.8).fill(COR.luaSombra);
  // Montanhas e árvores na faixa do horizonte.
  fundo.poly([0, FAIXA_CEU, 70, 14, 150, FAIXA_CEU]).fill(COR.montanha);
  fundo.poly([110, FAIXA_CEU, 210, 8, 310, FAIXA_CEU]).fill(COR.montanhaClara);
  fundo.poly([250, FAIXA_CEU, 330, 18, LARGURA_CENA, FAIXA_CEU]).fill(COR.montanha);
  for (const [x, altura] of [[12, 34], [30, 26], [LARGURA_CENA - 46, 28], [LARGURA_CENA - 22, 36]] as const) {
    fundo.rect(x - 2, FAIXA_CEU - 6, 4, 6).fill(COR.tronco);
    fundo.poly([x - 11, FAIXA_CEU - 4, x, FAIXA_CEU - altura, x + 11, FAIXA_CEU - 4]).fill(COR.arvore);
  }
  // Chão lilás da área jogável, com manchas e cristais nos cantos de baixo.
  fundo.rect(0, FAIXA_CEU, LARGURA_CENA, ALTURA_AREA).fill(COR.chao);
  for (let k = 0; k < 9; k += 1) {
    fundo
      .ellipse(20 + ((k * 151) % 360), FAIXA_CEU + 24 + ((k * 89) % 250), 18, 5)
      .fill({ color: COR.chaoEscuro, alpha: 0.5 });
  }
  for (const [x, lado] of [[8, 1], [LARGURA_CENA - 8, -1]] as const) {
    const y = ALTURA_CENA - 4;
    fundo.poly([x, y, x + lado * 4, y - 18, x + lado * 8, y]).fill(COR.cristal);
    fundo.poly([x + lado * 6, y, x + lado * 11, y - 12, x + lado * 15, y]).fill(COR.cristal);
    fundo.poly([x + lado * 2, y - 2, x + lado * 4, y - 14, x + lado * 5, y - 2]).fill(COR.cristalClaro);
  }
  return fundo;
}

function desenharRaposa() {
  const raiz = new Container();
  const pernas = [new Graphics(), new Graphics()];
  pernas.forEach((perna, k) => {
    perna.roundRect(-1.6, 0, 3.2, 7, 1.5).fill(COR.contorno);
    perna.position.set(k ? 5 : -5, 4);
  });
  const corpo = new Graphics()
    .ellipse(-12, -2, 9, 5)
    .fill(COR.raposa)
    .stroke({ width: TRACO, color: COR.contorno })
    .circle(-19, -3.5, 3.4)
    .fill(COR.creme)
    .ellipse(0, 0, 11, 7.5)
    .fill(COR.raposa)
    .stroke({ width: TRACO, color: COR.contorno })
    .poly([5, -12, 8, -21, 11, -12])
    .fill(COR.raposa)
    .stroke({ width: TRACO, color: COR.contorno })
    .poly([10, -12, 14, -21, 16, -11])
    .fill(COR.raposa)
    .stroke({ width: TRACO, color: COR.contorno })
    .circle(11, -7, 6.5)
    .fill(COR.raposa)
    .stroke({ width: TRACO, color: COR.contorno })
    .poly([15, -8, 22, -5, 15, -2])
    .fill(COR.creme)
    .stroke({ width: TRACO, color: COR.contorno })
    .circle(13, -8.5, 1.3)
    .fill(COR.contorno)
    .circle(22, -5, 1.2)
    .fill(COR.contorno);
  raiz.addChild(...pernas, corpo);
  // A raposa ocupa o raio da simulação.
  raiz.scale.set((RAIO_RAPOSA * ALTURA_AREA * 2) / 24);
  return { raiz, pernas, corpo };
}

function desenharPedra(raio: number, movel: boolean) {
  const pedra = new Graphics()
    .circle(0, 0, raio)
    .fill(COR.pedra)
    .stroke({ width: 2, color: COR.contorno })
    .circle(-raio * 0.3, -raio * 0.3, raio * 0.4)
    .fill(COR.pedraClara);
  if (movel) {
    // Setas brancas para os dois lados: a pedra que rola se distingue das fixas pela forma.
    const s = raio * 0.55;
    pedra
      .poly([-s, 0, -s * 0.35, -s * 0.5, -s * 0.35, s * 0.5])
      .fill(COR.marca)
      .poly([s, 0, s * 0.35, -s * 0.5, s * 0.35, s * 0.5])
      .fill(COR.marca);
  }
  return pedra;
}

function desenharProximoTrecho(raio: number) {
  const pontos = new Graphics();
  for (let k = 0; k < 14; k += 1) {
    const angulo = (k * Math.PI * 2) / 14;
    pontos.circle(Math.cos(angulo) * raio, Math.sin(angulo) * raio, 1.6).fill(COR.estrela);
  }
  return pontos;
}

export const montarCenaPixi: MontarCenaEstrelas = async (cena) => {
  const { controlador } = cena;
  const { fase, movimentoReduzido } = controlador;
  const escala = (largura: number) => largura / LARGURA_CENA;
  const app = new Application();
  await app.init({
    width: cena.largura,
    height: cena.largura * (ALTURA_CENA / LARGURA_CENA),
    background: COR.ceu,
    resolution: Math.min(window.devicePixelRatio || 1, 2),
    autoDensity: true,
    antialias: true,
    preference: "webgl",
  });
  cena.alvo.appendChild(app.canvas);
  const mundo = new Container();
  mundo.scale.set(escala(cena.largura));
  app.stage.addChild(mundo);
  mundo.addChild(desenharFundo());

  const destino = new Graphics()
    .circle(0, 0, 7)
    .stroke({ width: 2, color: COR.marca, alpha: 0.9 })
    .circle(0, 0, 2)
    .fill(COR.marca);
  destino.visible = false;
  mundo.addChild(destino);

  for (const [x, y, raio] of fase.pedras) {
    const pedra = desenharPedra(raio * ALTURA_AREA, false);
    pedra.position.set(...naCena([x, y]));
    mundo.addChild(pedra);
  }

  const brilhos: Graphics[] = [];
  const estrelas = fase.estrelas.map((ponto) => {
    const [x, y] = naCena(ponto);
    const brilho = new Graphics().circle(0, 0, 15).fill({ color: COR.estrela, alpha: 0.25 });
    brilho.position.set(x, y);
    const estrela = new Graphics()
      .poly(pontosEstrela(11, 4.8))
      .fill(COR.estrela)
      .stroke({ width: TRACO, color: COR.estrelaContorno });
    estrela.position.set(x, y);
    brilhos.push(brilho);
    mundo.addChild(brilho, estrela);
    return estrela;
  });
  const marcaDica = new Graphics().circle(0, 0, 18).stroke({ width: 3, color: COR.marca });
  marcaDica.visible = false;
  mundo.addChild(marcaDica);

  let pedraMovel: Graphics | null = null;
  let proximo: Graphics | null = null;
  if (fase.pedraMovel) {
    const raio = fase.pedraMovel.raio * ALTURA_AREA;
    if (movimentoReduzido) {
      proximo = desenharProximoTrecho(raio);
      mundo.addChild(proximo);
    }
    pedraMovel = desenharPedra(raio, true);
    mundo.addChild(pedraMovel);
  }

  const raposa = desenharRaposa();
  mundo.addChild(raposa.raiz);

  const pausa = new Graphics().rect(0, 0, LARGURA_CENA, ALTURA_CENA).fill({ color: COR.contorno, alpha: 0.35 });
  pausa.visible = false;
  mundo.addChild(pausa);

  const explosoes: { anel: Graphics; inicio: number }[] = [];
  let recolhidas = 0;
  app.ticker.add((ticker) => {
    controlador.passo(ticker.deltaMS);
    const estado = controlador.estado;
    const [rx, ry] = naCena(estado.posicao);
    const caminhando = estado.andando && !movimentoReduzido;
    const balanco = caminhando ? Math.sin(estado.tempo * 16) : 0;
    raposa.raiz.position.set(rx, ry - Math.abs(balanco) * 1.2);
    raposa.raiz.scale.x = Math.abs(raposa.raiz.scale.x) * estado.olhar;
    raposa.pernas[0].y = 4 + balanco * 1.8;
    raposa.pernas[1].y = 4 - balanco * 1.8;

    destino.visible = estado.destino != null && estado.situacao === "jogando";
    if (estado.destino) destino.position.set(...naCena(estado.destino));

    estrelas.forEach((estrela, k) => {
      const visivel = !estado.coletadas.includes(k);
      estrela.visible = visivel;
      brilhos[k].visible = visivel;
      brilhos[k].alpha = movimentoReduzido ? 1 : 0.75 + 0.25 * Math.sin(estado.tempo * 3 + k);
    });
    const dica = controlador.dicaEstrela;
    marcaDica.visible = dica != null;
    if (dica != null) marcaDica.position.set(...naCena(fase.estrelas[dica]));

    if (fase.pedraMovel && pedraMovel) {
      const agora: Pedra = pedraMovelEm(fase.pedraMovel, estado.tempo, movimentoReduzido);
      pedraMovel.position.set(...naCena([agora[0], agora[1]]));
      if (proximo) {
        const seguinte = proximaPedraMovel(fase.pedraMovel, estado.tempo);
        proximo.position.set(...naCena([seguinte[0], seguinte[1]]));
        proximo.visible = estado.situacao !== "concluida";
      }
    }

    // Retorno breve da coleta: anel que cresce e some, no tempo da partida (congela na pausa).
    if (estado.coletadas.length > recolhidas) {
      for (const k of estado.coletadas.slice(recolhidas)) {
        if (movimentoReduzido) continue;
        const anel = new Graphics().circle(0, 0, 12).stroke({ width: 3, color: COR.estrela });
        anel.position.set(...naCena(fase.estrelas[k]));
        mundo.addChild(anel);
        explosoes.push({ anel, inicio: estado.tempo });
      }
      recolhidas = estado.coletadas.length;
    } else if (estado.coletadas.length < recolhidas) {
      recolhidas = estado.coletadas.length;
    }
    for (let k = explosoes.length - 1; k >= 0; k -= 1) {
      const { anel, inicio } = explosoes[k];
      const progresso = (estado.tempo - inicio) / DURACAO_EXPLOSAO;
      if (progresso >= 1 || progresso < 0) {
        anel.destroy();
        explosoes.splice(k, 1);
      } else {
        anel.scale.set(1 + progresso * 1.5);
        anel.alpha = 1 - progresso;
      }
    }
    pausa.visible = estado.situacao === "pausada";
  });

  return {
    redimensionar: (largura) => {
      app.renderer.resize(largura, largura * (ALTURA_CENA / LARGURA_CENA));
      mundo.scale.set(escala(largura));
    },
    destruir: () => app.destroy(true, { children: true }),
  };
};
