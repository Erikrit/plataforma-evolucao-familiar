/**
 * PILOTO-01 / 14x — JQ2 da revisão da Cobrinha com mais cobras: teto do motor, compatibilidade das fases do
 * catálogo e do 14u, régua 14x por amostra, curva entre e dentro dos níveis e identidade de cor/nome na partida.
 * Sem DB, API ou Next.
 *
 *   npm run test:lab-jogos -w @pef/api
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ALVOS_14X, PISOS_14X, PROTOTIPO_COBRINHA_14X, medirCobrinha14x } from "./lab-jogos-cobrinha-14x.mjs";
import { PROTOTIPO_COBRINHA_14U } from "./lab-jogos-cobrinha-14u.mjs";
import { FASES_AMOSTRAS_JQ1, NIVEIS_LAB, gerarPacoteLab, montarAmostra } from "./lab-jogos-montar.mjs";
import { fonteApi, fonteWeb } from "./lib-fonte-api.mjs";
import { CATALOGO_JOGO_COBRINHA_V2 } from "../prisma/catalogo-jogos-cobrinha-v2.mjs";

const { analisarCobras, MAX_COBRAS } = fonteApi("desenvolvimento/jogos/tabuleiro-cobrinha");
const { configDoNivel } = fonteApi("desenvolvimento/jogos/regras-niveis");
const { avisoEspera, cores, identidades, nomes } = fonteWeb("componentes/desenvolvimento/jogos/cobrinha/partida");
const ID = PROTOTIPO_COBRINHA_14X.id;
const dentro = (v, [a, b]) => v >= a && v <= b;
const medidas = new Map();
const medir = (cobras) => {
  const chave = JSON.stringify(cobras);
  if (!medidas.has(chave)) medidas.set(chave, medirCobrinha14x(cobras));
  return medidas.get(chave);
};

function amostras(prototipo = PROTOTIPO_COBRINHA_14X) {
  return NIVEIS_LAB.flatMap((nivel) =>
    FASES_AMOSTRAS_JQ1.flatMap((fase) =>
      [0, 1].map((variante) => ({ nivel, fase, variante, cobras: prototipo.tabuleiros[nivel][fase][variante] })),
    ),
  );
}
const tabuleiro = (nivel, fase, variante) => PROTOTIPO_COBRINHA_14X.tabuleiros[nivel][fase][variante];

/** Falhas da régua 14x para um tabuleiro; lista vazia = dentro dos alvos. */
function falhasRegua(cobras, nivel, fase) {
  const m = medir(cobras);
  if (!m) return ["sem solução"];
  const [n, ocupadas, profundidade] = ALVOS_14X[nivel][fase];
  const pisos = PISOS_14X[nivel];
  const falhas = [];
  if (m.cobras !== n) falhas.push(`cobras ${m.cobras} ≠ ${n}`);
  if (m.ocupadas < ocupadas) falhas.push(`ocupadas ${m.ocupadas} < ${ocupadas}`);
  if (!dentro(m.profundidade, profundidade)) falhas.push(`profundidade ${m.profundidade} fora de ${profundidade}`);
  if (!dentro(m.livres, pisos.livres)) falhas.push(`livres ${m.livres} fora de ${pisos.livres}`);
  if (!dentro(m.armadilhas, pisos.armadilhas)) falhas.push(`armadilhas ${m.armadilhas} fora de ${pisos.armadilhas}`);
  if (m.convergentes < pisos.convergentes) falhas.push(`convergentes ${m.convergentes} < ${pisos.convergentes}`);
  if (m.largura < pisos.largura) falhas.push(`largura ${m.largura} < ${pisos.largura}`);
  if (!dentro(m.aleatorio.porCobra, pisos.porCobra)) falhas.push(`erros/cobra ${m.aleatorio.porCobra} fora de ${pisos.porCobra}`);
  if (m.comprimentos < 3) falhas.push(`só ${m.comprimentos} comprimentos`);
  if (m.curtas < Math.ceil(n / 4)) falhas.push(`curtas ${m.curtas} < ${Math.ceil(n / 4)}`);
  if (m.deliberado !== 0) falhas.push(`deliberado errou ${m.deliberado}`);
  return falhas;
}

/** Tabuleiro válido de `n` dominós verticais com a cabeça para cima (dependências só para cima, sem ciclo). */
const dominos = (n) => Array.from({ length: n }, (_, k) => {
  const linha = 2 * Math.floor(k / 8), coluna = k % 8;
  return [linha * 8 + coluna, (linha + 1) * 8 + coluna];
});

