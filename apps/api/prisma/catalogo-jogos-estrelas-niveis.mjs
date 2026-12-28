/**
 * Trilha das Estrelas — cenários com pedras dos quatro níveis (PILOTO-01, ticket 03; M03 §18,
 * PIL-P03-01/04). Substitui o deslocamento de fase com teto: cada nível tem 15 fases × 2 cenários
 * próprios, sem repetir percurso de outra fase ou nível. As fases 1 e 2 do Fácil (clareira sem pedras)
 * continuam escritas no catálogo; daqui saem as fases 3–15 do Fácil e todas as de Médio, Difícil e Expert.
 *
 * Como cada cenário nasce (determinístico: a mesma semente dá sempre o mesmo cenário):
 * - raposa e cinco estrelas espalhadas, com o menor percurso de coleta no comprimento-alvo da fase e
 *   folga sobre a segunda melhor ordem, para a ordem planejada não virar empate;
 * - cada pedra fixa fica no meio de um dos trechos mais longos desse percurso: obriga desvio real
 *   (nenhuma é decorativa) e deixa escolher por qual lado contornar;
 * - a pedra que rola corta um trecho em pé do percurso, longe da largada, das estrelas e das pedras.
 *
 * A dificuldade cresce fase a fase e entre níveis na mesma fase: mais desvios obrigatórios, mais pedras,
 * pedras maiores (desvio maior) e percurso mais longo; o alcance da pedra que rola segue o do Fácil (14 a 26).
 * Ticket 14a: cada cenário cumpre o piso de desvios obrigatórios (DESVIOS) — em qualquer ordem de coleta,
 * esse número de trechos retos bate de frente numa pedra; a raposa não contorna sozinha, então tocar
 * direto em cada estrela não resolve.
 * Ticket 14k: as fases 3–5 do Fácil têm uma pedra só e crescem pela ordem de coleta (INICIO_FACIL).
 * A busca leva dezenas de segundos; por isso o catálogo lê a saída congelada em
 * `catalogo-jogos-estrelas-niveis-dados.mjs`, regravada por `npm run estrelas:gerar -w @pef/api`.
 * Mudar o gerador sem regravar os dados reprova `regua-niveis.test.mjs` (dados iguais ao gerador).
 * Régua: npm run regua:niveis -w @pef/api -- --jogo trilha-estrelas
 */

// atalho: medidas repetidas de MEDIDAS_ESTRELAS e da grade de lib-regua-jogos.mjs (prisma não importa
// scripts); se a régua mudar raio da raposa, folga ou célula, ajustar aqui — a régua estrita acusa.
const ASPECTO = 4 / 3;
const TOTAL_ESTRELAS = 5;
/** Teto de candidatos por cenário; esgotado, a importação falha com a semente (perfil apertado demais). */
const MAX_TENTATIVAS = 2_000_000;
/** Distância na área 4:3, em alturas (x vale 4/3), como na régua e na simulação da web. */
const metrica = (a, b) => Math.hypot((b[0] - a[0]) * ASPECTO, b[1] - a[1]);
/**
 * Comprimento do trecho livre na grade de 8 vizinhos da régua (distância octil): é o que a régua mede,
 * e difere da reta em até 8%, o bastante para trocar a melhor ordem de coleta.
 */
const octil = (a, b) => {
  const [dx, dy] = [Math.abs(b[0] - a[0]) * ASPECTO, Math.abs(b[1] - a[1])];
  return Math.max(dx, dy) + (Math.SQRT2 - 1) * Math.min(dx, dy);
};
const duas = (v) => Math.round(v * 100) / 100;
const tres = (v) => Math.round(v * 1000) / 1000;

/** Folgas, em alturas da área. */
const FOLGA = {
  /** Entre dois pontos (raposa e estrelas). */
  pontos: 0.18,
  /** Segunda melhor ordem de coleta pelo menos isso mais longa que a melhor. */
  ordem: 0.1,
  /** A mesma folga depois de somar os desvios das pedras (a estimativa não vê a grade da régua). */
  ordemComPedras: 0.04,
  /** Janela em torno do comprimento-alvo do percurso. */
  alvo: 0.025,
  /** Além do raio: pedra fixa até a largada e até as estrelas. */
  largada: 0.1,
  estrela: 0.07,
  /** Além dos dois raios: entre pedras fixas, para sobrar passagem (a raposa precisa de 0,10). */
  entrePedras: 0.12,
  /** Além do raio: pedra fixa até os trechos do percurso que não são o dela (a raposa ocupa 0,05). */
  outroTrecho: 0.06,
  /** Sobra da pedra além da meia faixa de caminhos iguais da grade. */
  faixa: 0.02,
  /** Além do raio da pedra que rola: até largada e estrelas (a régua pede 0,04); até pedras fixas. */
  trechoPonto: 0.05,
  trechoPedra: 0.01,
};

