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
const { opcoesRelatoDose, seloSituacaoDose } = await import(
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

// Ticket 12 (VIV-02): status da dose em selo com texto, sem depender só da cor.
// PILOTO-01 11a (protótipo 09 v1): cada situação tem ícone próprio; "Informou que
// não tomou" fica neutro, como "Sem confirmação" (decisão humana de 17/12/2026).
test("selo da dose traz rótulo, tom e ícone para cada situação", () => {
  assert.deepEqual(seloSituacaoDose("tomou_conforme_informacao"), {
    tom: "sucesso",
    rotulo: "Tomou conforme o relato",
    icone: "check",
  });
  assert.deepEqual(seloSituacaoDose("informou_nao_tomou"), {
    tom: "neutro",
    rotulo: "Informou que não tomou",
    icone: "traco",
  });
  assert.deepEqual(seloSituacaoDose("sem_confirmacao"), {
    tom: "neutro",
    rotulo: "Sem confirmação",
    icone: "vazio",
  });
});

test("as quatro situações da dose têm ícones distintos", () => {
  const icones = [
    seloSituacaoDose("tomou_conforme_informacao").icone,
    seloSituacaoDose("informou_nao_tomou").icone,
    seloSituacaoDose("sem_confirmacao").icone,
    seloSituacaoDose("sem_confirmacao", "07:00", new Date(2026, 11, 5, 6, 0)).icone,
  ];
  assert.equal(new Set(icones).size, 4);
});

test("situação desconhecida cai em 'Sem confirmação'", () => {
  assert.equal(seloSituacaoDose("qualquer").rotulo, "Sem confirmação");
});

// Ticket 16 (H4): antes do horário a dose sem relato está "A confirmar";
// "Sem confirmação" só depois que o horário chegou.
const hojeAs = (hh, mm) => new Date(2026, 11, 5, hh, mm, 0, 0);

test("dose sem relato antes do horário mostra 'A confirmar'", () => {
  assert.deepEqual(seloSituacaoDose("sem_confirmacao", "07:00", hojeAs(6, 59)), {
    tom: "informacao",
    rotulo: "A confirmar",
    icone: "relogio",
  });
});

test("dose sem relato na hora mostra 'Sem confirmação'", () => {
  assert.equal(
    seloSituacaoDose("sem_confirmacao", "07:00", hojeAs(7, 0)).rotulo,
    "Sem confirmação",
  );
});

test("dose sem relato depois do horário mostra 'Sem confirmação'", () => {
  assert.equal(
    seloSituacaoDose("sem_confirmacao", "07:00", hojeAs(15, 30)).rotulo,
    "Sem confirmação",
  );
});

test("relato registrado vale antes do horário", () => {
  assert.equal(
    seloSituacaoDose("tomou_conforme_informacao", "22:00", hojeAs(8, 0)).rotulo,
    "Tomou conforme o relato",
  );
});

test("horário inválido não esconde a falta de confirmação", () => {
  assert.equal(
    seloSituacaoDose("sem_confirmacao", "sem hora", hojeAs(1, 0)).rotulo,
    "Sem confirmação",
  );
});
