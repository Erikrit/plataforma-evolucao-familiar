/**
 * Janela jogável do palco (V2-PALCO, ticket 01B; PAL-IM-02, PAL-IM-ACE-03): o cenário cobre a tela
 * inteira e o HUD fica por cima; a parte que o HUD não cobre é onde as peças podem ficar.
 * Rodar: npm run test -w @pef/web
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const fonte = readFileSync(new URL("../src/componentes/desenvolvimento/jogos/janela-jogo.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(fonte, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { folgasDoHud, retanguloRelativo } = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
);

const caixa = (top, bottom, left = 0, right = 390) => ({ top, bottom, left, right, width: right - left, height: bottom - top });
const palco = caixa(0, 844);

test("faixa de cima soma no topo e faixa de baixo na base, contadas da borda do palco", () => {
  assert.deepEqual(folgasDoHud(palco, [caixa(0, 60), caixa(774, 844)]), { topo: 60, base: 70 });
});

test("em paisagem baixa as duas faixas ficam em cima: só o topo conta", () => {
  const deitado = caixa(0, 390, 0, 844);
  assert.deepEqual(folgasDoHud(deitado, [caixa(0, 56, 0, 600), caixa(0, 52, 600, 844)]), { topo: 56, base: 0 });
});

test("faixa vazia (sem controles, altura zero) não toma espaço", () => {
  assert.deepEqual(folgasDoHud(palco, [caixa(0, 60), caixa(0, 0, 0, 0)]), { topo: 60, base: 0 });
});

test("palco deslocado na página: folgas contadas a partir dele", () => {
  assert.deepEqual(folgasDoHud(caixa(100, 944), [caixa(100, 164), caixa(900, 944)]), { topo: 64, base: 44 });
});

test("retângulo da janela relativo ao alvo da cena, preso dentro dele", () => {
  assert.deepEqual(retanguloRelativo(caixa(0, 844), caixa(60, 774, 0, 390)), { x: 0, y: 60, largura: 390, altura: 714 });
  // Janela maior que o alvo (cena menor que o palco): fica do tamanho do alvo.
  assert.deepEqual(retanguloRelativo(caixa(100, 500), caixa(60, 774)), { x: 0, y: 0, largura: 390, altura: 400 });
  // Sem janela: o alvo inteiro.
  assert.deepEqual(retanguloRelativo(caixa(0, 844), null), { x: 0, y: 0, largura: 390, altura: 844 });
});