/** Pedra que rola nas fases 11–15 (alcance igual ao do Fácil já homologado). */
const ALCANCE_MOVEL = [0.14, 0.18, 0.22, 0.24, 0.26];
const VELOCIDADE_MOVEL = [1.15, 1.18, 1.2, 1.22, 1.24];
const RAIO_MOVEL = 0.045;

/**
 * Pedras fixas por nível nas trilhas de fases 1–5, 6–10 e 11–15. No Fácil, as fases 1 e 2 ficam escritas no
 * catálogo, as 3–5 seguem INICIO_FACIL (o 0 não é usado) e as 6 e 7 seguem os títulos (uma e duas pedras).
 */
const PEDRAS_FIXAS = {
  facil: [0, 3, 3],
  medio: [2, 3, 3],
  dificil: [3, 4, 4],
  expert: [4, 5, 5],
};
const NIVEIS = Object.keys(PEDRAS_FIXAS);

/**
 * Piso de desvios obrigatórios por nível nas trilhas de fases 1–5, 6–10 e 11–15 (ticket 14a, PIL-P03-10).
 * No Fácil, as fases 1 e 2 são a clareira sem pedras da RAP-04 e as 3–5 seguem INICIO_FACIL (o 0 não é usado); o
 * desvio fica em um e o crescimento vem da ordem de coleta (3–5), de pedras, contorno e pedra que rola. Médio começa com um e o Expert com três; o teto
 * prático é o número de pedras da faixa (Expert 11–15 com quatro não fecha no gerador).
 */
const DESVIOS = {
  facil: [0, 1, 1],
  medio: [1, 2, 2],
  dificil: [2, 2, 3],
  expert: [3, 3, 3],
};

/**
 * Início do Fácil com desvio (ticket 14k; RAP-04, GOV-JOG-19-02): uma pedra, um desvio na melhor ordem. O que
 * cresce é o peso da ordem de coleta — `ordens`: em quantas das 120 basta um desvio; `media`: desvios por ordem.
 * - Fase 3: a pedra fica entre a largada e todas as estrelas; um desvio na saída e qualquer ordem serve.
 * - Fase 4: a pedra separa uma estrela das outras; buscá-la primeiro ou por último custa um desvio, no meio custa dois.
 * - Fase 5: a pedra separa dois grupos de estrelas; convém terminar um lado antes de atravessar.
 * `variantes`: semente e comprimento-alvo de cada uma, escolhidos entre os cenários do perfil para as duas não
 * parecerem espelho uma da outra, para o contorno ficar abaixo do da fase 6 e para só tocar nas estrelas não
 * concluir, nem trocando de estrela parada na pedra ou no meio do trajeto
 * (estrelas-desvio-catalogo.test.mjs confere na simulação do jogo).
 */
const INICIO_FACIL = {
  3: { raio: 0.048, ordens: 120, media: 1, variantes: [{ semente: 18870977, alvo: 1.98 }, { semente: 18332485, alvo: 1.95 }] },
  4: { raio: 0.053, ordens: 48, media: 1.6, variantes: [{ semente: 7348832, alvo: 2.06 }, { semente: 5155269, alvo: 2.06 }] },
  5: { raio: 0.058, ordens: 24, media: 2.4, variantes: [{ semente: 3524121299, alvo: 2.13 }, { semente: 3254004209, alvo: 2.04 }] },
};
/** Passagem ampla no início do Fácil: da pedra a cada borda cabem duas raposas lado a lado. */
const PASSAGEM_INICIO = 0.16;

/**
 * Mesma regra da régua (lib-regua-jogos.mjs, desviosEstrelas): trecho até o raio de coleta, 80% do bloqueio.
 * atalho: cópia (prisma não importa scripts); a régua estrita e estrelas-desvio-catalogo.test.mjs acusam divergência.
 */
const FRENTE_PEDRA = 0.8;
const RAIO_COLETA = 0.075;
const RAIO_RAPOSA = 0.04;
function trechoBloqueado(a, b, pedras) {
  const total = metrica(a, b);
  const fim = total > RAIO_COLETA
    ? [b[0] - ((b[0] - a[0]) * RAIO_COLETA) / total, b[1] - ((b[1] - a[1]) * RAIO_COLETA) / total]
    : a;
  return pedras.some(([x, y, r]) => aoSegmento([x, y], a, fim) < FRENTE_PEDRA * (r + RAIO_RAPOSA));
}

