/**
 * PILOTO-01 / 14v — JQ2 da Trilha das Estrelas com passagem por estrela: contrato do motor, fluxo público
 * intacto e régua da ficha em cada amostra, na simulação real. Sem DB, API ou Next.
 *
 *   npm run test:lab-trilha -w @pef/api
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { CATALOGO_JOGOS_E5 } from "../prisma/catalogos-oficiais.mjs";
import { gerarPacoteLab, listarAmostrasJq1, montarAmostra } from "./lab-jogos-montar.mjs";
import { PROTOTIPO_TRILHA_14V } from "./lab-jogos-trilha-14v.mjs";
import { haRoteiroSoComEstrelas, medirOrdem, menorVao, trechosSemCaminho, vitoriasSoComEstrelas } from "./lab-jogos-trilha-14v-medidas.mjs";
import { fonteApi, fonteWeb } from "./lib-fonte-api.mjs";

const { obterMotor } = fonteApi("desenvolvimento/jogos/motores-jogos");
const sim = fonteWeb("componentes/desenvolvimento/jogos/estrelas/simulacao-estrelas");
const motor = obterMotor("estrelas");
const ID = PROTOTIPO_TRILHA_14V.id;

const amostras = listarAmostrasJq1(ID).flatMap(({ nivel, fase }) =>
  [0, 1].map((variante) => ({ nivel, fase, variante, nome: `${nivel} F${fase} v${variante}`, ...montarAmostra({ jogoId: ID, nivel, fase, variante }).inicio })));
const comPassagens = amostras.filter(({ conteudo }) => conteudo.cercas);
const medidas = new Map();
const medir = (a) => {
  if (!medidas.has(a.nome)) medidas.set(a.nome, medirOrdem(a.conteudo, a.tempo.baseSegundos));
  return medidas.get(a.nome);
};
const achados = (lista, falha) => lista.map((a) => [a.nome, falha(a)]).filter(([, f]) => f);

describe("contrato das cercas no motor", () => {
  const base = {
    raposa: [0.1, 0.5], estrelas: [[0.2, 0.2], [0.8, 0.2], [0.8, 0.8], [0.9, 0.5], [0.2, 0.9]], pedras: [],
    cercas: [{ trecho: [0.5, 0, 0.5, 0.3], abertaEm: 0 }, { trecho: [0.5, 0.3, 0.5, 0.6] }, { trecho: [0.5, 0.6, 0.5, 1], abertaEm: 1 }],
  };
  const validar = (mudanca) => () => motor.validarConfiguracao({ cenarios: [{ ...base, ...mudanca }] });

  it("aceita cerca fixa e passagens nas duas fases, sem perder campo", () => {
    assert.deepEqual(validar({})().cenarios[0], base);
  });
  it("recusa passagem sem a oposta, sobre a raposa, perto da estrela ou malformada", () => {
    const recusadas = {
      "sem a oposta": [base.cercas[0]],
      "fase inexistente": [{ trecho: [0.5, 0, 0.5, 0.3], abertaEm: 2 }, base.cercas[2]],
      "trecho sem comprimento": [{ trecho: [0.5, 0.5, 0.5, 0.5] }],
      "fora do campo": [{ trecho: [0.5, 0, 0.5, 1.2] }],
      "sobre a raposa": [{ trecho: [0.1, 0.4, 0.1, 0.6] }],
      // Coleta a 0,075 + raposa 0,04 + cerca 0,02: a 0,133 da estrela, a passagem poderia fechar sobre a raposa.
      "perto da estrela": [{ trecho: [0.7, 0, 0.7, 0.3], abertaEm: 0 }, base.cercas[2]],
      vazia: [],
    };
    for (const [nome, cercas] of Object.entries(recusadas)) assert.throws(validar({ cercas }), /Trilha das Estrelas/, nome);
  });
});

describe("fluxo público intacto", () => {
  it("nenhum cenário do catálogo usa cercas, e o motor devolve cada um como antes", () => {
    const jogo = CATALOGO_JOGOS_E5.find(({ id }) => id === "trilha-estrelas");
    const configs = jogo.fases.flatMap(({ configuracao: { niveis = {}, ...facil } }) => [facil, ...Object.values(niveis)]);
    assert.equal(configs.length, 60);
    for (const { cenarios } of configs) {
      assert.ok(cenarios.every((c) => !("cercas" in c)));
      assert.deepEqual(motor.validarConfiguracao({ cenarios }).cenarios, cenarios);
    }
  });
});

describe("amostras do piloto 14v", () => {
  it("são as 12 do JQ1 mais a F4 do Fácil, em duas variantes; só a F1 do Fácil é aberta", () => {
    assert.equal(amostras.length, 26);
    assert.deepEqual(amostras.filter(({ conteudo }) => !conteudo.cercas).map(({ nome }) => nome), ["facil F1 v0", "facil F1 v1"]);
    assert.equal(new Set(amostras.map(({ conteudo }) => JSON.stringify(conteudo))).size, 26, "sem mapa repetido");
    assert.equal(Object.keys(gerarPacoteLab([ID]).jogos[0].amostras).length, 26);
  });

  it("pares de passagens: 1 na F4 e na F8 do Fácil, até 2 no resto; vão de 48 px a 320 px", () => {
    for (const { nome, conteudo } of comPassagens) {
      const passagens = conteudo.cercas.filter(({ abertaEm }) => abertaEm != null).length;
      assert.ok(passagens === 2 || (passagens === 4 && !/^facil F[48]/.test(nome)), `${nome}: ${passagens} passagens`);
      // A 320 px de largura, com o campo em pé, uma altura do campo mede até 320 px.
      assert.ok(menorVao(conteudo) * 320 >= 47.9, `${nome}: vão ${menorVao(conteudo) * 320} px`);
    }
  });

  it("ninguém fica preso: as 120 ordens terminam e em cada estado das passagens há caminho", () => {
    assert.deepEqual(achados(comPassagens, (a) => {
      const m = medir(a);
      const cortados = trechosSemCaminho(a.conteudo);
      if (cortados.length) return cortados.join(" ");
      return m.presos || m.semCaminho || m.concluidas !== 120 ? `${m.presos} presos, ${m.semCaminho} sem caminho, ${m.concluidas} concluídas` : null;
    }), []);
  });

  it("F8 e F15: ordem ao acaso ganha 3 estrelas em até 20%; a melhor ordem ganha com 15% de folga", () => {
    assert.deepEqual(achados(comPassagens.filter(({ fase }) => fase >= 8), (a) => {
      const m = medir(a);
      return m.acaso3 > 0.2 || m.melhor > 0.85 * m.metade ? `acaso ${m.acaso3}, melhor ${m.melhor} de ${m.metade}` : null;
    }), []);
  });

  it("da F4 em diante, 30% ou mais das ordens obrigam uma volta maior; desvios e passos à frente no limite do Fácil", () => {
    const limites = { 4: [1, 1, 2], 8: [1, 2, 3], 15: [2, 3, 4] };
    assert.deepEqual(achados(comPassagens, (a) => {
      const m = medir(a);
      if (m.voltaMaior < 0.3) return `volta maior em ${m.voltaMaior}`;
      if (a.nivel !== "facil") return m.desviosMinimos < 1 ? "sem desvio" : null;
      const [minimo, maximo, passos] = limites[a.fase];
      return m.desviosMinimos < minimo || m.desviosMinimos > maximo || m.passos > passos ? `desvios ${m.desviosMinimos}, passos ${m.passos}` : null;
    }), []);
  });

  it("F15 do Fácil não é a F8 maior: ir à que parece mais perto perde as 3 estrelas, e o sorteio não vira uma coleta só", () => {
    const f15 = amostras.filter(({ nome }) => nome.startsWith("facil F15"));
    assert.equal(f15.length, 2);
    assert.deepEqual(achados(f15, (a) => {
      const m = medir(a);
      return m.maisPertoAVista <= m.metade || m.maiorRepeticao > 14 ? `${m.maisPertoAVista.toFixed(1)} s, ${m.maiorRepeticao} de 120` : null;
    }), []);
  });

  it("tocar só nas estrelas não vence: ingênuo e impaciente até 5%, e não há roteiro trocando no meio", () => {
    assert.deepEqual(achados(comPassagens, ({ conteudo, tempo }) => {
      const ingenuo = vitoriasSoComEstrelas(conteudo, tempo.baseSegundos, { partidas: 20 });
      // 0,5 s é o da ficha; esse troca cedo demais até no campo aberto, então 2 s é o que prova (ver o controle).
      const impaciente = Math.max(...[0.5, 2].map((troca) => vitoriasSoComEstrelas(conteudo, tempo.baseSegundos, { partidas: 20, troca })));
      return ingenuo > 0.05 || impaciente > 0.05 || haRoteiroSoComEstrelas(conteudo) ? `${ingenuo}, ${impaciente}` : null;
    }), []);
  });

  it("controle: as medidas enxergam o atalho e o beco quando eles existem", () => {
    const aberta = amostras.find(({ nome }) => nome === "facil F1 v0");
    const { conteudo, tempo } = aberta;
    assert.equal(haRoteiroSoComEstrelas(conteudo), true);
    assert.equal(vitoriasSoComEstrelas(conteudo, tempo.baseSegundos, { partidas: 20 }), 1);
    assert.equal(vitoriasSoComEstrelas(conteudo, tempo.baseSegundos, { partidas: 20, troca: 2 }), 1);
    // Muro inteiro com as duas passagens do mesmo estado: num deles, os lados não se ligam.
    const beco = { raposa: [0.2, 0.5], estrelas: [[0.2, 0.2], [0.2, 0.8], [0.8, 0.2], [0.8, 0.5], [0.8, 0.8]], pedras: [], cercas: [{ trecho: [0.5, 0, 0.5, 0.3] }, { trecho: [0.5, 0.3, 0.5, 0.7], abertaEm: 0 }, { trecho: [0.5, 0.7, 0.5, 1] }] };
    assert.ok(trechosSemCaminho(beco).length > 0);
  });

  it("negativo: o jogo publicado reprova na mesma régua (qualquer ordem ganha 3 estrelas na F8)", () => {
    const { conteudo, tempo } = montarAmostra({ jogoId: "trilha-estrelas", nivel: "facil", fase: 8, variante: 0 }).inicio;
    assert.ok(medirOrdem(conteudo, tempo.baseSegundos).acaso3 > 0.2);
    assert.ok(sim.VELOCIDADE === 0.35, "medidas valem para a velocidade atual");
  });
});
