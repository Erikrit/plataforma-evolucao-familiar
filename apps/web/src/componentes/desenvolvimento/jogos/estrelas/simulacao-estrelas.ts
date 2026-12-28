/**
 * Simulação da Trilha das Estrelas (V2-JOGOS-2D, ticket 02; RAP-01 a RAP-04), sem biblioteca 2D.
 * Sem vidas e sem perder progresso: a pedra só bloqueia o caminho. O tempo da tentativa é da
 * partida compartilhada (V2-PALCO 05, DIF), não desta simulação.
 * Funções puras, testadas pelo check:e5.
 *
 * Coordenadas normalizadas na área jogável, origem no alto à esquerda. A área tem proporção
 * fixa (ASPECTO, largura/altura), para o jogo ser o mesmo em todo aparelho: distâncias e raios
 * contam em alturas da área, com o x multiplicado por ASPECTO.
 */

export type Ponto = readonly [number, number];
/** Pedra fixa: x, y e raio. */
export type Pedra = readonly [number, number, number];
/** Pedra que vai e volta na horizontal: x = centro + sin(t·velocidade)·alcance, com t em segundos ativos. */
export type PedraMovel = Readonly<{
  centro: number;
  y: number;
  alcance: number;
  raio: number;
  velocidade: number;
}>;

/** Segmento reto: x1, y1, x2, y2. */
export type Trecho = readonly [number, number, number, number];
/**
 * Cerca (PILOTO-01 14v, só no laboratório): sem `abertaEm`, é fixa. Com `abertaEm`, é uma passagem:
 * abre quando a paridade das estrelas recolhidas é igual a ele, então cada estrela inverte todas.
 */
export type Cerca = Readonly<{ trecho: Trecho; abertaEm?: 0 | 1 }>;

export type FaseEstrelas = Readonly<{
  raposa: Ponto;
  estrelas: readonly Ponto[];
  pedras: readonly Pedra[];
  pedraMovel?: PedraMovel;
  cercas?: readonly Cerca[];
}>;

/** RAP-03: pronta → jogando ↔ pausada → concluída. */
export type Situacao = "pronta" | "jogando" | "pausada" | "concluida";

export type EstadoEstrelas = Readonly<{
  situacao: Situacao;
  posicao: Ponto;
  /** Lado para onde a raposa olha. */
  olhar: -1 | 1;
  andando: boolean;
  /** Destino do último toque. */
  destino: Ponto | null;
  /** Direção das teclas seguradas (vetor unitário na escala da área). */
  direcao: Ponto | null;
  /** Índices das estrelas recolhidas, na ordem da coleta. */
  coletadas: readonly number[];
  /** Segundos ativos de partida: movem a pedra móvel e param na pausa. */
  tempo: number;
  /** Segundos seguidos sem avançar rumo ao destino. */
  travada: number;
  /** Último acontecimento, para o leitor de tela. */
  aviso: string | null;
}>;

export type DicaEstrelas = Readonly<{ texto: string; estrela: number | null }>;

export const ASPECTO = 4 / 3;
export const TOTAL_ESTRELAS = 5;
export const RAIO_RAPOSA = 0.04;
/** A estrela conta quando o centro da raposa chega a esta distância dela. */
export const RAIO_COLETA = 0.075;
/** Meia espessura da cerca e da passagem fechada. */
export const RAIO_CERCA = 0.02;
/** Alturas da área por segundo. */
export const VELOCIDADE = 0.35;
/** Movimento reduzido: a pedra móvel muda de posição a cada passo, sem deslizar. */
export const PASSO_PEDRA_REDUZIDO = 1.5;

/**
 * Raspão: o passo desliza pela borda só se entra na pedra a mais de 60° da direção do centro
 * (cosseno 0,5). Equivale a o trajeto passar a mais de ~87% do raio de bloqueio; mais perto, para.
 * A régua (lib-regua-jogos.mjs, `desvios`) conta trecho bloqueado abaixo de 80% do raio, mais rígido que
 * este limite; estrelas-desvio-catalogo.test.mjs confere a coerência no catálogo.
 */
