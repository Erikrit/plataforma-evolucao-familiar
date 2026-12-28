/**
 * Título das telas da pessoa (PILOTO-01 11b, protótipo 09 v1, MOD-02):
 * "<Tela> de <nome>", sem parentesco e sem inferir gênero.
 * Rodar: npm run test -w @pef/web
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const fonte = readFileSync(
  new URL("../src/lib/rotulos-experiencia.ts", import.meta.url),
  "utf8",
);
const { outputText } = ts.transpileModule(fonte, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { tituloDaPessoa } = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
);

test("usa \"de\" com o nome, como no título da Rotina", () => {
  assert.equal(tituloDaPessoa("Biblioteca", "Theo"), "Biblioteca de Theo");
  assert.equal(tituloDaPessoa("Histórico", "Ana Clara"), "Histórico de Ana Clara");
});

test("sem nome (carregando), só o nome da tela", () => {
  assert.equal(tituloDaPessoa("Resumo", ""), "Resumo");
  assert.equal(tituloDaPessoa("Resumo", "   "), "Resumo");
  assert.equal(tituloDaPessoa("Resumo", null), "Resumo");
});
