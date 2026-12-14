/**
 * Função de plural (V2-EXPERIENCIA, ticket 01; Guia de Experiência §5, Regras da V2).
 * Roda a mesma bateria contra a cópia do web e a da API, para as duas não divergirem.
 * Rodar: npm run test -w @pef/web
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

async function carregar(relativo) {
  const fonte = readFileSync(new URL(relativo, import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(fonte, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  });
  return import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);
}

const copias = {
  web: "../src/lib/plural.ts",
  api: "../../api/src/comum/plural.ts",
};

for (const [nome, caminho] of Object.entries(copias)) {
  test(`${nome}: singular só para 1`, async () => {
    const { plural } = await carregar(caminho);
    assert.equal(plural(1, "estrela", "estrelas"), "1 estrela");
    assert.equal(plural(0, "estrela", "estrelas"), "0 estrelas");
    assert.equal(plural(2, "dia", "dias"), "2 dias");
    assert.equal(plural(1000, "pessoa", "pessoas"), "1000 pessoas");
  });

  test(`${nome}: aceita expressão com adjetivo e quantidade negativa`, async () => {
    const { plural } = await carregar(caminho);
    assert.equal(plural(1, "estrela disponível", "estrelas disponíveis"), "1 estrela disponível");
    assert.equal(plural(-1, "estrela", "estrelas"), "-1 estrela");
    assert.equal(plural(-3, "estrela", "estrelas"), "-3 estrelas");
  });

  test(`${nome}: palavra sem o número`, async () => {
    const { palavraPlural } = await carregar(caminho);
    assert.equal(palavraPlural(1, "sugestão", "sugestões"), "sugestão");
    assert.equal(palavraPlural(0, "sugestão", "sugestões"), "sugestões");
    assert.equal(palavraPlural(5, "sugestão", "sugestões"), "sugestões");
  });
}

test("web e API têm a mesma função", () => {
  // Compara só o código: os comentários de cada cópia apontam para a outra.
  const ler = (c) => readFileSync(new URL(c, import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\/\s*/g, "");
  assert.equal(ler(copias.web), ler(copias.api));
});
