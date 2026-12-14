/**
 * Regressão: destruir a cena da Orquestra não pode lançar (unmount ao concluir a fase).
 * Rodar: node --test scripts/orquestra-destruir.test.mjs
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const fonte = readFileSync(
  new URL("../src/componentes/desenvolvimento/jogos/orquestra/cena.ts", import.meta.url),
  "utf8",
);

test("destruir da Orquestra não consulta app.canvas após destroy", () => {
  assert.match(fonte, /app\.destroy\(true,\s*\{\s*children:\s*true/);
  assert.doesNotMatch(
    fonte,
    /alvo\.contains\(app\.canvas\)/,
    "contains(app.canvas) após destroy quebra o unmount no celular (Application error)",
  );
});
