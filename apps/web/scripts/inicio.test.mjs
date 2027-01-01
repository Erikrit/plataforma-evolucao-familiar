/**
 * Início modernizado (PILOTO-01 ticket 11, PIL-P02-03): botões por área do cartão
 * de pessoa e o "quando" de "Para acompanhar", com os dados que a API já envia.
 * Rodar: npm run test -w @pef/web
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const fonte = readFileSync(new URL("../src/lib/inicio.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(fonte, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { acoesCartaoInicio, quandoDestaque, dataDeHoje, estadoInicio } = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
);

const nenhuma = { cuidados: false, desenvolvimento: false, historico: false };

test("cartão ganha um botão por área autorizada, com o destino de antes", () => {
  assert.deepEqual(
    acoesCartaoInicio({ ...nenhuma, cuidados: true, desenvolvimento: true }),
    [
      { area: "cuidados", caminho: "/cuidados", rotulo: "Rotina de hoje" },
      { area: "desenvolvimento", caminho: "/desenvolvimento/biblioteca", rotulo: "Biblioteca" },
    ],
  );
  assert.deepEqual(acoesCartaoInicio({ ...nenhuma, desenvolvimento: true }), [
    { area: "desenvolvimento", caminho: "/desenvolvimento/biblioteca", rotulo: "Biblioteca" },
  ]);
});

test("sem Cuidados nem Desenvolvimento, o cartão mantém o destino único da V2", () => {
  assert.deepEqual(acoesCartaoInicio({ ...nenhuma, historico: true }), [
    { area: "historico", caminho: "/historico", rotulo: "Abrir histórico" },
  ]);
  assert.deepEqual(acoesCartaoInicio(nenhuma), [
    { area: null, caminho: "", rotulo: "Abrir ficha" },
  ]);
  assert.deepEqual(acoesCartaoInicio(undefined), [
    { area: null, caminho: "", rotulo: "Abrir ficha" },
  ]);
});

test("Histórico não vira botão extra quando já há área operacional", () => {
  const acoes = acoesCartaoInicio({ cuidados: true, desenvolvimento: false, historico: true });
  assert.deepEqual(acoes.map((a) => a.area), ["cuidados"]);
});

// 17/12/2026, 15:00 no fuso local.
const agora = new Date(2026, 11, 17, 15, 0);

test("consulta próxima diz o dia e a hora", () => {
  const iso = (d) => d.toISOString();
  assert.equal(quandoDestaque("consulta_proxima", iso(new Date(2026, 11, 17, 16, 30)), agora), "hoje, 16:30");
  assert.equal(quandoDestaque("consulta_proxima", iso(new Date(2026, 11, 18, 9, 5)), agora), "amanhã, 9:05");
  assert.equal(quandoDestaque("consulta_proxima", iso(new Date(2026, 11, 21, 14, 0)), agora), "21/12, 14:00");
  assert.equal(quandoDestaque("consulta_proxima", iso(new Date(2027, 0, 4, 8, 0)), agora), "04/01, 8:00");
});

test("experiência recente diz só o dia", () => {
  const iso = (d) => d.toISOString();
  assert.equal(quandoDestaque("experiencia_recente", iso(new Date(2026, 11, 17, 9, 0)), agora), "hoje");
  assert.equal(quandoDestaque("experiencia_recente", iso(new Date(2026, 11, 16, 20, 0)), agora), "ontem");
  assert.equal(quandoDestaque("experiencia_recente", iso(new Date(2026, 11, 12, 10, 0)), agora), "12/12");
});

test("data inválida não quebra a lista", () => {
  assert.equal(quandoDestaque("consulta_proxima", "não é data", agora), "");
});

test("data do topo por extenso, com a inicial maiúscula", () => {
  assert.equal(dataDeHoje(agora), "Quinta-feira, 17 de dezembro");
});

// 11d (PIL-P02-04): o Início só diz "Nenhuma pessoa" depois da resposta do Início.
test("antes da resposta do Início, carregando e não vazio", () => {
  assert.equal(estadoInicio({ inicioCarregado: false, erro: null, pessoas: 0, contextos: 0 }), "carregando");
});

test("família sem pessoas, já carregada, continua no vazio verdadeiro", () => {
  assert.equal(estadoInicio({ inicioCarregado: true, erro: null, pessoas: 0, contextos: 0 }), "vazio");
});

test("falha na carga mostra só o erro, carregada ou não", () => {
  assert.equal(estadoInicio({ inicioCarregado: false, erro: "Falhou", pessoas: 0, contextos: 0 }), "erro");
  assert.equal(estadoInicio({ inicioCarregado: true, erro: "Falhou", pessoas: 0, contextos: 0 }), "erro");
});

test("com pessoas ou contextos, mostra o conteúdo", () => {
  assert.equal(estadoInicio({ inicioCarregado: true, erro: null, pessoas: 2, contextos: 0 }), "conteudo");
  assert.equal(estadoInicio({ inicioCarregado: true, erro: null, pessoas: 0, contextos: 1 }), "conteudo");
  assert.equal(estadoInicio({ inicioCarregado: true, erro: "Antigo", pessoas: 1, contextos: 0 }), "conteudo");
});
