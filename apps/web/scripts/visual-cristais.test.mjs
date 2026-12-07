/**
 * Visual do Jardim dos Cristais (V2-JOGOS-2D, ticket 03B).
 * Literais do protótipo aprovado Jardim-dos-Cristais-v2.html.
 * Rodar: node --test scripts/visual-cristais.test.mjs (em apps/web)
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const fonte = readFileSync(
  new URL("../src/componentes/desenvolvimento/jogos/cristais/cena-cristais.ts", import.meta.url),
  "utf8",
);
const { outputText } = ts.transpileModule(fonte, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const cena = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);

const PROTOTIPO = [
  { simbolo: "◆", nome: "ametista", brilho: 0xd98afa, gema: 0x5f358d },
  { simbolo: "⬢", nome: "esmeralda", brilho: 0x77dd97, gema: 0x126052 },
  { simbolo: "▲", nome: "rubi", brilho: 0xff8779, gema: 0xa02e49 },
  { simbolo: "✦", nome: "safira", brilho: 0x82e8ff, gema: 0x255d98 },
  { simbolo: "●", nome: "citrino", brilho: 0xffeab2, gema: 0xaf6a14 },
  { simbolo: "■", nome: "turmalina", brilho: 0xf4a0cf, gema: 0x984b79 },
];

test("03B: tipos do Jardim batem com símbolos e cores do protótipo", () => {
  assert.equal(cena.TIPOS_CRISTAL.length, 6);
  for (let i = 0; i < PROTOTIPO.length; i += 1) {
    const tipo = cena.TIPOS_CRISTAL[i];
    const esperado = PROTOTIPO[i];
    assert.equal(tipo.simbolo, esperado.simbolo, `tipo ${i} símbolo`);
    assert.equal(tipo.nome, esperado.nome, `tipo ${i} nome`);
    assert.equal(tipo.brilho, esperado.brilho, `tipo ${i} brilho`);
    assert.equal(tipo.gema, esperado.gema, `tipo ${i} gema`);
  }
  assert.equal(cena.nomeDoTipo(2), "rubi");
  assert.equal(cena.CORES_CENA.tabuleiro, 0x0b302e);
  assert.equal(cena.CORES_CENA.bordaTabuleiro, 0xc19961);
});

test("03B: fundo webp do protótipo está na arte do jogo", () => {
  const arquivo = new URL(
    "../src/componentes/desenvolvimento/jogos/arte/cristais/jardim.webp",
    import.meta.url,
  );
  assert.ok(existsSync(arquivo), "jardim.webp ausente");
  const bytes = readFileSync(arquivo);
  assert.ok(bytes.length > 10_000, "webp pequeno demais");
  assert.equal(bytes[0], 0x52); // R
  assert.equal(bytes[1], 0x49); // I
  assert.equal(bytes[2], 0x46); // F
  assert.equal(bytes[3], 0x46); // F
});
