/**
 * Família Viva na página da pessoa e no Histórico (V2-EXPERIENCIA, ticket 14, VIV-08/VIV-09).
 * Rodar: npm run test -w @pef/web
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const fonte = readFileSync(
  new URL("../src/lib/areas-pessoa.ts", import.meta.url),
  "utf8",
);
const { outputText } = ts.transpileModule(fonte, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { areasAutorizadasPessoa, areaDoEvento } = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
);

const todas = [
  { id: "cuidados", rotulo: "Cuidados", disponivel: true },
  { id: "desenvolvimento", rotulo: "Desenvolvimento", disponivel: true },
  { id: "historico", rotulo: "Histórico", disponivel: true },
  { id: "resumo", rotulo: "Resumo", disponivel: true },
];

test("página da pessoa mostra as quatro áreas quando todas são autorizadas, com rota", () => {
  assert.deepEqual(areasAutorizadasPessoa(todas), [
    { area: "cuidados", caminho: "/cuidados" },
    { area: "desenvolvimento", caminho: "/desenvolvimento/biblioteca" },
    { area: "historico", caminho: "/historico" },
    { area: "resumo", caminho: "/resumo" },
  ]);
});

test("área não autorizada não vira cartão", () => {
  const soCuidados = [
    { id: "cuidados", rotulo: "Cuidados", disponivel: true },
    { id: "desenvolvimento", rotulo: "Desenvolvimento", disponivel: false },
    { id: "historico", rotulo: "Histórico", disponivel: true },
    { id: "resumo", rotulo: "Resumo", disponivel: true },
  ];
  assert.deepEqual(
    areasAutorizadasPessoa(soCuidados).map((a) => a.area),
    ["cuidados", "historico", "resumo"],
  );
});

test("sem nenhuma área autorizada, nenhum cartão; id desconhecido é ignorado", () => {
  assert.deepEqual(
    areasAutorizadasPessoa(todas.map((a) => ({ ...a, disponivel: false }))),
    [],
  );
  assert.deepEqual(
    areasAutorizadasPessoa([{ id: "outra", rotulo: "Outra", disponivel: true }]),
    [],
  );
  assert.deepEqual(areasAutorizadasPessoa(undefined), []);
});

test("evento do Histórico usa o domínio enviado pela API", () => {
  assert.equal(areaDoEvento({ tipo: "dose", dominio: "cuidados" }), "cuidados");
  assert.equal(
    areaDoEvento({ tipo: "participacao", dominio: "desenvolvimento" }),
    "desenvolvimento",
  );
});

test("sem domínio, a área vem do tipo: brincadeira, jogo e resgate são Desenvolvimento", () => {
  for (const tipo of [
    "participacao",
    "correcao_participacao",
    "conclusao_fase_jogo",
    "resgate_recompensa",
  ]) {
    assert.equal(areaDoEvento({ tipo }), "desenvolvimento", tipo);
  }
  for (const tipo of ["dose", "consulta", "exame", "anexo", "atividade_apoio"]) {
    assert.equal(areaDoEvento({ tipo }), "cuidados", tipo);
  }
});
