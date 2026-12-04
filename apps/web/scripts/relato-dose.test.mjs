/**
 * Relato de dose na Rotina (V2-EXPERIENCIA, ticket 11, CUI-F03 / fluxo 3).
 * Rodar: npm run test -w @pef/web
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const fonte = readFileSync(
  new URL("../src/lib/relato-dose.ts", import.meta.url),
  "utf8",
);
const { outputText } = ts.transpileModule(fonte, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { opcoesRelatoDose } = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
);

test("sem confirmação oferece as duas situações e registra (POST)", () => {
  const r = opcoesRelatoDose({ situacao: "sem_confirmacao", registroId: null });
  assert.equal(r.acao, "registrar");
  assert.deepEqual(r.situacoes, [
    "tomou_conforme_informacao",
    "informou_nao_tomou",
  ]);
});

test("relato 'tomou' oferece só corrigir para 'não tomou' (PATCH)", () => {
  const r = opcoesRelatoDose({
    situacao: "tomou_conforme_informacao",
    registroId: "reg_1",
  });
  assert.equal(r.acao, "corrigir");
  assert.equal(r.registroId, "reg_1");
  assert.deepEqual(r.situacoes, ["informou_nao_tomou"]);
});

test("relato 'não tomou' oferece só corrigir para 'tomou' (PATCH)", () => {
  const r = opcoesRelatoDose({
    situacao: "informou_nao_tomou",
    registroId: "reg_2",
  });
  assert.equal(r.acao, "corrigir");
  assert.equal(r.registroId, "reg_2");
  assert.deepEqual(r.situacoes, ["tomou_conforme_informacao"]);
});

test("com registroId nunca registra de novo, mesmo com situação desconhecida", () => {
  const r = opcoesRelatoDose({ situacao: "outra", registroId: "reg_3" });
  assert.equal(r.acao, "corrigir");
  assert.equal(r.registroId, "reg_3");
  assert.deepEqual(r.situacoes, [
    "tomou_conforme_informacao",
    "informou_nao_tomou",
  ]);
});