export const COSSENO_RASPAO = 0.5;

const SUBPASSO = 1 / 120;
const TRAVADA_MAXIMA = 0.25;
const ANDOU_DE_VERDADE = VELOCIDADE * SUBPASSO * 0.1;
const FOLGA = 1e-9;
const AVISO_PEDRA = "Uma pedra está no caminho. Contorne a pedra ou toque em outro lugar.";

const AVISO_CERCA = "Uma cerca está no caminho. Dê a volta ou toque em outro lugar.";
const AVISO_PASSAGEM = "Passagem fechada. Dê a volta ou pegue outra estrela.";

function distancia(a: Ponto, b: Ponto) {
  return Math.hypot((b[0] - a[0]) * ASPECTO, b[1] - a[1]);
}

function limitar(ponto: Ponto): Ponto {
  const margemX = RAIO_RAPOSA / ASPECTO;
  return [
    Math.min(Math.max(ponto[0], margemX), 1 - margemX),
    Math.min(Math.max(ponto[1], RAIO_RAPOSA), 1 - RAIO_RAPOSA),
  ];
}

function dentroDaArea(ponto: Ponto) {
  const limitado = limitar(ponto);
  return Math.abs(limitado[0] - ponto[0]) < FOLGA && Math.abs(limitado[1] - ponto[1]) < FOLGA;
}

function sobrepoe(ponto: Ponto, pedra: Pedra) {
  return distancia(ponto, [pedra[0], pedra[1]]) < pedra[2] + RAIO_RAPOSA - 1e-7;
}

export function passagemAberta(cerca: Cerca, coletadas: number) {
  return cerca.abertaEm === coletadas % 2;
}

/** Trechos que bloqueiam agora: cercas fixas e passagens fechadas. */
export function cercasFechadas(fase: FaseEstrelas, coletadas: number): Trecho[] {
  return (fase.cercas ?? []).filter((cerca) => !passagemAberta(cerca, coletadas)).map((cerca) => cerca.trecho);
}

/** A pedra é ela mesma; a cerca vale como uma pedra no ponto do trecho mais perto de `ponto`. */
type Obstaculo = Pedra | Trecho;
function maisPertoDe(ponto: Ponto, obstaculo: Obstaculo): Pedra {
  if (obstaculo.length === 3) return obstaculo;
  const [x1, y1, x2, y2] = obstaculo;
  const [dx, dy] = [(x2 - x1) * ASPECTO, y2 - y1];
  const t = Math.min(1, Math.max(0, ((ponto[0] - x1) * ASPECTO * dx + (ponto[1] - y1) * dy) / (dx * dx + dy * dy)));
  return [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, RAIO_CERCA];
}

export function distanciaAoTrecho(ponto: Ponto, trecho: Trecho) {
  const [x, y] = maisPertoDe(ponto, trecho);
  return distancia(ponto, [x, y]);
}

/** Toque encostado numa cerca: leva o destino para o lado tocado; sem espaço livre, `null`. */
function afastarDasCercas(ponto: Ponto, cercas: readonly Trecho[]): Ponto | null {
  let atual = ponto;
  for (let volta = 0; volta < 4; volta += 1) {
    const cerca = cercas.map((trecho) => maisPertoDe(atual, trecho)).find((perto) => sobrepoe(atual, perto));
    if (!cerca) return atual;
    const [nx, ny] = [(atual[0] - cerca[0]) * ASPECTO, atual[1] - cerca[1]];
    const tamanho = Math.hypot(nx, ny);
    if (tamanho < FOLGA) return null;
    const raio = RAIO_CERCA + RAIO_RAPOSA + 1e-6;
    atual = limitar([cerca[0] + ((nx / tamanho) * raio) / ASPECTO, cerca[1] + (ny / tamanho) * raio]);
  }
  return null;
}

