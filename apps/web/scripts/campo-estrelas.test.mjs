/**
 * Campo da Trilha das Estrelas no palco (V2-PALCO, ticket 02; PAL-05 e PAL-11): o mundo cabe
 * inteiro na tela, e no celular em pé o campo 4:3 vira 3:4 trocando x e y, sem mudar distâncias.
 * Rodar: npm run test -w @pef/web
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const fonte = readFileSync(new URL("../src/componentes/desenvolvimento/jogos/estrelas/cena-estrelas.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(fonte, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { campoNoPalco, naTela, naArea, direcaoNaArea } = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
);

const perto = (a, b, onde) => assert.ok(Math.abs(a - b) < 1e-9, `${onde}: ${a} ≠ ${b}`);
const pertoPonto = (a, b, onde) => a.forEach((v, k) => perto(v, b[k], `${onde}[${k}]`));

test("palco mais alto que largo usa o campo em pé (3:4), na largura inteira, com o céu acima", () => {
  const campo = campoNoPalco(390, 600);
  assert.equal(campo.formato, "retrato");
  // Mundo 300 × 444 (céu 44 + campo 400) escalado por 1,3 e centrado na altura.
  perto(campo.escala, 1.3, "escala");
  pertoPonto([campo.x, campo.y, campo.largura, campo.altura], [0, 11.4 + 44 * 1.3, 390, 520], "campo");
});

test("palco largo usa o campo deitado (4:3) e o cenário ocupa as sobras dos lados", () => {
  const campo = campoNoPalco(1376, 688);
  assert.equal(campo.formato, "paisagem");
  perto(campo.escala, 2, "escala");
  pertoPonto([campo.x, campo.y, campo.largura, campo.altura], [288, 88, 800, 600], "campo");
  assert.equal(campoNoPalco(500, 500).formato, "paisagem", "quadrado fica deitado");
});

test("em pé, x e y trocam: o x da fase desce pela tela e o y vai para a direita", () => {
  const campo = campoNoPalco(390, 600);
  pertoPonto(naTela(campo, [0, 0]), [campo.x, campo.y], "canto");
  pertoPonto(naTela(campo, [1, 0]), [campo.x, campo.y + 520], "x = 1");
  pertoPonto(naTela(campo, [0, 1]), [campo.x + 390, campo.y], "y = 1");
});

test("a troca preserva distâncias: a solução de cada fase é a mesma nos dois formatos", () => {
  // 0,3 de largura da área 4:3 = 0,4 altura; em pé, 0,4 × 300 unidades × 1,3 = 156 px.
  const emPe = campoNoPalco(390, 600);
  const [a, b] = [naTela(emPe, [0.1, 0.5]), naTela(emPe, [0.4, 0.5])];
  perto(Math.hypot(b[0] - a[0], b[1] - a[1]), 156, "em pé");
  const deitado = campoNoPalco(1376, 688);
  const [c, d] = [naTela(deitado, [0.1, 0.5]), naTela(deitado, [0.4, 0.5])];
  perto(Math.hypot(d[0] - c[0], d[1] - c[1]), 0.4 * 300 * 2, "deitado");
});

test("toque na tela volta ao ponto da fase nos dois formatos, inclusive fora do campo", () => {
  for (const campo of [campoNoPalco(390, 600), campoNoPalco(1376, 688), campoNoPalco(844, 300)]) {
    for (const ponto of [[0.2, 0.7], [0.9, 0.1], [-0.1, 1.2]]) {
      pertoPonto(naArea(campo, ...naTela(campo, ponto)), ponto, `${campo.formato} ${ponto}`);
    }
  }
});

test("setas seguem a tela: em pé, para baixo anda no x da fase; deitado, nada muda", () => {
  assert.deepEqual(direcaoNaArea("retrato", [0, 1]), [1, 0]);
  assert.deepEqual(direcaoNaArea("retrato", [-1, 0]), [0, -1]);
  assert.deepEqual(direcaoNaArea("paisagem", [0, 1]), [0, 1]);
});

test("V2-PALCO 01B: com o HUD por cima, o mundo cabe na janela jogável e o cenário segue atrás", () => {
  // Palco 390 × 844 com 60 px de HUD em cima e 70 px embaixo: janela 390 × 714 a partir de y = 60.
  const janela = { x: 0, y: 60, largura: 390, altura: 714 };
  const campo = campoNoPalco(390, 844, janela);
  assert.equal(campo.formato, "retrato");
  perto(campo.escala, 1.3, "escala pela largura");
  // Mundo 444 × 1,3 = 577,2 de altura, centrado na janela: sobra (714 − 577,2) / 2 acima.
  perto(campo.y, 60 + (714 - 577.2) / 2 + 44 * 1.3, "campo abaixo do HUD de cima");
  assert.ok(campo.y + campo.altura <= 60 + 714 + 1e-9, "campo acima do HUD de baixo");
  // O toque continua voltando ao mesmo ponto da fase.
  pertoPonto(naArea(campo, ...naTela(campo, [0.3, 0.6])), [0.3, 0.6], "toque na janela");
});

test("V2-PALCO 01B: o formato segue a janela, e sem janela vale o palco inteiro", () => {
  // Paisagem baixa com o HUD numa faixa só em cima: janela mais larga que alta fica deitada.
  const campo = campoNoPalco(844, 390, { x: 30, y: 56, largura: 784, altura: 334 });
  assert.equal(campo.formato, "paisagem");
  assert.ok(campo.x >= 30 && campo.x + campo.largura <= 814 + 1e-9, "campo dentro da janela na largura");
  assert.ok(campo.y - 44 * campo.escala >= 56 - 1e-9, "céu do mundo abaixo do HUD");
  assert.deepEqual(campoNoPalco(390, 600, { x: 0, y: 0, largura: 390, altura: 600 }), campoNoPalco(390, 600));
});
