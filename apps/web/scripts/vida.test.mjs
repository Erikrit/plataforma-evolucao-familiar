/**
 * Biblioteca `vida` (V2-PALCO, ticket 04; PAL-06, PAL-ACE-04 e PAL-ACE-05): faíscas da coleta,
 * poeira dos passos e vaga-lumes.
 * Conferida sem o PixiJS: são só números no tempo.
 * Rodar: npm run test -w @pef/web
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const comoUrl = (js) => `data:text/javascript;base64,${Buffer.from(js).toString("base64")}`;
function transpilar(caminho) {
  const fonte = readFileSync(new URL(caminho, import.meta.url), "utf8");
  return ts.transpileModule(fonte, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
}
const vida = await import(comoUrl(transpilar("../src/componentes/desenvolvimento/jogos/vida/vida.ts")));
const { explosaoDeColeta, poeiraDePasso, avancarParticulas, alfaDaParticula, vagalume } = vida;
const amostras = (de, ate, passo) => Array.from({ length: Math.round((ate - de) / passo) }, (_, k) => de + k * passo);

test("explosão da coleta: faíscas saem do ponto para todos os lados e somem", () => {
  const faiscas = explosaoDeColeta(50, 80);
  assert.ok(faiscas.length >= 8);
  assert.ok(faiscas.every((p) => p.x === 50 && p.y === 80));
  const quadrantes = new Set(faiscas.map((p) => `${Math.sign(p.vx)}${Math.sign(p.vy)}`));
  assert.ok(quadrantes.size >= 4, "espalha em pelo menos quatro direções");
  let vivas = avancarParticulas(faiscas, 0.1);
  assert.equal(vivas.length, faiscas.length);
  assert.ok(vivas.some((p) => p.x !== 50 || p.y !== 80), "andaram");
  assert.ok(vivas.every((p) => alfaDaParticula(p) < 1 && alfaDaParticula(p) > 0));
  for (let k = 0; k < 30; k += 1) vivas = avancarParticulas(vivas, 0.1);
  assert.equal(vivas.length, 0, "todas somem em 3 s");
});

test("poeira de passo: nuvem pequena que sobe e some", () => {
  const poeira = poeiraDePasso(10, 20);
  assert.ok(poeira.length >= 2 && poeira.length <= 5);
  const depois = avancarParticulas(poeira, 0.1);
  assert.ok(depois.every((p) => p.y < 20));
});

test("vaga-lume vagueia dentro da área e acende e apaga", () => {
  const area = { x: 10, y: 20, largura: 100, altura: 50 };
  const pontos = amostras(0, 30, 0.1).map((t) => vagalume(t, 2, area));
  for (const p of pontos) {
    assert.ok(p.x >= 10 && p.x <= 110 && p.y >= 20 && p.y <= 70, `fora: ${p.x},${p.y}`);
    assert.ok(p.alfa >= 0 && p.alfa <= 1);
  }
  assert.ok(new Set(pontos.map((p) => Math.round(p.x))).size > 10, "anda");
});