export function pedraMovelEm(pedra: PedraMovel, tempo: number, reduzido: boolean): Pedra {
  const t = reduzido ? Math.floor(tempo / PASSO_PEDRA_REDUZIDO + FOLGA) * PASSO_PEDRA_REDUZIDO : tempo;
  return [pedra.centro + Math.sin(t * pedra.velocidade) * pedra.alcance, pedra.y, pedra.raio];
}

/** Movimento reduzido: trecho que a pedra móvel ocupa no próximo passo. */
export function proximaPedraMovel(pedra: PedraMovel, tempo: number): Pedra {
  return pedraMovelEm(pedra, tempo + PASSO_PEDRA_REDUZIDO, true);
}

export function pedrasEm(fase: FaseEstrelas, tempo: number, reduzido: boolean): Pedra[] {
  return fase.pedraMovel ? [...fase.pedras, pedraMovelEm(fase.pedraMovel, tempo, reduzido)] : [...fase.pedras];
}

export function criarPartidaEstrelas(fase: FaseEstrelas): EstadoEstrelas {
  return {
    situacao: "pronta",
    posicao: fase.raposa,
    olhar: 1,
    andando: false,
    destino: null,
    direcao: null,
    coletadas: [],
    tempo: 0,
    travada: 0,
    aviso: null,
  };
}

/** Ação da criança: começa a partida pronta ou retoma a pausada. */
export function iniciarEstrelas(estado: EstadoEstrelas): EstadoEstrelas {
  if (estado.situacao !== "pronta" && estado.situacao !== "pausada") return estado;
  return { ...estado, situacao: "jogando", aviso: estado.situacao === "pausada" ? "Partida retomada." : null };
}

export function pausarEstrelas(estado: EstadoEstrelas): EstadoEstrelas {
  if (estado.situacao !== "jogando") return estado;
  return { ...estado, situacao: "pausada", direcao: null, andando: false, aviso: "Partida pausada." };
}

/** Toque no chão: novo destino. Ponto bloqueado mantém a raposa onde está. */
export function tocarEstrelas(
  estado: EstadoEstrelas,
  fase: FaseEstrelas,
  ponto: Ponto,
  reduzido = false,
): EstadoEstrelas {
  if (estado.situacao === "concluida") return estado;
  const base = iniciarEstrelas(estado);
  const tocado = limitar(ponto);
  const cercas = cercasFechadas(fase, base.coletadas.length);
  const alvo = afastarDasCercas(tocado, cercas);
  if (!alvo) return { ...base, destino: null, direcao: null, travada: 0, aviso: AVISO_CERCA };
  if (pedrasEm(fase, base.tempo, reduzido).some((pedra) => sobrepoe(alvo, pedra))) {
    return { ...base, destino: null, direcao: null, travada: 0, aviso: "Ali tem uma pedra. Toque em outro lugar do chão." };
  }
  return { ...base, destino: alvo, direcao: null, travada: 0, aviso: null };
}

/** Teclas: direção enquanto seguradas; substitui o destino do toque. `null` solta. */
export function direcionarEstrelas(estado: EstadoEstrelas, direcao: Ponto | null): EstadoEstrelas {
  if (estado.situacao === "concluida") return estado;
  if (!direcao || (direcao[0] === 0 && direcao[1] === 0)) return { ...estado, direcao: null };
  const tamanho = Math.hypot(direcao[0], direcao[1]);
  return { ...iniciarEstrelas(estado), direcao: [direcao[0] / tamanho, direcao[1] / tamanho], destino: null, travada: 0 };
}

/** A pedra móvel empurra a raposa para fora, se houver espaço livre; senão a raposa fica. */
function empurrar(posicao: Ponto, fase: FaseEstrelas, tempo: number, reduzido: boolean): Ponto {
  if (!fase.pedraMovel) return posicao;
  const pedra = pedraMovelEm(fase.pedraMovel, tempo, reduzido);
  if (!sobrepoe(posicao, pedra)) return posicao;
  const nx = (posicao[0] - pedra[0]) * ASPECTO;
  const ny = posicao[1] - pedra[1];
  const tamanho = Math.hypot(nx, ny);
  const [ux, uy] = tamanho > FOLGA ? [nx / tamanho, ny / tamanho] : [0, -1];
  const raio = pedra[2] + RAIO_RAPOSA + 1e-6;
  const fora: Ponto = [pedra[0] + (ux * raio) / ASPECTO, pedra[1] + uy * raio];
  return dentroDaArea(fora) && !fase.pedras.some((fixa) => sobrepoe(fora, fixa)) ? fora : posicao;
}

