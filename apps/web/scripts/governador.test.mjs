/**
 * Governador de qualidade e estatística de quadros (V2-PALCO, ticket 04; PAL-10 e PAL-ACE-06).
 * Rodar: npm run test -w @pef/web
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const fonte = readFileSync(new URL("../src/componentes/desenvolvimento/jogos/vida/governador.ts", import.meta.url), "utf8");
const js = ts.transpileModule(fonte, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const { criarGovernador, estatisticaQuadros } = await import(`data:text/javascript;base64,${Buffer.from(js).toString("base64")}`);

/** Alimenta o governador com `segundos` de quadros de `ms` cada. */
function alimentar(governador, ms, segundos) {
  for (let t = 0; t < segundos * 1000; t += ms) governador.registrar(ms);
}

test("estatística: média em fps, p95 e pior quadro, e quadros acima de 100 ms", () => {
  const quadros = [...Array(90).fill(16), ...Array(9).fill(30), 120];
  const e = estatisticaQuadros(quadros);
  assert.equal(e.quadros, 100);
  // Soma: 90×16 + 9×30 + 120 = 1830 ms em 100 quadros → 54,6 fps; o 95º menor é 30.
  assert.equal(e.mediaFps.toFixed(1), "54.6");
  assert.equal(e.p95Ms, 30);
  assert.equal(e.piorMs, 120);
  assert.equal(e.acimaDe100, 1);
});

test("estatística vazia não divide por zero", () => {
  assert.deepEqual(estatisticaQuadros([]), { quadros: 0, mediaFps: 0, p95Ms: 0, piorMs: 0, acimaDe100: 0 });
});

test("quadros bons mantêm resolução 2 e partículas", () => {
  const g = criarGovernador(2);
  alimentar(g, 16, 10);
  assert.deepEqual(g.nivel, { resolucao: 2, particulas: true });
});

test("p95 acima de 33 ms por menos de 3 s não rebaixa", () => {
  const g = criarGovernador(2);
  alimentar(g, 40, 2);
  alimentar(g, 16, 5);
  assert.equal(g.nivel.resolucao, 2);
});

test("p95 acima de 33 ms por 3 s rebaixa 2 → 1,5 e desliga partículas; mais 3 s, 1", () => {
  const g = criarGovernador(2);
  alimentar(g, 40, 3.2);
  assert.deepEqual(g.nivel, { resolucao: 1.5, particulas: false });
  alimentar(g, 40, 3.2);
  assert.deepEqual(g.nivel, { resolucao: 1, particulas: false });
  alimentar(g, 40, 10);
  assert.deepEqual(g.nivel, { resolucao: 1, particulas: false }, "não desce abaixo de 1");
});

test("aparelho de DPR 1: o primeiro rebaixamento só desliga partículas", () => {
  const g = criarGovernador(1);
  assert.deepEqual(g.nivel, { resolucao: 1, particulas: true });
  alimentar(g, 40, 3.2);
  assert.deepEqual(g.nivel, { resolucao: 1, particulas: false });
});

test("avisa a cada mudança de nível, uma vez", () => {
  const avisos = [];
  const g = criarGovernador(2, (nivel) => avisos.push(nivel.resolucao));
  alimentar(g, 40, 7);
  assert.deepEqual(avisos, [1.5, 1]);
});
