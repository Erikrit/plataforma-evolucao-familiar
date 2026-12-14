/**
 * Tons da Orquestra do Bosque (JOGOS-2D-V2 · Ritmo e áudio / ORQ-ACE).
 * Rodar: node --test scripts/som-orquestra.test.mjs
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const comoUrl = (js) => `data:text/javascript;base64,${Buffer.from(js).toString("base64")}`;
function transpilar(caminho) {
  const fonte = readFileSync(new URL(caminho, import.meta.url), "utf8");
  return ts.transpileModule(fonte, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
}

const preferenciaUrl = comoUrl(transpilar("../src/lib/comemoracao-jogo.ts"));
const somJs = transpilar("../src/lib/som-orquestra.ts").replace(
  /from\s+["']\.\/comemoracao-jogo["']/,
  `from "${preferenciaUrl}"`,
);
const {
  TONS_ORQUESTRA,
  frequenciaDoMusico,
  deveTocarTomOrquestra,
  tocarTomMusico,
  pararTonsOrquestra,
} = await import(comoUrl(somJs));

function memoria(inicial = {}) {
  const dados = new Map(Object.entries(inicial));
  return {
    getItem: (k) => (dados.has(k) ? dados.get(k) : null),
    setItem: (k, v) => dados.set(k, String(v)),
  };
}

test("cada músico (S/O/C/R/T/E) tem frequência distinta e estável na escala dó–lá", () => {
  const codigos = ["S", "O", "C", "R", "T", "E"];
  const freqs = codigos.map((c) => frequenciaDoMusico(c));
  assert.deepEqual(freqs, [
    TONS_ORQUESTRA.S,
    TONS_ORQUESTRA.O,
    TONS_ORQUESTRA.C,
    TONS_ORQUESTRA.R,
    TONS_ORQUESTRA.T,
    TONS_ORQUESTRA.E,
  ]);
  assert.equal(new Set(freqs).size, 6);
  for (let i = 1; i < freqs.length; i += 1) {
    assert.ok(freqs[i] > freqs[i - 1], "escala ascendente dó→lá");
  }
  assert.equal(frequenciaDoMusico("X"), null);
});

test("preferência de silenciar das comemorações anula o tom da partida", () => {
  assert.equal(deveTocarTomOrquestra(memoria()), true);
  assert.equal(deveTocarTomOrquestra(memoria({ "pef.jogos.som": "desligado" })), false);
  assert.equal(deveTocarTomOrquestra(memoria({ "pef.jogos.som": "ligado" })), true);
});

test("tocar e parar sem AudioContext não quebram a partida", () => {
  assert.doesNotThrow(() => tocarTomMusico("S", { armazenamento: memoria({ "pef.jogos.som": "desligado" }) }));
  assert.doesNotThrow(() => pararTonsOrquestra());
  assert.doesNotThrow(() => tocarTomMusico("Z", { armazenamento: memoria() }));
});
