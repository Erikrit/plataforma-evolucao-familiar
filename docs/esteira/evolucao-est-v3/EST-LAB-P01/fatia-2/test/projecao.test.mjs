import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { projetar } from "../src/projecao.mjs";

const HOJE = "2026-12-29";
const fixture = () => JSON.parse(readFileSync(new URL("../fixtures/central.json", import.meta.url), "utf8"));
const ids = (lista) => lista.map((item) => item.id);

test("CEN-01: a fila traz só o que espera pelo Presidente, do mais antigo para o mais novo", () => {
  const dados = fixture();
  const { fila } = projetar(dados, HOJE);

  assert.deepEqual(ids(fila), ["EX-02", "EX-01"]);
  assert.deepEqual(fila.map((item) => item.diasParado), [9, 3]);
  assert.equal(fila[1].pergunta, "Qual frente vem primeiro?");
  assert.deepEqual(fila[1].opcoes, ["V2", "V3"]);
  assert.deepEqual(dados, fixture(), "os dados de entrada não mudam");
});

test("CEN-02: todo outro item válido fica fora da fila, com seus campos e o motivo", () => {
  const { foraDaFila } = projetar(fixture(), HOJE);

  assert.deepEqual(ids(foraDaFila), ["EX-03", "EX-04", "EX-05", "EX-06"]);
  for (const item of foraDaFila) assert.ok(item.motivo.trim(), `${item.id} sem motivo`);
  assert.equal(foraDaFila[0].titulo, "Nome interno de um campo");
});

test("CEN-03: decisão condicional do Presidente fica fora da fila, com a condição", () => {
  const { fila, foraDaFila } = projetar(fixture(), HOJE);

  assert.ok(!ids(fila).includes("EX-04"));
  const condicional = foraDaFila.find((item) => item.id === "EX-04");
  assert.equal(condicional.condicao, "Depois da adoção formal da EST-V3");
  assert.match(condicional.motivo, /CONDICIONAL/);
});

test("CEN-04: item inválido vai para inválidos e os demais seguem", () => {
  const dados = fixture();
  const semId = { ...dados.itens[0] };
  delete semId.id;
  const dataImpossivel = { ...dados.itens[0], id: "EX-08", desde: "2026-02-30" };
  dados.itens.push(semId, null, dataImpossivel);
  const { fila, foraDaFila, invalidos } = projetar(dados, HOJE);

  assert.deepEqual(ids(invalidos), ["EX-07", null, null, "EX-08"]);
  for (const invalido of invalidos) {
    assert.deepEqual(Object.keys(invalido), ["id", "motivo"]);
    assert.ok(invalido.motivo.trim());
  }
  assert.match(invalidos[0].motivo, /situacao/);
  assert.match(invalidos[0].motivo, /desde/);
  assert.doesNotMatch(invalidos[0].motivo, /invalid |expected/i, "motivo em português");
  assert.equal(fila.length + foraDaFila.length + invalidos.length, dados.itens.length, "nenhum item some");
});

test("CEN-05: cada item e cada frente mostram a atualidade da fonte", () => {
  const dados = fixture();
  dados.itens[0].fonte.atualizadoEm = "2026-12-22";
  dados.itens[1].fonte.atualizadoEm = "2026-12-21";
  const { fila, foraDaFila, frentes } = projetar(dados, HOJE);

  const atualidade = Object.fromEntries([...fila, ...foraDaFila].map((item) => [item.id, item.atualidade]));
  assert.equal(atualidade["EX-01"], "ATUAL", "7 dias ainda é atual");
  assert.equal(atualidade["EX-02"], "DESATUALIZADA", "8 dias já não é");
  assert.equal(atualidade["EX-06"], "NÃO DEMONSTRADA");
  assert.deepEqual(frentes.map((frente) => [frente.nome, frente.atualidade]), [
    ["EST-V3", "ATUAL"],
    ["Piloto de jogos", "DESATUALIZADA"],
  ]);
});

test("CEN-07: item sem data entra no começo da fila, sem dias parado", () => {
  const dados = fixture();
  dados.itens.push({ ...dados.itens[0], id: "EX-09", desde: null });
  const { fila, invalidos } = projetar(dados, HOJE);

  assert.deepEqual(ids(fila), ["EX-09", "EX-02", "EX-01"]);
  assert.deepEqual(fila.map((item) => item.diasParado), [null, 9, 3]);
  assert.deepEqual(ids(invalidos), ["EX-07"]);
});

test("CEN-13: fonte com data futura conta como não demonstrada, em item e em frente", () => {
  const dados = fixture();
  dados.itens[0].fonte.atualizadoEm = "2026-12-30";
  dados.itens[1].fonte.atualizadoEm = HOJE;
  dados.frentes[0].fonte.atualizadoEm = "2027-01-15";
  const { fila, frentes } = projetar(dados, HOJE);

  assert.deepEqual(fila.map((item) => [item.id, item.atualidade]), [
    ["EX-02", "ATUAL"],
    ["EX-01", "NÃO DEMONSTRADA"],
  ]);
  assert.equal(frentes[0].atualidade, "NÃO DEMONSTRADA");
});

test("CEN-05: indicador sem valor aparece como NÃO COLETADO, e zero continua zero", () => {
  const dados = fixture();
  dados.indicadores.push({ nome: "Falhas", valor: 0 });

  assert.deepEqual(projetar(dados, HOJE).indicadores, [
    { nome: "Tokens por ticket", valor: "NÃO COLETADO" },
    { nome: "Tickets concluídos", valor: 39 },
    { nome: "Falhas", valor: 0 },
  ]);
});
