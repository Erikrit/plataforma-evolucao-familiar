/**
 * Erros de validação de Cuidados (V2-EXPERIENCIA, ticket 03, CUI-V2-02/03).
 * Rodar: npm run test -w @pef/web
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const fonte = readFileSync(
  new URL("../src/lib/erro-validacao-cuidados.ts", import.meta.url),
  "utf8",
);
const { outputText } = ts.transpileModule(fonte, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const {
  MSG_HORARIOS_REPETIDOS,
  DICA_HORARIOS_DISTRIBUIDOS,
  erroHorariosRepetidos,
  resolverErroValidacaoCuidados,
  ehErroRedeOuServidor,
} = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
);

test("horários repetidos avisam antes do envio com título e dica", () => {
  const erro = erroHorariosRepetidos(["08:00", "12:00", "08:00"]);
  assert.equal(erro?.titulo, MSG_HORARIOS_REPETIDOS);
  assert.match(erro?.texto ?? "", /08:00 nas doses 1 e 3/);
  assert.equal(erro?.dica, DICA_HORARIOS_DISTRIBUIDOS);
  assert.equal(erro?.campo, "cuidado-med-horario-0");
});

test("sem repetição não gera aviso local", () => {
  assert.equal(erroHorariosRepetidos(["08:00", "12:00"]), null);
});

test("mensagem da API de horários repetidos vira o mesmo título", () => {
  const erro = resolverErroValidacaoCuidados(MSG_HORARIOS_REPETIDOS);
  assert.equal(erro.titulo, MSG_HORARIOS_REPETIDOS);
  assert.equal(erro.dica, DICA_HORARIOS_DISTRIBUIDOS);
});

test("mensagem conhecida ganha título e correção", () => {
  const erro = resolverErroValidacaoCuidados(
    "A quantidade de horários precisa ser a mesma das doses ao dia.",
  );
  assert.equal(erro.titulo, "Horários e doses");
  assert.equal(
    erro.texto,
    "A quantidade de horários precisa ser a mesma das doses ao dia.",
  );
});

test("mensagem antiga ainda mapeia para o tom novo", () => {
  const erro = resolverErroValidacaoCuidados(
    "Confira os horários: a quantidade deve coincidir com as doses ao dia.",
  );
  assert.equal(erro.titulo, "Horários e doses");
  assert.equal(
    erro.texto,
    "A quantidade de horários precisa ser a mesma das doses ao dia.",
  );
});

test("falha de rede é distinguível de validação", () => {
  assert.equal(ehErroRedeOuServidor(new Error("Failed to fetch")), true);
  assert.equal(ehErroRedeOuServidor(new Error(MSG_HORARIOS_REPETIDOS)), false);
});