/** Em cada uma das 120 ordens de coleta, quantos trechos retos batem numa pedra. */
function desviosPorOrdem(raposa, estrelas, pedras) {
  const pontos = [raposa, ...estrelas];
  const bloqueado = pontos.map((a, i) => pontos.map((b, j) => (i !== j && trechoBloqueado(a, b, pedras) ? 1 : 0)));
  return ORDENS.map((ordem) => {
    let total = 0;
    let atual = 0;
    for (const k of ordem) {
      total += bloqueado[atual][k + 1];
      atual = k + 1;
    }
    return total;
  });
}

/** Desvios obrigatórios: os da ordem de coleta mais favorável. */
const desviosMinimos = (raposa, estrelas, pedras) => Math.min(...desviosPorOrdem(raposa, estrelas, pedras));

/** Início do Fácil: a pedra deixa passagem ampla e a ordem de coleta pesa exatamente o que a fase pede. */
function cumpreInicio(raposa, estrelas, pedras, { ordens, media }) {
  const folgada = pedras.every(([x, y, r]) =>
    Math.min(x * ASPECTO, (1 - x) * ASPECTO, y, 1 - y) >= r + PASSAGEM_INICIO);
  if (!folgada) return false;
  const totais = desviosPorOrdem(raposa, estrelas, pedras);
  const soma = totais.reduce((a, b) => a + b, 0);
  return totais.filter((t) => t === 1).length === ordens && soma === Math.round(media * totais.length);
}

