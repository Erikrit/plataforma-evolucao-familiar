/**
 * Horários de programação (V2-EXPERIENCIA, ticket 03, CUI-V2-02).
 * Rodar: node --test apps/api/scripts/horarios-programacao.test.mjs
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const fonte = readFileSync(
  new URL("../src/cuidados/horarios-programacao.ts", import.meta.url),
  "utf8",
);
const { outputText } = ts.transpileModule(fonte, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const {
  MSG_HORARIOS_REPETIDOS,
  detectarHorariosRepetidos,
  normalizarHorariosProgramacao,
} = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
);

test("detecta horário repetido e lista as doses", () => {
  const repetidos = detectarHorariosRepetidos(["08:00", "12:00", "08:00"]);
  assert.deepEqual(repetidos, [
    { horario: "08:00", doses: [1, 3] },
  ]);
});

test("normalizar recusa repetidos antes de deduplicar", () => {
  assert.throws(
    () => normalizarHorariosProgramacao(["08:00", "08:00"]),
    (erro) =>
      erro instanceof Error &&
      erro.message === MSG_HORARIOS_REPETIDOS,
  );
});

test("normalizar mantém horários distintos na ordem", () => {
  assert.deepEqual(normalizarHorariosProgramacao(["08:00", "14:00", "20:00"]), [
    "08:00",
    "14:00",
    "20:00",
  ]);
});

test("normalizar ignora valor fora do formato HH:MM", () => {
  assert.deepEqual(normalizarHorariosProgramacao(["08:00", "oito", "14:00"]), [
    "08:00",
    "14:00",
  ]);
});
