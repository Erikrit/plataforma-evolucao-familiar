/**
 * Cena da Trilha das Estrelas em PixiJS (V2-JOGOS-2D, ticket 02), no palco Pixi comum (V2-PALCO 02;
 * PAL-05 e PAL-11): o campo da simulação cabe inteiro na janela jogável e, no celular em pé, fica em
 * pé (x e y trocados). Importado só por `import()` ao abrir o jogo (ADR-018).
 *
 * Fidelidade visual (V2-PALCO 04B; DEC-01 a 04, VIS-01), pelo protótipo aprovado
 * `referencia-04b/Trilha-v2.html`: a clareira aprovada cobre a tela sem esticar (plano em
 * `composicao-trilha.ts`), a raposa do atlas 3×2 fica no quadro 0 em repouso e corre nos quadros
 * 1 a 5 pela distância, olha para onde anda, desacelera na chegada e tem sombra; estrelas douradas
 * com brilho. Vida discreta: respiração da raposa, brilho das estrelas e vaga-lumes junto aos
 * cogumelos; faíscas na coleta. Com movimento reduzido: quadro 0, sem brilho, partículas nem
 * desaceleração; a pedra móvel muda em passos e um contorno pontilhado mostra o próximo trecho.
 * Simulação, colisões, fases e salvamento são os de produção: aqui só se desenha.
 */
import { Container, Graphics, Rectangle, Sprite, Texture } from "pixi.js";
import urlClareira from "../arte/trilha/clareira.webp";
import urlRaposa from "../arte/trilha/raposa.webp";
import { criarGovernador, estatisticaQuadros } from "../vida/governador";
import { alfaDaParticula, avancarParticulas, explosaoDeColeta, poeiraDePasso, vagalume, type Particula } from "../vida/vida";
import { RESOLUCAO_MAXIMA, criarPalcoPixi } from "../palco-pixi";
import { janelaNoAlvo, type Retangulo } from "../janela-jogo";
import {
  CORES_ESTRELAS as COR,
  FAIXA_CEU,
  LADO_CURTO,
  campoNoPalco,
  naMundo,
  type Campo,
  type MontarCenaEstrelas,
} from "./cena-estrelas";
import {
  ATLAS_RAPOSA,
  aproximar,
  planoDoCenario,
  quadroDaRaposa,
  raioDaEstrela,
  tamanhoDaRaposa,
  type PlanoCenario,
  type Tamanho,
} from "./composicao-trilha";
import { RAIO_CERCA, RAIO_RAPOSA, passagemAberta, pedraMovelEm, proximaPedraMovel, type Cerca, type Pedra } from "./simulacao-estrelas";

const DURACAO_EXPLOSAO = 0.45;
/** Raio de desenho da estrela; o tamanho na tela vem de `raioDaEstrela`. */
const RAIO_BASE_ESTRELA = 10;
const VAGALUMES = 6;
const COR_VAGALUME = 0xfff3a0;
/** Intervalo entre nuvens de poeira na corrida: meia passada. */
const INTERVALO_POEIRA = 0.23;
/** PAL-10: a medição de quadros cobre os últimos 60 s. */
const JANELA_MEDICAO_MS = 60_000;
/** Desaceleração da raposa desenhada rumo à posição da simulação (1/s). */
const TAXA_CHEGADA = 14;
/** Salto maior que isto (unidades do mundo: reinício, giro) não desliza: a raposa aparece lá. */
const SALTO_MAXIMO = 40;
/** Lado da textura de brilho radial (halo, sombra e vaga-lumes), em px. */
const LADO_BRILHO = 128;
/** Sombra da raposa (protótipo: drop-shadow #002b32aa). */
const COR_SOMBRA = 0x002b32;

function carregarImagem(endereco: string): Promise<HTMLImageElement> {
  const imagem = new Image();
  imagem.decoding = "async";
  imagem.src = endereco;
  return imagem.decode().then(() => imagem);
}

/** Endereço de um import estático do Next (objeto com `src`) ou de um bundler que dá a string. */
function enderecoDe(arquivo: string | { src: string }) {
  return typeof arquivo === "string" ? arquivo : arquivo.src;
}

