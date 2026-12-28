/**
 * Trilha das Estrelas — cercas e passagens por estrela (PILOTO-01, ticket 14v; GOV-JOG-28-01).
 * Cada estrela recolhida abre uma passagem e fecha a outra; o estado deriva da contagem de estrelas.
 * Só as amostras do laboratório usam cercas. Rodar: node --test scripts/estrelas-passagens.test.mjs
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const fonte = readFileSync(new URL("../src/componentes/desenvolvimento/jogos/estrelas/simulacao-estrelas.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(fonte, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } });
const sim = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);

// Parede no meio do campo (x = 0,5) com duas passagens: a de cima começa aberta; a de baixo, fechada.
const fase = {
  raposa: [0.2, 0.2],
  estrelas: [[0.2, 0.5], [0.8, 0.2], [0.8, 0.8], [0.9, 0.5], [0.05, 0.95]],
  pedras: [],
  cercas: [
    { trecho: [0.5, 0, 0.5, 0.1] },
    { trecho: [0.5, 0.1, 0.5, 0.3], abertaEm: 0 },
    { trecho: [0.5, 0.3, 0.5, 0.7] },
    { trecho: [0.5, 0.7, 0.5, 0.9], abertaEm: 1 },
    { trecho: [0.5, 0.9, 0.5, 1] },
  ],
};
const rodar = (e, s = 8, f = fase) => {
  for (let i = 0; i < s * 60 && (e.destino || e.direcao); i += 1) e = sim.avancarEstrelas(e, f, 1 / 60, false);
  return e;
};
const tocar = (e, p, f = fase) => rodar(sim.tocarEstrelas(e, f, p), 8, f);

test("a passagem aberta deixa passar; a estrela recolhida inverte as duas e avisa", () => {
  const inicio = sim.criarPartidaEstrelas(fase);
  assert.ok(tocar(inicio, [0.7, 0.2]).posicao[0] > 0.69, "aberta no começo: atravessa");
  const comUma = tocar(inicio, [0.2, 0.5]);
  assert.deepEqual(comUma.coletadas, [0]);
  assert.equal(comUma.aviso, "Estrela 1 de 5. Uma passagem abriu, outra fechou.");
  const volta = tocar(tocar(comUma, [0.2, 0.2]), [0.7, 0.2]);
  assert.ok(volta.posicao[0] < 0.5, "a de cima fechou");
  assert.equal(volta.aviso, "Passagem fechada. Dê a volta ou pegue outra estrela.");
  assert.ok(tocar(tocar(volta, [0.3, 0.8]), [0.7, 0.8]).posicao[0] > 0.69, "a de baixo abriu");
});

test("teclado para no mesmo lugar do toque e recebe o mesmo aviso", () => {
  const f = { ...fase, raposa: [0.3, 0.8] };
  const toque = tocar(sim.criarPartidaEstrelas(f), [0.7, 0.8], f);
  const tecla = sim.avancarEstrelas(sim.direcionarEstrelas(sim.criarPartidaEstrelas(f), [1, 0]), f, 3, false);
  assert.ok(Math.abs(toque.posicao[0] - tecla.posicao[0]) < 0.01, `${toque.posicao[0]} e ${tecla.posicao[0]}`);
  assert.equal(tecla.aviso, "Passagem fechada. Dê a volta ou pegue outra estrela.");
  assert.equal(toque.aviso, tecla.aviso);
});

test("toque encostado na cerca vale: o destino vai para o lado tocado", () => {
  const e = tocar(sim.criarPartidaEstrelas(fase), [0.49, 0.5]);
  assert.ok(e.posicao[0] < 0.5 && e.posicao[0] > 0.44, `parou junto da cerca: ${e.posicao}`);
});

test("sem prisão nem atravessar: 300 toques ao acaso nunca deixam a raposa sobre cerca fechada", () => {
  let semente = 7;
  const sorteio = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
  let e = sim.criarPartidaEstrelas(fase);
  for (let k = 0; k < 300 && e.situacao !== "concluida"; k += 1) {
    e = tocar(e, [sorteio(), sorteio()]);
    for (const trecho of sim.cercasFechadas(fase, e.coletadas.length)) {
      assert.ok(sim.distanciaAoTrecho(e.posicao, trecho) >= 0.06 - 1e-6, `toque ${k}`);
    }
  }
});

test("reiniciar devolve o estado inicial das passagens: ele deriva só da contagem", () => {
  assert.equal(sim.passagemAberta(fase.cercas[1], 0), true);
  assert.equal(sim.passagemAberta(fase.cercas[1], 1), false);
  assert.equal(sim.passagemAberta(fase.cercas[3], 1), true);
  assert.equal(sim.passagemAberta(fase.cercas[0], 0), false, "cerca fixa nunca abre");
});

test("dica 2 indica a estrela de caminho mais curto, não a mais perto em linha reta", () => {
  const f = { ...fase, raposa: [0.42, 0.5], estrelas: [[0.58, 0.5], [0.2, 0.5], [0.8, 0.8], [0.9, 0.2], [0.05, 0.95]] };
  assert.equal(sim.dicaEstrelas(sim.criarPartidaEstrelas(f), f, 2).estrela, 1);
  assert.match(sim.dicaEstrelas(sim.criarPartidaEstrelas(f), f, 1).texto, /ordem/i);
});

test("aviso da passagem fechada sai logo, seja qual for a duração do quadro", () => {
  // Corredor encostado: a raposa já está ao lado da passagem fechada e o toque é logo além dela.
  const f = { ...fase, raposa: [0.42, 0.8] };
  for (const quadro of [1 / 60, 0.0167, 0.0166, 0.0084, 0.0334]) {
    let e = sim.tocarEstrelas(sim.criarPartidaEstrelas(f), f, [0.6, 0.8]);
    let segundos = 0;
    for (; e.destino && segundos < 5; segundos += quadro) e = sim.avancarEstrelas(e, f, quadro, false);
    assert.ok(segundos < 0.8, `quadro de ${quadro} s: aviso em ${segundos.toFixed(2)} s`);
    assert.equal(e.aviso, "Passagem fechada. Dê a volta ou pegue outra estrela.");
  }
});

test("leitor de tela anuncia a mesma estrela que a dica indica", () => {
  const f = { ...fase, raposa: [0.42, 0.5], estrelas: [[0.58, 0.5], [0.2, 0.5], [0.8, 0.8], [0.9, 0.2], [0.05, 0.95]] };
  assert.match(sim.descreverCena(sim.criarPartidaEstrelas(f), f), /Estrela mais perto: à esquerda/);
});
