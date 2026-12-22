/**
 * PILOTO-01 / 14y — JQ2 do motor da Cobrinha com grade variável (consulta de Arquitetura, 22/12):
 * `lado` na configuração da fase (8 a 10, padrão 8), teto de cobras por lado, conteúdo sempre com `lado`.
 * Sem DB, API ou Next.
 *
 *   npm run test:lab-jogos -w @pef/api
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { fonteApi } from "./lib-fonte-api.mjs";
import { CATALOGO_JOGO_COBRINHA_V2 } from "../prisma/catalogo-jogos-cobrinha-v2.mjs";
import { NIVEIS_LAB } from "./lab-jogos-montar.mjs";
import { PROTOTIPO_COBRINHA_14U } from "./lab-jogos-cobrinha-14u.mjs";
import { PROTOTIPO_COBRINHA_14X } from "./lab-jogos-cobrinha-14x.mjs";

const { analisarCobras, MAX_COBRAS, MAX_COBRAS_POR_LADO } = fonteApi("desenvolvimento/jogos/tabuleiro-cobrinha");
const { montarConteudoMotor } = fonteApi("desenvolvimento/jogos/motores-jogos");
const { configDoNivel } = fonteApi("desenvolvimento/jogos/regras-niveis");

/** `n` dominós verticais, cabeça para cima, numa grade lado×lado (dependências só para cima, sem ciclo). */
const dominos = (n, lado) => Array.from({ length: n }, (_, k) => {
  const linha = 2 * Math.floor(k / lado), coluna = k % lado;
  return [linha * lado + coluna, (linha + 1) * lado + coluna];
});
const montar = (config) => montarConteudoMotor("cobrinha", config, () => 0);

describe("motor da Cobrinha: grade variável (14y)", () => {
  it("o teto de cobras depende do lado; o 8×8 segue em 20", () => {
    assert.equal(MAX_COBRAS, 20);
    assert.deepEqual({ ...MAX_COBRAS_POR_LADO }, { 8: 20, 9: 26, 10: 32 });
    for (const [lado, teto] of [[9, 26], [10, 32]]) {
      assert.equal(analisarCobras(dominos(teto, lado), lado)?.metricas.quantidade, teto, `${lado}: ${teto} aceitas`);
      assert.equal(analisarCobras(dominos(teto + 1, lado), lado), null, `${lado}: ${teto + 1} recusadas`);
    }
    assert.equal(analisarCobras(dominos(21, 8)), null);
  });

  it("recusa casa fora da grade e vizinhança lida com 8 numa grade de 10", () => {
    const base = dominos(6, 10);
    assert.equal(analisarCobras([...base, [99, 89]], 10)?.metricas.quantidade, 7);
    assert.equal(analisarCobras([...base, [100, 90]], 10), null, "casa 100 fora do 10×10");
    // 89 e 90 são vizinhas na leitura %8 (mesma linha 11), mas no 10×10 uma fecha a linha 9 e a outra abre a 10.
    assert.equal(analisarCobras([...base, [89, 90]], 10), null, "89 → 90 quebra a linha no 10×10");
    assert.equal(analisarCobras([...base, [49, 48]], 10)?.metricas.quantidade, 7);
    assert.equal(analisarCobras([...base, [59, 60]], 10), null, "59 → 60 quebra a linha no 10×10");
    assert.equal(analisarCobras([...base, [80, 72]], 10), null, "80 → 72 não é vizinha no 10×10");
  });

  it("aceita `lado` 8, 9 ou 10 e recusa outros valores com erro explícito", () => {
    for (const lado of [7, 11, 8.5, "10", null]) {
      assert.throws(() => montar({ cenarios: [dominos(4, 10)], lado }), /lado/i, String(lado));
    }
    assert.throws(() => montar({ cenarios: [[[99, 89], ...dominos(3, 10)]] }), /inválido/, "casa 99 sem lado = 8×8");
  });

  it("o conteúdo traz sempre `lado`; sem `lado` na fase, vale 8", () => {
    assert.deepEqual(montar({ cenarios: [dominos(4, 8)] }), { tipo: "cobrinha", cobras: dominos(4, 8), lado: 8 });
    assert.deepEqual(montar({ cenarios: [dominos(4, 10)], lado: 10 }), { tipo: "cobrinha", cobras: dominos(4, 10), lado: 10 });
  });

  it("os 120 do catálogo e as amostras 14u e 14x seguem aceitos no 8×8, com as mesmas métricas", () => {
    const [jogo] = CATALOGO_JOGO_COBRINHA_V2;
    let total = 0;
    for (const fase of jogo.fases) {
      for (const nivel of NIVEIS_LAB) {
        const config = configDoNivel(fase.configuracao, nivel);
        assert.equal(config.lado, undefined, "catálogo publicado não ganha `lado`");
        for (const cobras of config.cenarios) {
          assert.deepEqual(analisarCobras(cobras, 8), analisarCobras(cobras));
          assert.ok(analisarCobras(cobras));
          total++;
        }
        assert.equal(montar(config).lado, 8);
      }
    }
    assert.equal(total, 120);
    for (const prototipo of [PROTOTIPO_COBRINHA_14U, PROTOTIPO_COBRINHA_14X]) {
      for (const nivel of NIVEIS_LAB) {
        for (const fase of [1, 8, 15]) {
          for (const cobras of prototipo.tabuleiros[nivel][fase]) assert.ok(analisarCobras(cobras, 8), `${prototipo.id} ${nivel} F${fase}`);
        }
      }
    }
  });
});
