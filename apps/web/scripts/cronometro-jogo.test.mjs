/**
 * Cronômetro da tentativa (V2-PALCO 05, fatia 1; DIF-01 a 10 em E5-F04).
 * Rodar: npm run test -w @pef/web
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const fonte = readFileSync(new URL("../src/lib/cronometro-jogo.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(fonte, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { criarCronometro, agir, suspender, retomar, congelar, ativoMs, restanteMs, esgotou, segundosRestantes } =
  await import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);

test("só começa a contar na primeira ação válida", () => {
  let c = criarCronometro(60_000);
  assert.equal(ativoMs(c, 50_000), 0);
  c = agir(c, 10_000);
  assert.equal(ativoMs(c, 15_000), 5_000);
  c = agir(c, 12_000);
  assert.equal(ativoMs(c, 15_000), 5_000, "ações seguintes não reiniciam");
});

test("pausas sobrepostas não descontam duas vezes", () => {
  let c = agir(criarCronometro(60_000), 0);
  c = suspender(c, "dica", 10_000);
  c = suspender(c, "segundo-plano", 12_000);
  c = retomar(c, "dica", 15_000);
  assert.equal(ativoMs(c, 18_000), 10_000, "segue parado enquanto houver um motivo");
  c = retomar(c, "segundo-plano", 20_000);
  assert.equal(ativoMs(c, 25_000), 15_000);
});

test("o mesmo motivo repetido não abre duas suspensões", () => {
  let c = agir(criarCronometro(60_000), 0);
  c = suspender(c, "pausa", 5_000);
  c = suspender(c, "pausa", 6_000);
  c = retomar(c, "pausa", 8_000);
  assert.equal(ativoMs(c, 10_000), 7_000);
});

test("suspensão antes da primeira ação mantém parado depois dela", () => {
  let c = suspender(criarCronometro(60_000), "instrucoes", 0);
  c = agir(c, 1_000);
  assert.equal(ativoMs(c, 5_000), 0);
  c = retomar(c, "instrucoes", 5_000);
  assert.equal(ativoMs(c, 7_000), 2_000);
});

test("retomar sem ter começado não inicia a contagem", () => {
  let c = suspender(criarCronometro(60_000), "carregando", 0);
  c = retomar(c, "carregando", 1_000);
  assert.equal(ativoMs(c, 9_000), 0);
});

test("limite exato: restam zero e esgota; um instante antes, não", () => {
  const c = agir(criarCronometro(44_000), 0);
  assert.equal(esgotou(c, 43_999), false);
  assert.equal(restanteMs(c, 43_999), 1);
  assert.equal(esgotou(c, 44_000), true);
  assert.equal(restanteMs(c, 50_000), 0);
});

test("objetivo atingido congela o tempo até a confirmação", () => {
  let c = agir(criarCronometro(60_000), 0);
  c = congelar(c, 20_000);
  assert.equal(ativoMs(c, 90_000), 20_000);
  assert.equal(esgotou(c, 90_000), false);
  c = retomar(suspender(c, "dica", 91_000), "dica", 92_000);
  assert.equal(ativoMs(c, 99_000), 20_000, "nada volta a contar depois de congelar");
});

test("segundos à vista arredondam para cima, sem passar de zero", () => {
  const c = agir(criarCronometro(44_000), 0);
  assert.equal(segundosRestantes(c, 0), 44);
  assert.equal(segundosRestantes(c, 100), 44);
  assert.equal(segundosRestantes(c, 43_001), 1);
  assert.equal(segundosRestantes(c, 44_000), 0);
});
