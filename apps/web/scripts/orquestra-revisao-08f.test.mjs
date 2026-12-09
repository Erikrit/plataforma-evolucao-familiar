/**
 * Revisão 08F / H10: um instrumento, nome e nota por cartão, sem animais; sem rótulos sobrepostos ao Pixi.
 * Rodar: node --test scripts/orquestra-revisao-08f.test.mjs
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const cena = readFileSync(
  new URL("../src/componentes/desenvolvimento/jogos/orquestra/cena.ts", import.meta.url),
  "utf8",
);
const tabuleiro = readFileSync(
  new URL("../src/componentes/desenvolvimento/jogos/orquestra/tabuleiro.tsx", import.meta.url),
  "utf8",
);
const css = readFileSync(
  new URL("../src/componentes/desenvolvimento/jogos/orquestra/tabuleiro.module.css", import.meta.url),
  "utf8",
);

test("cena Pixi desenha só o cartão, sem emoji nem texto de músico", () => {
  assert.doesNotMatch(cena, /EMOJIS/);
  assert.doesNotMatch(cena, /new Text\(/);
  assert.match(cena, /roundRect/);
});

test("tabuleiro mostra ícone, nota e instrumento uma vez, sem animal", () => {
  // Protótipo homologado no 08F (3f67e85): o ícone do instrumento substitui o nome do animal.
  assert.doesNotMatch(tabuleiro, /EMOJIS\[codigo\]/);
  assert.doesNotMatch(tabuleiro, /estilos\.emoji/);
  assert.doesNotMatch(tabuleiro, /NOMES\[codigo\]/);
  assert.match(tabuleiro, /ICONES_INSTRUMENTOS\[codigo\]/);
  assert.match(tabuleiro, /NOTAS\[codigo\]/);
  assert.match(tabuleiro, /[^_]INSTRUMENTOS\[codigo\]/);
});

test("CSS do cartão não reserva espaço de emoji animal", () => {
  assert.doesNotMatch(css, /\.musicos button \.emoji/);
});
