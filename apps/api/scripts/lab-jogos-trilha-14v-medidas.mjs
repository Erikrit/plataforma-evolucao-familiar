/**
 * PILOTO-01 / 14v — medidas da Trilha das Estrelas com passagem por estrela, na simulação real da web.
 * Ficha: docs/esteira/tickets/piloto-01/jogos/trilha-estrelas.md. Tempo em segundos ativos da partida.
 *
 * Tocadores: o que anda bem segue o caminho mais curto, um toque por curva, e gasta TOQUE_SEGUNDOS para dar
 * cada toque (hipótese; o sorteio da ordem e a melhor ordem usam o mesmo valor). Os que só tocam em estrelas
 * nunca tocam no chão.
 */
import { fonteApi, fonteWeb } from "./lib-fonte-api.mjs";

const sim = fonteWeb("componentes/desenvolvimento/jogos/estrelas/simulacao-estrelas");
const { avaliarTentativa } = fonteApi("desenvolvimento/jogos/regras-tempo");
const { ASPECTO, RAIO_CERCA, RAIO_RAPOSA } = sim;

export const TOQUE_SEGUNDOS = 0.4;
const QUADRO = 1 / 60;
const distancia = (a, b) => Math.hypot((b[0] - a[0]) * ASPECTO, b[1] - a[1]);

/** Maior trecho reto livre a partir do primeiro ponto: vira um toque só. */
function proximoToque(cena, coletadas, de, pontos) {
  const cercas = sim.cercasFechadas(cena, coletadas);
  const livre = (ate) => {
    const passos = Math.ceil(distancia(de, ate) / 0.01);
    for (let k = 1; k <= passos; k += 1) {
      const p = [de[0] + ((ate[0] - de[0]) * k) / passos, de[1] + ((ate[1] - de[1]) * k) / passos];
      if (cercas.some((trecho) => sim.distanciaAoTrecho(p, trecho) < RAIO_CERCA + RAIO_RAPOSA - 1e-6)) return false;
      if (cena.pedras.some(([x, y, r]) => distancia(p, [x, y]) < r + RAIO_RAPOSA - 1e-6)) return false;
    }
    return true;
  };
  for (let k = pontos.length - 1; k > 0; k -= 1) if (livre(pontos[k])) return pontos[k];
  return pontos[Math.min(1, pontos.length - 1)];
}

/** Vai até a estrela `alvo`; recalcula se outra estrela for recolhida no caminho. `null` se não houver caminho. */
function irAte(cena, partida, alvo) {
  let { estado, toques } = partida;
  while (!estado.coletadas.includes(alvo)) {
    const caminho = sim.caminhosNaCena(cena, estado.coletadas.length, estado.posicao).ate(cena.estrelas[alvo]);
    if (!caminho) return null;
    const antes = estado.coletadas.length;
    let pontos = caminho.pontos;
    while (estado.coletadas.length === antes) {
      // O último toque é na própria estrela, como a criança faz.
      const ponto = proximoToque(cena, antes, estado.posicao, [...pontos, cena.estrelas[alvo]]);
      const onde = pontos.indexOf(ponto);
      estado = sim.tocarEstrelas(estado, cena, ponto);
      toques += 1;
      if (toques > 400) return null;
      while (estado.destino && estado.coletadas.length === antes) estado = sim.avancarEstrelas(estado, cena, QUADRO, false);
      pontos = onde >= 0 ? pontos.slice(onde) : pontos;
      if (onde < 0 && estado.coletadas.length === antes) return null;
    }
  }
  return { estado, toques };
}

const tempoDaPartida = ({ estado, toques }) => estado.tempo + toques * TOQUE_SEGUNDOS;

/**
 * As 120 ordens, jogadas de verdade. `presos` lista as situações sem caminho até nenhuma estrela que falta;
 * `semCaminho`, os trechos cuja estrela seguinte estava fora de alcance (outra estava).
 */