/** Textura de brilho radial (branco no centro, transparente na borda), pintada uma vez. */
function texturaDeBrilho(lado = LADO_BRILHO) {
  const tela = document.createElement("canvas");
  tela.width = tela.height = lado;
  const ctx = tela.getContext("2d") as CanvasRenderingContext2D;
  const meio = lado / 2;
  const degrade = ctx.createRadialGradient(meio, meio, 0, meio, meio, meio);
  degrade.addColorStop(0, "rgba(255,255,255,1)");
  degrade.addColorStop(0.35, "rgba(255,255,255,0.55)");
  degrade.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = degrade;
  ctx.fillRect(0, 0, lado, lado);
  return Texture.from(tela, true);
}

/**
 * Executa o plano do cenário numa tela 2D, na resolução do aparelho: os recortes saem da mesma
 * imagem, com as bordas internas esfumadas por máscara de degradê. Uma textura só por tamanho de
 * tela, desenhada de uma vez por quadro.
 */
function pintarCenario(imagem: HTMLImageElement, plano: PlanoCenario, tela: Tamanho, densidade: number) {
  const destino = document.createElement("canvas");
  destino.width = Math.max(1, Math.round(tela.largura * densidade));
  destino.height = Math.max(1, Math.round(tela.altura * densidade));
  const ctx = destino.getContext("2d") as CanvasRenderingContext2D;
  ctx.fillStyle = "#052e39";
  ctx.fillRect(0, 0, destino.width, destino.height);
  ctx.imageSmoothingQuality = "high";
  for (const { origem, destino: d, esfumar } of plano.recortes) {
    const [sx, sy, sl, sa] = [origem.x * imagem.naturalWidth, origem.y * imagem.naturalHeight, origem.largura * imagem.naturalWidth, origem.altura * imagem.naturalHeight];
    const [dx, dy, dl, da] = [d.x * densidade, d.y * densidade, d.largura * densidade, d.altura * densidade];
    const bordas = Object.entries(esfumar).filter(([, px]) => (px ?? 0) > 0) as [keyof typeof esfumar, number][];
    if (bordas.length === 0) {
      ctx.drawImage(imagem, sx, sy, sl, sa, dx, dy, dl, da);
      continue;
    }
    const peca = document.createElement("canvas");
    peca.width = Math.max(1, Math.ceil(dl));
    peca.height = Math.max(1, Math.ceil(da));
    const p = peca.getContext("2d") as CanvasRenderingContext2D;
    p.imageSmoothingQuality = "high";
    p.drawImage(imagem, sx, sy, sl, sa, 0, 0, peca.width, peca.height);
    p.globalCompositeOperation = "destination-in";
    for (const [borda, px] of bordas) {
      const largura = px * densidade;
      const [x0, y0, x1, y1] =
        borda === "topo" ? [0, 0, 0, largura]
        : borda === "base" ? [0, peca.height, 0, peca.height - largura]
        : borda === "esquerda" ? [0, 0, largura, 0]
        : [peca.width, 0, peca.width - largura, 0];
      const degrade = p.createLinearGradient(x0, y0, x1, y1);
      degrade.addColorStop(0, "rgba(0,0,0,0)");
      degrade.addColorStop(1, "rgba(0,0,0,1)");
      p.fillStyle = degrade;
      p.fillRect(0, 0, peca.width, peca.height);
    }
    ctx.drawImage(peca, dx, dy);
  }
  return destino;
}

function pontosEstrela(raioFora: number, raioDentro: number) {
  const pontos: number[] = [];
  for (let k = 0; k < 10; k += 1) {
    const angulo = -Math.PI / 2 + (k * Math.PI) / 5;
    const raio = k % 2 ? raioDentro : raioFora;
    pontos.push(Math.cos(angulo) * raio, Math.sin(angulo) * raio);
  }
  return pontos;
}

/** Estrela do protótipo: ★ amarela (#ffef86) com contorno laranja (#ffac16) e halo dourado. */
function criarEstrela(brilho: Texture) {
  const peca = new Container();
  const halo = new Sprite(brilho);
  halo.anchor.set(0.5);
  halo.tint = 0xffbc1b;
  const corpo = new Graphics()
    .poly(pontosEstrela(RAIO_BASE_ESTRELA, RAIO_BASE_ESTRELA * 0.45))
    .fill(0xffef86)
    .stroke({ width: 1.1, color: 0xffac16, join: "round" });
  peca.addChild(halo, corpo);
  return { peca, halo, corpo };
}

