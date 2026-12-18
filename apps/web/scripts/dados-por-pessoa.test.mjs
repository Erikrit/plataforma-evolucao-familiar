/**
 * Dados de saúde presos à pessoa da tela (PILOTO-01 ticket 11e, PIL-P02-03):
 * Medicamentos e Consultas não mostram nada da pessoa anterior ao trocar de
 * pessoa, nem quando a nova falha nem quando a resposta da anterior chega depois.
 * Rodar: npm run test -w @pef/web
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const fonte = readFileSync(new URL("../src/lib/dados-por-pessoa.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(fonte, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { dadosDaPessoa, receberDadosDaPessoa } = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
);

const remedioAna = [{ id: "m1", nome: "Remédio da Ana" }];
const remedioBia = [{ id: "m2", nome: "Remédio da Bia" }];

test("antes de qualquer resposta, nada carregado", () => {
  assert.equal(dadosDaPessoa(null, "ana"), null);
});

test("fluxo normal: a resposta da pessoa da tela fica e aparece", () => {
  const estado = receberDadosDaPessoa(null, "ana", "ana", remedioAna);
  assert.deepEqual(dadosDaPessoa(estado, "ana"), remedioAna);
  // Recarregar a mesma pessoa (após cadastrar ou atualizar) troca os dados.
  const recarregado = receberDadosDaPessoa(estado, "ana", "ana", []);
  assert.deepEqual(dadosDaPessoa(recarregado, "ana"), []);
});

test("trocar de pessoa com falha na nova: nada da anterior aparece", () => {
  const estado = receberDadosDaPessoa(null, "ana", "ana", remedioAna);
  // A carga da Bia falha: nenhuma resposta chega, o estado continua o da Ana.
  assert.equal(dadosDaPessoa(estado, "bia"), null);
});

test("resposta atrasada da anterior não sobrescreve a atual", () => {
  let estado = receberDadosDaPessoa(null, "ana", "ana", remedioAna);
  // Tela já na Bia: a resposta da Bia chega e depois a da Ana, atrasada.
  estado = receberDadosDaPessoa(estado, "bia", "bia", remedioBia);
  estado = receberDadosDaPessoa(estado, "bia", "ana", remedioAna);
  assert.deepEqual(dadosDaPessoa(estado, "bia"), remedioBia);
});

test("resposta atrasada da anterior antes da atual: descartada, segue carregando", () => {
  let estado = receberDadosDaPessoa(null, "ana", "ana", remedioAna);
  estado = receberDadosDaPessoa(estado, "bia", "ana", [{ id: "m3", nome: "Outro da Ana" }]);
  assert.equal(dadosDaPessoa(estado, "bia"), null);
});
