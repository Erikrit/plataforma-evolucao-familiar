/**
 * Cena da Trilha das Estrelas em PixiJS (V2-JOGOS-2D, ticket 02; J2D-VIS-01 e 02), no palco Pixi
 * comum (V2-PALCO, ticket 02; PAL-05 e PAL-11): o mundo cabe inteiro na tela, o céu e o chão cobrem
 * as sobras e, no celular em pé, o campo fica em pé (x e y trocados).
 * Importado só por `import()` ao abrir o jogo: não entra no download das outras telas (ADR-018).
 * Floresta noturna em camadas, raposa, estrelas e pedras desenhadas em código (arte original).
 * Com movimento reduzido: sem caminhada, brilho nem explosão; a pedra móvel muda em passos e
 * um contorno pontilhado mostra o próximo trecho que ela vai ocupar.
 */
import { Container, Graphics } from "pixi.js";
import { criarPalcoPixi } from "../palco-pixi";
import { janelaNoAlvo, type Retangulo } from "../janela-jogo";
import {
  CORES_ESTRELAS as COR,
  FAIXA_CEU,
  LADO_CURTO,
  LADO_LONGO,
  campoNoPalco,
  naMundo,
  tamanhoDoMundo,
  type Campo,
  type MontarCenaEstrelas,
} from "./cena-estrelas";
import type { FormatoCampo } from "./simulacao-estrelas";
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

/** Parte do mundo que a tela mostra, em unidades: o mundo inteiro mais as sobras. */
type Visivel = Readonly<{ x: number; y: number; largura: number; altura: number }>;

/** Padrão das montanhas (a largura do campo deitado), repetido pela largura visível. */
const LARGURA_SERRA = LADO_LONGO;