/** Entra mais fundo na pedra: perto demais e mais perto do que estava. */
function entraNaPedra(de: Ponto, para: Ponto, obstaculo: Obstaculo) {
  const [pedraDe, pedra] = [maisPertoDe(de, obstaculo), maisPertoDe(para, obstaculo)];
  return sobrepoe(para, pedra) && distancia(para, [pedra[0], pedra[1]]) < distancia(de, [pedraDe[0], pedraDe[1]]) - 1e-12;
}

/**
 * Um passo. Contra a pedra, só o raspão desliza pela borda (sem a parte que entraria nela); de frente,
 * a raposa para: contornar é escolha da criança, com outro toque (PILOTO-01, ticket 14a).
 */
function mover(de: Ponto, passo: Ponto, obstaculos: readonly Obstaculo[]): Ponto {
  let mx = passo[0] * ASPECTO;
  let my = passo[1];
  const comprimento = Math.hypot(mx, my);
  for (const obstaculo of obstaculos) {
    if (!entraNaPedra(de, limitar([de[0] + mx / ASPECTO, de[1] + my]), obstaculo)) continue;
    const pedra = maisPertoDe(de, obstaculo);
    const nx = (de[0] - pedra[0]) * ASPECTO;
    const ny = de[1] - pedra[1];
    const tamanho = Math.hypot(nx, ny);
    if (tamanho < FOLGA) return de;
    const produto = (mx * nx + my * ny) / tamanho;
    if (-produto > COSSENO_RASPAO * comprimento) return de;
    if (produto < 0) {
      mx -= (produto * nx) / tamanho;
      my -= (produto * ny) / tamanho;
    }
  }
  const para = limitar([de[0] + mx / ASPECTO, de[1] + my]);
  return obstaculos.some((obstaculo) => entraNaPedra(de, para, obstaculo)) ? de : para;
}

/** Passagem fechada encostada na raposa, no rumo dela (toque ou tecla). */
function passagemNoRumo(posicao: Ponto, rumo: Ponto, fase: FaseEstrelas, coletadas: number) {
  return (fase.cercas ?? []).some((cerca) => {
    if (cerca.abertaEm == null || passagemAberta(cerca, coletadas)) return false;
    const [x, y] = maisPertoDe(posicao, cerca.trecho);
    const perto = distancia(posicao, [x, y]) < RAIO_CERCA + RAIO_RAPOSA + 0.01;
    return perto && (x - posicao[0]) * ASPECTO * rumo[0] + (y - posicao[1]) * rumo[1] > 0;
  });
}

const totalDePassagens = (fase: FaseEstrelas) => (fase.cercas ?? []).filter((cerca) => cerca.abertaEm != null).length;

/** A regra das passagens numa frase: com mais de um par, todas invertem. */
export function regraDasPassagens(fase: FaseEstrelas): string | null {
  const passagens = totalDePassagens(fase);
  if (passagens === 0) return null;
  return passagens > 2
    ? "Cada estrela inverte as passagens: as abertas fecham e as fechadas abrem."
    : "Cada estrela abre uma passagem e fecha a outra.";
}

function avisoDaColeta(fase: FaseEstrelas, total: number) {
  const passagens = totalDePassagens(fase);
  if (passagens === 0) return `Estrela recolhida: ${total} de ${fase.estrelas.length}.`;
  return `Estrela ${total} de ${fase.estrelas.length}. ${passagens > 2 ? "As passagens mudaram." : "Uma passagem abriu, outra fechou."}`;
}

