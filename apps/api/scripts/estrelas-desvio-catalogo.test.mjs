/**
 * Trilha das Estrelas no catálogo (PILOTO-01, ticket 14a): os desvios que a régua conta acontecem na tela.
 * Em toda variante com pedras, na ordem de coleta mais favorável, cada trecho que a régua dá como bloqueado
 * não é resolvido por um toque direto na estrela: a raposa para na pedra e a estrela fica por recolher.
 * Ticket 14k (RAP-04, GOV-JOG-19-02): Fácil 1–2 abertas; nas fases 3–5, só tocar nas estrelas não conclui, o desvio
 * é folgado no toque e nas setas, e a ordem de coleta pesa cada vez mais.
 * Rodar: node --test scripts/estrelas-desvio-catalogo.test.mjs
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { CATALOGO_JOGOS_E5, ativos } from "../prisma/catalogos-oficiais.mjs";
import { fonteApi, fonteWeb } from "./lib-fonte-api.mjs";
import { avaliarConfiguracao, desviosEstrelas, rotaEstrelas } from "./lib-regua-jogos.mjs";

const sim = fonteWeb("componentes/desenvolvimento/jogos/estrelas/simulacao-estrelas");
const { NIVEIS_JOGO, configDoNivel } = fonteApi("desenvolvimento/jogos/regras-niveis");

/** Partida com a raposa no início do trecho e só a estrela do fim por recolher. */
function tocarDireto(cenario, de, alvo) {
  const fase = { ...cenario, raposa: de, pedraMovel: undefined };
  let e = sim.iniciarEstrelas(sim.criarPartidaEstrelas(fase));
  e = sim.tocarEstrelas(e, fase, cenario.estrelas[alvo]);
  for (let i = 0; i < 1200 && e.destino; i += 1) e = sim.avancarEstrelas(e, fase, 1 / 60, false);
  return e.coletadas.includes(alvo);
}

test("14a: trecho bloqueado pela régua não se resolve com um toque direto, em todas as variantes", () => {
  const jogo = ativos(CATALOGO_JOGOS_E5).find((item) => item.id === "trilha-estrelas");
  assert.ok(jogo, "Trilha das Estrelas ativa");
  const resolvidos = [];
  let trechos = 0;
  for (const nivel of NIVEIS_JOGO) {
    for (const fase of jogo.fases) {
      for (const [indice, cenario] of configDoNivel(fase.configuracao, nivel).cenarios.entries()) {
        if (!cenario.pedras?.length) continue;
        const { desvios, ordem } = desviosEstrelas(cenario);
        assert.ok(desvios >= 1, `${nivel} f${fase.numero} v${indice + 1}: pedras sem desvio obrigatório`);
        const pontos = [cenario.raposa, ...ordem.map((k) => cenario.estrelas[k])];
        ordem.forEach((alvo, passo) => {
          const de = pontos[passo];
          // Só os trechos que a régua conta: os demais podem ser retos.
          const bloqueado = desviosEstrelas({ raposa: de, estrelas: [cenario.estrelas[alvo]], pedras: cenario.pedras }).desvios === 1;
          if (!bloqueado) return;
          trechos += 1;
          if (tocarDireto(cenario, de, alvo)) resolvidos.push(`${nivel} f${fase.numero} v${indice + 1} trecho ${passo + 1}`);
        });
      }
    }
  }
  assert.ok(trechos >= 100, `trechos bloqueados conferidos: ${trechos}`);
  assert.deepEqual(resolvidos, [], "toque direto atravessou ou contornou a pedra sozinho");
});

// ---- Ticket 14k: início do Fácil ----

const trilha = ativos(CATALOGO_JOGOS_E5).find((item) => item.id === "trilha-estrelas");
const cenariosFacil = (numero) => trilha.fases.find((f) => f.numero === numero).configuracao.cenarios;
const INICIO = [3, 4, 5].flatMap((numero) => cenariosFacil(numero).map((cenario, v) => ({ cenario, onde: `fácil f${numero} v${v + 1}` })));
const distancia = (a, b) => Math.hypot((b[0] - a[0]) * sim.ASPECTO, b[1] - a[1]);
const partida = (cenario) => sim.iniciarEstrelas(sim.criarPartidaEstrelas(cenario));
/** Toca no ponto e espera a raposa chegar ou parar. */
function tocarEEsperar(estado, cenario, ponto) {
  let e = sim.tocarEstrelas(estado, cenario, ponto);
  for (let i = 0; i < 1200 && e.destino && e.situacao === "jogando"; i += 1) e = sim.avancarEstrelas(e, cenario, 1 / 60, false);
  return e;
}
const trechoBloqueado = (de, ate, pedras) => desviosEstrelas({ raposa: de, estrelas: [ate], pedras }).desvios === 1;

