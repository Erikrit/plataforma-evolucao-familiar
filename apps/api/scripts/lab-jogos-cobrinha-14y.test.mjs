/**
 * PILOTO-01 / 14y — JQ2 da revisão da Cobrinha com a régua um patamar acima: amostras na grade de cada nível,
 * régua 14y por amostra, curva dentro e entre níveis, faixas sem sobreposição, comparação com o 14x e
 * identidade de cor/nome com até 32 cobras. Sem DB, API ou Next.
 *
 *   npm run test:lab-jogos -w @pef/api
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ALVOS_14Y, LADOS_14Y, MISTURA_14Y, PISOS_14Y, PROTOTIPO_COBRINHA_14Y } from "./lab-jogos-cobrinha-14y.mjs";
import { PROTOTIPO_COBRINHA_14X, log10Ordens, medirCobrinha14x } from "./lab-jogos-cobrinha-14x.mjs";
import { dependencias } from "./lab-jogos-cobrinha-14u.mjs";
import { FASES_AMOSTRAS_JQ1, NIVEIS_LAB, gerarPacoteLab, montarAmostra } from "./lab-jogos-montar.mjs";
import { fonteApi, fonteWeb } from "./lib-fonte-api.mjs";

const { analisarCobras } = fonteApi("desenvolvimento/jogos/tabuleiro-cobrinha");
const { cores, identidades } = fonteWeb("componentes/desenvolvimento/jogos/cobrinha/partida");
const ID = PROTOTIPO_COBRINHA_14Y.id;
const dentro = (v, [a, b]) => v >= a && v <= b;
const medidas = new Map();
const medir = (cobras, lado) => {
  const chave = `${lado}:${JSON.stringify(cobras)}`;
  if (!medidas.has(chave)) medidas.set(chave, medirCobrinha14x(cobras, lado));
  return medidas.get(chave);
};
const tabuleiro = (nivel, fase, variante) => PROTOTIPO_COBRINHA_14Y.tabuleiros[nivel][fase][variante];
const amostras = () => NIVEIS_LAB.flatMap((nivel) =>
  FASES_AMOSTRAS_JQ1.flatMap((fase) => [0, 1].map((variante) => ({ nivel, fase, variante, cobras: tabuleiro(nivel, fase, variante) }))));
const pc = (nivel, fase, variante) => medir(tabuleiro(nivel, fase, variante), LADOS_14Y[nivel]).aleatorio.porCobra;

/** Falhas da régua 14y para um tabuleiro na grade do nível; lista vazia = dentro dos alvos. */
function falhasRegua(cobras, nivel, fase, lado = LADOS_14Y[nivel]) {
  if (!analisarCobras(cobras, lado)) return ["motor recusou"];
  const m = medir(cobras, lado);
  if (!m) return ["sem solução"];
  const [n, ocupadas, profundidade] = ALVOS_14Y[nivel][fase];
  const pisos = PISOS_14Y[nivel];
  const mistura = MISTURA_14Y[nivel];
  const faixa = Array.isArray(pisos.porCobra) ? pisos.porCobra : [pisos.porCobra[fase], Infinity];
  const comprimentos = cobras.map((c) => c.length);
  const deps = dependencias(cobras, lado);
  const falhas = [];
  if (m.cobras !== n) falhas.push(`cobras ${m.cobras} ≠ ${n}`);
  if (m.ocupadas < ocupadas) falhas.push(`ocupadas ${m.ocupadas} < ${ocupadas}`);
  if (m.ocupadas > mistura.ocupacaoMax * lado * lado) falhas.push(`ocupadas ${m.ocupadas} acima do teto`);
  if (!dentro(m.profundidade, profundidade)) falhas.push(`profundidade ${m.profundidade} fora de ${profundidade}`);
  if (!dentro(m.livres, pisos.livres)) falhas.push(`livres ${m.livres} fora de ${pisos.livres}`);
  if (!dentro(m.armadilhas, pisos.armadilhas)) falhas.push(`armadilhas ${m.armadilhas} fora de ${pisos.armadilhas}`);
  if (m.convergentes < pisos.convergentes) falhas.push(`convergentes ${m.convergentes} < ${pisos.convergentes}`);
  if (m.largura < pisos.largura) falhas.push(`largura ${m.largura} < ${pisos.largura}`);
  if (!dentro(m.aleatorio.porCobra, faixa)) falhas.push(`erros/cobra ${m.aleatorio.porCobra} fora de ${faixa}`);
  if (m.comprimentos < mistura.comprimentos) falhas.push(`só ${m.comprimentos} comprimentos`);
  if (!dentro(m.curtas, mistura.curtas.map((f) => f * n))) falhas.push(`curtas ${m.curtas} fora de ${mistura.curtas}·n`);
  if (Math.max(...comprimentos) > mistura.maior) falhas.push(`cobra de ${Math.max(...comprimentos)} casas`);
  // Contra "acrescentar cobras sem dependência": toda cobra bloqueia ou é bloqueada.
  if (deps.some((d, i) => !d.size && !deps.some((outra) => outra.has(i)))) falhas.push("cobra solta, sem dependência");
  if (m.deliberado !== 0) falhas.push(`deliberado errou ${m.deliberado}`);
  return falhas;
}

