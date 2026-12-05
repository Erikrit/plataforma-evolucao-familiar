/**
 * Palco da partida (V2-PALCO, ticket 01, PAL-04): quando pedir a tela cheia do navegador.
 * Rodar: npm run test -w @pef/web
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const fonte = readFileSync(new URL("../src/lib/palco-partida.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(fonte, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { deveEntrarEmTelaCheia } = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
);

const celularNoNavegador = { suportada: true, emTelaCheia: false, instalado: false, toqueGrosso: true };

test("celular no navegador comum com a API disponível pede a tela cheia no gesto", () => {
  assert.equal(deveEntrarEmTelaCheia(celularNoNavegador), true);
});

test("sem a API (iPhone) não pede: o ganho vem do PWA e do dvh", () => {
  assert.equal(deveEntrarEmTelaCheia({ ...celularNoNavegador, suportada: false }), false);
});

test("PWA instalado já não tem barra do navegador: não pede", () => {
  assert.equal(deveEntrarEmTelaCheia({ ...celularNoNavegador, instalado: true }), false);
});

test("já em tela cheia: não pede de novo", () => {
  assert.equal(deveEntrarEmTelaCheia({ ...celularNoNavegador, emTelaCheia: true }), false);
});

test("mouse ou caneta fina (computador): não toma a tela", () => {
  assert.equal(deveEntrarEmTelaCheia({ ...celularNoNavegador, toqueGrosso: false }), false);
});
