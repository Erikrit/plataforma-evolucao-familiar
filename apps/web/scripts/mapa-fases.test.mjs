/**
 * Mapa de fases compartilhado (V2-PALCO 08).
 * Rodar: npm run test -w @pef/web -- scripts/mapa-fases.test.mjs
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const fonte = readFileSync(new URL("../src/lib/mapa-fases.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(fonte, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const {
  destinoAberturaDoJogo,
  estadoNoMapa,
  mensagemBloqueio,
  acoesAposConcluirFase,
  pontosDoCaminho,
  NIVEIS_MAPA,
  rotuloNivel,
} = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);

const fase = (numero, estado = "nao_explorada", liberada = false, melhorEstrelas = null) => ({
  numero,
  estado,
  liberada,
  melhorEstrelas,
});

test("catálogo abre a primeira fase pendente", () => {
  const fases = [
    fase(1, "concluida", true, 2),
    fase(2, "experimentada", true),
    fase(3, "nao_explorada", false),
  ];
  assert.deepEqual(destinoAberturaDoJogo(fases), { tipo: "fase", numero: 2 });
});

test("jogo todo concluído abre o mapa interno", () => {
  const fases = [fase(1, "concluida", true, 3), fase(2, "concluida", true, 1)];
  assert.deepEqual(destinoAberturaDoJogo(fases), { tipo: "mapa" });
});

test("mapa marca concluída, atual e bloqueada", () => {
  const fases = [
    fase(1, "concluida", true, 3),
    fase(2, "nao_explorada", true),
    fase(3, "nao_explorada", false),
  ];
  assert.equal(estadoNoMapa(fases[0], 2), "concluida");
  assert.equal(estadoNoMapa(fases[1], 2), "atual");
  assert.equal(estadoNoMapa(fases[2], 2), "bloqueada");
});

test("fase bloqueada explica o desbloqueio pela anterior", () => {
  assert.equal(mensagemBloqueio(4), "Conclua a fase 3 para liberar.");
  assert.equal(mensagemBloqueio(1), "Esta fase ainda está bloqueada.");
});

test("após concluir mostra Ver trilha e Próxima quando houver", () => {
  assert.deepEqual(acoesAposConcluirFase({ temProxima: true }), {
    verTrilha: true,
    proximaFase: true,
  });
  assert.deepEqual(acoesAposConcluirFase({ temProxima: false }), {
    verTrilha: true,
    proximaFase: false,
  });
});

test("caminho do mapa cobre as 15 fases do protótipo", () => {
  const pontos = pontosDoCaminho(15);
  assert.equal(pontos.length, 15);
  assert.deepEqual(pontos[0], { x: 25, y: 990 });
  assert.deepEqual(pontos[14], { x: 72, y: 80 });
});

test("caminho com menos fases usa o início da trilha", () => {
  assert.equal(pontosDoCaminho(5).length, 5);
  assert.equal(pontosDoCaminho(0).length, 0);
});

test("níveis do seletor seguem a ordem aprovada", () => {
  assert.deepEqual(NIVEIS_MAPA, ["facil", "medio", "dificil", "expert"]);
  assert.equal(rotuloNivel("facil"), "Fácil");
  assert.equal(rotuloNivel("expert"), "Expert");
});
