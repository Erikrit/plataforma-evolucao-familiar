/**
 * Trilha das Estrelas — desvio real (PILOTO-01, ticket 14a): a raposa não contorna pedra sozinha.
 * Batida de frente para e pede outro toque; só o raspão (trajeto quase tangente) desliza pela borda.
 * Rodar: node --test scripts/estrelas-desvio.test.mjs
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const fonte = readFileSync(
  new URL("../src/componentes/desenvolvimento/jogos/estrelas/simulacao-estrelas.ts", import.meta.url),
  "utf8",
);
const { outputText } = ts.transpileModule(fonte, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const sim = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);
const { ASPECTO, RAIO_RAPOSA } = sim;
const distancia = (a, b) => Math.hypot((b[0] - a[0]) * ASPECTO, b[1] - a[1]);

const RAIO = 0.08;
const fase = {
  raposa: [0.2, 0.5],
  estrelas: [[0.95, 0.05], [0.95, 0.95], [0.05, 0.05], [0.05, 0.95], [0.5, 0.05]],
  pedras: [[0.6, 0.5, RAIO]],
};
const ate = (estado, segundos = 8) => {
  let e = estado;
  for (let i = 0; i < segundos * 60 && (e.destino || e.direcao); i += 1) e = sim.avancarEstrelas(e, fase, 1 / 60, false);
  return e;
};
const tocar = (estado, ponto) => ate(sim.tocarEstrelas(estado, fase, ponto));
/** Ponto do outro lado da pedra, na altura `deslocamento` (em alturas) acima do centro dela. */
const alemDaPedra = (deslocamento) => [1 - RAIO_RAPOSA / ASPECTO - 0.01, 0.5 + deslocamento];
/** Partida com a raposa na mesma altura do destino: o trajeto passa a `deslocamento` do centro. */
const naLinha = (deslocamento) => sim.criarPartidaEstrelas({ ...fase, raposa: [0.2, 0.5 + deslocamento] });

test("toque atrás da pedra, de frente: para antes dela e pede outro toque", () => {
  const e = tocar(sim.criarPartidaEstrelas(fase), alemDaPedra(0));
  assert.ok(e.posicao[0] < 0.6, "ficou do lado de cá");
  assert.equal(e.destino, null);
  assert.match(e.aviso, /pedra/i);
});

test("toque um pouco fora da linha da pedra também para: não contorna sozinho", () => {
  const bloqueio = RAIO + RAIO_RAPOSA;
  for (const fracao of [0.3, 0.5, 0.7]) {
    const alvo = alemDaPedra(fracao * bloqueio);
    const e = tocar(naLinha(fracao * bloqueio), alvo);
    assert.ok(distancia(e.posicao, alvo) > 0.1, `deslocamento ${fracao}: não chegou do outro lado`);
    assert.ok(e.posicao[0] < 0.6, `deslocamento ${fracao}: parou antes da pedra`);
    assert.match(e.aviso ?? "", /pedra/i);
  }
});

test("raspão: trajeto quase tangente desliza pela borda e chega", () => {
  const alvo = alemDaPedra(0.95 * (RAIO + RAIO_RAPOSA));
  const e = tocar(naLinha(0.95 * (RAIO + RAIO_RAPOSA)), alvo);
  assert.ok(distancia(e.posicao, alvo) < 1e-6, "chegou deslizando de raspão");
});

test("dois toques — um ao lado da pedra e outro atrás — resolvem o desvio", () => {
  const alvo = alemDaPedra(0);
  let e = tocar(sim.criarPartidaEstrelas(fase), [0.6, 0.5 + RAIO + RAIO_RAPOSA + 0.06]);
  e = tocar(e, alvo);
  assert.ok(distancia(e.posicao, alvo) < 1e-6, "contornou com a escolha da criança");
});

test("teclas: segurar de frente contra a pedra para; de raspão desliza", () => {
  let frente = sim.direcionarEstrelas(sim.criarPartidaEstrelas(fase), [1, 0]);
  for (let i = 0; i < 240; i += 1) frente = sim.avancarEstrelas(frente, fase, 1 / 60, false);
  assert.ok(frente.posicao[0] < 0.6, "não passou da pedra segurando a seta de frente");
  const raspao = { ...fase, raposa: [0.2, 0.5 + 0.95 * (RAIO + RAIO_RAPOSA)] };
  let lado = sim.direcionarEstrelas(sim.criarPartidaEstrelas(raspao), [1, 0]);
  for (let i = 0; i < 240; i += 1) lado = sim.avancarEstrelas(lado, raspao, 1 / 60, false);
  assert.ok(lado.posicao[0] > 0.7, "de raspão a seta segue pela borda");
});

test("a pedra nunca é atravessada", () => {
  for (const fracao of [0, 0.4, 0.8, 0.95]) {
    const deslocamento = fracao * (RAIO + RAIO_RAPOSA);
    let e = sim.tocarEstrelas(naLinha(deslocamento), fase, alemDaPedra(deslocamento));
    for (let i = 0; i < 480 && e.destino; i += 1) {
      e = sim.avancarEstrelas(e, fase, 1 / 60, false);
      assert.ok(distancia(e.posicao, [0.6, 0.5]) >= RAIO + RAIO_RAPOSA - 1e-6, `deslocamento ${fracao}: dentro da pedra`);
    }
  }
});