describe("motor da Cobrinha: teto 14x e compatibilidade", () => {
  it("aceita de 4 a 20 cobras e recusa 3 e 21", () => {
    assert.equal(MAX_COBRAS, 20);
    assert.equal(analisarCobras(dominos(3)), null);
    for (const n of [4, 6, 7, 16, 20]) assert.equal(analisarCobras(dominos(n))?.metricas.quantidade, n, `${n} cobras`);
    assert.equal(analisarCobras(dominos(21)), null);
  });

  it("continua recusando rota quebrada, casa fora da grade, sobreposição e ciclo com mais de 6 cobras", () => {
    const base = dominos(8);
    for (const invalido of [
      [...base.slice(1), [23, 24]],
      [...base.slice(1), [64, 56]],
      [...base.slice(1), [9, 17]],
      [...base.slice(2), [33, 32], [38, 39]],
    ]) assert.equal(analisarCobras(invalido), null, JSON.stringify(invalido.at(-1)));
  });

  it("os 120 tabuleiros do catálogo e os 24 do 14u seguem aceitos, com 4 a 6 cobras", () => {
    const [jogo] = CATALOGO_JOGO_COBRINHA_V2;
    let total = 0;
    for (const fase of jogo.fases) {
      for (const nivel of NIVEIS_LAB) {
        for (const cobras of configDoNivel(fase.configuracao, nivel).cenarios) {
          assert.ok(dentro(analisarCobras(cobras)?.metricas.quantidade ?? 0, [4, 6]), `${nivel} F${fase.numero}`);
          total++;
        }
      }
    }
    assert.equal(total, 120);
    for (const { cobras } of amostras(PROTOTIPO_COBRINHA_14U)) assert.ok(analisarCobras(cobras));
  });
});

describe("revisão Cobrinha 14x (laboratório)", () => {
  it("tem as 12 amostras JQ1 em duas variantes, aceitas pelo motor real e montadas sem trocar a variante", () => {
    const lista = amostras();
    assert.equal(lista.length, 24);
    for (const { nivel, fase, variante, cobras } of lista) {
      assert.ok(analisarCobras(cobras), `${nivel} F${fase} v${variante}: motor recusou`);
      const montada = montarAmostra({ jogoId: ID, nivel, fase, variante });
      assert.deepEqual(montada.inicio.conteudo.cobras, cobras, `${nivel} F${fase} v${variante}: sorteio trocou a variante`);
      assert.equal(montada.jogo.id, "cobrinha-no-saida", "partida usa tema e arte do jogo base");
    }
  });

  it("cada amostra cumpre a régua 14x e o tocador deliberado não erra", () => {
    const achados = amostras()
      .map(({ nivel, fase, variante, cobras }) => [`${nivel} F${fase} v${variante}`, falhasRegua(cobras, nivel, fase)])
      .filter(([, falhas]) => falhas.length);
    assert.deepEqual(achados, []);
  });

  it("Difícil e Expert passam de seis cobras no meio e no fim, crescem dentro do nível e chegam a 16–20", () => {
    for (const nivel of ["dificil", "expert"]) {
      for (const variante of [0, 1]) {
        const n = FASES_AMOSTRAS_JQ1.map((fase) => tabuleiro(nivel, fase, variante).length);
        assert.ok(n[1] > 6 && n[2] > 6, `${nivel} v${variante}: ${n}`);
        assert.ok(n[0] < n[1] && n[1] < n[2] && n[2] - n[0] >= 4, `${nivel} v${variante}: ${n}`);
      }
    }
    assert.ok(amostras().some(({ cobras }) => dentro(cobras.length, [16, 20])));
    assert.ok(amostras().some(({ cobras }) => cobras.length === 20));
  });

  it("o desafio por cobra cresce dentro de cada nível e entre níveis na mesma fase, sem sobrepor Fácil, Médio e Difícil", () => {
    const pc = (nivel, fase, variante) => medir(tabuleiro(nivel, fase, variante)).aleatorio.porCobra;
    for (const nivel of NIVEIS_LAB) {
      for (const variante of [0, 1]) {
        const curva = FASES_AMOSTRAS_JQ1.map((fase) => pc(nivel, fase, variante));
        assert.ok(curva[0] < curva[1] && curva[1] < curva[2], `${nivel} v${variante}: ${curva.map((v) => v.toFixed(2))}`);
      }
    }
    for (const fase of FASES_AMOSTRAS_JQ1) {
      for (let i = 1; i < NIVEIS_LAB.length; i++) {
        const baixo = Math.max(pc(NIVEIS_LAB[i - 1], fase, 0), pc(NIVEIS_LAB[i - 1], fase, 1));
        const cima = Math.min(pc(NIVEIS_LAB[i], fase, 0), pc(NIVEIS_LAB[i], fase, 1));
        assert.ok(cima > baixo, `F${fase}: ${NIVEIS_LAB[i]} ${cima.toFixed(2)} ≤ ${NIVEIS_LAB[i - 1]} ${baixo.toFixed(2)}`);
      }
    }
    const faixa = (nivel) => amostras().filter((a) => a.nivel === nivel).map((a) => medir(a.cobras).aleatorio.porCobra);
    for (const [baixo, cima] of [["facil", "medio"], ["medio", "dificil"]]) {
      assert.ok(Math.max(...faixa(baixo)) < Math.min(...faixa(cima)), `${baixo} sobrepõe ${cima}`);
    }
  });

  it("no Difícil e no Expert, F1 → F8 → F15 cresce em ao menos 3 de 5 medidas, sem nenhuma cair mais de 1", () => {
    const medidasDe = (m) => [m.cobras, m.profundidade, m.armadilhas, m.aleatorio.porCobra, m.distancia];
    for (const nivel of ["dificil", "expert"]) {
      for (const variante of [0, 1]) {
        const [f1, f8, f15] = FASES_AMOSTRAS_JQ1.map((fase) => medidasDe(medir(tabuleiro(nivel, fase, variante))));
        for (const [antes, depois] of [[f1, f8], [f8, f15]]) {
          const sobem = depois.filter((v, i) => v > antes[i]).length;
          assert.ok(sobem >= 3, `${nivel} v${variante}: só ${sobem} sobem (${antes} → ${depois})`);
          assert.ok(depois.every((v, i) => v >= antes[i] - 1), `${nivel} v${variante}: queda (${antes} → ${depois})`);
        }
      }
    }
  });

  it("estratégias ingênuas determinísticas erram em ao menos 60% dos tabuleiros Difícil e Expert", () => {
    const altos = amostras().filter((a) => a.nivel === "dificil" || a.nivel === "expert");
    for (const tocador of ["leitura", "espaco"]) {
      const comErro = altos.filter((a) => medir(a.cobras)[tocador] > 0).length;
      assert.ok(comErro / altos.length >= 0.6, `${tocador}: ${comErro}/${altos.length}`);
    }
  });

  it("não repete tabuleiro entre amostras nem entre variantes", () => {
    const vistos = amostras().map((a) => JSON.stringify(a.cobras.map((c) => [...c]).sort()));
    assert.equal(new Set(vistos).size, vistos.length);
  });

  it("negativo: o protótipo 14u reprova na régua 14x no Difícil e no Expert (seis cobras)", () => {
    for (const nivel of ["dificil", "expert"]) {
      for (const fase of [8, 15]) {
        const cobras = PROTOTIPO_COBRINHA_14U.tabuleiros[nivel][fase][0];
        assert.ok(falhasRegua(cobras, nivel, fase).some((f) => f.startsWith("cobras")), `${nivel} F${fase}`);
      }
    }
  });

  it("o pacote do laboratório traz a revisão ao lado do HEAD e do 14u", () => {
    const pacote = gerarPacoteLab();
    const ids = pacote.jogos.map((j) => j.id);
    assert.ok(ids.includes("cobrinha-no-saida") && ids.includes(PROTOTIPO_COBRINHA_14U.id) && ids.includes(ID));
    const revisao = pacote.jogos.find((j) => j.id === ID);
    assert.equal(revisao.nome, PROTOTIPO_COBRINHA_14X.nome);
    assert.equal(revisao.indice.length, 12);
    assert.equal(Object.keys(revisao.amostras).length, 24);
  });
});