function recolher(estado: EstadoEstrelas, fase: FaseEstrelas): EstadoEstrelas {
  const novas = fase.estrelas
    .map((_, indice) => indice)
    .filter((indice) => !estado.coletadas.includes(indice) && distancia(estado.posicao, fase.estrelas[indice]) <= RAIO_COLETA + FOLGA);
  if (novas.length === 0) return estado;
  const coletadas = [...estado.coletadas, ...novas];
  if (coletadas.length >= fase.estrelas.length) {
    return {
      ...estado,
      coletadas,
      situacao: "concluida",
      destino: null,
      direcao: null,
      andando: false,
      aviso: "Você recolheu as cinco estrelas!",
    };
  }
  return { ...estado, coletadas, aviso: avisoDaColeta(fase, coletadas.length) };
}

function subpasso(estado: EstadoEstrelas, fase: FaseEstrelas, dt: number, reduzido: boolean): EstadoEstrelas {
  const tempo = estado.tempo + dt;
  const cercas = cercasFechadas(fase, estado.coletadas.length);
  const obstaculos: Obstaculo[] = [...pedrasEm(fase, tempo, reduzido), ...cercas];
  const posicao = empurrar(estado.posicao, fase, tempo, reduzido);
  let { destino, travada, aviso, olhar } = estado;
  let rumo: Ponto | null = estado.direcao;
  let alcance = VELOCIDADE * dt;
  if (!rumo && destino) {
    const falta = distancia(posicao, destino);
    if (falta > FOLGA) {
      rumo = [((destino[0] - posicao[0]) * ASPECTO) / falta, (destino[1] - posicao[1]) / falta];
      alcance = Math.min(alcance, falta);
    }
  }
  let nova = posicao;
  let andando = false;
  if (rumo) {
    nova = mover(posicao, [(rumo[0] * alcance) / ASPECTO, rumo[1] * alcance], obstaculos);
    const andou = distancia(posicao, nova);
    andando = andou > alcance * 0.1;
    if (Math.abs(nova[0] - posicao[0]) * ASPECTO > alcance * 0.05) olhar = nova[0] > posicao[0] ? 1 : -1;
    if (destino && !estado.direcao) {
      if (distancia(nova, destino) < 1e-6) {
        destino = null;
        travada = 0;
      } else if (!andando) {
        travada += dt;
        if (travada >= TRAVADA_MAXIMA) {
          destino = null;
          travada = 0;
          const naCerca = cercas.some((trecho) => distanciaAoTrecho(nova, trecho) < RAIO_CERCA + RAIO_RAPOSA + 0.01);
          aviso = passagemNoRumo(nova, rumo, fase, estado.coletadas.length) ? AVISO_PASSAGEM : naCerca ? AVISO_CERCA : AVISO_PEDRA;
        }
      } else if (!fase.cercas || andou > ANDOU_DE_VERDADE) {
        // Encostada na cerca, um resto de quadro ainda anda um fio: isso não zera a espera do aviso (14v).
        travada = 0;
      }
    } else if (estado.direcao && !andando && passagemNoRumo(nova, rumo, fase, estado.coletadas.length)) {
      aviso = AVISO_PASSAGEM;
    }
  }
  return recolher({ ...estado, tempo, posicao: nova, destino, travada, aviso, olhar, andando }, fase);
}

export function avancarEstrelas(
  estado: EstadoEstrelas,
  fase: FaseEstrelas,
  segundos: number,
  reduzido: boolean,
): EstadoEstrelas {
  if (estado.situacao !== "jogando" || segundos <= 0) return estado;
  let atual = estado;
  let resto = segundos;
  while (resto > FOLGA && atual.situacao === "jogando") {
    const dt = Math.min(SUBPASSO, resto);
    resto -= dt;
    atual = subpasso(atual, fase, dt, reduzido);
  }
  return atual;
}

/**
 * Formato do campo na tela (V2-PALCO, PAL-11): em pé, x e y da fase aparecem trocados, e as
 * palavras de direção seguem a tela.
 */
export type FormatoCampo = "paisagem" | "retrato";

