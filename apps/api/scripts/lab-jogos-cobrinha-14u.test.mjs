/**
 * PILOTO-01 / 14u — JQ2 do protótipo da Cobrinha: solução no motor real, régua do parecer de Jogos,
 * tocadores ingênuos × deliberado e negativo contra o HEAD. Sem DB, API ou Next.
 *
 *   npm run test:lab-jogos -w @pef/api
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ALVOS_14U,
  PISOS_14U,
  PROTOTIPO_COBRINHA_14U,
  medirCobrinha14u,
} from "./lab-jogos-cobrinha-14u.mjs";
import { FASES_AMOSTRAS_JQ1, NIVEIS_LAB, gerarPacoteLab, montarAmostra } from "./lab-jogos-montar.mjs";
import { fonteApi } from "./lib-fonte-api.mjs";

const { analisarCobras } = fonteApi("desenvolvimento/jogos/tabuleiro-cobrinha");
const ID = PROTOTIPO_COBRINHA_14U.id;
const dentro = (v, [a, b]) => v >= a && v <= b;

function amostras() {
  const lista = [];
  for (const nivel of NIVEIS_LAB) {
    for (const fase of FASES_AMOSTRAS_JQ1) {
      for (const variante of [0, 1]) {
        lista.push({ nivel, fase, variante, cobras: PROTOTIPO_COBRINHA_14U.tabuleiros[nivel][fase][variante] });
      }
    }
  }
  return lista;
}

/** Falhas da régua 14u para um tabuleiro; lista vazia = dentro dos alvos. */
function falhasRegua(cobras, nivel, fase) {
  const m = medirCobrinha14u(cobras);
  if (!m) return ["sem solução"];
  const [n, ocupadas, profundidade, livres, curvas] = ALVOS_14U[nivel][fase];
  const pisos = PISOS_14U[nivel];
  const falhas = [];
  if (m.cobras !== n) falhas.push(`cobras ${m.cobras} ≠ ${n}`);
  if (!dentro(m.ocupadas, ocupadas)) falhas.push(`ocupadas ${m.ocupadas} fora de ${ocupadas}`);
  if (!dentro(m.profundidade, profundidade)) falhas.push(`profundidade ${m.profundidade} fora de ${profundidade}`);
  if (!dentro(m.livres, livres)) falhas.push(`livres ${m.livres} fora de ${livres}`);
  if (m.curvas < curvas) falhas.push(`curvas ${m.curvas} < ${curvas}`);
  if (!dentro(m.armadilhas, pisos.armadilhas)) falhas.push(`armadilhas ${m.armadilhas} fora de ${pisos.armadilhas}`);
  const teto = (fase === 15 && pisos.aleatorioF15) || pisos.aleatorio;
  if (!dentro(m.aleatorio.media, teto)) falhas.push(`aleatório ${m.aleatorio.media} fora de ${teto}`);
  if (m.convergentes < pisos.convergentes) falhas.push(`convergentes ${m.convergentes} < ${pisos.convergentes}`);
  if (m.deliberado !== 0) falhas.push(`deliberado errou ${m.deliberado}`);
  return falhas;
}

describe("protótipo Cobrinha 14u (laboratório)", () => {
  it("tem as 12 amostras JQ1 em duas variantes, todas aceitas pelo motor real", () => {
    const lista = amostras();
    assert.equal(lista.length, 24);
    for (const { nivel, fase, variante, cobras } of lista) {
      assert.ok(analisarCobras(cobras), `${nivel} F${fase} v${variante}: motor recusou`);
      const montada = montarAmostra({ jogoId: ID, nivel, fase, variante });
      assert.deepEqual(montada.inicio.conteudo.cobras, cobras, `${nivel} F${fase} v${variante}: sorteio trocou a variante`);
      assert.equal(montada.jogo.id, "cobrinha-no-saida", "partida usa tema e arte do jogo base");
    }
  });

  it("cada amostra cumpre a régua do parecer e o tocador deliberado não erra", () => {
    const achados = amostras()
      .map(({ nivel, fase, variante, cobras }) => [`${nivel} F${fase} v${variante}`, falhasRegua(cobras, nivel, fase)])
      .filter(([, falhas]) => falhas.length);
    assert.deepEqual(achados, []);
  });

  it("a distância entre tocador aleatório e deliberado cresce a cada nível", () => {
    const media = (nivel) => {
      const doNivel = amostras().filter((a) => a.nivel === nivel);
      return doNivel.reduce((s, a) => s + medirCobrinha14u(a.cobras).aleatorio.media, 0) / doNivel.length;
    };
    const medias = NIVEIS_LAB.map(media);
    for (let i = 1; i < medias.length; i++) {
      assert.ok(medias[i] > medias[i - 1], `nível ${NIVEIS_LAB[i]} não cresce: ${medias.map((m) => m.toFixed(2))}`);
    }
  });

  it("estratégias ingênuas determinísticas erram em ao menos 60% dos tabuleiros Difícil e Expert", () => {
    const altos = amostras().filter((a) => a.nivel === "dificil" || a.nivel === "expert");
    for (const tocador of ["leitura", "espaco"]) {
      const comErro = altos.filter((a) => medirCobrinha14u(a.cobras)[tocador] > 0).length;
      assert.ok(comErro / altos.length >= 0.6, `${tocador}: ${comErro}/${altos.length}`);
    }
  });

  it("não repete tabuleiro entre amostras nem entre variantes", () => {
    const vistos = amostras().map((a) => JSON.stringify(a.cobras.map((c) => [...c]).sort()));
    assert.equal(new Set(vistos).size, vistos.length);
  });

  it("negativo: o HEAD reprova na régua 14u (tabuleiro vazio no início, Expert sem cadeia)", () => {
    const head = (nivel, fase) => montarAmostra({ jogoId: "cobrinha-no-saida", nivel, fase, variante: 0 }).inicio.conteudo.cobras;
    assert.ok(falhasRegua(head("facil", 1), "facil", 1).some((f) => f.startsWith("ocupadas")));
    assert.ok(falhasRegua(head("expert", 15), "expert", 15).some((f) => f.startsWith("profundidade")));
  });

  it("o pacote do laboratório traz o protótipo ao lado do HEAD", () => {
    const pacote = gerarPacoteLab();
    const ids = pacote.jogos.map((j) => j.id);
    assert.ok(ids.includes("cobrinha-no-saida") && ids.includes(ID));
    const prototipo = pacote.jogos.find((j) => j.id === ID);
    assert.equal(prototipo.nome, PROTOTIPO_COBRINHA_14U.nome);
    assert.equal(prototipo.indice.length, 12);
    assert.equal(Object.keys(prototipo.amostras).length, 24);
    assert.ok(prototipo.indice[0].href.includes(encodeURIComponent(ID)));
  });
});