export function jogarOrdens(cena) {
  const ordens = [];
  const presos = [];
  let semCaminho = 0;
  // Mesma posição, mesmas estrelas recolhidas e mesmo alvo dão o mesmo trecho: guarda só o que ele acrescenta.
  const trechosFeitos = new Map();
  const irAteUmaVez = (partida, alvo) => {
    const { estado, toques } = partida;
    const chave = [...estado.posicao.map((v) => v.toFixed(9)), [...estado.coletadas].sort().join(""), alvo].join("|");
    if (!trechosFeitos.has(chave)) trechosFeitos.set(chave, irAte(cena, { estado: { ...estado, tempo: 0 }, toques: 0 }, alvo));
    const trecho = trechosFeitos.get(chave);
    return trecho && { estado: { ...trecho.estado, tempo: estado.tempo + trecho.estado.tempo }, toques: toques + trecho.toques };
  };
  const seguir = (partida, ordem, trechos) => {
    if (ordem.length === cena.estrelas.length) {
      ordens.push({ ordem, trechos, andando: partida.estado.tempo, toques: partida.toques, concluiu: partida.estado.situacao === "concluida", recolhidas: partida.estado.coletadas.join("") });
      return;
    }
    let abertas = 0;
    cena.estrelas.forEach((_, alvo) => {
      if (ordem.includes(alvo)) return;
      const chegada = irAteUmaVez(partida, alvo);
      if (!chegada) { semCaminho += 1; return; }
      abertas += 1;
      seguir(chegada, [...ordem, alvo], [...trechos, tempoDaPartida(chegada)]);
    });
    if (abertas === 0) presos.push(ordem);
  };
  seguir({ estado: sim.iniciarEstrelas(sim.criarPartidaEstrelas(cena)), toques: 0 }, [], []);
  return { ordens, presos, semCaminho };
}

/**
 * Prova direta de que ninguém fica preso, sem depender da ordem: a passagem só muda numa coleta, e a coleta só
 * acontece junto de uma estrela. Se da largada e de cada estrela, nos dois estados das passagens, há caminho até
 * todas as outras, qualquer ordem real tem por onde seguir. Devolve os trechos sem caminho.
 */
export function trechosSemCaminho(cena) {
  const origens = [cena.raposa, ...cena.estrelas];
  return [0, 1].flatMap((paridade) => origens.flatMap((origem, de) => {
    const caminhos = sim.caminhosNaCena(cena, paridade, origem);
    return cena.estrelas.flatMap((estrela, para) => (para === de - 1 || caminhos.ate(estrela) ? [] : [`${paridade}:${de}→${para + 1}`]));
  }));
}

function ordemAVista(cena) {
  const ordem = [];
  let origem = cena.raposa;
  const reta = (k) => Math.hypot((cena.estrelas[k][0] - origem[0]) * ASPECTO, cena.estrelas[k][1] - origem[1]);
  while (ordem.length < cena.estrelas.length) {
    const faltam = cena.estrelas.map((_, k) => k).filter((k) => !ordem.includes(k));
    ordem.push(faltam.reduce((a, b) => (reta(a) <= reta(b) ? a : b)));
    origem = cena.estrelas[ordem.at(-1)];
  }
  return ordem;
}

const estrelasDoTempo = (segundos, base) =>
  avaliarTentativa({ tempoBaseSegundos: base, limiteMs: base * 1000, tempoAtivoMs: segundos * 1000, usouDica: false });

