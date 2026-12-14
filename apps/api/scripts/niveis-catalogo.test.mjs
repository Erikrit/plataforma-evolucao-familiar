/**
 * Calibração de níveis por deslocamento de fase (V2-PALCO 08B).
 * Rodar: npm run test -w @pef/api -- scripts/niveis-catalogo.test.mjs
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DESLOCAMENTOS_NIVEL,
  enriquecerFasesComNiveis,
  NIVEIS_COM_DESLOCAMENTO,
} from "../prisma/niveis-catalogo.mjs";

test("deslocamentos oficiais: Médio +5, Difícil +8, Expert +10", () => {
  assert.deepEqual(DESLOCAMENTOS_NIVEL, { medio: 5, dificil: 8, expert: 10 });
  assert.deepEqual(NIVEIS_COM_DESLOCAMENTO, ["medio", "dificil", "expert"]);
});

test("enriquece as 15 fases com os quatro níveis sem alterar o Fácil na raiz", () => {
  const fases = Array.from({ length: 15 }, (_, i) => ({
    numero: i + 1,
    configuracao: { valor: i + 1, variantes: [i, i + 100] },
  }));
  const enriquecidas = enriquecerFasesComNiveis(fases);
  assert.equal(enriquecidas.length, 15);
  assert.deepEqual(enriquecidas[0].configuracao.valor, 1);
  assert.equal(enriquecidas[0].configuracao.niveis.medio.valor, 6);
  assert.equal(enriquecidas[0].configuracao.niveis.dificil.valor, 9);
  assert.equal(enriquecidas[0].configuracao.niveis.expert.valor, 11);
  assert.equal(enriquecidas[14].configuracao.niveis.medio.valor, 15);
  assert.equal(enriquecidas[14].configuracao.niveis.expert.valor, 15);
  assert.notEqual(enriquecidas[0].configuracao.niveis.medio, fases[5].configuracao);
});

test("preserva calibração já nomeada e só completa níveis ausentes", () => {
  const fases = [
    { numero: 1, configuracao: { cenarios: ["a"], niveis: { medio: { cenarios: ["m"] } } } },
    { numero: 2, configuracao: { cenarios: ["b"] } },
  ];
  const [fase1] = enriquecerFasesComNiveis(fases, { medio: 1, dificil: 1, expert: 1 });
  assert.deepEqual(fase1.configuracao.cenarios, ["a"]);
  assert.deepEqual(fase1.configuracao.niveis.medio, { cenarios: ["m"] });
  assert.deepEqual(fase1.configuracao.niveis.dificil, { cenarios: ["b"] });
  assert.deepEqual(fase1.configuracao.niveis.expert, { cenarios: ["b"] });
});