/** Sorteador determinístico (mulberry32). */
function sorteador(semente) {
  let t = semente >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const permutar = (resto) =>
  resto.length === 0
    ? [[]]
    : resto.flatMap((x, i) => permutar([...resto.slice(0, i), ...resto.slice(i + 1)]).map((p) => [x, ...p]));
const ORDENS = permutar([0, 1, 2, 3, 4]);

/**
 * As duas menores ordens de coleta a partir da raposa, pela matriz `d` de comprimentos entre os
 * pontos (índice 0 = raposa, 1–5 = estrelas).
 */
function duasMelhoresOrdens(d) {
  let melhor = { total: Infinity, ordem: null };
  let segunda = Infinity;
  for (const ordem of ORDENS) {
    let total = 0;
    let atual = 0;
    for (const k of ordem) {
      total += d[atual][k + 1];
      atual = k + 1;
    }
    if (total < melhor.total) {
      segunda = melhor.total;
      melhor = { total, ordem };
    } else if (total < segunda) segunda = total;
  }
  return { ...melhor, segunda };
}

/** Distância do ponto ao trecho horizontal percorrido pela pedra que rola. */
const aoTrecho = (p, { centro, y, alcance }) =>
  metrica(p, [Math.min(Math.max(p[0], centro - alcance), centro + alcance), y]);

/** Distância do ponto ao trecho de reta entre `a` e `b`. */
function aoSegmento(p, a, b) {
  const [ax, ay, bx, by, px, py] = [a[0] * ASPECTO, a[1], b[0] * ASPECTO, b[1], p[0] * ASPECTO, p[1]];
  const comprimento2 = (bx - ax) ** 2 + (by - ay) ** 2;
  const t = Math.min(1, Math.max(0, ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / comprimento2));
  return Math.hypot(px - (ax + t * (bx - ax)), py - (ay + t * (by - ay)));
}

/** Raio que a raposa não atravessa em volta da pedra: o dela mais a folga da régua. */
const BLOQUEIO = 0.05;

/**
 * Quanto a pedra alonga o trecho reto de `a` a `b`: tangentes e arco em volta do círculo de bloqueio
 * (0 se o trecho não encosta nele); serve para manter a ordem planejada.
 * atalho: estimativa contínua, uma pedra por vez, sem a grade da régua; o teste de relevância das pedras
 * (regua-niveis.test.mjs) confere na régua; evoluir se um perfil novo reprovar lá.
 */
function desvio(a, b, [x, y, r]) {
  const raio = r + BLOQUEIO;
  const c = [x, y];
  if (aoSegmento(c, a, b) >= raio) return 0;
  const [da, db] = [metrica(a, c), metrica(b, c)];
  if (da <= raio || db <= raio) return Infinity;
  const [ax, ay, bx, by] = [(a[0] - x) * ASPECTO, a[1] - y, (b[0] - x) * ASPECTO, b[1] - y];
  const angulo = Math.acos(Math.min(1, Math.max(-1, (ax * bx + ay * by) / (da * db))));
  const arco = Math.max(0, angulo - Math.acos(raio / da) - Math.acos(raio / db));
  return Math.sqrt(da * da - raio * raio) + Math.sqrt(db * db - raio * raio) + raio * arco - metrica(a, b);
}

/**
 * Na grade de 8 vizinhos, os caminhos de menor comprimento entre `a` e `b` formam uma faixa (passos
 * retos e diagonais em qualquer ordem) de largura `min(menor, maior - menor)` no meio do trecho. A pedra
 * no meio só pesa na régua se cobrir a faixa inteira; senão a régua contorna sem custo, embora na tela
 * a raposa ande em linha reta e desvie.
 */
function cobreAFaixa([a, b], [, , r]) {
  const [dx, dy] = [Math.abs(b[0] - a[0]) * ASPECTO, Math.abs(b[1] - a[1])];
  const largura = Math.min(Math.min(dx, dy), Math.max(dx, dy) - Math.min(dx, dy));
  return largura / 2 <= r + BLOQUEIO - FOLGA.faixa;
}

/**
 * Cada pedra cabe longe da largada, das estrelas e das outras pedras, e só corta o próprio trecho:
 * sem ela, aquele trecho fica reto (senão outra pedra faria o mesmo desvio e ela seria decorativa).
 */
function pedrasCabem(pedras, outrosTrechos, raposa, estrelas) {
  return pedras.every(([x, y, r], i) =>
    metrica(raposa, [x, y]) >= r + FOLGA.largada
    && estrelas.every((e) => metrica(e, [x, y]) >= r + FOLGA.estrela)
    && pedras.every(([ox, oy, or], o) => o === i || metrica([x, y], [ox, oy]) >= r + or + FOLGA.entrePedras)
    && outrosTrechos[i].every(([a, b]) => aoSegmento([x, y], a, b) >= r + FOLGA.outroTrecho));
}

/** Pedra que rola atravessando um trecho em pé do percurso; `null` se nenhum lugar couber. */
function posicionarMovel(caminho, pedras, { alcance, velocidade }) {
  const trechos = caminho
    .slice(1)
    .map((b, i) => [caminho[i], b])
    .filter(([a, b]) => Math.abs(b[1] - a[1]) >= 0.2)
    .sort(([a1, b1], [a2, b2]) => Math.abs(b2[1] - a2[1]) - Math.abs(b1[1] - a1[1]));
  for (const [a, b] of trechos) {
    for (const t of [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8]) {
      const x = a[0] + t * (b[0] - a[0]);
      const y = duas(a[1] + t * (b[1] - a[1]));
      const centro = duas(Math.min(Math.max(x, alcance + 0.02), 0.98 - alcance));
      const movel = { centro, y, alcance, raio: RAIO_MOVEL, velocidade };
      if (x < centro - alcance || x > centro + alcance) continue;
      if (y < RAIO_MOVEL + 0.05 || y > 0.95 - RAIO_MOVEL) continue;
      if (caminho.some((p) => aoTrecho(p, movel) < RAIO_MOVEL + FOLGA.trechoPonto)) continue;
      if (pedras.some(([px, py, pr]) => aoTrecho([px, py], movel) < pr + RAIO_MOVEL + FOLGA.trechoPedra)) continue;
      return movel;
    }
  }
  return null;
}

/**
 * Primeiro cenário da sequência da semente que cumpre o perfil: `fixas` pedras de raio `raio`,
 * menor percurso de coleta a até `FOLGA.alvo` de `alvo`, ao menos `desvios` desvios obrigatórios e, se
 * houver, a pedra que rola `movel` e o peso da ordem do `inicio` do Fácil.
 */
function gerarCenario({ semente, fixas, raio, alvo, movel, desvios, inicio }) {
  const sortear = sorteador(semente);
  const ponto = () => [duas(0.08 + 0.84 * sortear()), duas(0.1 + 0.8 * sortear())];
  for (let tentativa = 0; tentativa < MAX_TENTATIVAS; tentativa += 1) {
    const raposa = ponto();
    const estrelas = Array.from({ length: TOTAL_ESTRELAS }, ponto);
    const todos = [raposa, ...estrelas];
    if (todos.some((p, i) => todos.some((q, j) => j < i && metrica(p, q) < FOLGA.pontos))) continue;
    const retas = todos.map((a) => todos.map((b) => octil(a, b)));
    const { total, ordem, segunda } = duasMelhoresOrdens(retas);
    if (Math.abs(total - alvo) > FOLGA.alvo || segunda - total < FOLGA.ordem) continue;
    const caminho = [raposa, ...ordem.map((k) => estrelas[k])];
    const trechos = caminho.slice(1).map((b, i) => [caminho[i], b]);
    const comPedra = [...trechos].sort(([a1, b1], [a2, b2]) => metrica(a2, b2) - metrica(a1, b1)).slice(0, fixas);
    const pedras = comPedra.map(([a, b]) => [duas((a[0] + b[0]) / 2), duas((a[1] + b[1]) / 2), tres(raio)]);
    const outrosTrechos = comPedra.map((proprio) => trechos.filter((trecho) => trecho !== proprio));
    if (!pedrasCabem(pedras, outrosTrechos, raposa, estrelas)) continue;
    if (!pedras.every((pedra, i) => cobreAFaixa(comPedra[i], pedra))) continue;
    // Com os desvios das pedras, a ordem planejada continua a melhor, com folga: assim nenhuma pedra
    // fica fora do caminho por a criança poder coletar em outra ordem.
    const comDesvios = todos.map((a, i) => todos.map((b, j) => retas[i][j] + pedras.reduce((s, p) => s + desvio(a, b, p), 0)));
    const desviada = duasMelhoresOrdens(comDesvios);
    if (desviada.ordem.join() !== ordem.join() || desviada.segunda - desviada.total < FOLGA.ordemComPedras) continue;
    if (desviosMinimos(raposa, estrelas, pedras) < desvios) continue;
    if (inicio && !cumpreInicio(raposa, estrelas, pedras, inicio)) continue;
    const pedraMovel = movel ? posicionarMovel(caminho, pedras, movel) : null;
    if (movel && !pedraMovel) continue;
    return { raposa, estrelas, pedras, ...(pedraMovel ? { pedraMovel } : {}) };
  }
  throw new Error(`Trilha das Estrelas: semente ${semente} sem cenário no perfil`);
}

/** Pedras fixas da fase no nível (Fácil 6 e 7: uma e duas, como dizem os títulos). */
function fixasDe(nivel, numero) {
  if (nivel === "facil" && numero === 6) return 1;
  if (nivel === "facil" && numero === 7) return 2;
  return PEDRAS_FIXAS[nivel][Math.floor((numero - 1) / 5)];
}

/**
 * Perfil da fase: a posição na trilha (0–4) alonga o percurso e aumenta as pedras; cada nível acima
 * soma comprimento e raio; cada trilha soma um pouco de comprimento.
 */
function perfil(nivel, numero, variante) {
  const inicio = nivel === "facil" ? INICIO_FACIL[numero] : undefined;
  if (inicio) return { ...inicio.variantes[variante - 1], fixas: 1, desvios: 1, raio: inicio.raio, movel: null, inicio };
  const n = NIVEIS.indexOf(nivel);
  const trilha = Math.floor((numero - 1) / 5);
  const posicao = (numero - 1) % 5;
  return {
    semente: 1000 * (n + 1) + 10 * numero + variante,
    fixas: fixasDe(nivel, numero),
    desvios: DESVIOS[nivel][trilha],
    raio: 0.048 + 0.005 * posicao + 0.006 * n,
    alvo: 1.6 + 0.12 * posicao + 0.05 * trilha + 0.1 * n,
    movel: trilha === 2 ? { alcance: ALCANCE_MOVEL[posicao], velocidade: VELOCIDADE_MOVEL[posicao] } : null,
  };
}

/** Até RESERVAS sementes de reserva (determinísticas), além da original, quando a semente da fase não cumpre o perfil. */
const RESERVAS = 8;

function gerarComReserva(perfilDaFase) {
  for (let reserva = 0; ; reserva += 1) {
    try {
      return gerarCenario({ ...perfilDaFase, semente: perfilDaFase.semente + 100_000 * reserva });
    } catch (erro) {
      if (reserva >= RESERVAS) throw erro;
    }
  }
}

/** Configuração `{ cenarios }` da fase no nível, com duas variantes. */
export function configuracaoGerada(nivel, numero) {
  return { cenarios: [1, 2].map((variante) => gerarComReserva(perfil(nivel, numero, variante))) };
}

/**
 * Todos os cenários gerados, no formato dos dados congelados: `{ nivel: [fase 1, …, fase 15] }`, cada
 * fase com as duas variantes. Fácil 1 e 2 ficam escritas no catálogo e saem como `null`.
 */
export function gerarCenariosPorNivel() {
  return Object.fromEntries(NIVEIS.map((nivel) => [
    nivel,
    Array.from({ length: 15 }, (_, i) => (nivel === "facil" && i < 2 ? null : configuracaoGerada(nivel, i + 1).cenarios)),
  ]));
}
