/**
 * Base visual compartilhada (PILOTO-01, ticket 10; PIL-P02-02 e PIL-P02-04).
 * Tokens do protótipo 09 v1 aceito (MOD-01 a MOD-06): uma só fonte em `src/tema/tokens.ts`.
 * Rodar: npm run test -w @pef/web
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const fonte = readFileSync(
  new URL("../src/tema/tokens.ts", import.meta.url),
  "utf8",
);
const { outputText } = ts.transpileModule(fonte, {
  compilerOptions: {
    module: ts.ModuleKind.ESNext,
    target: ts.ScriptTarget.ES2022,
  },
});
const {
  coresPef,
  TONS_SELO,
  PALETA_CUIDADOS,
  TIPOGRAFIA,
  ALVOS,
  varsLeituraCuidados,
} = await import(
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

test("tokens novos do protótipo entram como acréscimo a coresPef, sem trocar os vigentes", () => {
  assert.equal(coresPef.primaria, "#3A4FE0");
  assert.equal(coresPef.cuidadosIcone, "#0B6B53");
  assert.equal(coresPef.okTexto, "#0B5E49");
  assert.equal(coresPef.neutroFundo, "#EEF0F7");
  assert.equal(coresPef.neutroTexto, "#3F4770");
  assert.equal(coresPef.erroFundo, "#FDECEF");
  assert.equal(coresPef.erroTexto, "#A3123A");
  assert.match(coresPef.sombraAlta, /14px 34px/);
});

test("todo tom de selo tem texto com 4,5:1 ou mais sobre o fundo (Guia §6)", () => {
  assert.deepEqual(Object.keys(TONS_SELO).sort(), [
    "atencao",
    "informacao",
    "neutro",
    "sucesso",
  ]);
  for (const [tom, { fundo, texto }] of Object.entries(TONS_SELO)) {
    const razao = contraste(texto, fundo);
    assert.ok(razao >= 4.5, `${tom}: ${razao.toFixed(2)}:1`);
  }
});

test("pares de texto do protótipo passam de 4,5:1", () => {
  const pares = [
    ["erro", coresPef.erroTexto, coresPef.erroFundo],
    ["secundário", coresPef.textoSecundario, coresPef.fundo],
    ["branco na ação principal", "#FFFFFF", coresPef.primaria],
    ["branco no botão de Cuidados", "#FFFFFF", coresPef.cuidadosIcone],
  ];
  for (const [nome, texto, fundo] of pares) {
    const razao = contraste(texto, fundo);
    assert.ok(razao >= 4.5, `${nome}: ${razao.toFixed(2)}:1`);
  }
});

test("paleta Cuidados: 10 tons e o tom 6 (botão cheio) é a cor do tema, com texto branco legível", () => {
  assert.equal(PALETA_CUIDADOS.length, 10);
  assert.equal(PALETA_CUIDADOS[6], coresPef.cuidadosIcone);
  for (const tom of PALETA_CUIDADOS.slice(6)) {
    assert.ok(contraste("#FFFFFF", tom) >= 4.5, `branco sobre ${tom}`);
  }
});

test("MOD-01: corpo de 17 px nas telas e 18 px em Cuidados", () => {
  assert.equal(TIPOGRAFIA.corpo, 17);
  assert.equal(TIPOGRAFIA.corpoCuidados, 18);
  assert.equal(
    varsLeituraCuidados["--mantine-font-size-md"],
    "calc(1.125rem * var(--mantine-scale))",
  );
});

test("alvos de toque do protótipo ficam em 44 px ou mais (Guia §2)", () => {
  for (const [nome, px] of Object.entries(ALVOS)) {
    assert.ok(px >= 44, `${nome}: ${px} px`);
  }
  assert.equal(ALVOS.botao, 52);
});
