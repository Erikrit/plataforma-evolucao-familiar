/**
 * Comemorações e cartão Continuar dos jogos (V2-EXPERIENCIA, ticket 04, JOG-V2-01/03/04/05).
 * Rodar: npm run test -w @pef/web
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const fonte = readFileSync(
  new URL("../src/lib/comemoracao-jogo.ts", import.meta.url),
  "utf8",
);
const { outputText } = ts.transpileModule(fonte, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { tipoComemoracao, fasesDaTrilhaDe, jogoParaContinuar, lerSomLigado, gravarSomLigado } =
  await import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);

const fase = (numero, trilha, estado = "nao_explorada") => ({ numero, trilha, estado });
const trilha = (trilhaId, inicio, estados) =>
  estados.map((estado, i) => fase(inicio + i, trilhaId, estado));

test("fase intermediária comemora só a fase", () => {
  const fases = trilha("3-4", 1, ["concluida", "concluida", "nao_explorada", "nao_explorada", "nao_explorada"]);
  assert.equal(tipoComemoracao(fases, 3), "fase");
});

test("última fase pendente da trilha comemora a trilha", () => {
  const fases = trilha("3-4", 1, ["concluida", "concluida", "concluida", "concluida", "experimentada"]);
  assert.equal(tipoComemoracao(fases, 5), "trilha");
});

test("concluir a fase 5 primeiro não comemora a trilha (E5-ACE-13)", () => {
  const fases = trilha("3-4", 1, ["nao_explorada", "nao_explorada", "nao_explorada", "nao_explorada", "nao_explorada"]);
  assert.equal(tipoComemoracao(fases, 5), "fase");
});

test("trilha completa não depende das outras trilhas do jogo", () => {
  const fases = [
    ...trilha("3-4", 1, ["concluida", "concluida", "concluida", "concluida", "nao_explorada"]),
    ...trilha("5-6", 6, ["nao_explorada", "nao_explorada", "nao_explorada", "nao_explorada", "nao_explorada"]),
  ];
  assert.equal(tipoComemoracao(fases, 5), "trilha");
  assert.equal(fasesDaTrilhaDe(fases, 5).length, 5);
  assert.deepEqual(fasesDaTrilhaDe(fases, 7).map((f) => f.numero), [6, 7, 8, 9, 10]);
});

test("fase desconhecida comemora só a fase", () => {
  assert.equal(tipoComemoracao([], 1), "fase");
  assert.deepEqual(fasesDaTrilhaDe([], 1), []);
});

test("Continuar escolhe o primeiro jogo começado e não completo, na fase pendente", () => {
  const jogos = [
    { id: "nunca", fases: trilha("3-4", 1, ["nao_explorada", "nao_explorada"]) },
    { id: "completo", fases: trilha("3-4", 1, ["concluida", "concluida"]) },
    { id: "comecado", fases: [
      ...trilha("3-4", 1, ["concluida", "concluida", "concluida", "concluida", "concluida"]),
      ...trilha("5-6", 6, ["concluida", "experimentada", "nao_explorada", "nao_explorada", "nao_explorada"]),
    ] },
  ];
  const continuar = jogoParaContinuar(jogos);
  assert.equal(continuar.jogo.id, "comecado");
  assert.equal(continuar.faseNumero, 7);
  assert.deepEqual(
    continuar.marcadores.map((m) => [m.numero, m.estado, m.atual]),
    [
      [6, "concluida", false],
      [7, "experimentada", true],
      [8, "nao_explorada", false],
      [9, "nao_explorada", false],
      [10, "nao_explorada", false],
    ],
  );
});

test("sem jogo em andamento não há Continuar", () => {
  assert.equal(jogoParaContinuar([]), null);
  assert.equal(
    jogoParaContinuar([{ id: "a", fases: trilha("3-4", 1, ["nao_explorada"]) }]),
    null,
  );
  assert.equal(
    jogoParaContinuar([{ id: "b", fases: trilha("3-4", 1, ["concluida"]) }]),
    null,
  );
});

function memoria() {
  const dados = new Map();
  return {
    getItem: (k) => (dados.has(k) ? dados.get(k) : null),
    setItem: (k, v) => dados.set(k, String(v)),
  };
}

test("som começa ligado e a escolha de silenciar é lembrada", () => {
  const armazenamento = memoria();
  assert.equal(lerSomLigado(armazenamento), true);
  gravarSomLigado(armazenamento, false);
  assert.equal(lerSomLigado(armazenamento), false);
  gravarSomLigado(armazenamento, true);
  assert.equal(lerSomLigado(armazenamento), true);
});

test("armazenamento indisponível não quebra a comemoração", () => {
  const quebrado = {
    getItem() { throw new Error("bloqueado"); },
    setItem() { throw new Error("cheio"); },
  };
  assert.equal(lerSomLigado(quebrado), true);
  assert.doesNotThrow(() => gravarSomLigado(quebrado, false));
  assert.equal(lerSomLigado(null), true);
});