/** Menor quantidade de estrelas à frente que, comparadas a cada passo, já bastam para ganhar 3 estrelas. */
function passosAFrente(ordens, tempo, base) {
  const parcial = (prefixo) => Math.min(...ordens.filter(({ ordem }) => prefixo.every((e, k) => ordem[k] === e)).map((o) => o.trechos[prefixo.length - 1]));
  for (let k = 1; k <= 5; k += 1) {
    let feito = [];
    while (feito.length < 5) {
      const alcance = Math.min(5, feito.length + k);
      const opcoes = ordens.filter(({ ordem }) => feito.every((e, i) => ordem[i] === e));
      const melhor = opcoes.reduce((a, b) => (parcial(a.ordem.slice(0, alcance)) <= parcial(b.ordem.slice(0, alcance)) ? a : b));
      feito = melhor.ordem.slice(0, feito.length + 1);
    }
    const fim = ordens.find(({ ordem }) => ordem.every((e, i) => e === feito[i]));
    if (estrelasDoTempo(tempo(fim), base) === 3) return k;
  }
  return Infinity;
}

/** Conta os trechos retos bloqueados de frente ao seguir uma ordem, no estado das passagens de cada passo. */
function contadorDeDesvios(cena) {
  const vistos = new Map();
  const bloqueado = (de, alvo, passo) => {
    const chave = `${de}:${alvo}:${passo % 2}`;
    if (!vistos.has(chave)) {
      const posicao = de < 0 ? cena.raposa : cena.estrelas[de];
      const coletadas = cena.estrelas.map((_, k) => k).filter((k) => k !== alvo).slice(0, passo % 2);
      let e = { ...sim.iniciarEstrelas(sim.criarPartidaEstrelas(cena)), posicao, coletadas };
      e = sim.tocarEstrelas(e, cena, cena.estrelas[alvo]);
      while (e.destino && !e.coletadas.includes(alvo)) {
        e = { ...sim.avancarEstrelas(e, cena, QUADRO, false) };
        if (!e.coletadas.includes(alvo)) e.coletadas = coletadas;
      }
      vistos.set(chave, e.coletadas.includes(alvo) ? 0 : 1);
    }
    return vistos.get(chave);
  };
  return (ordem) => ordem.reduce((total, alvo, passo) => total + bloqueado(passo ? ordem[passo - 1] : -1, alvo, passo), 0);
}

export function medirOrdem(cena, baseSegundos) {
  const { ordens, presos, semCaminho } = jogarOrdens(cena);
  const tempo = (o) => o.trechos.at(-1);
  const melhor = ordens.reduce((a, b) => (tempo(a) <= tempo(b) ? a : b));
  const tres = (f) => ordens.filter((o) => estrelasDoTempo(f(o), baseSegundos) === 3).length / 120;
  const desvios = contadorDeDesvios(cena);
  /** Menor tempo por toque em que a ordem ao acaso ainda fica em até 20% de 3 estrelas. */
  const toqueLimite = [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.5, 0.6].find((s) => tres((o) => o.andando + o.toques * s) <= 0.2) ?? null;
  const tempos = ordens.map(tempo).sort((a, b) => a - b);
  return {
    ordens: ordens.length,
    /** Sequências de coleta diferentes: indo a uma estrela, a raposa pode recolher outra no caminho. */
    ordensReais: new Set(ordens.map((o) => o.recolhidas)).size,
    /** Quantos dos 120 sorteios viram a mesma coleta: alto demais, a escolha da criança não muda nada. */
    maiorRepeticao: Math.max(...ordens.map((o) => ordens.filter((q) => q.recolhidas === o.recolhidas).length)),
    /** Tempo de quem vai sempre à estrela que parece mais perto, em linha reta. */
    maisPertoAVista: tempo(ordens.find((o) => o.ordem.join() === ordemAVista(cena).join())),
    concluidas: ordens.filter((o) => o.concluiu).length,
    presos: presos.length,
    semCaminho,
    metade: baseSegundos / 2,
    melhor: tempo(melhor),
    melhorOrdem: melhor.ordem,
    percentil20: tempos[Math.floor(tempos.length * 0.2)],
    mediana: tempos[Math.floor(tempos.length / 2)],
    pior: tempos.at(-1),
    acaso3: tres(tempo),
    acaso3SemReacao: tres((o) => o.andando),
    toqueLimite,
    voltaMaior: ordens.filter((o) => (o.andando - melhor.andando) * sim.VELOCIDADE >= 0.5).length / 120,
    passos: passosAFrente(ordens, tempo, baseSegundos),
    desvios: desvios(melhor.ordem),
    desviosMinimos: Math.min(...ordens.map((o) => desvios(o.ordem))),
    toquesDaMelhor: melhor.toques,
  };
}

