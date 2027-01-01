import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { aplicar, consultar, criarEstado } from "../src/dominio.mjs";

const catalogo = JSON.parse(readFileSync("fixtures/catalogo.json", "utf8"));

test("uma observação aparece nas duas trilhas; Feito não cria observação", () => {
  let e = aplicar(catalogo, criarEstado(), { id: "1", ator: "responsavel", tipo: "ASSUMIR", trilha: "leitura" }).estado;
  e = aplicar(catalogo, e, { id: "2", ator: "responsavel", tipo: "FEITO", trilha: "leitura", experiencia: "LEI-01" }).estado;
  assert.deepEqual(consultar(catalogo, e, "responsavel").trilhas.map((t) => t.evidencias.length), [0, 0]);
  e = aplicar(catalogo, e, { id: "3", ator: "responsavel", tipo: "OBSERVAR", trilha: "leitura", experiencia: "LEI-03", ocasiao: "2026-12-30", contexto: "Em casa", meio: "GESTOS", apoio: "COM_AJUDA" }).estado;
  assert.deepEqual(consultar(catalogo, e, "responsavel").trilhas.map((t) => t.evidencias.map((o) => o.id)), [["3"], ["3"]]);
});

test("ator só com Cuidados é recusado", () => {
  assert.deepEqual(consultar(catalogo, criarEstado(), "cuidador"), { ok: false, motivo: "NAO_AUTORIZADO" });
});