describe("identidade das cobras na partida (UX/Inclusão 14x)", () => {
  const vizinhas = (a, b) => a.some((x) => b.some((y) => Math.abs(x - y) === 8 || (Math.abs(x - y) === 1 && x >> 3 === y >> 3)));

  it("até seis cobras, cor e nome seguem o índice, como antes", () => {
    const referencia = PROTOTIPO_COBRINHA_14U.tabuleiros.expert[15][0];
    assert.deepEqual(identidades(referencia), referencia.map((_, i) => ({ nome: nomes[i], cor: cores[i] })));
    assert.equal(avisoEspera({ cobra: 3, bloqueador: null, aguarda: [1] }), "A laranja espera a roxa sair.");
  });

  it("com mais de seis, cobras vizinhas têm cores diferentes e cada nome aponta uma única cobra", () => {
    for (const { nivel, fase, variante, cobras } of amostras().filter((a) => a.cobras.length > 6)) {
      const ids = identidades(cobras);
      const onde = `${nivel} F${fase} v${variante}`;
      assert.equal(new Set(ids.map((i) => i.nome)).size, cobras.length, `${onde}: nomes repetidos`);
      assert.ok(ids.every((i) => cores.includes(i.cor)), `${onde}: cor fora da paleta`);
      cobras.forEach((a, i) => cobras.forEach((b, j) => {
        if (i < j && vizinhas(a, b)) assert.notEqual(ids[i].cor, ids[j].cor, `${onde}: ${ids[i].nome} encosta em ${ids[j].nome}`);
      }));
    }
  });

  it("o nome numerado vale em mensagens de espera", () => {
    const cobras = tabuleiro("expert", 15, 0);
    const ids = identidades(cobras);
    const repetida = ids.findIndex((i) => / \d+$/.test(i.nome));
    assert.ok(repetida >= 0, "20 cobras repetem cor");
    const rotulos = ids.map((i) => i.nome);
    assert.equal(
      avisoEspera({ cobra: repetida, bloqueador: null, aguarda: [0] }, rotulos),
      `A ${rotulos[repetida].toLowerCase()} espera a ${rotulos[0].toLowerCase()} sair.`,
    );
  });
});