/** Pedra musgosa no tom da clareira, do tamanho exato da colisão (arte provisória, a aprovar). */
function desenharPedra(raio: number) {
  const pedra = new Graphics()
    .ellipse(0, raio * 0.55, raio * 1.05, raio * 0.4)
    .fill({ color: COR_SOMBRA, alpha: 0.45 })
    .circle(0, 0, raio)
    .fill(0x56606b)
    .stroke({ width: Math.max(raio * 0.08, 1), color: 0x1f262d })
    .ellipse(0, raio * 0.35, raio * 0.9, raio * 0.55)
    .fill({ color: 0x3a424b, alpha: 0.75 })
    .ellipse(-raio * 0.32, -raio * 0.38, raio * 0.32, raio * 0.2)
    .fill({ color: 0x9aa4ac, alpha: 0.8 })
    .ellipse(raio * 0.1, -raio * 0.72, raio * 0.62, raio * 0.26)
    .fill({ color: 0x4f8a3c, alpha: 0.95 })
    .ellipse(raio * 0.18, -raio * 0.8, raio * 0.3, raio * 0.12)
    .fill({ color: 0x7cbc55, alpha: 0.9 });
  return pedra;
}

/** Setas brancas para os dois lados: a pedra que rola se distingue das fixas pela forma. */
function desenharSetas(raio: number) {
  const s = raio * 0.55;
  return new Graphics()
    .poly([-s, 0, -s * 0.35, -s * 0.5, -s * 0.35, s * 0.5])
    .fill(COR.marca)
    .stroke({ width: 1, color: COR.contorno })
    .poly([s, 0, s * 0.35, -s * 0.5, s * 0.35, s * 0.5])
    .fill(COR.marca)
    .stroke({ width: 1, color: COR.contorno });
}

function desenharProximoTrecho(raio: number) {
  const pontos = new Graphics();
  for (let k = 0; k < 14; k += 1) {
    const angulo = (k * Math.PI * 2) / 14;
    pontos.circle(Math.cos(angulo) * raio, Math.sin(angulo) * raio, 1.6).fill(0xffef86);
  }
  return pontos;
}

/** Tempo do contorno nas passagens que mudaram; com movimento reduzido, também espera o próximo comando. */
const DESTAQUE_PASSAGEM = 2;

/** Cerca viva baixa, na espessura da colisão, de `a` a `b` em unidades do mundo. */
function desenharCerca(a: readonly [number, number], b: readonly [number, number]) {
  const espessura = 2 * RAIO_CERCA * LADO_CURTO;
  const linha = (largura: number, cor: number, alfa = 1) =>
    ({ width: largura, color: cor, alpha: alfa, cap: "round" as const });
  const cerca = new Graphics()
    .moveTo(a[0], a[1] + 3).lineTo(b[0], b[1] + 3).stroke(linha(espessura, COR_SOMBRA, 0.5))
    .moveTo(...a).lineTo(...b).stroke(linha(espessura, 0x1f262d))
    .moveTo(...a).lineTo(...b).stroke(linha(espessura - 2.5, 0x4f8a3c));
  const comprimento = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const folhas = Math.max(1, Math.round(comprimento / 9));
  for (let k = 0; k <= folhas; k += 1) {
    const t = k / folhas;
    cerca.circle(a[0] + (b[0] - a[0]) * t + (k % 2 ? 1.6 : -1.6), a[1] + (b[1] - a[1]) * t - 1.4, 2.6).fill(0x7cbc55);
  }
  return cerca;
}

/**
 * Passagem, distinguida pela forma (parecer de UX do 14v). Fechada: duas barras cheias cobrem o vão, com um X
 * maior que a espessura. Aberta: vão limpo, folhas recolhidas a 90° junto dos mourões. O par é marcado no
 * mourão: círculo no primeiro, quadrado no segundo.
 */
