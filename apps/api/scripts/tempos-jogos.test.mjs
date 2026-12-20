/**
 * Tempos-base provisórios por fase (V2-PALCO 05, fatia 1; DIF-10: calibrar na homologação).
 * Rodar: npm run test:regras-tempo -w @pef/api
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { CATALOGO_JOGOS_E5 } from "../prisma/catalogos-oficiais.mjs";
import { tempoBaseDaFase } from "../prisma/tempos-jogos.mjs";

const COM_TEMPO = [
  "memoria",
  "ligue-pontos",
  "trilha-estrelas",
  "jardim-cristais",
  "cobrinha-no-saida",
  "orquestra-bosque",
  "feira-quintal",
  "canais-jardim",
  "quebra-cabeca-clareira",
  "letra-inicial",
  "labirinto",
  "entrega-jardim",
  "historias-cenas",
  "forme-palavra",
  "menor-maior",
  "sudoku-figuras",
];

const tabela = (id) => {
  const jogo = CATALOGO_JOGOS_E5.find((item) => item.id === id);
  return jogo.fases.map((fase) => tempoBaseDaFase(jogo, fase));
};

test("Memória de figuras: 20 s + 12 s por par", () => {
  assert.deepEqual(tabela("memoria"), [44, 56, 56, 68, 68, 80, 80, 92, 92, 104, 104, 116, 116, 128, 140]);
});

test("Ligue os pontos: 20 s + 4 s por ponto, 5 s por ponto quando conta de 2 em 2", () => {
  assert.deepEqual(tabela("ligue-pontos"), [40, 44, 48, 52, 56, 60, 68, 76, 84, 92, 120, 130, 145, 155, 170]);
});

test("Trilha das Estrelas: 40 s + 3 s por número da fase + 5 s por pedra", () => {
  assert.deepEqual(tabela("trilha-estrelas"), [43, 46, 49, 52, 55, 63, 71, 79, 82, 85, 88, 91, 94, 97, 100]);
});

test("Jardim dos Cristais: 30 s + 4 s por cristal da meta", () => {
  assert.deepEqual(tabela("jardim-cristais"), [54, 66, 70, 74, 78, 78, 86, 90, 94, 102, 102, 110, 114, 122, 126]);
});

test("Cobrinha: tempo desde a primeira fase cresce com o número de cobras e a fase", () => {
  assert.deepEqual(tabela("cobrinha-no-saida"), [47,49,51,53,55,62,64,66,68,70,77,79,81,83,85]);
});

test("Orquestra: tempo cresce com os toques das três rodadas e a fase", () => {
  assert.deepEqual(tabela("orquestra-bosque"), [59,64,69,74,79,80,85,86,87,92,97,102,103,112,117]);
});

// PILOTO-01 05, Presidente 17/12/2026: um tempo por fase, pelo nível mais exigente (30 s + 3 s por item + fase).
test("Feira: tempo pelo nível mais exigente da fase, 30 s + 3 s por item da maior variante + fase", () => {
  assert.deepEqual(tabela("feira-quintal"), [61,65,75,79,83,90,94,98,105,109,119,126,133,137,144]);
});

// PILOTO-01 13: um tempo por fase, pelo nível mais exigente (30 s + 4 s por gota do maior reservatório + fase).
test("Canais do Jardim: 30 s + 4 s por gota do maior reservatório da fase nos quatro níveis + fase", () => {
  assert.deepEqual(tabela("canais-jardim"), [79,84,85,94,95,100,101,106,111,112,117,122,123,124,129]);
});

// PILOTO-01 14: um tempo por fase, pelo nível mais exigente (30 s + 5 s por peça + fase).
test("Quebra-cabeça da Clareira: 30 s + 5 s por peça da fase com mais peças nos quatro níveis + fase", () => {
  assert.deepEqual(tabela("quebra-cabeca-clareira"), [71,72,83,84,85,86,97,98,99,100,101,102,103,104,105]);
});

test("Letra inicial: 25 s + 5 s por figura", () => {
  assert.deepEqual(tabela("letra-inicial"), [35, 40, 40, 45, 45, 50, 50, 55, 55, 55, 60, 60, 65, 65, 65]);
});

test("Caminhos e labirintos e Entrega no jardim: 20 s + 1 s por casa livre do maior mapa", () => {
  const esperado = [31, 35, 43, 51, 59, 69, 79, 91, 103, 117, 131, 145, 159, 173, 173];
  assert.deepEqual(tabela("labirinto"), esperado);
  assert.deepEqual(tabela("entrega-jardim"), esperado);
});

test("Histórias em cenas e Forme a palavra: 20 s + 10 s por peça do maior conjunto", () => {
  assert.deepEqual(tabela("historias-cenas"), [40, 50, 50, 60, 60, 60, 70, 70, 80, 80, 80, 90, 90, 100, 100]);
  assert.deepEqual(tabela("forme-palavra"), [50, 60, 60, 70, 70, 70, 80, 80, 80, 90, 90, 90, 100, 100, 110]);
});

test("Do menor ao maior: mesma regra da Ordenação, 20 s + 10 s por número", () => {
  assert.deepEqual(tabela("menor-maior"), [50, 50, 60, 60, 70, 70, 80, 80, 90, 90, 100, 100, 110, 110, 120]);
});

test("Sudoku de figuras: 20 s + 8 s por casa vazia da maior grade", () => {
  assert.deepEqual(tabela("sudoku-figuras"), [52, 60, 68, 76, 84, 116, 132, 148, 164, 180, 188, 196, 204, 212, 220]);
});

test("tempo-base cresce ou se mantém de uma fase para a seguinte nos títulos com tempo", () => {
  for (const id of COM_TEMPO) {
    const tempos = tabela(id);
    tempos.forEach((tempo, i) => assert.ok(i === 0 || tempo >= tempos[i - 1], `${id} fase ${i + 1}`));
  }
});

// PILOTO-01, ticket 14p (GOV-JOG-19-14): os jogos sem tempo eram arquivados e saíram do catálogo; todo jogo
// do catálogo tem tempo-base em todas as fases.
test("todo jogo do catálogo tem tempo-base em todas as fases", () => {
  for (const jogo of CATALOGO_JOGOS_E5) {
    for (const fase of jogo.fases) assert.ok(Number.isInteger(tempoBaseDaFase(jogo, fase)), `${jogo.id} fase ${fase.numero}`);
  }
});
