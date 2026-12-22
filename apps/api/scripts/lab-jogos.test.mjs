/**
 * PILOTO-01 / 14t — costura do montador de amostras do laboratório.
 * Roda sem DB, API ou Next: só catálogo + motores.
 *
 *   npm run test:lab-jogos -w @pef/api
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  FASES_AMOSTRAS_JQ1,
  JOGOS_LAB_REFERENCIA,
  MARCA_LAB_JOGOS,
  NIVEIS_LAB,
  criarSorteioLab,
  hrefAmostra,
  listarAmostrasJq1,
  montarAmostra,
} from "./lab-jogos-montar.mjs";

describe("lab-jogos-montar (14t)", () => {
  it("marca as amostras com o selo do laboratório", () => {
    const amostra = montarAmostra({
      jogoId: "cobrinha-no-saida",
      nivel: "facil",
      fase: 1,
      variante: 0,
    });
    assert.equal(amostra.marca, MARCA_LAB_JOGOS);
    assert.equal(amostra.inicio.conteudo.tipo, "cobrinha");
    assert.equal(amostra.inicio.nivel, "facil");
    assert.equal(amostra.jogo.id, "cobrinha-no-saida");
    assert.equal(amostra.faseResumo.numero, 1);
    assert.equal(amostra.faseResumo.liberada, true);
    assert.ok(amostra.inicio.tempo?.baseSegundos > 0, "tempo-base oficial da fase");
    assert.deepEqual(
      amostra.jogo.fases.map((f) => f.numero),
      [1, 8, 15],
    );
  });

  it("usa o mesmo motor do servidor (conteúdo tipado pela mecânica)", () => {
    const cobrinha = montarAmostra({
      jogoId: "cobrinha-no-saida",
      nivel: "medio",
      fase: 8,
      variante: 1,
    });
    assert.equal(cobrinha.inicio.tipoMecanica, "cobrinha");
    assert.ok(Array.isArray(cobrinha.inicio.conteudo.cobras));
    assert.ok(cobrinha.inicio.conteudo.cobras.length >= 1);

    const trilha = montarAmostra({
      jogoId: "trilha-estrelas",
      nivel: "facil",
      fase: 15,
      variante: 0,
    });
    assert.equal(trilha.inicio.conteudo.tipo, "estrelas");
    assert.ok(trilha.inicio.conteudo.estrelas?.length >= 1);

    const memoria = montarAmostra({
      jogoId: "memoria",
      nivel: "facil",
      fase: 1,
      variante: 0,
    });
    assert.equal(memoria.inicio.conteudo.tipo, "memoria");
    assert.ok(memoria.inicio.conteudo.cartas?.length >= 2);
  });

  it("lista as 12 amostras JQ1 (F1/F8/F15 × 4 níveis) com deep-link", () => {
    assert.deepEqual(FASES_AMOSTRAS_JQ1, [1, 8, 15]);
    assert.deepEqual([...NIVEIS_LAB], ["facil", "medio", "dificil", "expert"]);
    const lista = listarAmostrasJq1("cobrinha-no-saida");
    assert.equal(lista.length, 12);
    assert.equal(lista[0].href, hrefAmostra({
      jogoId: "cobrinha-no-saida",
      nivel: "facil",
      fase: 1,
      variante: 0,
    }));
    assert.equal(lista.at(-1).fase, 15);
    assert.equal(lista.at(-1).nivel, "expert");
  });

  it("expõe Cobrinha, Trilha e ao menos uma referência positiva", () => {
    assert.ok(JOGOS_LAB_REFERENCIA.includes("cobrinha-no-saida"));
    assert.ok(JOGOS_LAB_REFERENCIA.includes("trilha-estrelas"));
    assert.ok(JOGOS_LAB_REFERENCIA.some((id) => id === "memoria" || id === "sudoku-figuras" || id === "canais-jardim"));
  });

  it("variante altera o sorteio sem rede", () => {
    const a = montarAmostra({
      jogoId: "trilha-estrelas",
      nivel: "facil",
      fase: 1,
      variante: 0,
    });
    const b = montarAmostra({
      jogoId: "trilha-estrelas",
      nivel: "facil",
      fase: 1,
      variante: 1,
    });
    assert.notDeepEqual(a.inicio.conteudo, b.inicio.conteudo);
  });

  it("embaralha de fato a Memória (LCG após a variante, não constante 0)", () => {
    const sorteio = criarSorteioLab(0);
    assert.equal(sorteio(3), 0);
    const depois = [sorteio(8), sorteio(8), sorteio(8), sorteio(8), sorteio(8), sorteio(8)];
    assert.ok(new Set(depois).size > 1, `LCG colapsou: ${depois}`);

    const a = montarAmostra({ jogoId: "memoria", nivel: "facil", fase: 1, variante: 0 });
    const b = montarAmostra({ jogoId: "memoria", nivel: "facil", fase: 1, variante: 1 });
    const idsA = a.inicio.conteudo.cartas.map((c) => c.id);
    const idsB = b.inicio.conteudo.cartas.map((c) => c.id);
    assert.notDeepEqual(idsA, idsB);
  });
});
