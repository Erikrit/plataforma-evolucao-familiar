/**
 * Revisão 08F / H6: placa com nome + fase; texto de mecânica só em Dica / Como jogar.
 * Rodar: node --test scripts/tracado-titulo-08f.test.mjs
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const partida = readFileSync(
  new URL("../src/componentes/desenvolvimento/jogos/partida-jogo.tsx", import.meta.url),
  "utf8",
);
const tracado = readFileSync(
  new URL("../src/componentes/desenvolvimento/jogos/tabuleiro-tracado.tsx", import.meta.url),
  "utf8",
);

test("Ligue os Pontos usa placa de mesa (nome + Fase N)", () => {
  assert.match(partida, /tema\.id === "tracado"/);
  assert.match(partida, /placasDeMesa \? `Fase \$\{fase\.numero\}`/);
});

test("tabuleiro do traçado não coloca instrução persistente no HUD", () => {
  const jsx = tracado.slice(tracado.indexOf("return ("));
  assert.doesNotMatch(jsx, /Toque em cada ponto|em ordem; não precisa/i);
  assert.match(jsx, /ligados\} de \{total\}/);
});