function desenharPassagem(a: readonly [number, number], b: readonly [number, number], par: number) {
  const comprimento = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uy] = [(b[0] - a[0]) / comprimento, (b[1] - a[1]) / comprimento];
  const [nx, ny] = [-uy, ux];
  const ponto = (ao: number, lado: number): [number, number] => [a[0] + ux * ao + nx * lado, a[1] + uy * ao + ny * lado];
  const madeira = 0xfbe9d0;
  const escuro = 0x1f262d;
  const traco = (g: Graphics, de: [number, number], ate: [number, number], largura: number) => {
    g.moveTo(...de).lineTo(...ate).stroke({ width: largura + 2.4, color: escuro, cap: "round" });
    g.moveTo(...de).lineTo(...ate).stroke({ width: largura, color: madeira, cap: "round" });
  };
  const fechada = new Graphics();
  for (const lado of [-3.6, 3.6]) traco(fechada, ponto(0, lado), ponto(comprimento, lado), 2.6);
  const meio = comprimento / 2;
  traco(fechada, ponto(meio - 9, -9), ponto(meio + 9, 9), 3.4);
  traco(fechada, ponto(meio - 9, 9), ponto(meio + 9, -9), 3.4);
  const aberta = new Graphics();
  for (const ao of [0, comprimento]) traco(aberta, ponto(ao, 0), ponto(ao, 15), 2.6);
  const mouroes = new Graphics();
  for (const ao of [0, comprimento]) {
    const [x, y] = ponto(ao, 0);
    if (par % 2) mouroes.rect(x - 5, y - 5, 10, 10);
    else mouroes.circle(x, y, 5.5);
    mouroes.fill(0xffbc1b).stroke({ width: 1.8, color: escuro });
  }
  const destaque = new Graphics();
  const cantos = [ponto(-9, -13), ponto(comprimento + 9, -13), ponto(comprimento + 9, 13), ponto(-9, 13)];
  destaque.poly(cantos.flat()).stroke({ width: 2.4, color: COR.marca, join: "round" });
  destaque.visible = false;
  const peca = new Container();
  peca.addChild(fechada, aberta, mouroes, destaque);
  return { peca, fechada, aberta, destaque };
}

/** Contorno tracejado branco da dica (protótipo: `outline: 3px dashed white`). */
function desenharMarcaDica(marca: Graphics, raio: number, traco: number) {
  marca.clear();
  const partes = 12;
  for (let k = 0; k < partes; k += 1) {
    const inicio = (k * Math.PI * 2) / partes;
    marca.arc(0, 0, raio, inicio, inicio + (Math.PI * 2) / partes / 1.8).stroke({ width: traco, color: COR.marca, cap: "round" });
  }
}

