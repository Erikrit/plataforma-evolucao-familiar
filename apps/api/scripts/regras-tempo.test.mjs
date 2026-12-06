/**
 * Tempo obrigatório e avaliação visual por fase (V2-PALCO 05, fatia 1; DIF-01 a 10, EST-01 a 05).
 * Rodar: npm run test:regras-tempo -w @pef/api
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const fonte = readFileSync(new URL("../src/desenvolvimento/jogos/regras-tempo.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(fonte, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { acrescimoPercentual, limiteDaTentativaMs, avaliarTentativa } =
  await import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);

test("acréscimo de 20% a cada par de expirações consecutivas, até 60% (2/4/6/8)", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 20].map(acrescimoPercentual), [0, 0, 20, 20, 40, 40, 60, 60, 60, 60]);
});

test("limite da tentativa amplia o tempo-base pelo acréscimo", () => {
  assert.equal(limiteDaTentativaMs(60, 0), 60_000);
  assert.equal(limiteDaTentativaMs(60, 2), 72_000);
  assert.equal(limiteDaTentativaMs(60, 4), 84_000);
  assert.equal(limiteDaTentativaMs(60, 6), 96_000);
  assert.equal(limiteDaTentativaMs(60, 8), 96_000);
});

// O limite chega pronto: é o da tentativa, gravado na abertura.
const sem = (tempoAtivoMs, limiteMs = 60_000) =>
  avaliarTentativa({ tempoBaseSegundos: 60, limiteMs, tempoAtivoMs, usouDica: false });

test("três estrelas até 50% do tempo-base, inclusive no limiar exato", () => {
  assert.equal(sem(0), 3);
  assert.equal(sem(30_000), 3);
  assert.equal(sem(30_001), 2);
});

test("duas estrelas acima de 50% e até 75%, uma acima de 75%", () => {
  assert.equal(sem(45_000), 2);
  assert.equal(sem(45_001), 1);
  assert.equal(sem(60_000), 1);
});

test("acima do limite a tentativa expirou e não gera avaliação", () => {
  assert.equal(sem(60_001), null);
});

test("com tempo extra, concluir acima do tempo-base e dentro do limite adaptado vale uma estrela", () => {
  assert.equal(sem(72_000, 72_000), 1);
  assert.equal(sem(72_001, 72_000), null);
  assert.equal(sem(96_000, 96_000), 1);
});

test("o tempo extra não muda os limiares de 50% e 75% do tempo-base original", () => {
  assert.equal(sem(30_000, 96_000), 3);
  assert.equal(sem(45_000, 96_000), 2);
});

test("a tentativa que usou dica fica limitada a uma estrela, mesmo rápida", () => {
  assert.equal(avaliarTentativa({ tempoBaseSegundos: 60, limiteMs: 60_000, tempoAtivoMs: 1_000, usouDica: true }), 1);
  assert.equal(avaliarTentativa({ tempoBaseSegundos: 60, limiteMs: 60_000, tempoAtivoMs: 60_001, usouDica: true }), null);
});
