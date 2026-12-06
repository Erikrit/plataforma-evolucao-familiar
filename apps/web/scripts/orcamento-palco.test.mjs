/**
 * Tetos experimentais do palco (DEC-07, PAL-10 e ADR-020 item 6, revistos em 06/12/2026): 2,5 MB
 * transferidos na abertura fria, 800 kB de cenário, 600 kB de personagem e 64 MB de texturas
 * decodificadas. Testes de limite: no teto passa, um byte acima reprova.
 * Rodar: npm run test -w @pef/web
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { ORCAMENTO_PALCO, foraDoOrcamento } from "./orcamento-palco.mjs";

const KB = 1024;
const MB = 1024 * KB;

test("tetos da revisão DEC-07", () => {
  assert.deepEqual(ORCAMENTO_PALCO, {
    aberturaFria: 2.5 * MB,
    cenario: 800 * KB,
    personagem: 600 * KB,
    texturas: 64 * MB,
  });
});

test("no teto passa; um byte acima reprova, com o nome da medida", () => {
  const noTeto = { ...ORCAMENTO_PALCO };
  assert.deepEqual(foraDoOrcamento(noTeto), []);
  for (const medida of Object.keys(ORCAMENTO_PALCO)) {
    const acima = { ...noTeto, [medida]: ORCAMENTO_PALCO[medida] + 1 };
    const falhas = foraDoOrcamento(acima);
    assert.equal(falhas.length, 1, medida);
    assert.match(falhas[0], new RegExp("^" + medida + " "));
  }
});

test("medida ausente não conta; medida inválida reprova", () => {
  assert.deepEqual(foraDoOrcamento({ cenario: 10 * KB }), []);
  assert.equal(foraDoOrcamento({ personagem: Number.NaN }).length, 1);
  assert.equal(foraDoOrcamento({ texturas: -1 }).length, 1);
});
