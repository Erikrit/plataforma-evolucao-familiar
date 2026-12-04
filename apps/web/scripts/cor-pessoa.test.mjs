/**
 * Cor por pessoa (V2-EXPERIENCIA, ticket 02, V2-VIS-03; Guia de Experiência §2).
 * Rodar: npm run test -w @pef/web
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const fonte = readFileSync(new URL("../src/tema/cor-pessoa.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(fonte, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { corDaPessoa, PALETA_PESSOAS } = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
);

function luminancia(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contraste(a, b) {
  const [l1, l2] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

test("a paleta tem as seis cores do guia, nesta ordem", () => {
  assert.deepEqual(
    PALETA_PESSOAS.map((c) => c.nome),
    ["rosa", "sol", "ceu", "menta", "uva", "laranja"],
  );
});

test("a mesma pessoa recebe sempre a mesma cor", () => {
  for (const id of ["pessoa_laurinha_seed", "pessoa_vovo_seed", "cmabc123xyz", ""]) {
    assert.equal(corDaPessoa(id), corDaPessoa(id));
    assert.deepEqual(corDaPessoa(id), corDaPessoa(String(id)));
  }
});

test("a cor vem sempre da paleta de seis", () => {
  for (let i = 0; i < 200; i += 1) {
    assert.ok(PALETA_PESSOAS.includes(corDaPessoa(`pessoa-${i}`)));
  }
});

test("pessoas diferentes usam toda a paleta", () => {
  const usadas = new Set();
  for (let i = 0; i < 200; i += 1) usadas.add(corDaPessoa(`pessoa-${i}`).nome);
  assert.equal(usadas.size, 6);
});

test("texto da faixa e inicial do avatar têm contraste de pelo menos 4,5:1", () => {
  for (const cor of PALETA_PESSOAS) {
    assert.ok(
      contraste(cor.faixa, cor.textoFaixa) >= 4.5,
      `${cor.nome}: faixa ${contraste(cor.faixa, cor.textoFaixa).toFixed(2)}`,
    );
    assert.ok(
      contraste("#FFFFFF", cor.tinta) >= 4.5,
      `${cor.nome}: avatar ${contraste("#FFFFFF", cor.tinta).toFixed(2)}`,
    );
  }
});
