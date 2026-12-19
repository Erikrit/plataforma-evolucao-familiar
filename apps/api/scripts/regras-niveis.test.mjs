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
  niveisComConteudoNasFases,
  proximoNivelAposTrilha,
  nivelParaContinuar,
  ehNivelJogo,
} = fonteApi("desenvolvimento/jogos/regras-niveis");

test("PIL-P03-09: os quatro níveis com trilha completa ficam disponíveis desde o início", () => {
  assert.deepEqual(niveisLiberados(["facil", "medio", "dificil", "expert"]), ["facil", "medio", "dificil", "expert"]);
  assert.deepEqual(niveisLiberados(["expert", "facil"]), ["facil", "expert"], "ordem canônica, sem depender do anterior");
  assert.deepEqual(niveisLiberados([]), []);
});

test("PIL-P03-09: nível só tem conteúdo com a trilha completa (sem trilha fantasma)", () => {
  const completa = [{ configuracao: { niveis: { facil: { a: 1 }, medio: { a: 2 } } } }, { configuracao: { niveis: { facil: { a: 3 }, medio: { a: 4 } } } }];
  assert.deepEqual(niveisComConteudoNasFases(completa), ["facil", "medio"]);
  const furada = [{ configuracao: { niveis: { facil: { a: 1 }, expert: { a: 2 } } } }, { configuracao: { niveis: { facil: { a: 3 } } } }];
  assert.deepEqual(niveisComConteudoNasFases(furada), ["facil"], "Expert sem a fase 2 não aparece");
  assert.deepEqual(niveisComConteudoNasFases([]), []);
});

test("PIL-P03-09: CTA do próximo nível só ao concluir a trilha do nível atual", () => {
  const comConteudo = ["facil", "medio", "dificil", "expert"];
  assert.equal(proximoNivelAposTrilha({ nivel: "facil", totalFases: 3, concluidasNoNivel: [1, 2], comConteudo }), null);
  assert.equal(proximoNivelAposTrilha({ nivel: "facil", totalFases: 3, concluidasNoNivel: [1, 2, 3], comConteudo }), "medio");
  assert.equal(proximoNivelAposTrilha({ nivel: "expert", totalFases: 3, concluidasNoNivel: [1, 2, 3], comConteudo }), null);
  assert.equal(proximoNivelAposTrilha({ nivel: "facil", totalFases: 3, concluidasNoNivel: [1, 2, 3], comConteudo: ["facil"] }), null);
  assert.equal(proximoNivelAposTrilha({ nivel: "facil", totalFases: 0, concluidasNoNivel: [], comConteudo }), null);
});

test("PIL-P03-09: continuar no nível aberto por último; sem abertura, o primeiro disponível", () => {
  const comConteudo = ["facil", "medio", "dificil", "expert"];
  assert.equal(nivelParaContinuar({ comConteudo, aberturas: [] }), "facil");
  assert.equal(
    nivelParaContinuar({
      comConteudo,
      aberturas: [
        { nivel: "facil", ultimaAberturaEm: new Date("2026-12-01") },
        { nivel: "expert", ultimaAberturaEm: new Date("2026-12-03") },
        { nivel: "medio", ultimaAberturaEm: null },
      ],
    }),
    "expert",
  );
  assert.equal(
    nivelParaContinuar({ comConteudo: ["facil"], aberturas: [{ nivel: "expert", ultimaAberturaEm: new Date() }] }),
    "facil",
    "nível sem conteúdo não é retomado",
  );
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
