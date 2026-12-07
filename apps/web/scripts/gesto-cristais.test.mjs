/**
 * Gesto de toque e arraste do Jardim dos Cristais (V2-JOGOS-2D, ticket 03A).
 * Rodar: node --test scripts/gesto-cristais.test.mjs (em apps/web)
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const fonte = readFileSync(
  new URL("../src/componentes/desenvolvimento/jogos/cristais/simulacao-cristais.ts", import.meta.url),
  "utf8",
);
const { outputText } = ts.transpileModule(fonte, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const sim = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);

const fase = {
  tamanho: 5,
  tipos: 4,
  meta: 6,
  celulas: [
    [0, 0, 1, 2, 3],
    [2, 3, 1, 0, 2],
    [1, 2, 3, 1, 0],
    [3, 0, 2, 3, 1],
    [2, 1, 0, 2, 3],
  ],
  semente: 1,
};

test("03A: deslocamento curto no mesmo cristal é toque", () => {
  const resultado = sim.classificarGesto({
    inicio: [2, 2],
    fim: [2, 2],
    dx: 4,
    dy: -3,
  });
  assert.deepEqual(resultado, { tipo: "toque", celula: [2, 2] });
});

test("03A: deslocamento além do limiar com célula vizinha é arraste", () => {
  const resultado = sim.classificarGesto({
    inicio: [2, 2],
    fim: [2, 3],
    dx: 40,
    dy: 2,
  });
  assert.deepEqual(resultado, { tipo: "arraste", de: [2, 2], para: [2, 3] });
});

test("03A: arraste diagonal vira aviso sem trocar", () => {
  const resultado = sim.classificarGesto({
    inicio: [2, 2],
    fim: [3, 3],
    dx: 30,
    dy: 30,
  });
  assert.equal(resultado.tipo, "arraste");
  const estado = sim.criarPartidaCristais(fase);
  const depois = sim.aplicarGesto(estado, fase, resultado);
  assert.equal(depois.situacao, "jogando");
  assert.deepEqual(depois.celulas, fase.celulas);
  assert.match(depois.aviso ?? "", /vizinho/i);
});

test("03A: soltura fora do tabuleiro cancela o gesto", () => {
  const resultado = sim.classificarGesto({
    inicio: [1, 1],
    fim: null,
    dx: 50,
    dy: 0,
  });
  assert.deepEqual(resultado, { tipo: "nulo" });
});

test("03A: arraste ortogonal válido troca como dois toques", () => {
  const estado = sim.criarPartidaCristais(fase);
  const resultado = sim.classificarGesto({
    inicio: [2, 2],
    fim: [2, 3],
    dx: 48,
    dy: 0,
  });
  const depois = sim.aplicarGesto(estado, fase, resultado);
  assert.equal(depois.situacao, "resolvendo");
  assert.notDeepEqual(depois.celulas, fase.celulas);
});

test("03A: grade cabe na janela jogável e o cenário cobre o palco", () => {
  const grade = sim.gradeNoPalco(390, 700, { x: 12, y: 72, largura: 366, altura: 520 });
  assert.ok(grade.lado <= 366 && grade.lado <= 520);
  assert.ok(grade.origemX >= 12);
  assert.ok(grade.origemY >= 72);
  assert.ok(grade.origemX + grade.lado <= 12 + 366 + 0.01);
  assert.ok(grade.origemY + grade.lado <= 72 + 520 + 0.01);
});