/** Onde fica o ponto em relação à raposa, em palavras, como aparece na tela. */
export function direcaoEmPalavras(de: Ponto, para: Ponto, formato: FormatoCampo = "paisagem") {
  const [fx, fy] = [(para[0] - de[0]) * ASPECTO, para[1] - de[1]];
  const [dx, dy] = formato === "retrato" ? [fy, fx] : [fx, fy];
  const partes = [
    Math.abs(dy) > 0.08 ? (dy < 0 ? "acima" : "abaixo") : null,
    Math.abs(dx) > 0.08 ? (dx > 0 ? "à direita" : "à esquerda") : null,
  ].filter(Boolean);
  return partes.length ? partes.join(" e ") : "bem perto";
}

/** Lado da casa da busca de caminho, em alturas da área: cabe no vão livre das amostras com cercas. */
const CASA = 0.02;

/** Casas livres de cada fase, por paridade das estrelas recolhidas: só mudam com as passagens. */
const casasLivres = new WeakMap<FaseEstrelas, boolean[][]>();

/**
 * Caminhos a partir de `origem` com as passagens no estado atual, por casas livres de 8 vizinhos.
 * Sai da casa livre mais perto da origem. `ate` devolve o comprimento e os pontos, ou `null` sem caminho.
 */
export function caminhosNaCena(fase: FaseEstrelas, coletadas: number, origem: Ponto) {
  const colunas = Math.round(ASPECTO / CASA) + 1;
  const linhas = Math.round(1 / CASA) + 1;
  const pontoDe = (casa: number): Ponto => [((casa % colunas) * CASA) / ASPECTO, Math.floor(casa / colunas) * CASA];
  const guardadas = casasLivres.get(fase) ?? [];
  casasLivres.set(fase, guardadas);
  const obstaculos: Obstaculo[] = [...fase.pedras, ...cercasFechadas(fase, coletadas)];
  const livre = (guardadas[coletadas % 2] ??= Array.from({ length: colunas * linhas }, (_, casa) => {
    const ponto = pontoDe(casa);
    return dentroDaArea(ponto) && !obstaculos.some((obstaculo) => sobrepoe(ponto, maisPertoDe(ponto, obstaculo)));
  }));
  const custo = new Float64Array(livre.length).fill(Infinity);
  const anterior = new Int32Array(livre.length).fill(-1);
  let inicio = -1;
  livre.forEach((ok, casa) => {
    if (ok && (inicio < 0 || distancia(pontoDe(casa), origem) < distancia(pontoDe(inicio), origem))) inicio = casa;
  });
  // Fila por faixas de custo (largura de meia casa): basta para ordenar passos de 1 e raiz de 2 casas.
  const faixas: number[][] = [];
  const inserir = (casa: number, valor: number) => {
    custo[casa] = valor;
    (faixas[Math.floor((valor / CASA) * 2)] ??= []).push(casa);
  };
  if (inicio >= 0) inserir(inicio, distancia(pontoDe(inicio), origem));
  for (let faixa = 0; faixa < faixas.length; faixa += 1) {
    for (const casa of faixas[faixa] ?? []) {
      if (Math.floor((custo[casa] / CASA) * 2) < faixa) continue;
      const [i, j] = [casa % colunas, Math.floor(casa / colunas)];
      for (let dj = -1; dj <= 1; dj += 1) {
        for (let di = -1; di <= 1; di += 1) {
          const [ni, nj] = [i + di, j + dj];
          const vizinha = nj * colunas + ni;
          if ((!di && !dj) || ni < 0 || nj < 0 || ni >= colunas || nj >= linhas || !livre[vizinha]) continue;
          if (di && dj && (!livre[j * colunas + ni] || !livre[nj * colunas + i])) continue;
          const valor = custo[casa] + CASA * Math.hypot(di, dj);
          if (valor < custo[vizinha] - FOLGA) {
            anterior[vizinha] = casa;
            inserir(vizinha, valor);
          }
        }
      }
    }
  }
  return {
    ate(destino: Ponto): { comprimento: number; pontos: Ponto[] } | null {
      let fim = -1;
      livre.forEach((_, casa) => {
        if (custo[casa] < Infinity && distancia(pontoDe(casa), destino) <= RAIO_COLETA && (fim < 0 || custo[casa] < custo[fim])) fim = casa;
      });
      if (fim < 0) return null;
      const pontos: Ponto[] = [];
      for (let casa = fim; casa >= 0; casa = anterior[casa]) pontos.unshift(pontoDe(casa));
      return { comprimento: custo[fim], pontos };
    },
  };
}

