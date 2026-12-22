/**
 * Revisão 08F / H9: saída recortada no tabuleiro; bloqueio com contorno e mensagem, sem bordas por célula.
 * Rodar: node --test scripts/cobrinha-revisao-08f.test.mjs
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const css = readFileSync(
  new URL("../src/componentes/desenvolvimento/jogos/cobrinha/tabuleiro.module.css", import.meta.url),
  "utf8",
);
const tabuleiro = readFileSync(
  new URL("../src/componentes/desenvolvimento/jogos/cobrinha/tabuleiro.tsx", import.meta.url),
  "utf8",
);

test("grade recorta a saída no limite do tabuleiro", () => {
  assert.match(css, /\.grade\s*\{[^}]*overflow:\s*hidden/s);
});

test("bloqueio não desenha borda por célula de toque", () => {
  assert.doesNotMatch(
    css,
    /\.casa\[data-realce="1"\]\s*\{[^}]*box-shadow:\s*inset/s,
    "protótipo: contorno na cobra, sem quadros por célula",
  );
});

test("bloqueio expõe mensagem legível além do realce no canvas", () => {
  assert.match(tabuleiro, /data-bloqueio|role="status"/);
  assert.match(tabuleiro, /caminho|bloquead|outra cobra/i);
});

test("14x: cauda afilada e arredondada, sem triângulo que leia como seta", () => {
  const cena = readFileSync(
    new URL("../src/componentes/desenvolvimento/jogos/cobrinha/cena.ts", import.meta.url),
    "utf8",
  );
  assert.match(cena, /AFINA_CAUDA\s*=\s*\.55/);
  assert.match(cena, /g\.circle\(cauda\[0\], cauda\[1\], fino\)/, "ponta redonda");
  assert.doesNotMatch(cena, /cauda\[0\] - dx \* \.23/, "triângulo antigo da cauda");
});

test("14x: o alvo de toque é a célula e a faixa de aviso tem altura reservada", () => {
  assert.match(css, /\.casa\s*\{[^}]*min-height:\s*0/s, "botão de 44 px invadia a casa de cima");
  assert.match(css, /\.faixaAviso\s*\{[^}]*min-height:\s*3\.4rem/s, "grade não salta quando a mensagem aparece");
  assert.match(tabuleiro, /className=\{estilos\.faixaAviso\}/);
});
