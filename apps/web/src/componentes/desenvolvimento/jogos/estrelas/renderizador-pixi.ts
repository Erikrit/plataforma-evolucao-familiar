/**
 * Cena da Trilha das Estrelas em PixiJS (V2-JOGOS-2D, ticket 02; J2D-VIS-01 e 02), no palco Pixi
 * comum (V2-PALCO, ticket 02; PAL-05 e PAL-11): o mundo cabe inteiro na tela, o cenário cobre as
 * sobras e, no celular em pé, o campo fica em pé (x e y trocados).
 * Importado só por `import()` ao abrir o jogo: não entra no download das outras telas (ADR-018).
 * Trilha viva (V2-PALCO, ticket 04; PAL-06): cenário do ticket 03 em camadas com paralaxe lenta,
 * raposa articulada animada pela `vida`, estrelinhas que cintilam, névoa, vaga-lumes, poeira dos
 * passos e faíscas da coleta; governador de qualidade e medição de quadros do PAL-10.
 * Com movimento reduzido: pose neutra e cenário parado, sem caminhada, brilho, partículas nem
 * explosão; a pedra móvel muda em passos e um contorno pontilhado mostra o próximo trecho.
 */
import { Container, Graphics } from "pixi.js";
import { CAMADAS_TRILHA, PALETA_TRILHA } from "../arte/cenario-trilha";
import { criarGovernador, estatisticaQuadros } from "../vida/governador";
import { montarRaposaPixi } from "../vida/raposa-pixi";
import {
  alfaDaParticula,
  avancarParticulas,
  cintilar,
  deslocamentoParalaxe,
  explosaoDeColeta,
  poeiraDePasso,
  poseRaposa,
  vagalume,
  type Particula,
} from "../vida/vida";
import { RESOLUCAO_MAXIMA, criarPalcoPixi } from "../palco-pixi";
import { janelaNoAlvo, type Retangulo } from "../janela-jogo";
import {
  CORES_ESTRELAS as COR,
  FAIXA_CEU,
  LADO_CURTO,
  campoNoPalco,
  naMundo,
  tamanhoDoMundo,
  type Campo,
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

/** Parte do mundo que a tela mostra, em unidades: o mundo inteiro mais as sobras. */
type Visivel = Readonly<{ x: number; y: number; largura: number; altura: number }>;

/** Folga lateral das camadas do cenário, para a paralaxe não mostrar a borda. */
const MARGEM_PARALAXE = 8;
const AMPLITUDE_PARALAXE = 6;
/** A raposa do rig mede cerca de 130 de comprimento; nesta escala, cerca de duas vezes o raio da simulação. */
const ESCALA_RAPOSA = (RAIO_RAPOSA * LADO_CURTO * 2) / 60;
const VAGALUMES = 6;
const ESTRELINHAS = 8;
const COR_VAGALUME = 0xfff3a0;
/** Intervalo entre nuvens de poeira na marcha: meia passada. */
const INTERVALO_POEIRA = 0.23;
/** PAL-10: a medição de quadros cobre os últimos 60 s. */
const JANELA_MEDICAO_MS = 60_000;

/** Posição fixa entre 0 e 1 para as estrelinhas que cintilam. */
function semente(k: number) {
  const x = Math.sin(k * 91.7 + 17.3) * 43758.5453;
  return x - Math.floor(x);
}

function estrelinha() {
  return new Graphics().poly([0, -3, 0.8, -0.8, 3, 0, 0.8, 0.8, 0, 3, -0.8, 0.8, -3, 0, -0.8, -0.8]).fill(PALETA_TRILHA.estrelinha);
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
  // Cenário do ticket 03 em camadas (PAL-09), atrás das peças; a vida move cada uma na sua paralaxe.
  const camadas = CAMADAS_TRILHA.map((camada) => ({ camada, pincel: new Graphics(), x: 0 }));
  const [ceu, montanhas, ...frente] = camadas;
  const estrelinhas = Array.from({ length: ESTRELINHAS }, estrelinha);
  const nevoa = new Graphics();
  const clareira = new Graphics();
  mundo.addChild(ceu.pincel, ...estrelinhas, montanhas.pincel, nevoa, ...frente.map((c) => c.pincel), clareira);
  let campo: Campo = campoNoPalco(Math.max(alvo.clientWidth, 1), Math.max(alvo.clientHeight, 1), janelaNoAlvo(alvo));
  let visivel: Visivel = { x: 0, y: 0, largura: 1, altura: 1 };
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

  // Folga de 2× na resolução das peças: a raposa estica no pulo e a tela pode crescer ao girar.
  // Mesmo teto de resolução do palco; as texturas ficam nessa resolução mesmo se o governador rebaixar.
  const densidade = Math.min(window.devicePixelRatio || 1, RESOLUCAO_MAXIMA);
  const raposa = montarRaposaPixi(2 * ESCALA_RAPOSA * Math.max(campo.escala, 1) * densidade);
  raposa.raiz.scale.set(ESCALA_RAPOSA);
  mundo.addChild(raposa.raiz);

  // Partículas (faíscas da coleta, poeira dos passos) e vaga-lumes: peças reaproveitadas, que só
  // mudam de lugar, cor e transparência (redesenhar um Graphics a cada quadro custa caro no celular).
  const vivos = new Container();
  const vagalumes = Array.from({ length: VAGALUMES }, () => {
    const luz = new Graphics().circle(0, 0, 4).fill({ color: COR_VAGALUME, alpha: 0.25 }).circle(0, 0, 1.3).fill(COR_VAGALUME);
    luz.visible = false;
    return luz;
  });
  const reserva: Graphics[] = [];
  vivos.addChild(...vagalumes);
  mundo.addChild(vivos);

  const pausa = new Graphics();
  pausa.visible = false;
  mundo.addChild(pausa);

  const explosoes: { anel: Graphics; inicio: number }[] = [];

  /** PAL-05: o mundo cabe inteiro e centrado; cenário e véu da pausa cobrem a tela toda. */
  const encaixar = (largura: number, altura: number, janela: Retangulo) => {
    const anterior = campo.formato;
    campo = campoNoPalco(largura, altura, janela);
    mundo.scale.set(campo.escala);
    mundo.position.set(campo.x, campo.y - FAIXA_CEU * campo.escala);
    visivel = {
      x: -mundo.x / campo.escala,
      y: -mundo.y / campo.escala,
      largura: largura / campo.escala,
      altura: altura / campo.escala,
    };
    // O horizonte do cenário fica na borda de cima do campo: céu acima, clareira abaixo.
    const cenario = { largura: visivel.largura + 2 * MARGEM_PARALAXE, altura: visivel.altura, horizonte: FAIXA_CEU - visivel.y };
    // Cada camada só translada na paralaxe: guardada como textura na resolução da tela, é desenhada
    // de uma vez por quadro em vez de refazer centenas de formas.
    const resolucaoCamadas = campo.escala * densidade;
    for (const c of camadas) {
      c.x = visivel.x - MARGEM_PARALAXE;
      c.pincel.cacheAsTexture(false);
      c.pincel.clear();
      c.camada.desenhar(c.pincel, cenario);
      c.pincel.position.set(c.x, visivel.y);
      c.pincel.cacheAsTexture({ resolution: resolucaoCamadas, antialias: true });
    }
    const [mundoL, mundoA] = tamanhoDoMundo(campo.formato);
    clareira
      .clear()
      .roundRect(0, FAIXA_CEU, mundoL, mundoA - FAIXA_CEU, 10)
      .fill({ color: COR.marca, alpha: 0.07 })
      .stroke({ width: 1.5, color: COR.marca, alpha: 0.22 });
    const altoDoCeu = Math.max(FAIXA_CEU - visivel.y - 14, 4);
    estrelinhas.forEach((e, k) => e.position.set(visivel.x + semente(k) * visivel.largura, visivel.y + 4 + semente(k + 40) * altoDoCeu));
    nevoa.clear().ellipse(0, 0, visivel.largura * 0.7, 9).fill({ color: PALETA_TRILHA.nevoa, alpha: 0.14 });
    nevoa.position.set(visivel.x + visivel.largura / 2, FAIXA_CEU - 4);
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
  /** Relógio da vida (s): corre desde a abertura, também antes de Começar e na pausa. */
  let relogio = 0;
  let ultimaColeta: number | null = null;
  let proximaPoeira = 0;
  let particulas: Particula[] = [];
  let comParticulas = !movimentoReduzido;
  let vidaAnterior = "";
  let proximaAssinatura = 0;
  let assinaturaAnterior: number[] = [];
  const quadros: number[] = [];
  let somaQuadros = 0;
  let proximaMedicao = 1;
  const painelMedicao = new URLSearchParams(window.location.search).has("medir") ? criarPainelMedicao(alvo) : null;

  const palco = await criarPalcoPixi({
    alvo,
    fundo: COR.ceu,
    aoRedimensionar: encaixar,
    aoOcultar: () => controlador.pausar(),
  });
  // PAL-10: p95 acima de 33 ms por 3 s rebaixa a resolução e desliga as partículas.
  const governador = criarGovernador(palco.resolucaoInicial, (nivel) => {
    palco.definirResolucao(nivel.resolucao);
    comParticulas = nivel.particulas && !movimentoReduzido;
    if (!comParticulas) particulas = [];
    alvo.dataset.qualidade = String(nivel.resolucao) + (nivel.particulas ? "" : " sem-particulas");
  });
  palco.app.stage.addChild(mundo);
  palco.app.ticker.add((ticker) => {
    // Tempo real do quadro, sem o teto do ticker: a medição precisa ver os quadros longos.
    const ms = ticker.elapsedMS;
    governador.registrar(ms);
    quadros.push(ms);
    somaQuadros += ms;
    while (somaQuadros - quadros[0] > JANELA_MEDICAO_MS) somaQuadros -= quadros.shift() as number;
    controlador.passo(ticker.deltaMS);
    const dt = ticker.deltaMS / 1000;
    relogio += dt;
    if (relogio >= proximaMedicao) {
      proximaMedicao = relogio + 1;
      const e = estatisticaQuadros(quadros);
      const medicao = { fps: +e.mediaFps.toFixed(1), p95: +e.p95Ms.toFixed(1), pior: +e.piorMs.toFixed(1), acimaDe100: e.acimaDe100, segundos: Math.round(somaQuadros / 1000) };
      alvo.dataset.quadros = JSON.stringify(medicao);
      if (painelMedicao) painelMedicao.textContent = medicao.fps + " fps · p95 " + medicao.p95 + " ms · pior " + medicao.pior + " ms · >100 ms: " + medicao.acimaDe100 + " · " + medicao.segundos + " s · res " + governador.nivel.resolucao;
    }
    const estado = controlador.estado;
    const [rx, ry] = naCena(estado.posicao);
    const vivo = !movimentoReduzido;

    // Raposa: pose da vida no pé da raposa (o centro da simulação fica no meio do corpo).
    const desdeColeta = ultimaColeta == null ? null : relogio - ultimaColeta;
    const pose = poseRaposa({ relogio, andando: estado.andando, desdeColeta, alegre: estado.situacao === "concluida", reduzido: movimentoReduzido });
    raposa.aplicar(pose);
    const pe = ry + RAIO_RAPOSA * LADO_CURTO * 0.8;
    raposa.raiz.position.set(rx, pe);
    // Em pé, o lado da tela é o y da fase: a raposa olha para onde anda na tela.
    if (estado.andando && Math.abs(estado.posicao[1] - ultimaY) > 1e-6) olharEmPe = estado.posicao[1] > ultimaY ? 1 : -1;
    ultimaY = estado.posicao[1];
    const olhar = campo.formato === "retrato" ? olharEmPe : estado.olhar;
    raposa.raiz.scale.x = ESCALA_RAPOSA * olhar;
    if (comParticulas && estado.andando && relogio >= proximaPoeira) {
      proximaPoeira = relogio + INTERVALO_POEIRA;
      particulas.push(...poeiraDePasso(rx - olhar * 6, pe));
    }

    destino.visible = estado.destino != null && estado.situacao === "jogando";
    if (estado.destino) destino.position.set(...naCena(estado.destino));
    // PAL-ACE-02: o e2e conta os quadros do toque até o destino aparecer.
    if (destino.visible !== destinoDesenhado) {
      destinoDesenhado = destino.visible;
      if (destinoDesenhado) alvo.dataset.destino = "";
      else delete alvo.dataset.destino;
    }

    estrelas.forEach((estrela, k) => {
      const visivelAgora = !estado.coletadas.includes(k);
      estrela.visible = visivelAgora;
      brilhos[k].visible = visivelAgora;
      brilhos[k].alpha = vivo ? 0.75 + 0.25 * Math.sin(relogio * 3 + k) : 1;
      estrela.scale.set(vivo ? 1 + 0.06 * Math.sin(relogio * 2.4 + k) : 1);
      estrela.rotation = vivo ? 0.08 * Math.sin(relogio * 1.3 + k * 2) : 0;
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

    // Retorno da coleta: pulo da raposa, faíscas e anel que cresce e some.
    if (estado.coletadas.length > recolhidas) {
      for (const k of estado.coletadas.slice(recolhidas)) {
        ultimaColeta = relogio;
        if (movimentoReduzido) continue;
        const [ex, ey] = naCena(fase.estrelas[k]);
        if (comParticulas) particulas.push(...explosaoDeColeta(ex, ey, COR.estrela));
        const anel = new Graphics().circle(0, 0, 12).stroke({ width: 3, color: COR.estrela });
        anel.position.set(ex, ey);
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

    // Cenário vivo: paralaxe lenta, estrelinhas que cintilam e névoa que passa.
    for (const c of camadas) c.pincel.x = c.x + (vivo ? deslocamentoParalaxe(relogio, c.camada.paralaxe, AMPLITUDE_PARALAXE) : 0);
    estrelinhas.forEach((e, k) => (e.alpha = vivo ? cintilar(relogio, k) : 0.85));
    nevoa.x = visivel.x + visivel.largura / 2 + (vivo ? deslocamentoParalaxe(relogio * 0.6, 1, 14) : 0);

    particulas = avancarParticulas(particulas, dt);
    while (reserva.length < particulas.length) {
      const ponto = new Graphics().circle(0, 0, 1).fill(0xffffff);
      reserva.push(ponto);
      vivos.addChild(ponto);
    }
    reserva.forEach((ponto, k) => {
      const p = particulas[k];
      ponto.visible = p != null;
      if (!p) return;
      ponto.position.set(p.x, p.y);
      ponto.scale.set(p.raio);
      ponto.tint = p.cor;
      ponto.alpha = alfaDaParticula(p);
    });
    const area = { x: visivel.x, y: Math.max(visivel.y, FAIXA_CEU - 50), largura: visivel.largura, altura: 60 };
    vagalumes.forEach((luz, k) => {
      luz.visible = comParticulas;
      if (!comParticulas) return;
      const v = vagalume(relogio, k, area);
      luz.position.set(v.x, v.y);
      luz.alpha = v.alfa;
    });
    pausa.visible = estado.situacao === "pausada";

    // PAL-ACE-04 e 05: o e2e lê quais elementos se moveram desde a amostra anterior, sem tocar.
    // Amostra a cada 250 ms, não a cada quadro: o celular não paga por uma conferência de teste.
    if (relogio < proximaAssinatura) return;
    proximaAssinatura = relogio + 0.25;
    const assinatura = [
      molduraDaRaposa(raposa.raiz),
      estrelas.reduce((soma, e, k) => soma + e.scale.x + brilhos[k].alpha, 0),
      estrelinhas.reduce((soma, e) => soma + e.alpha, 0),
      camadas.reduce((soma, c) => soma + c.pincel.x, 0) + nevoa.x,
      comParticulas ? relogio : 0,
    ];
    const vida = ["raposa", "estrelas", "ceu", "cenario", "vagalumes"].filter((_, k) => assinaturaAnterior.length > 0 && assinatura[k] !== assinaturaAnterior[k]).join(" ");
    assinaturaAnterior = assinatura;
    if (vida !== vidaAnterior) {
      vidaAnterior = vida;
      alvo.dataset.vida = vida;
    }
  });

  return {
    destruir: () => {
      palco.destruir();
      painelMedicao?.remove();
      for (const atributo of ["formato", "campo", "destino", "vida", "quadros", "qualidade"]) delete alvo.dataset[atributo];
    },
  };
};

/** Soma das transformações da raposa: muda quando qualquer peça mexe. */
function molduraDaRaposa(raiz: Container): number {
  let soma = 0;
  const visitar = (c: Container) => {
    soma += c.angle + c.y + c.scale.y + (c.visible ? 1 : 0);
    for (const filho of c.children) visitar(filho as Container);
  };
  visitar(raiz);
  return soma;
}

/** PAL-ACE-06: com `?medir` no endereço, mostra no aparelho os números dos últimos 60 s. */
function criarPainelMedicao(alvo: HTMLElement) {
  const painel = document.createElement("output");
  painel.setAttribute("aria-live", "off");
  Object.assign(painel.style, {
    position: "absolute",
    left: "50%",
    bottom: "calc(env(safe-area-inset-bottom) + 4px)",
    transform: "translateX(-50%)",
    padding: "2px 8px",
    borderRadius: "8px",
    background: "rgba(27, 21, 48, 0.75)",
    color: "#fff",
    font: "12px/1.4 system-ui, sans-serif",
    pointerEvents: "none",
    zIndex: "1",
  });
  alvo.appendChild(painel);
  return painel;
}