/**
 * Busca: tocar só nas estrelas que faltam, em qualquer sequência, trocando de estrela parada na pedra ou no meio do
 * trajeto. A cada `quadros` (1/60 s) toca em cada estrela; posições a menos de 1/`malha` da altura contam como a mesma.
 */
function concluiSoTocandoNasEstrelas(cenario, [quadros, malha] = [6, 100]) {
  const vistos = new Set();
  const pilha = [partida(cenario)];
  while (pilha.length) {
    const estado = pilha.pop();
    for (const [k, estrela] of cenario.estrelas.entries()) {
      if (estado.coletadas.includes(k)) continue;
      let depois = sim.tocarEstrelas(estado, cenario, estrela);
      for (let i = 0; i < quadros && depois.situacao === "jogando"; i += 1) depois = sim.avancarEstrelas(depois, cenario, 1 / 60, false);
      if (depois.situacao === "concluida") return true;
      const [x, y] = depois.posicao;
      const chave = `${Math.round(x * sim.ASPECTO * malha)},${Math.round(y * malha)}|${[...depois.coletadas].sort()}`;
      if (!vistos.has(chave)) {
        vistos.add(chave);
        pilha.push(depois);
      }
    }
  }
  return false;
}
/** Margem da busca amostrada: malhas e tempos de troca diferentes, também com a pedra um pouco menor. */
const resisteSoAToques = (cenario) =>
  [0, 0.003].every((menor) => {
    const folgado = { ...cenario, pedras: cenario.pedras.map(([x, y, r]) => [x, y, r - menor]) };
    return [[6, 100], [3, 200], [2, 200]].every((amostra) => !concluiSoTocandoNasEstrelas(folgado, amostra));
  });

const permutar = (resto) =>
  resto.length === 0 ? [[]] : resto.flatMap((x) => permutar(resto.filter((y) => y !== x)).map((p) => [x, ...p]));
const ORDENS = permutar([0, 1, 2, 3, 4]);
/** Nas 120 ordens de coleta, em quantas basta um desvio e quantos desvios elas pedem em média. */
function pesoDaOrdem({ raposa, estrelas, pedras }) {
  const totais = ORDENS.map((ordem) => {
    const pontos = [raposa, ...ordem.map((k) => estrelas[k])];
    return ordem.filter((_, i) => trechoBloqueado(pontos[i], pontos[i + 1], pedras)).length;
  });
  return { comUm: totais.filter((t) => t === 1).length, media: totais.reduce((a, b) => a + b, 0) / totais.length };
}

test("14k: o Fácil antigo da fase 3 concluía com cinco toques nas estrelas; agora só tocar nas estrelas não conclui as fases 3–5, nem trocando no meio do trajeto", () => {
  // Fase 3, variante 1, antes do 14k: clareira sem pedras.
  const antiga = {
    raposa: [0.82, 0.27],
    estrelas: [[0.84, 0.78], [0.62, 0.78], [0.48, 0.17], [0.18, 0.6], [0.81, 0.6]],
    pedras: [],
  };
  const cincoToques = antiga.estrelas.reduce((e, estrela) => tocarEEsperar(e, antiga, estrela), partida(antiga));
  assert.equal(cincoToques.situacao, "concluida", "negativo: cinco toques bastavam");
  for (const numero of [1, 2]) {
    for (const cenario of cenariosFacil(numero)) {
      assert.deepEqual(cenario.pedras, [], `fácil f${numero}: área aberta para aprender o controle`);
      assert.ok(concluiSoTocandoNasEstrelas(cenario), `fácil f${numero} livre`);
    }
  }
  assert.deepEqual(INICIO.filter(({ cenario }) => !resisteSoAToques(cenario)).map(({ onde }) => onde), []);
});