export const montarCenaPixi: MontarCenaEstrelas = async (cena) => {
  const { controlador, alvo } = cena;
  const { fase, movimentoReduzido } = controlador;
  const [imagemClareira, imagemRaposa] = await Promise.all([carregarImagem(enderecoDe(urlClareira)), carregarImagem(enderecoDe(urlRaposa))]);
  const densidade = Math.min(window.devicePixelRatio || 1, RESOLUCAO_MAXIMA);

  // Atlas da raposa: um recorte por quadro, da mesma fonte.
  const fonteRaposa = Texture.from(imagemRaposa, true);
  const ladoQuadro = imagemRaposa.naturalWidth / ATLAS_RAPOSA.colunas;
  const quadros = Array.from({ length: ATLAS_RAPOSA.quadros }, (_, k) =>
    new Texture({
      source: fonteRaposa.source,
      frame: new Rectangle((k % ATLAS_RAPOSA.colunas) * ladoQuadro, Math.floor(k / ATLAS_RAPOSA.colunas) * (imagemRaposa.naturalHeight / ATLAS_RAPOSA.linhas), ladoQuadro, imagemRaposa.naturalHeight / ATLAS_RAPOSA.linhas),
    }),
  );
  const brilho = texturaDeBrilho();

  const fundo = new Sprite(Texture.EMPTY);
  const mundo = new Container();
  const chao = new Container();
  const atores = new Container();
  atores.sortableChildren = true;
  const efeitos = new Container();
  mundo.addChild(chao, atores, efeitos);

  let campo: Campo = campoNoPalco(Math.max(alvo.clientWidth, 1), Math.max(alvo.clientHeight, 1), janelaNoAlvo(alvo));
  let tela: Tamanho = { largura: 1, altura: 1 };
  let texturaFundo: Texture | null = null;
  let bytesFundo = 0;
  let ultimaPintura = "";
  const naCena = (ponto: readonly [number, number]) => naMundo(campo.formato, ponto);
  /** Peças paradas da fase, reposicionadas quando o campo troca de formato (zIndex = y: profundidade). */
  const fixas: { peca: Container; ponto: readonly [number, number] }[] = [];

  const destino = new Graphics();
  destino.visible = false;
  chao.addChild(destino);

  // Cercas (14v): no chão, sob a raposa; redesenhadas quando o campo troca de formato.
  const camadaCercas = new Container();
  chao.addChild(camadaCercas);
  let passagens: (ReturnType<typeof desenharPassagem> & { cerca: Cerca })[] = [];
  const desenharCercas = () => {
    for (const antiga of camadaCercas.removeChildren()) antiga.destroy({ children: true });
    passagens = [];
    const cercas = fase.cercas ?? [];
    for (const cerca of [...cercas].sort((x, y) => Number(x.abertaEm != null) - Number(y.abertaEm != null))) {
      const [x1, y1, x2, y2] = cerca.trecho;
      const [a, b] = [naCena([x1, y1]), naCena([x2, y2])];
      if (cerca.abertaEm == null) {
        camadaCercas.addChild(desenharCerca(a, b));
        continue;
      }
      const passagem = desenharPassagem(a, b, Math.floor(passagens.length / 2));
      passagens.push({ ...passagem, cerca });
      camadaCercas.addChild(passagem.peca);
    }
  };

  for (const [x, y, raio] of fase.pedras) {
    const pedra = desenharPedra(raio * LADO_CURTO);
    fixas.push({ peca: pedra, ponto: [x, y] });
    atores.addChild(pedra);
  }

  const estrelas = fase.estrelas.map((ponto) => {
    const estrela = criarEstrela(brilho);
    fixas.push({ peca: estrela.peca, ponto });
    atores.addChild(estrela.peca);
    return estrela;
  });
  const marcaDica = new Graphics();
  marcaDica.visible = false;
  efeitos.addChild(marcaDica);

  let pedraMovel: Container | null = null;
  let setas: Graphics | null = null;
  let proximo: Graphics | null = null;
  if (fase.pedraMovel) {
    const raio = fase.pedraMovel.raio * LADO_CURTO;
    if (movimentoReduzido) {
      proximo = desenharProximoTrecho(raio);
      chao.addChild(proximo);
    }
    setas = desenharSetas(raio);
    pedraMovel = new Container();
    pedraMovel.addChild(desenharPedra(raio), setas);
    atores.addChild(pedraMovel);
  }

  const sombra = new Sprite(brilho);
  sombra.anchor.set(0.5);
  sombra.tint = COR_SOMBRA;
  sombra.alpha = 0.6;
  chao.addChild(sombra);
  const raposa = new Sprite(quadros[0]);
  raposa.anchor.set(0.5, ATLAS_RAPOSA.pe);
  atores.addChild(raposa);

  // Partículas (faíscas da coleta, poeira dos passos) e vaga-lumes: peças reaproveitadas, que só
  // mudam de lugar, cor e transparência (redesenhar um Graphics a cada quadro custa caro no celular).
  const vivos = new Container();
  const vagalumes = Array.from({ length: VAGALUMES }, () => {
    const luz = new Sprite(brilho);
    luz.anchor.set(0.5);
    luz.tint = COR_VAGALUME;
    luz.visible = false;
    return luz;
  });
  const reserva: Graphics[] = [];
  vivos.addChild(...vagalumes);
  efeitos.addChild(vivos);
  const explosoes: { anel: Graphics; inicio: number }[] = [];

  /** Tamanhos em px da tela (protótipo) convertidos para unidades do mundo. */
  let ladoRaposa = 100;
  let escalaRaposa = 1;
  let raioEstrela = 18;

  /** PAL-05: o campo cabe inteiro e centrado na janela; o cenário cobre a tela toda, sem esticar. */
  const encaixar = (largura: number, altura: number, janela: Retangulo) => {
    const anterior = campo.formato;
    campo = campoNoPalco(largura, altura, janela);
    tela = { largura, altura };
    mundo.scale.set(campo.escala);
    mundo.position.set(campo.x, campo.y - FAIXA_CEU * campo.escala);

    // Só a tela nova repinta o cenário: o HUD mudar de altura não sobe outra textura.
    const tamanhoPintado = largura + "x" + altura;
    if (tamanhoPintado !== ultimaPintura) {
      ultimaPintura = tamanhoPintado;
      const plano = planoDoCenario(tela, { largura: imagemClareira.naturalWidth, altura: imagemClareira.naturalHeight });
      const pintura = pintarCenario(imagemClareira, plano, tela, densidade);
      texturaFundo?.destroy(true);
      texturaFundo = Texture.from(pintura, true);
      bytesFundo = pintura.width * pintura.height * 4;
      fundo.texture = texturaFundo;
      fundo.width = largura;
      fundo.height = altura;
      alvo.dataset.cenario = plano.modo;
    }

    const px = 1 / campo.escala;
    ladoRaposa = tamanhoDaRaposa(tela);
    escalaRaposa = (ladoRaposa / ladoQuadro) * px;
    raioEstrela = raioDaEstrela(tela);
    for (const { peca, halo } of estrelas) {
      peca.scale.set((raioEstrela / RAIO_BASE_ESTRELA) * px);
      // Halo do protótipo: text-shadow de 12 e 24 px em volta do ★ (em unidades locais da estrela).
      halo.width = halo.height = (2 * RAIO_BASE_ESTRELA * (raioEstrela + 16)) / raioEstrela;
    }
    sombra.width = ladoRaposa * 0.62 * px;
    sombra.height = ladoRaposa * 0.16 * px;
    destino.clear().circle(0, 0, 9 * px).stroke({ width: 2 * px, color: COR.marca, alpha: 0.95 });
    desenharMarcaDica(marcaDica, (raioEstrela + 10) * px, 3 * px);
    for (const luz of vagalumes) luz.width = luz.height = 14 * px;
    for (const { peca, ponto } of fixas) {
      peca.position.set(...naCena(ponto));
      peca.zIndex = peca.y;
    }
    // Em pé, a pedra que rola anda na vertical da tela: só as setas giram (o musgo fica em cima).
    if (setas) setas.rotation = campo.formato === "retrato" ? Math.PI / 2 : 0;
    if (campo.formato !== anterior || (fase.cercas?.length && camadaCercas.children.length === 0)) desenharCercas();
    if (campo.formato !== anterior) {
      for (const { anel } of explosoes.splice(0)) anel.destroy();
    }
    saltar = true;
    alvo.dataset.formato = campo.formato;
    alvo.dataset.campo = [campo.x, campo.y, campo.largura, campo.altura].map((n) => n.toFixed(2)).join(" ");
    cena.aoRedimensionar?.(campo);
  };

  let recolhidas = 0;
  let destinoDesenhado = false;
  /** Raposa desenhada (unidades do mundo): segue a da simulação com desaceleração. */
  let desenhoX = 0;
  let desenhoY = 0;
  let saltar = true;
  /** Lado para onde a raposa olha na tela; começa virada para o meio do campo, como no protótipo. */
  let lado: -1 | 1 = 1;
  let ladoInicial = true;
  let passos = 0;
  /** Relógio da vida (s): corre desde a abertura, também antes do primeiro toque e na pausa. */
  let relogio = 0;
  let proximaPoeira = 0;
  /** Última troca das passagens e o comando em curso nela, para o contorno de destaque. */
  let troca: { em: number; destino: unknown; direcao: unknown; novoComando: boolean } | null = null;
  let coletadasNasCercas = 0;
  let particulas: Particula[] = [];
  let comParticulas = !movimentoReduzido;
  let vidaAnterior = "";
  let proximaAssinatura = 0;
  let assinaturaAnterior: number[] = [];
  const quadrosMedidos: number[] = [];
  let somaQuadros = 0;
  let proximaMedicao = 1;
  const painelMedicao = new URLSearchParams(window.location.search).has("medir") ? criarPainelMedicao(alvo) : null;
  /** Memória decodificada das texturas (largura × altura × 4), medida à parte dos bytes baixados (DEC-07). */
  // A clareira original fica decodificada para repintar ao girar: entra na conta.
  const bytesTexturas = () =>
    bytesFundo + (imagemClareira.naturalWidth * imagemClareira.naturalHeight + imagemRaposa.naturalWidth * imagemRaposa.naturalHeight + LADO_BRILHO * LADO_BRILHO) * 4;

  const palco = await criarPalcoPixi({
    alvo,
    fundo: 0x052e39,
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
  palco.app.stage.addChild(fundo, mundo);
  palco.app.ticker.add((ticker) => {
    // Tempo real do quadro, sem o teto do ticker: a medição precisa ver os quadros longos.
    const ms = ticker.elapsedMS;
    governador.registrar(ms);
    quadrosMedidos.push(ms);
    somaQuadros += ms;
    while (somaQuadros - quadrosMedidos[0] > JANELA_MEDICAO_MS) somaQuadros -= quadrosMedidos.shift() as number;
    controlador.passo(ticker.deltaMS);
    const dt = ticker.deltaMS / 1000;
    relogio += dt;
    if (relogio >= proximaMedicao) {
      proximaMedicao = relogio + 1;
      const e = estatisticaQuadros(quadrosMedidos);
      const texturas = bytesTexturas();
      const medicao = { fps: +e.mediaFps.toFixed(1), p95: +e.p95Ms.toFixed(1), pior: +e.piorMs.toFixed(1), acimaDe100: e.acimaDe100, segundos: Math.round(somaQuadros / 1000), texturas };
      alvo.dataset.quadros = JSON.stringify(medicao);
      if (painelMedicao) painelMedicao.textContent = medicao.fps + " fps · p95 " + medicao.p95 + " ms · pior " + medicao.pior + " ms · >100 ms: " + medicao.acimaDe100 + " · " + medicao.segundos + " s · res " + governador.nivel.resolucao + " · tex " + (texturas / 1048576).toFixed(1) + " MB";
    }
    const estado = controlador.estado;
    const [rx, ry] = naCena(estado.posicao);
    const vivo = !movimentoReduzido;

    // Raposa: desenhada atrás da simulação com desaceleração; patas no pé do círculo de colisão.
    const peSim = ry + RAIO_RAPOSA * LADO_CURTO * 0.6;
    if (ladoInicial) {
      lado = rx * campo.escala > campo.largura / 2 ? -1 : 1;
      ladoInicial = false;
    }
    if (saltar || Math.hypot(rx - desenhoX, peSim - desenhoY) > SALTO_MAXIMO) {
      [desenhoX, desenhoY] = [rx, peSim];
      saltar = false;
    }
    const taxa = vivo ? TAXA_CHEGADA : 0;
    const [novoX, novoY] = [aproximar(desenhoX, rx, dt, taxa), aproximar(desenhoY, peSim, dt, taxa)];
    const deslocadoPx = Math.hypot(novoX - desenhoX, novoY - desenhoY) * campo.escala;
    if (Math.abs(novoX - desenhoX) * campo.escala > 0.25) lado = novoX > desenhoX ? 1 : -1;
    [desenhoX, desenhoY] = [novoX, novoY];
    const correndo = estado.andando || deslocadoPx > 0.35;
    passos = correndo ? passos + deslocadoPx : 0;
    raposa.texture = quadros[quadroDaRaposa({ passos, largura: ladoRaposa, andando: correndo, reduzido: movimentoReduzido })];
    const respiro = vivo && !correndo ? 1 + 0.018 * Math.sin(relogio * 2.4) : 1;
    raposa.scale.set(escalaRaposa * lado, escalaRaposa * respiro);
    raposa.position.set(desenhoX, desenhoY);
    raposa.zIndex = desenhoY;
    sombra.position.set(desenhoX, desenhoY - 2 / campo.escala);
    if (comParticulas && estado.andando && relogio >= proximaPoeira) {
      proximaPoeira = relogio + INTERVALO_POEIRA;
      particulas.push(...poeiraDePasso(desenhoX - lado * ladoRaposa * 0.25 / campo.escala, desenhoY, 0xd9f2c4));
    }

    destino.visible = estado.destino != null && estado.situacao === "jogando";
    if (estado.destino) destino.position.set(...naCena(estado.destino));
    // PAL-ACE-02: o e2e conta os quadros do toque até o destino aparecer.
    if (destino.visible !== destinoDesenhado) {
      destinoDesenhado = destino.visible;
      if (destinoDesenhado) alvo.dataset.destino = "";
      else delete alvo.dataset.destino;
    }

    estrelas.forEach(({ peca, halo, corpo }, k) => {
      peca.visible = !estado.coletadas.includes(k);
      halo.alpha = vivo ? 0.8 + 0.2 * Math.sin(relogio * 2.6 + k * 1.7) : 0.9;
      corpo.scale.set(vivo ? 1 + 0.045 * Math.sin(relogio * 2.1 + k) : 1);
    });
    if (passagens.length > 0) {
      const total = estado.coletadas.length;
      if (total !== coletadasNasCercas) {
        coletadasNasCercas = total;
        troca = total > 0 ? { em: relogio, destino: estado.destino, direcao: estado.direcao, novoComando: false } : null;
      }
      if (troca && ((estado.destino && estado.destino !== troca.destino) || (estado.direcao && estado.direcao !== troca.direcao))) {
        troca.novoComando = true;
      }
      const passou = troca ? relogio - troca.em : Infinity;
      const destacar = troca != null && (passou < DESTAQUE_PASSAGEM || (movimentoReduzido && !troca.novoComando));
      for (const { cerca, fechada, aberta, destaque } of passagens) {
        aberta.visible = passagemAberta(cerca, total);
        fechada.visible = !aberta.visible;
        destaque.visible = destacar;
        destaque.alpha = vivo ? 0.55 + 0.45 * Math.cos(passou * 6) : 1;
      }
      alvo.dataset.passagens = passagens.map(({ aberta }) => (aberta.visible ? "aberta" : "fechada")).join(" ");
    }
    const dica = controlador.dicaEstrela;
    marcaDica.visible = dica != null;
    if (dica != null) {
      marcaDica.position.set(...naCena(fase.estrelas[dica]));
      marcaDica.rotation = vivo ? relogio * 0.6 : 0;
    }

    if (fase.pedraMovel && pedraMovel) {
      const agora: Pedra = pedraMovelEm(fase.pedraMovel, estado.tempo, movimentoReduzido);
      pedraMovel.position.set(...naCena([agora[0], agora[1]]));
      pedraMovel.zIndex = pedraMovel.y;
      if (proximo) {
        const seguinte = proximaPedraMovel(fase.pedraMovel, estado.tempo);
        proximo.position.set(...naCena([seguinte[0], seguinte[1]]));
        proximo.visible = estado.situacao !== "concluida";
      }
    }

    // Retorno da coleta: faíscas douradas e anel que cresce e some.
    if (estado.coletadas.length > recolhidas) {
      for (const k of estado.coletadas.slice(recolhidas)) {
        if (movimentoReduzido) continue;
        const [ex, ey] = naCena(fase.estrelas[k]);
        if (comParticulas) particulas.push(...explosaoDeColeta(ex, ey, 0xffdf46));
        const anel = new Graphics().circle(0, 0, raioEstrela / campo.escala).stroke({ width: 3 / campo.escala, color: 0xffdf46 });
        anel.position.set(ex, ey);
        efeitos.addChild(anel);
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
    // Vaga-lumes na faixa de baixo da tela, junto aos cogumelos iluminados da clareira.
    const visivel = { x: -mundo.x / campo.escala, y: -mundo.y / campo.escala, largura: tela.largura / campo.escala, altura: tela.altura / campo.escala };
    const area = { x: visivel.x, y: visivel.y + visivel.altura * 0.72, largura: visivel.largura, altura: visivel.altura * 0.22 };
    vagalumes.forEach((luz, k) => {
      luz.visible = comParticulas;
      if (!comParticulas) return;
      const v = vagalume(relogio, k, area);
      luz.position.set(v.x, v.y);
      luz.alpha = v.alfa;
    });

    // PAL-ACE-04 e 05: o e2e lê quais elementos se moveram desde a amostra anterior, sem tocar.
    // Amostra a cada 250 ms, não a cada quadro: o celular não paga por uma conferência de teste.
    if (relogio < proximaAssinatura) return;
    proximaAssinatura = relogio + 0.25;
    const assinatura = [
      raposa.x + raposa.y + raposa.scale.y + quadros.indexOf(raposa.texture),
      estrelas.reduce((soma, e) => soma + e.corpo.scale.x + e.halo.alpha, 0),
      comParticulas ? relogio : 0,
    ];
    const vida = ["raposa", "estrelas", "vagalumes"].filter((_, k) => assinaturaAnterior.length > 0 && assinatura[k] !== assinaturaAnterior[k]).join(" ");
    assinaturaAnterior = assinatura;
    if (vida !== vidaAnterior) {
      vidaAnterior = vida;
      alvo.dataset.vida = vida;
    }
  });

  return {
    destruir: () => {
      palco.destruir();
      texturaFundo?.destroy(true);
      for (const quadro of quadros) quadro.destroy(false);
      fonteRaposa.destroy(true);
      brilho.destroy(true);
      painelMedicao?.remove();
      for (const atributo of ["formato", "campo", "destino", "vida", "quadros", "qualidade", "cenario", "passagens"]) delete alvo.dataset[atributo];
    },
  };
};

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
    background: "rgba(3, 46, 56, 0.85)",
    color: "#fff",
    font: "12px/1.4 system-ui, sans-serif",
    pointerEvents: "none",
    zIndex: "1",
  });
  alvo.appendChild(painel);
  return painel;
}
