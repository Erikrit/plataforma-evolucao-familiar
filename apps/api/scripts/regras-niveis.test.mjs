/**
 * Regras de nível e variantes (V2-PALCO 08A).
 * Rodar: npm run test -w @pef/api -- scripts/regras-niveis.test.mjs
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { fonteApi } from "./lib-fonte-api.mjs";

const {
  niveisLiberados,
  escolherIndiceVariante,
  criarSorteioSemRepetir,
  configDoNivel,
  niveisComConteudo,
  proximoNivelLiberavel,
  ehNivelJogo,
} = fonteApi("desenvolvimento/jogos/regras-niveis");

test("REJ-02: Fácil liberado; próximo só após 15 (ou N) fases do anterior", () => {
  assert.deepEqual(
    niveisLiberados({ totalFases: 15, concluidasPorNivel: {}, comConteudo: ["facil", "medio"] }),
    ["facil"],
  );
  assert.deepEqual(
    niveisLiberados({
      totalFases: 3,
      concluidasPorNivel: { facil: [1, 2] },
      comConteudo: ["facil", "medio"],
    }),
    ["facil"],
  );
  assert.deepEqual(
    niveisLiberados({
      totalFases: 3,
      concluidasPorNivel: { facil: [1, 2, 3] },
      comConteudo: ["facil", "medio", "dificil"],
    }),
    ["facil", "medio"],
  );
});

test("REJ-02: não libera nível sem conteúdo", () => {
  assert.deepEqual(
    niveisLiberados({
      totalFases: 3,
      concluidasPorNivel: { facil: [1, 2, 3] },
      comConteudo: ["facil"],
    }),
    ["facil"],
  );
  assert.equal(proximoNivelLiberavel("facil", ["facil", "medio"], ["facil", "medio"]), "medio");
  assert.equal(proximoNivelLiberavel("facil", ["facil"], ["facil", "medio"]), null);
});

test("REJ-01: uma variante sempre índice 0", () => {
  assert.equal(escolherIndiceVariante(1, 0, () => 99), 0);
});

test("REJ-01: evita a variante imediatamente anterior", () => {
  const visto = new Set();
  for (let i = 0; i < 20; i++) {
    const idx = escolherIndiceVariante(3, 1, (n) => i % n);
    assert.notEqual(idx, 1);
    assert.ok(idx >= 0 && idx < 3);
    visto.add(idx);
  }
  assert.deepEqual([...visto].sort(), [0, 2]);
});

test("REJ-01: sorteio sem repetir só na primeira chamada", () => {
  const seq = [0, 0];
  let passo = 0;
  const { sortear, indiceVariante } = criarSorteioSemRepetir(0, () => seq[passo++] ?? 0);
  assert.equal(sortear(2), 1);
  assert.equal(indiceVariante(), 1);
  assert.equal(sortear(5), 0);
});

test("config legado é Fácil; niveis na raiz + médio nomeado", () => {
  assert.deepEqual(niveisComConteudo({ cenarios: [[1]] }), ["facil"]);
  assert.deepEqual(configDoNivel({ cenarios: [[1]] }, "facil"), { cenarios: [[1]] });
  assert.equal(configDoNivel({ cenarios: [[1]] }, "medio"), null);
  const hibrido = { cenarios: [1], niveis: { medio: { cenarios: [2] } } };
  assert.deepEqual(niveisComConteudo(hibrido), ["facil", "medio"]);
  assert.deepEqual(configDoNivel(hibrido, "facil"), { cenarios: [1] });
  assert.deepEqual(configDoNivel(hibrido, "medio"), { cenarios: [2] });
  assert.equal(configDoNivel(hibrido, "expert"), null);
  const soNomeados = { niveis: { facil: { cenarios: [1] }, medio: { cenarios: [2] } } };
  assert.deepEqual(niveisComConteudo(soNomeados), ["facil", "medio"]);
  assert.deepEqual(configDoNivel(soNomeados, "facil"), { cenarios: [1] });
});

test("nível desconhecido é rejeitado", () => {
  assert.equal(ehNivelJogo("facil"), true);
  assert.equal(ehNivelJogo("lenda"), false);
});