function desenharFundo(fundo: Graphics, formato: FormatoCampo, v: Visivel) {
  const [mundoL] = tamanhoDoMundo(formato);
  const [campoL, campoA] = formato === "retrato" ? [LADO_CURTO, LADO_LONGO] : [LADO_LONGO, LADO_CURTO];
  const direita = v.x + v.largura;
  fundo.clear();
  // Céu, brilho do pôr do sol atrás das montanhas e lua cheia no alto.
  fundo.rect(v.x, v.y, v.largura, v.altura).fill(COR.ceu);
  fundo.rect(v.x, FAIXA_CEU * 0.45, v.largura, FAIXA_CEU * 0.55).fill({ color: COR.ceuBaixo, alpha: 0.8 });
  fundo.ellipse(mundoL / 2, FAIXA_CEU, mundoL * 0.55, FAIXA_CEU * 0.45).fill({ color: COR.brilho, alpha: 0.35 });
  const altoDoCeu = FAIXA_CEU * 0.5 - v.y;
  const pontos = Math.round((14 * v.largura) / LARGURA_SERRA);
  for (let k = 0; k < pontos; k += 1) {
    const x = v.x + (((k * 97) % LARGURA_SERRA) / LARGURA_SERRA) * v.largura;
    fundo.circle(x, v.y + 4 + (((k * 37) % 23) / 23) * altoDoCeu, 0.8).fill({ color: COR.marca, alpha: 0.7 });
  }
  // A lua fica longe do selo do contador, entre as montanhas.
  const lua = mundoL * 0.4;
  fundo.circle(lua, 16, 11).fill(COR.lua);
  fundo.circle(lua - 3, 13, 2.4).fill(COR.luaSombra);
  fundo.circle(lua + 4, 19, 1.8).fill(COR.luaSombra);
  // Montanhas pela largura visível e árvores na faixa do horizonte.
  for (let x0 = Math.floor(v.x / LARGURA_SERRA) * LARGURA_SERRA; x0 < direita; x0 += LARGURA_SERRA) {
    fundo.poly([x0, FAIXA_CEU, x0 + 70, 14, x0 + 150, FAIXA_CEU]).fill(COR.montanha);
    fundo.poly([x0 + 110, FAIXA_CEU, x0 + 210, 8, x0 + 310, FAIXA_CEU]).fill(COR.montanhaClara);
    fundo.poly([x0 + 250, FAIXA_CEU, x0 + 330, 18, x0 + LARGURA_SERRA, FAIXA_CEU]).fill(COR.montanha);
  }
  for (const [x, altura] of [[12, 34], [30, 26], [mundoL - 46, 28], [mundoL - 22, 36]] as const) {
    fundo.rect(x - 2, FAIXA_CEU - 6, 4, 6).fill(COR.tronco);
    fundo.poly([x - 11, FAIXA_CEU - 4, x, FAIXA_CEU - altura, x + 11, FAIXA_CEU - 4]).fill(COR.arvore);
  }
  // Chão mais escuro nas sobras e a clareira lilás do campo, com manchas e cristais nos cantos de baixo.
  fundo.rect(v.x, FAIXA_CEU, v.largura, v.y + v.altura - FAIXA_CEU).fill(COR.chaoEscuro);
  fundo.rect(0, FAIXA_CEU, campoL, campoA).fill(COR.chao);
  for (let k = 0; k < 9; k += 1) {
    fundo
      .ellipse(((20 + ((k * 151) % 360)) * campoL) / LADO_LONGO, FAIXA_CEU + ((24 + ((k * 89) % 250)) * campoA) / LADO_CURTO, 18, 5)
      .fill({ color: COR.chaoEscuro, alpha: 0.5 });
  }
  for (const [x, lado] of [[8, 1], [campoL - 8, -1]] as const) {
    const y = FAIXA_CEU + campoA - 4;
    fundo.poly([x, y, x + lado * 4, y - 18, x + lado * 8, y]).fill(COR.cristal);
    fundo.poly([x + lado * 6, y, x + lado * 11, y - 12, x + lado * 15, y]).fill(COR.cristal);
    fundo.poly([x + lado * 2, y - 2, x + lado * 4, y - 14, x + lado * 5, y - 2]).fill(COR.cristalClaro);
  }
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
  raiz.scale.set((RAIO_RAPOSA * LADO_CURTO * 2) / 24);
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
  const { controlador, alvo } = cena;
  const { fase, movimentoReduzido } = controlador;
  const mundo = new Container();
  const fundo = new Graphics();
  mundo.addChild(fundo);
  let campo: Campo = campoNoPalco(Math.max(alvo.clientWidth, 1), Math.max(alvo.clientHeight, 1), janelaNoAlvo(alvo));
  const naCena = (ponto: readonly [number, number]) => naMundo(campo.formato, ponto);
  /** Peças paradas da fase, reposicionadas quando o campo troca de formato. */
  const fixas: { peca: Container; ponto: readonly [number, number] }[] = [];

  const destino = new Graphics()
    .circle(0, 0, 7)
    .stroke({ width: 2, color: COR.marca, alpha: 0.9 })
    .circle(0, 0, 2)
    .fill(COR.marca);
  destino.visible = false;
  mundo.addChild(destino);

  for (const [x, y, raio] of fase.pedras) {
    const pedra = desenharPedra(raio * LADO_CURTO, false);
    fixas.push({ peca: pedra, ponto: [x, y] });
    mundo.addChild(pedra);
  }

  const brilhos: Graphics[] = [];
  const estrelas = fase.estrelas.map((ponto) => {
    const brilho = new Graphics().circle(0, 0, 15).fill({ color: COR.estrela, alpha: 0.25 });
    const estrela = new Graphics()
      .poly(pontosEstrela(11, 4.8))
      .fill(COR.estrela)
      .stroke({ width: TRACO, color: COR.estrelaContorno });
    fixas.push({ peca: brilho, ponto }, { peca: estrela, ponto });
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
    const raio = fase.pedraMovel.raio * LADO_CURTO;
    if (movimentoReduzido) {
      proximo = desenharProximoTrecho(raio);
      mundo.addChild(proximo);
    }
    pedraMovel = desenharPedra(raio, true);
    mundo.addChild(pedraMovel);
  }

  const raposa = desenharRaposa();
  mundo.addChild(raposa.raiz);

  const pausa = new Graphics();
  pausa.visible = false;
  mundo.addChild(pausa);

  const explosoes: { anel: Graphics; inicio: number }[] = [];

  /** PAL-05: o mundo cabe inteiro e centrado; fundo e véu da pausa cobrem a tela toda. */
  const encaixar = (largura: number, altura: number, janela: Retangulo) => {
    const anterior = campo.formato;
    campo = campoNoPalco(largura, altura, janela);
    mundo.scale.set(campo.escala);
    mundo.position.set(campo.x, campo.y - FAIXA_CEU * campo.escala);
    const visivel = {
      x: -mundo.x / campo.escala,
      y: -mundo.y / campo.escala,
      largura: largura / campo.escala,
      altura: altura / campo.escala,
    };
    desenharFundo(fundo, campo.formato, visivel);
    pausa.clear().rect(visivel.x, visivel.y, visivel.largura, visivel.altura).fill({ color: COR.contorno, alpha: 0.35 });
    for (const { peca, ponto } of fixas) peca.position.set(...naCena(ponto));
    // Em pé, a pedra que rola anda na vertical da tela: as setas giram junto.
    if (pedraMovel) pedraMovel.rotation = campo.formato === "retrato" ? Math.PI / 2 : 0;
    if (campo.formato !== anterior) {
      for (const { anel } of explosoes.splice(0)) anel.destroy();
    }
    alvo.dataset.formato = campo.formato;
    alvo.dataset.campo = [campo.x, campo.y, campo.largura, campo.altura].map((n) => n.toFixed(2)).join(" ");
    cena.aoRedimensionar?.(campo);
  };

  let recolhidas = 0;
  let olharEmPe: -1 | 1 = 1;
  let ultimaY = fase.raposa[1];
  let destinoDesenhado = false;
  const palco = await criarPalcoPixi({
    alvo,
    fundo: COR.ceu,
    aoRedimensionar: encaixar,
    aoOcultar: () => controlador.pausar(),
  });
  palco.app.stage.addChild(mundo);
  palco.app.ticker.add((ticker) => {
    controlador.passo(ticker.deltaMS);
    const estado = controlador.estado;
    const [rx, ry] = naCena(estado.posicao);
    const caminhando = estado.andando && !movimentoReduzido;
    const balanco = caminhando ? Math.sin(estado.tempo * 16) : 0;
    raposa.raiz.position.set(rx, ry - Math.abs(balanco) * 1.2);
    // Em pé, o lado da tela é o y da fase: a raposa olha para onde anda na tela.
    if (estado.andando && Math.abs(estado.posicao[1] - ultimaY) > 1e-6) olharEmPe = estado.posicao[1] > ultimaY ? 1 : -1;
    ultimaY = estado.posicao[1];
    raposa.raiz.scale.x = Math.abs(raposa.raiz.scale.x) * (campo.formato === "retrato" ? olharEmPe : estado.olhar);
    raposa.pernas[0].y = 4 + balanco * 1.8;
    raposa.pernas[1].y = 4 - balanco * 1.8;

    destino.visible = estado.destino != null && estado.situacao === "jogando";
    if (estado.destino) destino.position.set(...naCena(estado.destino));
    // PAL-ACE-02: o e2e conta os quadros do toque até o destino aparecer.
    if (destino.visible !== destinoDesenhado) {
      destinoDesenhado = destino.visible;
      if (destinoDesenhado) alvo.dataset.destino = "";
      else delete alvo.dataset.destino;
    }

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
    destruir: () => {
      palco.destruir();
      for (const atributo of ["formato", "campo", "destino"]) delete alvo.dataset[atributo];
    },
  };
};