test("14k: um toque a mais resolve, por qualquer lado da pedra e sem precisão (erro de até 0,05 da altura)", () => {
  for (const { cenario, onde } of INICIO) {
    const { desvios, ordem } = desviosEstrelas(cenario);
    assert.equal(desvios, 1, `${onde}: um desvio na melhor ordem`);
    const [x, y, r] = cenario.pedras[0];
    // Passagem ampla: duas raposas lado a lado entre a pedra e cada borda.
    const borda = Math.min(x * sim.ASPECTO, (1 - x) * sim.ASPECTO, y, 1 - y) - r;
    assert.ok(borda >= 4 * sim.RAIO_RAPOSA - 1e-9, `${onde}: passagem de ${borda.toFixed(3)} entre a pedra e a borda`);
    assert.ok(distancia(cenario.raposa, [x, y]) >= r + 2 * sim.RAIO_RAPOSA, `${onde}: saída livre`);
    for (const lado of [-1, 1]) {
      let estado = partida(cenario);
      let toques = 0;
      for (const alvo of ordem) {
        const [de, ate] = [estado.posicao, cenario.estrelas[alvo]];
        if (trechoBloqueado(de, ate, cenario.pedras)) {
          // Ponto ao lado da pedra, na perpendicular do trecho que ela fecha.
          const [dx, dy, d] = [(ate[0] - de[0]) * sim.ASPECTO, ate[1] - de[1], distancia(de, ate)];
          const afastar = r + sim.RAIO_RAPOSA + 0.08;
          const ponto = [x - (lado * dy * afastar) / d / sim.ASPECTO, y + (lado * dx * afastar) / d];
          for (let giro = 0; giro < 8; giro += 1) {
            const angulo = (giro * Math.PI) / 4;
            const torto = [ponto[0] + (0.05 * Math.cos(angulo)) / sim.ASPECTO, ponto[1] + 0.05 * Math.sin(angulo)];
            const fim = tocarEEsperar(tocarEEsperar(estado, cenario, torto), cenario, ate);
            assert.ok(fim.coletadas.includes(alvo), `${onde}, lado ${lado}: toque torto ${giro} não resolve`);
          }
          estado = tocarEEsperar(estado, cenario, ponto);
          toques += 1;
        }
        estado = tocarEEsperar(estado, cenario, ate);
        toques += 1;
      }
      assert.equal(estado.situacao, "concluida", `${onde}, lado ${lado}`);
      assert.equal(toques, 6, `${onde}, lado ${lado}: cinco estrelas e um desvio`);
    }
  }
});

test("14k: o mesmo desafio conclui só com as setas, trocando de tecla no máximo a cada 0,25 s", () => {
  const oitavo = Math.PI / 4;
  const segurar = (estado, cenario, angulo) => {
    const direcao = [Math.round(Math.cos(angulo)), Math.round(Math.sin(angulo))];
    return sim.avancarEstrelas(sim.direcionarEstrelas(estado, direcao), cenario, 0.25, false);
  };
  for (const { cenario, onde } of INICIO) {
    let estado = partida(cenario);
    let segundos = 0;
    while (estado.situacao !== "concluida" && segundos < 30) {
      const { posicao, coletadas } = estado;
      const [perto] = cenario.estrelas
        .filter((_, k) => !coletadas.includes(k))
        .sort((a, b) => distancia(posicao, a) - distancia(posicao, b));
      const rota = rotaEstrelas(cenario, posicao, perto);
      const alvo = rota[Math.min(rota.length - 1, 10)];
      const angulo = Math.round(Math.atan2(alvo[1] - posicao[1], (alvo[0] - posicao[0]) * sim.ASPECTO) / oitavo) * oitavo;
      // Parou de frente na pedra: troca para a seta vizinha que anda.
      const tentativas = [0, 1, -1, 2, -2].map((giro) => segurar(estado, cenario, angulo + giro * oitavo));
      estado = tentativas.find((e) => distancia(e.posicao, posicao) > 0.04 || e.situacao === "concluida") ?? tentativas[0];
      segundos += 0.25;
    }
    assert.equal(estado.situacao, "concluida", `${onde}: setas em ${segundos} s`);
  }
});

test("14k: da fase 3 à 5 a ordem de coleta pesa mais e o contorno não cai e termina maior, com uma pedra só", () => {
  const medidas = [3, 4, 5].map((numero) => {
    const cenarios = cenariosFacil(numero);
    const { avaliacoes } = avaliarConfiguracao("estrelas", { cenarios });
    assert.ok(cenarios.every((c) => c.pedras.length === 1), `fase ${numero}: cresce sem somar pedras`);
    const pesos = cenarios.map(pesoDaOrdem);
    return {
      comUm: pesos.map((p) => p.comUm),
      media: Math.min(...pesos.map((p) => p.media)),
      contorno: Math.min(...avaliacoes.map((a) => a.metricas.contorno)),
    };
  });
  assert.deepEqual(medidas.map((m) => m.comUm), [[120, 120], [48, 48], [24, 24]], "ordens em que basta um desvio");
  for (const i of [1, 2]) {
    assert.ok(medidas[i].media > medidas[i - 1].media, `desvios em média: ${medidas.map((m) => m.media)}`);
    assert.ok(medidas[i].contorno >= medidas[i - 1].contorno, `contorno: ${medidas.map((m) => m.contorno)}`);
  }
  assert.ok(medidas[2].contorno > medidas[0].contorno, `contorno: ${medidas.map((m) => m.contorno)}`);
});