function criarSorteio(semente) {
  let estado = semente >>> 0 || 1;
  return () => (estado = (estado * 48271) % 2147483647) / 2147483647;
}

/**
 * Quem só toca em estrelas, no limite da fase: `troca` nulo espera a raposa parar (ingênuo); com segundos,
 * troca de estrela nesse ritmo (impaciente). Devolve a fração de partidas vencidas.
 */
export function vitoriasSoComEstrelas(cena, baseSegundos, { troca = null, partidas = 200 } = {}) {
  let vitorias = 0;
  for (let n = 1; n <= partidas; n += 1) {
    const sortear = criarSorteio(n * 7919);
    let e = sim.criarPartidaEstrelas(cena);
    let anterior = -1;
    while (e.situacao !== "concluida" && e.tempo < baseSegundos) {
      const faltam = cena.estrelas.map((_, k) => k).filter((k) => !e.coletadas.includes(k) && (k !== anterior || e.coletadas.length === 4));
      anterior = faltam[Math.floor(sortear() * faltam.length)];
      e = sim.tocarEstrelas(e, cena, cena.estrelas[anterior]);
      const inicio = e.tempo;
      do e = sim.avancarEstrelas(e, cena, 1 / 30, false);
      while (e.situacao === "jogando" && (troca ? e.tempo - inicio < troca : e.destino) && e.tempo < baseSegundos);
    }
    if (e.situacao === "concluida") vitorias += 1;
  }
  return vitorias / partidas;
}

/**
 * Busca de roteiro só com estrelas, trocando de estrela no meio do trajeto: explora as situações (posição em
 * casas de 0,015, estrelas recolhidas) a cada 0,15 s. Devolve `true` se achar as cinco. Não prova ausência
 * fora dessa resolução.
 */
export function haRoteiroSoComEstrelas(cena) {
  const chave = (e) => `${Math.round((e.posicao[0] * ASPECTO) / 0.015)},${Math.round(e.posicao[1] / 0.015)},${[...e.coletadas].sort().join("")}`;
  const inicio = sim.iniciarEstrelas(sim.criarPartidaEstrelas(cena));
  const vistos = new Set([chave(inicio)]);
  const pilha = [inicio];
  while (pilha.length) {
    const e = pilha.pop();
    for (let alvo = 0; alvo < cena.estrelas.length; alvo += 1) {
      if (e.coletadas.includes(alvo)) continue;
      const novo = sim.avancarEstrelas(sim.tocarEstrelas(e, cena, cena.estrelas[alvo]), cena, 0.15, false);
      if (novo.situacao === "concluida") return true;
      const id = chave(novo);
      if (vistos.has(id)) continue;
      vistos.add(id);
      pilha.push(novo);
    }
  }
  return false;
}

/** Menor vão livre, em alturas do campo, entre duas cercas paralelas vizinhas ou entre cerca e borda. */
export function menorVao(cena) {
  const cortes = (eixo) => [0, 1, ...(cena.cercas ?? []).filter(({ trecho: t }) => t[eixo] === t[eixo + 2]).map(({ trecho }) => trecho[eixo])]
    .map((v) => (eixo === 0 ? v * ASPECTO : v)).sort((a, b) => a - b);
  const vaos = [0, 1].flatMap((eixo) => cortes(eixo).slice(1).map((v, k) => v - cortes(eixo)[k]).filter((v) => v > 1e-6));
  return Math.min(...vaos) - 2 * RAIO_CERCA;
}