/** Com cercas, a linha reta engana: vale a estrela de caminho mais curto no estado atual das passagens. */
function estrelaPeloCaminho(estado: EstadoEstrelas, fase: FaseEstrelas) {
  const caminhos = caminhosNaCena(fase, estado.coletadas.length, estado.posicao);
  const opcoes = fase.estrelas.flatMap((estrela, indice) => {
    const caminho = estado.coletadas.includes(indice) ? null : caminhos.ate(estrela);
    return caminho ? [{ indice, comprimento: caminho.comprimento }] : [];
  });
  return opcoes.sort((a, b) => a.comprimento - b.comprimento)[0]?.indice ?? null;
}

function estrelaMaisPerto(estado: EstadoEstrelas, fase: FaseEstrelas) {
  let melhor: number | null = null;
  fase.estrelas.forEach((estrela, indice) => {
    if (estado.coletadas.includes(indice)) return;
    if (melhor === null || distancia(estado.posicao, estrela) < distancia(estado.posicao, fase.estrelas[melhor])) {
      melhor = indice;
    }
  });
  return melhor;
}

/**
 * RAP-03: dica 1 orienta a contornar as pedras e observar o caminho; dica 2 indica a estrela
 * disponível mais perto (a régua prova que todas são alcançáveis no cenário).
 */
export function dicaEstrelas(
  estado: EstadoEstrelas,
  fase: FaseEstrelas,
  nivel: number,
  formato: FormatoCampo = "paisagem",
): DicaEstrelas | null {
  if (estado.situacao === "concluida") return null;
  const comCercas = Boolean(fase.cercas?.length);
  const regra = regraDasPassagens(fase);
  const estrela = comCercas ? estrelaPeloCaminho(estado, fase) : estrelaMaisPerto(estado, fase);
  if (estrela === null) return null;
  if (nivel <= 1 && regra) {
    return { texto: `${regra} Compare a ordem das estrelas antes de andar.`, estrela: null };
  }
  if (nivel <= 1) {
    const temPedras = fase.pedras.length > 0 || fase.pedraMovel != null;
    return {
      texto: temPedras
        ? "Observe o caminho até cada estrela e contorne as pedras pela borda."
        : "Observe onde estão as estrelas e escolha um caminho que passe por todas.",
      estrela: null,
    };
  }
  return {
    texto: `Vá até a estrela ${direcaoEmPalavras(estado.posicao, fase.estrelas[estrela], formato)} da raposa. Ela está marcada na cena.`,
    estrela,
  };
}

/** Resumo para o leitor de tela: contagem e a estrela mais perto. */
export function descreverCena(estado: EstadoEstrelas, fase: FaseEstrelas, formato: FormatoCampo = "paisagem") {
  const contagem = `Estrelas: ${estado.coletadas.length} de ${fase.estrelas.length}.`;
  const estrela = fase.cercas ? estrelaPeloCaminho(estado, fase) : estrelaMaisPerto(estado, fase);
  if (estrela === null) return contagem;
  const passagens = (fase.cercas ?? [])
    .filter((cerca) => passagemAberta(cerca, estado.coletadas.length))
    .map(({ trecho: [x1, y1, x2, y2] }) => direcaoEmPalavras(estado.posicao, [(x1 + x2) / 2, (y1 + y2) / 2], formato));
  const abertas = passagens.length ? ` Passagem aberta: ${passagens.join("; ")}.` : "";
  return `${contagem} Estrela mais perto: ${direcaoEmPalavras(estado.posicao, fase.estrelas[estrela], formato)}.${abertas}`;
}