describe("revisão Cobrinha 14y (laboratório)", () => {
  it("tem as 12 amostras JQ1 em duas variantes, na grade do nível, montadas pelo motor real sem trocar a variante", () => {
    const lista = amostras();
    assert.equal(lista.length, 24);
    for (const { nivel, fase, variante, cobras } of lista) {
      const montada = montarAmostra({ jogoId: ID, nivel, fase, variante });
      assert.deepEqual(montada.inicio.conteudo.cobras, cobras, `${nivel} F${fase} v${variante}: sorteio trocou a variante`);
      assert.equal(montada.inicio.conteudo.lado, LADOS_14Y[nivel], `${nivel}: lado`);
      assert.equal(montada.jogo.id, "cobrinha-no-saida", "partida usa tema e arte do jogo base");
    }
    assert.deepEqual({ ...LADOS_14Y }, { facil: 8, medio: 8, dificil: 9, expert: 10 });
  });

  it("cada amostra cumpre a régua 14y e o tocador deliberado não erra", () => {
    const achados = amostras()
      .map(({ nivel, fase, variante, cobras }) => [`${nivel} F${fase} v${variante}`, falhasRegua(cobras, nivel, fase)])
      .filter(([, falhas]) => falhas.length);
    assert.deepEqual(achados, []);
  });

  it("dentro de cada nível, cobras e profundidade crescem e os erros por cobra não caem de F1 a F15", () => {
    for (const nivel of NIVEIS_LAB) {
      for (const variante of [0, 1]) {
        const ms = FASES_AMOSTRAS_JQ1.map((fase) => medir(tabuleiro(nivel, fase, variante), LADOS_14Y[nivel]));
        for (const [a, b] of [[ms[0], ms[1]], [ms[1], ms[2]]]) {
          assert.ok(b.cobras > a.cobras && b.profundidade > a.profundidade, `${nivel} v${variante}: cobras/profundidade`);
          assert.ok(b.aleatorio.porCobra >= a.aleatorio.porCobra, `${nivel} v${variante}: erros/cobra caem`);
        }
      }
    }
  });

  it("na mesma fase, cada nível fica acima do de baixo, e as faixas de Fácil, Médio e Difícil não se sobrepõem", () => {
    for (const fase of FASES_AMOSTRAS_JQ1) {
      for (let i = 1; i < NIVEIS_LAB.length; i++) {
        const baixo = Math.max(pc(NIVEIS_LAB[i - 1], fase, 0), pc(NIVEIS_LAB[i - 1], fase, 1));
        const cima = Math.min(pc(NIVEIS_LAB[i], fase, 0), pc(NIVEIS_LAB[i], fase, 1));
        assert.ok(cima > baixo, `F${fase}: ${NIVEIS_LAB[i]} ${cima.toFixed(2)} ≤ ${NIVEIS_LAB[i - 1]} ${baixo.toFixed(2)}`);
      }
    }
    const faixa = (nivel) => amostras().filter((a) => a.nivel === nivel).map((a) => pc(a.nivel, a.fase, a.variante));
    for (const [baixo, cima] of [["facil", "medio"], ["medio", "dificil"]]) {
      assert.ok(Math.max(...faixa(baixo)) < Math.min(...faixa(cima)), `${baixo} sobrepõe ${cima}`);
    }
  });

  it("um patamar acima do 14x: Fácil = Difícil 14x, Médio = Expert 14x, e Difícil e Expert passam do Expert 14x em cada fase", () => {
    const m14x = (nivel, fase) => [0, 1].map((v) => medirCobrinha14x(PROTOTIPO_COBRINHA_14X.tabuleiros[nivel][fase][v]));
    for (const fase of FASES_AMOSTRAS_JQ1) {
      for (const [nivel, referencia] of [["facil", "dificil"], ["medio", "expert"]]) {
        const ref = m14x(referencia, fase);
        for (const v of [0, 1]) {
          const m = medir(tabuleiro(nivel, fase, v), 8);
          assert.equal(m.cobras, ref[v].cobras, `${nivel} F${fase}: cobras do ${referencia} 14x`);
          assert.ok(m.profundidade >= Math.min(...ref.map((r) => r.profundidade)), `${nivel} F${fase}: profundidade`);
        }
      }
      const expert14x = m14x("expert", fase);
      const teto = (campo) => Math.max(...expert14x.map((r) => (campo === "porCobra" ? r.aleatorio.porCobra : r[campo])));
      for (const nivel of ["dificil", "expert"]) {
        for (const v of [0, 1]) {
          const m = medir(tabuleiro(nivel, fase, v), LADOS_14Y[nivel]);
          assert.ok(m.cobras > teto("cobras"), `${nivel} F${fase}: cobras ${m.cobras}`);
          assert.ok(m.profundidade > teto("profundidade"), `${nivel} F${fase}: profundidade ${m.profundidade}`);
          assert.ok(m.aleatorio.porCobra > teto("porCobra"), `${nivel} F${fase}: erros/cobra ${m.aleatorio.porCobra}`);
        }
      }
    }
  });

  it("estratégias ingênuas determinísticas erram em ao menos 60% dos tabuleiros Difícil e Expert", () => {
    const altos = amostras().filter((a) => a.nivel === "dificil" || a.nivel === "expert");
    for (const tocador of ["leitura", "espaco"]) {
      const comErro = altos.filter((a) => medir(a.cobras, LADOS_14Y[a.nivel])[tocador] > 0).length;
      assert.ok(comErro / altos.length >= 0.6, `${tocador}: ${comErro}/${altos.length}`);
    }
  });

  it("não repete tabuleiro entre amostras nem entre variantes", () => {
    const vistos = amostras().map((a) => `${LADOS_14Y[a.nivel]}:${JSON.stringify(a.cobras.map((c) => [...c]).sort())}`);
    assert.equal(new Set(vistos).size, vistos.length);
  });

  it("negativo: o 14x reprova na régua 14y (Difícil e Expert 14x como Difícil 14y; Expert 14x F15 como Médio 14y)", () => {
    for (const fase of FASES_AMOSTRAS_JQ1) {
      for (const nivel of ["dificil", "expert"]) {
        const cobras = PROTOTIPO_COBRINHA_14X.tabuleiros[nivel][fase][0];
        assert.ok(falhasRegua(cobras, "dificil", fase, 8).some((f) => f.startsWith("cobras")), `${nivel} 14x F${fase}`);
      }
    }
    // Mesma contagem do Médio 14y, mas erros por cobra fora da faixa: o 14x não separa Médio de Difícil.
    assert.ok(falhasRegua(PROTOTIPO_COBRINHA_14X.tabuleiros.expert[15][0], "medio", 15).some((f) => f.startsWith("erros/cobra")));
  });

  it("log10Ordens não trunca acima de 31 cobras (máscara BigInt)", () => {
    // 32 dominós verticais no 10×10, cabeça para cima: cada coluna é uma fila (4 nas colunas 0–1, 3 nas demais).
    const dominos = Array.from({ length: 32 }, (_, k) => {
      const linha = 2 * Math.floor(k / 10), coluna = k % 10;
      return [linha * 10 + coluna, (linha + 1) * 10 + coluna];
    });
    const log10Fatorial = (n) => Array.from({ length: n }, (_, i) => Math.log10(i + 1)).reduce((a, b) => a + b, 0);
    const esperado = log10Fatorial(32) - 2 * log10Fatorial(4) - 8 * log10Fatorial(3);
    assert.ok(Math.abs(log10Ordens(dominos, 10) - esperado) < 1e-9, `${log10Ordens(dominos, 10)} ≠ ${esperado}`);
  });

  it("o pacote do laboratório traz a revisão 14y ao lado do HEAD, do 14u e do 14x", () => {
    const pacote = gerarPacoteLab();
    const ids = pacote.jogos.map((j) => j.id);
    for (const id of ["cobrinha-no-saida", "cobrinha-no-saida@14u", "cobrinha-no-saida@14x", ID]) assert.ok(ids.includes(id), id);
    const revisao = pacote.jogos.find((j) => j.id === ID);
    assert.equal(revisao.indice.length, 12);
    assert.equal(Object.keys(revisao.amostras).length, 24);
  });
});

describe("identidade das cobras com até 32 cobras (UX/Inclusão 14y)", () => {
  const vizinhas = (a, b, lado) => a.some((x) => b.some((y) => Math.abs(x - y) === lado || (Math.abs(x - y) === 1 && Math.floor(x / lado) === Math.floor(y / lado))));

  it("cobras vizinhas na grade do nível têm cores diferentes e cada nome aponta uma única cobra", () => {
    for (const { nivel, fase, variante, cobras } of amostras()) {
      const lado = LADOS_14Y[nivel];
      const ids = identidades(cobras, lado);
      const onde = `${nivel} F${fase} v${variante}`;
      assert.equal(new Set(ids.map((i) => i.nome)).size, cobras.length, `${onde}: nomes repetidos`);
      assert.ok(ids.every((i) => cores.includes(i.cor)), `${onde}: cor fora da paleta`);
      cobras.forEach((a, i) => cobras.forEach((b, j) => {
        if (i < j && vizinhas(a, b, lado)) assert.notEqual(ids[i].cor, ids[j].cor, `${onde}: ${ids[i].nome} encosta em ${ids[j].nome}`);
      }));
    }
  });
});
