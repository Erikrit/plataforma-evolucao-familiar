/**
 * Régua de qualidade dos jogos (M03 §15; DEV-CAT-M1, ticket 02).
 * Rodar: npm run test:regua -w @pef/api
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { ativos, CATALOGO_JOGOS_E5, estaAtivo } from "../prisma/catalogos-oficiais.mjs";
import { SILHUETAS, silhuetaDe, simboloEfetivo } from "../prisma/silhuetas-memoria.mjs";
import { avaliarCatalogo, avaliarConfiguracao, VOCABULARIO_FIGURAS } from "./lib-regua-jogos.mjs";

const fig = (id, nome, simbolo) => ({ id, nome, simbolo });

function jogo(tipoMecanica, configuracoes, id = `jogo-${tipoMecanica}`) {
  return {
    id,
    nome: id,
    tipoMecanica,
    fases: configuracoes.map((configuracao, indice) => ({
      numero: indice + 1,
      titulo: `Fase ${indice + 1}`,
      objetivo: "Objetivo.",
      configuracao,
    })),
  };
}

const falhasDe = (relatorio, regra) => relatorio.falhas.filter((falha) => falha.regra === regra);

const labirintoBom = [
  { mapas: [["#####", "#I.F#", "#####"], ["#####", "#I#.#", "#...#", "#F###", "#####"]] },
  // Fase 2: as duas variantes têm uma decisão no caminho (a fase 1 não tem nenhuma).
  { mapas: [["#####", "#I..#", "#.#.#", "#..F#", "#####"], ["######", "#I.#.#", "##...#", "#F.###", "######"]] },
];
const corredor = (n) => ["#".repeat(n + 3), `#I${".".repeat(n - 1)}F#`, "#".repeat(n + 3)];
const curva = ["#####", "#I..#", "###.#", "#F..#", "#####"];

test("catálogo coerente é aprovado", () => {
  const relatorio = avaliarCatalogo([jogo("labirinto", labirintoBom)]);
  assert.deepEqual(relatorio.falhas, []);
  assert.equal(relatorio.aprovado, true);
});

test("labirinto que só cresce em passos, sem mais decisões no caminho, reprova (H10)", () => {
  const relatorio = avaliarCatalogo([jogo("labirinto", [labirintoBom[0], { mapas: [corredor(5), curva] }])]);
  assert.deepEqual(falhasDe(relatorio, "progressao").map((f) => [f.fase, f.detalhe]), [[2, "decisoes 0 → 0: a métrica do motor não cresce"]]);
});

test("labirinto com mais decisões mas menos passos também reprova", () => {
  const relatorio = avaliarCatalogo([jogo("labirinto", [{ mapas: [corredor(7), ["#########", "#I......#", "#######F#", "#########"]] }, labirintoBom[1]])]);
  assert.deepEqual(falhasDe(relatorio, "progressao").map((f) => [f.fase, f.detalhe]), [[2, "passos 7 → 4: a dificuldade cai"]]);
});

test("E5-ACE-03: fase sem solução reprova o catálogo", () => {
  const semCaminho = { mapas: [["#####", "#I#F#", "#####"], labirintoBom[1].mapas[1]] };
  const relatorio = avaliarCatalogo([jogo("labirinto", [labirintoBom[0], semCaminho])]);
  assert.equal(relatorio.aprovado, false);
  assert.deepEqual(falhasDe(relatorio, "solucao").map((f) => [f.fase, f.variante]), [[2, 1]]);
});

test("E5-ACE-03: escolha com duas respostas reprova o catálogo", () => {
  const conjunto = (opcoes) => ({ enunciado: "Qual não é fruta?", opcoes, resposta: "carro" });
  const relatorio = avaliarCatalogo([
    jogo("escolha", [
      {
        conjuntos: [
          conjunto([fig("maca", "Maçã", "🍎"), fig("pera", "Pera", "🍐"), fig("carro", "Carro", "🚗"), fig("carro-2", "Carro", "🚗")]),
          conjunto([fig("uva", "Uva", "🍇"), fig("banana", "Banana", "🍌"), fig("carro", "Carro", "🚗")]),
        ],
      },
    ]),
  ]);
  assert.equal(relatorio.aprovado, false);
  assert.deepEqual(falhasDe(relatorio, "resposta-unica").map((f) => f.variante), [1]);
});

test("E5-ACE-03: memória ou ordenação com figuras iguais admitem duas respostas", () => {
  const relatorio = avaliarCatalogo([
    jogo("memoria", [
      { conjuntos: [[fig("gato", "Gato", "🐈"), fig("gato-2", "Gato", "🐈")], [fig("sol", "Sol", "☀️"), fig("lua", "Lua", "🌙")]] },
    ]),
    jogo("ordenacao", [
      {
        conjuntos: [
          { enunciado: "A", cenas: [fig("a", "Acordar", "⏰"), fig("b", "Acordar", "⏰"), fig("c", "Vestir-se", "👕")] },
          { enunciado: "B", cenas: [fig("d", "Escovar os dentes", "🪥"), fig("e", "Vestir-se", "👕")] },
        ],
      },
    ]),
  ]);
  assert.equal(relatorio.aprovado, false);
  assert.deepEqual(falhasDe(relatorio, "resposta-unica").map((f) => [f.jogo, f.variante]), [["jogo-memoria", 1], ["jogo-ordenacao", 1]]);
});

test("escolha sem a resposta entre as opções não tem solução", () => {
  const relatorio = avaliarCatalogo([
    jogo("escolha", [{ conjuntos: [{ enunciado: "Qual?", opcoes: [fig("uva", "Uva", "🍇"), fig("pera", "Pera", "🍐")], resposta: "maca" }] }]),
  ]);
  assert.equal(falhasDe(relatorio, "solucao").length, 1);
});

test("rótulo igual ao enunciado ou nome único entre repetidos entrega a resposta", () => {
  const relatorio = avaliarCatalogo([
    jogo("escolha", [
      {
        conjuntos: [
          { enunciado: "Pera", opcoes: [fig("maca", "Maçã", "🍎"), fig("pera", "Pera", "🍐")], resposta: "pera" },
          {
            enunciado: "Qual não combina?",
            opcoes: [fig("e1", "Estrela", "⭐"), fig("e2", "Estrela", "⭐"), fig("lua", "Lua", "🌙")],
            resposta: "lua",
          },
          {
            enunciado: "Qual não é fruta?",
            opcoes: [fig("maca", "Maçã", "🍎"), fig("pera", "Pera", "🍐"), fig("carro", "Carro", "🚗")],
            resposta: "carro",
          },
        ],
      },
    ]),
  ]);
  assert.deepEqual(falhasDe(relatorio, "rotulo").map((f) => f.variante), [1, 2]);
});

test("face de sombra com o nome do objeto entrega o par", () => {
  const par = (id, nome, simbolo, nomeSombra) => ({
    id,
    faces: [{ nome, simbolo, face: "objeto" }, { nome: nomeSombra, simbolo, face: "sombra" }],
  });
  const relatorio = avaliarCatalogo([
    jogo("memoria", [
      {
        conjuntos: [
          [par("gato", "Gato", "🐈", "Sombra: Gato"), par("sol", "Sol", "☀️", "Sombra")],
          [par("peixe", "Peixe", "🐟", "Sombra"), par("lua", "Lua", "🌙", "Sombra")],
        ],
      },
    ]),
  ]);
  assert.deepEqual(falhasDe(relatorio, "rotulo").map((f) => [f.variante, f.detalhe]), [[1, "a sombra mostra o nome do objeto (“Sombra: Gato”)"]]);
  assert.deepEqual(falhasDe(relatorio, "nome-figura"), []);
});

// ---- PILOTO-01, ticket 14c (GOV-JOG-19-13, opção 1: sombras) ----

/** Par figura↔sombra com a descrição curada (ou outra, para os negativos). */
const parSombra = (id, nome, simbolo, descricao = silhuetaDe(simbolo)?.descricao ?? "Sombra") => ({
  id,
  faces: [{ nome, simbolo, face: "objeto" }, { nome: descricao, simbolo, face: "sombra" }],
});
const medirMemoria = (conjunto) => avaliarConfiguracao("memoria", { conjuntos: [conjunto] }).avaliacoes[0];
const regrasDe = (avaliacao) => avaliacao.falhas.map(([regra, detalhe]) => `${regra}: ${detalhe}`);

test("14c: sombras conta só pares figura↔silhueta válidos; pares idênticos medem 0", () => {
  const normais = [fig("gato", "Gato", "🐈"), fig("sol", "Sol", "☀️"), fig("trem", "Trem", "🚂")];
  assert.deepEqual(medirMemoria(normais).metricas, { pares: 3, semelhanca: 0, sombras: 0 });
  const comSombra = medirMemoria([parSombra("gato", "Gato", "🐈"), parSombra("sol", "Sol", "☀️"), fig("trem", "Trem", "🚂")]);
  assert.deepEqual(comSombra.falhas, []);
  assert.deepEqual(comSombra.metricas, { pares: 3, semelhanca: 0, sombras: 2 });
});

test("14c: sombra inválida não conta e reprova (flag isolado, sombra dupla, símbolo divergente, fora da curadoria)", () => {
  const casos = [
    [{ id: "gato", nome: "Gato", simbolo: "🐈", face: "sombra" }, "com as duas cartas em sombra"],
    [{ id: "gato", faces: [{ nome: "A", simbolo: "🐈", face: "sombra" }, { nome: "B", simbolo: "🐈", face: "sombra" }] }, "sem exatamente uma face objeto e uma sombra"],
    [{ id: "gato", faces: [{ nome: "Gato", simbolo: "🐈", face: "objeto" }, { nome: silhuetaDe("🐇").descricao, simbolo: "🐇", face: "sombra" }] }, "sombra 🐇 no par de 🐈"],
    [parSombra("vaca", "Vaca", "🐄", "Sombra com chifres"), "🐄 fora da curadoria de silhuetas"],
    [parSombra("gato", "Gato", "🐈", "Sombra de bicho"), "descrição da sombra de 🐈 fora da curadoria"],
  ];
  for (const [par, motivo] of casos) {
    const avaliacao = medirMemoria([par, fig("trem", "Trem", "🚂")]);
    assert.equal(avaliacao.metricas.sombras, 0, motivo);
    assert.ok(regrasDe(avaliacao).some((r) => r.startsWith("sombra:") && r.includes(motivo)), `${motivo}: ${regrasDe(avaliacao)}`);
  }
});

test("14c: forma renderizada — sombra com figura de contorno próximo no conjunto reprova, inclusive par só visual", () => {
  // 🚀 ~ 🥕 medido (IoU ≥ 0,70); 🍌 ~ 🌙 curadoria manual. Ids e nomes distintos não salvam a silhueta igual.
  for (const [sombra, outra] of [[parSombra("foguete", "Foguete", "🚀"), fig("cenoura", "Cenoura", "🥕")], [parSombra("banana", "Banana", "🍌"), fig("lua", "Lua", "🌙")]]) {
    const avaliacao = medirMemoria([sombra, outra, fig("gato", "Gato", "🐈")]);
    assert.equal(avaliacao.metricas.sombras, 0);
    assert.ok(regrasDe(avaliacao).some((r) => r.includes("confundível com")), regrasDe(avaliacao).join(" | "));
  }
});

test("14c: símbolos equivalentes (☀ e ☀️) em dois pares são a mesma figura, mesmo com nomes e ids diferentes", () => {
  const avaliacao = medirMemoria([fig("sol", "Sol", "☀️"), fig("sol-2", "Sol da manhã", "☀"), fig("gato", "Gato", "🐈")]);
  assert.ok(regrasDe(avaliacao).some((r) => r.startsWith("resposta-unica:")), regrasDe(avaliacao).join(" | "));
});

test("14c: trocar a face, a ordem ou o id das mesmas figuras não é variante nova", () => {
  const base = [fig("gato", "Gato", "🐈"), fig("sol", "Sol", "☀️"), fig("trem", "Trem", "🚂")];
  const mesmas = [fig("trem-2", "Trem", "🚂"), parSombra("gato", "Gato", "🐈"), fig("sol", "Sol", "☀")];
  const relatorio = avaliarCatalogo([jogo("memoria", [{ conjuntos: [base, mesmas] }])]);
  assert.deepEqual(falhasDe(relatorio, "variedade").map((f) => f.detalhe), ["variante 2 repete a solução da variante 1"]);
});

test("14c: curadoria de silhuetas — figuras do vocabulário, descrições únicas que não dizem o nome do objeto", () => {
  const descricoes = Object.values(SILHUETAS).map((s) => s.descricao);
  assert.equal(new Set(descricoes).size, descricoes.length);
  for (const { simbolo, descricao, proximas } of Object.values(SILHUETAS)) {
    assert.ok(VOCABULARIO_FIGURAS[simbolo], `${simbolo} no vocabulário revisado`);
    const termos = VOCABULARIO_FIGURAS[simbolo];
    const palavras = descricao.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().split(/[^a-z]+/).filter(Boolean);
    assert.ok(!palavras.some((p) => termos.some((t) => p.startsWith(t))), `${simbolo}: “${descricao}” diz o nome`);
    assert.ok(!proximas.includes(simboloEfetivo(simbolo)));
  }
  // Fora da curadoria por contorno ambíguo na folha revisada (vaca, cometa, lápis).
  for (const fora of ["🐄", "☄️", "✏️"]) assert.equal(silhuetaDe(fora), null);
});

test("nome e figura divergentes ou sem referência reprovam", () => {
  const relatorio = avaliarCatalogo([
    jogo("memoria", [{ conjuntos: [[fig("libelula", "Libélula", "🪰"), fig("gato", "Gato", "🐈")], [fig("x", "Xis", "🦄"), fig("sol", "Sol", "☀️")]] }]),
  ]);
  assert.deepEqual(
    falhasDe(relatorio, "nome-figura").map((f) => f.detalhe),
    ["“Libélula” não corresponde a 🪰 (mosca)", "🦄 sem referência no vocabulário revisado"],
  );
});

test("peça de sequência com nome diferente da forma e cor reprova", () => {
  const peca = (forma, cor, nome = `${forma} ${cor}`) => ({ id: `${forma}-${cor}`, forma, cor, nome });
  const relatorio = avaliarCatalogo([
    jogo("sequencia", [
      {
        comprimento: 5,
        lacuna: 4,
        padroes: [
          [peca("circulo", "azul", "Círculo azul"), peca("circulo", "verde", "Círculo roxo")],
          [peca("quadrado", "azul", "Quadrado azul"), peca("quadrado", "verde", "Quadrado verde")],
        ],
      },
    ]),
  ]);
  assert.deepEqual(falhasDe(relatorio, "nome-figura").map((f) => f.variante), [1]);
});

test("métrica principal que cai ou empata sem secundária crescer reprova", () => {
  const pares = (n) => ({
    conjuntos: [
      ["gato", "peixe", "sol", "lua", "bola", "pipa"].slice(0, n).map((id) => fig(id, id[0].toUpperCase() + id.slice(1), { gato: "🐈", peixe: "🐟", sol: "☀️", lua: "🌙", bola: "⚽", pipa: "🪁" }[id])),
      ["trem", "barco", "uva", "pera", "maca", "casa"].slice(0, n).map((id) => fig(id, { trem: "Trem", barco: "Barco", uva: "Uva", pera: "Pera", maca: "Maçã", casa: "Casa" }[id], { trem: "🚂", barco: "⛵", uva: "🍇", pera: "🍐", maca: "🍎", casa: "🏠" }[id])),
    ],
  });
  const relatorio = avaliarCatalogo([jogo("memoria", [pares(2), pares(4), pares(3), pares(3)])]);
  assert.deepEqual(falhasDe(relatorio, "progressao").map((f) => f.fase), [3, 4]);
});

test("variante com as mesmas paredes e só a chegada em outro lugar reprova", () => {
  const v1 = ["#######", "#I....#", "#.###.#", "#...#F#", "#######"];
  const v2 = ["#######", "#I....#", "#.###.#", "#F..#.#", "#######"];
  const relatorio = avaliarCatalogo([jogo("labirinto", [{ mapas: [v1, v2] }])]);
  assert.deepEqual(falhasDe(relatorio, "variedade").map((f) => f.detalhe), ["variante 2 tem as mesmas paredes da variante 1"]);
});

test("variante espelhada ou com a mesma solução reprova", () => {
  const mapa = ["#####", "#I..#", "###F#", "#####"];
  const espelho = mapa.map((linha) => [...linha].reverse().join(""));
  const relatorio = avaliarCatalogo([
    jogo("labirinto", [{ mapas: [mapa, espelho] }]),
    jogo("ordenacao", [
      { conjuntos: [{ enunciado: "A", cenas: [fig("a", "Acordar", "⏰"), fig("b", "Vestir-se", "👕")] }, { enunciado: "B", cenas: [fig("a", "Acordar", "⏰"), fig("b", "Vestir-se", "👕")] }] },
    ]),
  ]);
  assert.deepEqual(falhasDe(relatorio, "variedade").map((f) => f.jogo), ["jogo-labirinto", "jogo-ordenacao"]);
});

// ---- Ticket 09 (decisões do responsável em 2026-11-26) ----

test("memória: empate em pares só passa com mais figuras do mesmo grupo", () => {
  const frutas = [fig("maca", "Maçã", "🍎"), fig("pera", "Pera", "🍐"), fig("uva", "Uva", "🍇"), fig("banana", "Banana", "🍌")];
  const misto = [fig("maca", "Maçã", "🍎"), fig("gato", "Gato", "🐈"), fig("sol", "Sol", "☀️"), fig("carro", "Carro", "🚗")];
  const misto2 = [fig("pera", "Pera", "🍐"), fig("peixe", "Peixe", "🐟"), fig("lua", "Lua", "🌙"), fig("trem", "Trem", "🚂")];
  const frutas2 = [fig("laranja", "Laranja", "🍊"), fig("morango", "Morango", "🍓"), fig("cereja", "Cereja", "🍒"), fig("melancia", "Melancia", "🍉")];
  const passa = avaliarCatalogo([jogo("memoria", [{ conjuntos: [misto, misto2] }, { conjuntos: [frutas, frutas2] }])]);
  assert.deepEqual(falhasDe(passa, "progressao"), []);
  const falha = avaliarCatalogo([jogo("memoria", [{ conjuntos: [frutas, frutas2] }, { conjuntos: [misto, misto2] }])]);
  assert.deepEqual(falhasDe(falha, "progressao").map((f) => f.fase), [2]);
});

test("escolha: empate em opções só passa com distratores mais parecidos com a resposta", () => {
  const longe = { enunciado: "Pera", ocultarNomes: true, resposta: "pera", opcoes: [fig("pera", "Pera", "🍐"), fig("gato", "Gato", "🐈"), fig("carro", "Carro", "🚗")] };
  const longe2 = { enunciado: "Uva", ocultarNomes: true, resposta: "uva", opcoes: [fig("uva", "Uva", "🍇"), fig("sol", "Sol", "☀️"), fig("trem", "Trem", "🚂")] };
  const perto = { enunciado: "Pera", ocultarNomes: true, resposta: "pera", opcoes: [fig("pera", "Pera", "🍐"), fig("maca", "Maçã", "🍎"), fig("banana", "Banana", "🍌")] };
  const perto2 = { enunciado: "Uva", ocultarNomes: true, resposta: "uva", opcoes: [fig("uva", "Uva", "🍇"), fig("cereja", "Cereja", "🍒"), fig("morango", "Morango", "🍓")] };
  const passa = avaliarCatalogo([jogo("escolha", [{ conjuntos: [longe, longe2] }, { conjuntos: [perto, perto2] }])]);
  assert.deepEqual(passa.falhas, []);
  const falha = avaliarCatalogo([jogo("escolha", [{ conjuntos: [perto, perto2] }, { conjuntos: [longe, longe2] }])]);
  assert.deepEqual(falhasDe(falha, "progressao").map((f) => f.fase), [2]);
});

test("escolha com nomes ocultos não entrega a resposta pelo rótulo; dica com o nome da resposta reprova", () => {
  const conjunto = (dica) => ({ enunciado: "Pera", ocultarNomes: true, resposta: "pera", dica, opcoes: [fig("pera", "Pera", "🍐"), fig("maca", "Maçã", "🍎")] });
  const relatorio = avaliarCatalogo([jogo("escolha", [{ conjuntos: [conjunto("É verde e alongada."), { ...conjunto("Procure a pera."), enunciado: "Pera " }] }])]);
  assert.deepEqual(falhasDe(relatorio, "rotulo"), []);
  assert.deepEqual(falhasDe(relatorio, "dica").map((f) => f.variante), [2]);
});

test("ordenação: empate em cenas só passa quando a pista sai", () => {
  const cenas = (ids) => ids.map((id) => ({ id, nome: { acordar: "Acordar", vestir: "Vestir-se", mochila: "Pegar a mochila", escola: "Chegar à escola" }[id], simbolo: { acordar: "⏰", vestir: "👕", mochila: "🎒", escola: "🏫" }[id] }));
  const comPista = { enunciado: "Manhã", cenas: cenas(["acordar", "vestir", "mochila"]), dica: "Vestir vem antes da mochila." };
  const comPista2 = { enunciado: "Escola", cenas: cenas(["vestir", "mochila", "escola"]), dica: "A mochila vem antes da escola." };
  const semPista = { enunciado: "Manhã", cenas: cenas(["acordar", "vestir", "escola"]) };
  const semPista2 = { enunciado: "Escola", cenas: cenas(["acordar", "mochila", "escola"]) };
  const passa = avaliarCatalogo([jogo("ordenacao", [{ conjuntos: [comPista, comPista2] }, { conjuntos: [semPista, semPista2] }])]);
  assert.deepEqual(falhasDe(passa, "progressao"), []);
  const falha = avaliarCatalogo([jogo("ordenacao", [{ conjuntos: [semPista, semPista2] }, { conjuntos: [comPista, comPista2] }])]);
  assert.deepEqual(falhasDe(falha, "progressao").map((f) => f.fase), [2]);
});

// ---- Tickets 12 e 13 (decisões de 2026-11-26) ----

const cena = (id, nome, simbolo) => ({ id, nome, simbolo });
const manha = [cena("acordar", "Acordar com o despertador", "⏰"), cena("mochila", "Pegar a mochila", "🎒"), cena("escola", "Chegar à escola", "🏫")];
const lanche = [cena("pao", "Pegar o pão", "🍞"), cena("queijo", "Pôr o queijo no pão", "🧀"), cena("comer", "Comer o sanduíche", "🥪")];

test("ordenação: empate em cenas passa quando os nomes somem ou entra intrusa", () => {
  const base = { conjuntos: [{ enunciado: "A", cenas: manha }, { enunciado: "B", cenas: lanche }] };
  const semNomes = { conjuntos: base.conjuntos.map((c) => ({ ...c, ocultarNomes: true })) };
  const intrusa = { conjuntos: semNomes.conjuntos.map((c, i) => ({ ...c, intrusas: [i ? cena("carro", "Esfregar o carro", "🚗") : cena("bola", "Bola", "⚽")] })) };
  const passa = avaliarCatalogo([jogo("ordenacao", [base, semNomes, intrusa])]);
  assert.deepEqual(falhasDe(passa, "progressao"), []);
  assert.deepEqual(passa.jogos[0].fases.map((f) => [f.metricas.semNomes, f.metricas.intrusas]), [[0, 0], [1, 0], [1, 1]]);
  const falha = avaliarCatalogo([jogo("ordenacao", [intrusa, base])]);
  assert.deepEqual(falhasDe(falha, "progressao").map((f) => f.fase), [2]);
});

test("ordenação: intrusa igual a uma cena da história admite duas respostas", () => {
  const relatorio = avaliarCatalogo([
    jogo("ordenacao", [{ conjuntos: [{ enunciado: "A", cenas: manha, intrusas: [cena("x", "Pegar a mochila", "🎒")] }, { enunciado: "B", cenas: lanche }] }]),
  ]);
  assert.deepEqual(falhasDe(relatorio, "resposta-unica").map((f) => f.variante), [1]);
});

// ---- PILOTO-01, ticket 02 (PIL-P03-02): intrusas plausíveis e figuras distintas sem nomes ----

test("ordenação: intrusa plausível (do mesmo cenário) desempata o empate em cenas e intrusas", () => {
  const semNomes = [{ enunciado: "A", cenas: manha, ocultarNomes: true }, { enunciado: "B", cenas: lanche, ocultarNomes: true }];
  const intrusaDe = (i, plausivel) => ({
    ...(i ? cena("leite", "Beber o leite no copo", "🥤") : cena("bone", "Pôr o boné", "🧢")),
    ...(plausivel ? { plausivel: true } : {}),
  });
  const comIntrusa = (plausivel) => ({ conjuntos: semNomes.map((c, i) => ({ ...c, intrusas: [intrusaDe(i, plausivel)] })) });
  const passa = avaliarCatalogo([jogo("ordenacao", [comIntrusa(false), comIntrusa(true)])]);
  assert.deepEqual(falhasDe(passa, "progressao"), []);
  assert.deepEqual(passa.jogos[0].fases.map((f) => [f.metricas.intrusas, f.metricas.plausiveis]), [[1, 0], [1, 1]]);
  const falha = avaliarCatalogo([jogo("ordenacao", [comIntrusa(true), comIntrusa(false)])]);
  assert.deepEqual(falhasDe(falha, "progressao").map((f) => f.fase), [2]);
});

test("ordenação: sem nomes, duas peças com a mesma figura admitem duas respostas", () => {
  const repetida = [cena("molhar", "Molhar a terra com água", "💧"), cena("broto", "Broto nasce", "🌱"), cena("regar", "Regar o broto com água", "💧")];
  const relatorio = avaliarCatalogo([
    jogo("ordenacao", [{ conjuntos: [{ enunciado: "A", cenas: repetida, ocultarNomes: true }, { enunciado: "B", cenas: repetida }] }]),
  ]);
  assert.deepEqual(falhasDe(relatorio, "resposta-unica").map((f) => f.variante), [1]);
});

test("peças de letra e número se descrevem sozinhas; números fora de ordem não têm solução", () => {
  const letras = (palavra) => [...palavra].map((l, i) => cena(`${palavra}-${i}`, l, l));
  const numeros = (lista) => lista.map((n) => cena(`n${n}`, String(n), String(n)));
  const ok = avaliarCatalogo([
    jogo("ordenacao", [{ conjuntos: [{ enunciado: "Forme a palavra da figura ☀️", cenas: letras("SOL") }, { enunciado: "Forme a palavra da figura 🌙", cenas: letras("LUA") }] }], "forme-palavra"),
    jogo("ordenacao", [{ conjuntos: [{ enunciado: "Do menor ao maior", cenas: numeros([3, 7, 12]) }, { enunciado: "Do menor ao maior", cenas: numeros([2, 5, 9]) }] }], "menor-maior"),
  ]);
  assert.deepEqual(ok.falhas, []);
  const ruim = avaliarCatalogo([
    jogo("ordenacao", [{ conjuntos: [{ enunciado: "Do menor ao maior", cenas: numeros([7, 3, 12]) }, { enunciado: "Do menor ao maior", cenas: [cena("a", "B", "C"), cena("b", "1", "1")] }] }]),
  ]);
  assert.deepEqual(ruim.falhas.map((f) => [f.variante, f.regra]), [[1, "solucao"], [2, "nome-figura"]]);
});

const simbolosSudoku = [fig("maca", "Maçã", "🍎"), fig("pera", "Pera", "🍐"), fig("uva", "Uva", "🍇"), fig("banana", "Banana", "🍌")];
const solucao4 = ["1234", "3412", "2143", "4321"];

test("sudoku: solução única aprova; duas soluções ou dado errado reprova; vazias medem a dificuldade", () => {
  const grade = (inicial) => ({ inicial, solucao: solucao4 });
  const fase = (a, b) => ({ tamanho: 4, simbolos: simbolosSudoku, grades: [grade(a), grade(b)] });
  const ok = avaliarCatalogo([jogo("sudoku", [fase(["12.4", "3412", "2143", "4321"], ["1234", "3.12", "2143", "4321"]), fase(["1..4", "3412", "2143", "4321"], ["1234", "3412", "2.43", "43.1"])])]);
  assert.deepEqual(ok.falhas, []);
  assert.deepEqual(ok.jogos[0].fases.map((f) => f.metricas.vazias), [1, 2]);
  const ruim = avaliarCatalogo([jogo("sudoku", [fase(["....", "....", "....", "...."], ["1234", "3412", "2143", "4322"])])]);
  assert.deepEqual(ruim.falhas.map((f) => [f.variante, f.regra]), [[1, "resposta-unica"], [2, "solucao"]]);
});

test("robô com setas: curvas no caminho medem a dificuldade e passos não caem", () => {
  const reto = ["#######", "#I...F#", "#######"];
  const reto2 = ["######", "#I...#", "####F#", "######"];
  const curva = ["#####", "#I..#", "###.#", "#F..#", "#####"];
  const curva2 = ["######", "#I.#.#", "##.#.#", "#F...#", "######"];
  const relatorio = avaliarCatalogo([jogo("robo", [{ mapas: [reto, reto2] }, { mapas: [curva, curva2] }])]);
  assert.deepEqual(relatorio.jogos[0].fases.map((f) => f.metricas.curvas), [0, 2]);
  assert.deepEqual(falhasDe(relatorio, "progressao"), []);
  const cai = avaliarCatalogo([jogo("robo", [{ mapas: [curva, curva2] }, { mapas: [reto, reto2] }])]);
  assert.deepEqual(falhasDe(cai, "progressao").map((f) => f.fase), [2]);
});

test("DEV-CAT-P03: Caminhos e labirintos tem 15 fases em três trilhas aprovadas pela régua", () => {
  const labirinto = CATALOGO_JOGOS_E5.find((j) => j.id === "labirinto");
  const relatorio = avaliarCatalogo([labirinto]);
  assert.deepEqual(relatorio.falhas, []);
  assert.deepEqual(labirinto.fases.map((f) => f.numero), Array.from({ length: 15 }, (_, i) => i + 1));
  assert.deepEqual(
    labirinto.fases.map((f) => f.trilha),
    [...Array(5).fill("pequenos"), ...Array(5).fill("medios"), ...Array(5).fill("grandes")],
  );
  assert.ok(labirinto.fases.every((f) => f.configuracao.mapas.every((m) => m[0].length <= 15)), "até 15 colunas (320 px)");
});

// ---- DEV-CAT-M1-CONTEUDO, ticket 04: pares diferentes entre si e escolha sem rótulo que entregue ----

test("letra inicial: só a resposta começa com a letra ou sílaba pedida", () => {
  const conjunto = (inicio, resposta, opcoes) => ({ enunciado: `Qual figura começa com ${inicio}?`, inicio, ocultarNomes: true, resposta, opcoes });
  const relatorio = avaliarCatalogo([
    jogo("escolha", [
      {
        conjuntos: [
          conjunto("B", "bola", [fig("bola", "Bola", "⚽"), fig("barco", "Barco", "⛵"), fig("gato", "Gato", "🐈")]),
          conjunto("PA", "peixe", [fig("peixe", "Peixe", "🐟"), fig("pato", "Pato", "🦆"), fig("lua", "Lua", "🌙")]),
          conjunto("MA", "maca", [fig("maca", "Maçã", "🍎"), fig("pao", "Pão", "🍞"), fig("uva", "Uva", "🍇")]),
        ],
      },
    ]),
  ]);
  assert.deepEqual(falhasDe(relatorio, "resposta-unica").map((f) => f.variante), [1]);
  assert.deepEqual(falhasDe(relatorio, "solucao").map((f) => f.variante), [2]);
});

test("adivinha pela pista: pista e dica não dizem o nome da resposta", () => {
  const conjunto = (enunciado, dica) => ({ enunciado, dica, pista: true, ocultarNomes: true, resposta: "banana", opcoes: [fig("banana", "Banana", "🍌"), fig("uva", "Uva", "🍇")] });
  const relatorio = avaliarCatalogo([
    jogo("escolha", [
      {
        conjuntos: [
          conjunto("Sou amarela, comprida e nasço na bananeira. Quem sou eu?", "Pense na cor."),
          conjunto("Sou amarela e comprida. Quem sou eu?", "Lembre do cacho de bananas."),
          conjunto("Sou amarela e comprida. Os macacos adoram me comer. Quem sou eu?", "Pense na cor."),
        ],
      },
    ]),
  ]);
  assert.deepEqual(falhasDe(relatorio, "rotulo").map((f) => f.variante), [1]);
  assert.deepEqual(falhasDe(relatorio, "dica").map((f) => f.variante), [2]);
});

// Homologação de 2026-11-27: a dificuldade tem de subir de verdade, com distrações cada vez
// mais parecidas com a resposta, e não só com mais opções.
const escolhaPorTrilha = (conjuntosPorTrilha) => ({
  id: "jogo-escolha-trilhas",
  nome: "Jogo de escolha",
  tipoMecanica: "escolha",
  fases: conjuntosPorTrilha.map((conjuntos, indice) => ({
    numero: indice + 1,
    trilha: ["pequenos", "medios", "grandes"][indice],
    titulo: `Fase ${indice + 1}`,
    objetivo: "Objetivo.",
    configuracao: { conjuntos },
  })),
});
const letra = (inicio, resposta, opcoes) => ({ enunciado: `Qual figura começa com ${inicio}?`, inicio, ocultarNomes: true, resposta, opcoes, dica: "Fale devagar." });
const pistaDe = (enunciado, resposta, opcoes) => ({ enunciado, pista: true, ocultarNomes: true, resposta, opcoes, dica: "Pense bem." });
const parecidasDe = (relatorio) => relatorio.jogos[0].fases.map((f) => f.metricas.parecidas);

test("letra inicial: distrações parecidas são as de som vizinho (B/P, F/V…) e, na sílaba, as de mesma letra", () => {
  const relatorio = avaliarCatalogo([
    escolhaPorTrilha([
      [letra("B", "bola", [fig("bola", "Bola", "⚽"), fig("gato", "Gato", "🐈")]), letra("S", "sol", [fig("sol", "Sol", "☀️"), fig("lua", "Lua", "🌙")])],
      [
        letra("B", "bola", [fig("bola", "Bola", "⚽"), fig("pato", "Pato", "🦆"), fig("gato", "Gato", "🐈")]),
        letra("F", "foguete", [fig("foguete", "Foguete", "🚀"), fig("vela", "Vela", "🕯️"), fig("lua", "Lua", "🌙")]),
      ],
      [
        letra("PA", "pato", [fig("pato", "Pato", "🦆"), fig("pera", "Pera", "🍐"), fig("pipa", "Pipa", "🪁"), fig("peixe", "Peixe", "🐟")]),
        letra("MA", "maca", [fig("maca", "Maçã", "🍎"), fig("milho", "Milho", "🌽"), fig("mel", "Mel", "🍯"), fig("meia", "Meia", "🧦")]),
      ],
    ]),
  ]);
  assert.deepEqual(parecidasDe(relatorio), [0, 1, 3]);
  assert.deepEqual(falhasDe(relatorio, "dificuldade-trilha"), []);
});

test("adivinha pela pista: distrações parecidas são as do mesmo grupo de figuras da resposta", () => {
  const relatorio = avaliarCatalogo([
    escolhaPorTrilha([
      [pistaDe("Tenho oito braços.", "polvo", [fig("polvo", "Polvo", "🐙"), fig("carro", "Carro", "🚗")]), pistaDe("Faço mel.", "abelha", [fig("abelha", "Abelha", "🐝"), fig("sol", "Sol", "☀️")])],
      [
        pistaDe("Sou uma fruta pequena e vermelha.", "cereja", [fig("cereja", "Cereja", "🍒"), fig("morango", "Morango", "🍓"), fig("carro", "Carro", "🚗")]),
        pistaDe("Sou amarela e comprida.", "banana", [fig("banana", "Banana", "🍌"), fig("pera", "Pera", "🍐"), fig("bola", "Bola", "⚽")]),
      ],
      [
        pistaDe("Sou vermelha e venho em dupla no cabinho.", "cereja", [fig("cereja", "Cereja", "🍒"), fig("morango", "Morango", "🍓"), fig("maca", "Maçã", "🍎"), fig("uva", "Uva", "🍇")]),
        pistaDe("Sou redonda, laranja e cheia de gomos.", "laranja", [fig("laranja", "Laranja", "🍊"), fig("limao", "Limão", "🍋"), fig("pessego", "Pêssego", "🍑"), fig("banana", "Banana", "🍌")]),
      ],
    ]),
  ]);
  assert.deepEqual(parecidasDe(relatorio), [0, 1, 3]);
  assert.deepEqual(falhasDe(relatorio, "dificuldade-trilha"), []);
});

test("dificuldade por trilha: reprova quando as distrações não ficam mais parecidas de uma trilha para a outra", () => {
  const igual = (opcoes) => letra("B", "bola", [fig("bola", "Bola", "⚽"), ...opcoes]);
  const relatorio = avaliarCatalogo([
    escolhaPorTrilha([
      [igual([fig("pato", "Pato", "🦆")]), igual([fig("pera", "Pera", "🍐")])],
      [igual([fig("pato", "Pato", "🦆"), fig("gato", "Gato", "🐈")]), igual([fig("pera", "Pera", "🍐"), fig("lua", "Lua", "🌙")])],
      [igual([fig("pato", "Pato", "🦆"), fig("gato", "Gato", "🐈"), fig("lua", "Lua", "🌙")]), igual([fig("pera", "Pera", "🍐"), fig("sol", "Sol", "☀️"), fig("uva", "Uva", "🍇")])],
    ]),
  ]);
  assert.deepEqual(falhasDe(relatorio, "dificuldade-trilha").map((f) => [f.fase, f.detalhe]), [
    [3, "grandes: 1 de 3 distrações parecidas; todas precisam ser"],
    [2, "distrações parecidas em medios (1) não passam das de pequenos (1)"],
    [3, "distrações parecidas em grandes (1) não passam das de medios (1)"],
  ]);
});

test("dificuldade por trilha: nos Médios, pelo menos metade das distrações é parecida, e dentro da trilha não cai", () => {
  const b = (opcoes) => letra("B", "bola", [fig("bola", "Bola", "⚽"), ...opcoes]);
  const p = (opcoes) => letra("P", "pato", [fig("pato", "Pato", "🦆"), ...opcoes]);
  const fases = [
    { trilha: "pequenos", conjuntos: [b([fig("gato", "Gato", "🐈")]), p([fig("lua", "Lua", "🌙")])] },
    { trilha: "medios", conjuntos: [b([fig("pera", "Pera", "🍐"), fig("pipa", "Pipa", "🪁"), fig("gato", "Gato", "🐈")]), p([fig("barco", "Barco", "⛵"), fig("bolo", "Bolo", "🎂"), fig("lua", "Lua", "🌙")])] },
    { trilha: "medios", conjuntos: [b([fig("pera", "Pera", "🍐"), fig("gato", "Gato", "🐈"), fig("lua", "Lua", "🌙"), fig("sol", "Sol", "☀️")]), p([fig("barco", "Barco", "⛵"), fig("gato", "Gato", "🐈"), fig("lua", "Lua", "🌙"), fig("sol", "Sol", "☀️")])] },
    { trilha: "grandes", conjuntos: [letra("PA", "pato", [fig("pato", "Pato", "🦆"), fig("pera", "Pera", "🍐"), fig("pipa", "Pipa", "🪁"), fig("peixe", "Peixe", "🐟"), fig("polvo", "Polvo", "🐙")]), letra("BA", "barco", [fig("barco", "Barco", "⛵"), fig("bola", "Bola", "⚽"), fig("bolo", "Bolo", "🎂"), fig("bicicleta", "Bicicleta", "🚲"), fig("biscoito", "Biscoito", "🍪")])] },
  ];
  const relatorio = avaliarCatalogo([{
    id: "jogo-escolha-medios",
    nome: "Jogo",
    tipoMecanica: "escolha",
    fases: fases.map(({ trilha, conjuntos }, i) => ({ numero: i + 1, trilha, titulo: "Fase", objetivo: "Objetivo.", configuracao: { conjuntos } })),
  }]);
  assert.deepEqual(falhasDe(relatorio, "dificuldade-trilha").map((f) => [f.fase, f.detalhe]), [
    [3, "medios: 1 de 4 distrações parecidas; mínimo metade"],
    [3, "parecidas 2 → 1 dentro de medios: a dificuldade cai"],
  ]);
});

test("dificuldade por trilha não vale para escolha sem letra nem pista", () => {
  const relatorio = avaliarCatalogo([jogo("escolha", [
    { conjuntos: [{ enunciado: "Qual é a fruta?", resposta: "maca", opcoes: [fig("maca", "Maçã", "🍎"), fig("carro", "Carro", "🚗")] }, { enunciado: "Qual é a fruta?", resposta: "pera", opcoes: [fig("pera", "Pera", "🍐"), fig("bola", "Bola", "⚽")] }] },
  ])]);
  assert.deepEqual(falhasDe(relatorio, "dificuldade-trilha"), []);
});

// ---- DEV-CAT-M1-CONTEUDO, ticket 05: Caminho de cores ----
// Só se pisa na cor indicada; letra maiúscula é casa de troca: sempre pode ser pisada e muda a cor.
// a azul, v verde, m amarelo, r vermelho; I partida, F chegada, # parede.
const cores = (...mapas) => ({ mapas });

test("caminho de cores: sem rota pela cor indicada reprova; com rota, aprova", () => {
  const comRota = { cor: "a", linhas: ["Iaav", "vvav", "vvaF"] };
  const semRota = { cor: "a", linhas: ["Iavv", "vvav", "vvaF"] };
  const relatorio = avaliarCatalogo([jogo("cores", [cores(comRota, semRota)])]);
  assert.deepEqual(falhasDe(relatorio, "solucao").map((f) => [f.variante, f.detalhe]), [[2, "sem rota pela cor indicada até a chegada"]]);
});

test("caminho de cores: a casa de troca muda a cor indicada no percurso", () => {
  // Azul até a casa de troca V; depois só verde até a chegada.
  const mapa = { cor: "a", linhas: ["IaaV", "mmmv", "Fvvv"] };
  const relatorio = avaliarCatalogo([jogo("cores", [cores(mapa, { cor: "a", linhas: ["IaaV", "mvmv", "Fvvv"] })])]);
  assert.deepEqual(falhasDe(relatorio, "solucao"), []);
  const [fase] = relatorio.jogos[0].fases;
  assert.deepEqual([fase.metricas.passos, fase.metricas.trocas, fase.metricas.cores], [8, 1, 3]);
});

test("caminho de cores: cor inicial inválida, sem partida/chegada ou letra fora do alfabeto reprova", () => {
  const relatorio = avaliarCatalogo([jogo("cores", [cores(
    { cor: "x", linhas: ["IaaF"] },
    { cor: "a", linhas: ["aaaF"] },
    { cor: "a", linhas: ["IaqF"] },
  )])]);
  assert.deepEqual(falhasDe(relatorio, "solucao").map((f) => f.variante), [1, 2, 3]);
});

test("caminho de cores: decisões contam as casas do caminho com mais de uma saída pela cor", () => {
  // No meio do caminho há um desvio azul sem saída: uma decisão.
  const mapa = { cor: "a", linhas: ["Iaaa", "vvav", "vvaF"] };
  const [fase] = avaliarCatalogo([jogo("cores", [cores(mapa, { cor: "a", linhas: ["Iaaa", "vvav", "mvaF"] })])]).jogos[0].fases;
  assert.equal(fase.metricas.decisoes, 1);
});

test("caminho de cores: a dificuldade não pode cair (cores e trocas) e os passos crescem", () => {
  const facil = { cor: "a", linhas: ["Iaaa", "vvva", "vvvF"] };
  const comTroca = { cor: "a", linhas: ["IaaV", "mmmv", "Fvvv"] };
  const relatorio = avaliarCatalogo([jogo("cores", [
    cores(comTroca, { cor: "a", linhas: ["IaaV", "mvmv", "Fvvv"] }),
    cores(facil, { cor: "a", linhas: ["Iaaa", "vvva", "mvvF"] }),
  ])]);
  assert.deepEqual(falhasDe(relatorio, "progressao").map((f) => f.detalhe).sort(), [
    "cores 3 → 2: a dificuldade cai",
    "passos 8 → 5: a dificuldade cai",
    "trocas 1 → 0: a dificuldade cai",
  ]);
});

// ---- DEV-CAT-M1-CONTEUDO, ticket 11: Barquinho no rio (motor 2D) ----
// Rio de cima (B, partida) para baixo (margem final): # margem, . água, o pedra, f folha.
const rioCom = (correnteza, ...rios) => ({ correnteza, rios });

test("barquinho: fase sem rota até a margem final reprova; com rota, aprova", () => {
  const aberto = ["#..B..#", "#..o..#", "#.....#", "#.....#"];
  const fechado = ["#..B..#", "#ooooo#", "#.....#", "#.....#"];
  const relatorio = avaliarCatalogo([jogo("barquinho", [rioCom(1, aberto, fechado)])]);
  assert.deepEqual(falhasDe(relatorio, "solucao").map((f) => f.variante), [2]);
  assert.match(falhasDe(relatorio, "solucao")[0].detalhe, /rota/);
});

test("barquinho: nenhuma casa alcançável é beco sem saída (o barco não sobe o rio)", () => {
  // Da casa (2,1) não há como descer: pedra embaixo, margem à esquerda, pedra à direita.
  const comBeco = ["#.B...#", "#.....#", "#.oo..#", "#oo...#", "#.....#"];
  const semBeco = ["#.B...#", "#.....#", "#..o..#", "#o....#", "#.....#"];
  const relatorio = avaliarCatalogo([jogo("barquinho", [rioCom(1, semBeco, comBeco)])]);
  assert.deepEqual(falhasDe(relatorio, "solucao").map((f) => [f.variante, f.detalhe]), [[2, "beco sem saída em 1 casa(s): (2,1)"]]);
});

test("barquinho: variante que é só o espelho horizontal da outra reprova (Variedade)", () => {
  const rio = ["#.B...#", "#...o.#", "#.o...#", "#.....#"];
  const espelho = rio.map((linha) => [...linha].reverse().join(""));
  const relatorio = avaliarCatalogo([jogo("barquinho", [rioCom(1, rio, espelho)])]);
  assert.deepEqual(falhasDe(relatorio, "variedade").map((f) => [f.variante, f.detalhe]), [[2, "variante 2 é só espelhamento da variante 1"]]);
});

test("barquinho: rio precisa de um barco na primeira linha, linhas do mesmo tamanho e margens nas bordas", () => {
  const semBarco = ["#.....#", "#.....#", "#.....#"];
  const torto = ["#..B..#", "#....#", "#.....#"];
  const semMargem = ["...B...", ".......", "......."];
  const relatorio = avaliarCatalogo([jogo("barquinho", [rioCom(1, semBarco, torto, semMargem)])]);
  assert.deepEqual(falhasDe(relatorio, "solucao").map((f) => f.variante), [1, 2, 3]);
});

test("barquinho: métricas de comprimento, estreitamento do canal, pedras e curvas", () => {
  const largo = ["#..B..#", "#.....#", "#.....#", "#.....#"];
  const apertado = ["##.B.##", "##...##", "#..o.##", "#...###", "##...##", "##.o.##", "##...##", "##...##"];
  const relatorio = avaliarCatalogo([jogo("barquinho", [rioCom(1, largo, largo.map((l) => l.replace("B.", ".B"))), rioCom(1.2, apertado, apertado.map((l, i) => (i === 0 ? "##B..##" : l)))])]);
  const [f1, f2] = relatorio.jogos[0].fases.map((f) => f.metricas);
  assert.deepEqual([f1.comprimento, f1.estreitamento, f1.pedras, f1.curvas], [4, 2, 0, 0]);
  // Canal de 3 casas num rio de 7 colunas; 2 pedras em 25 casas de canal; alguma margem muda em 3 linhas.
  assert.deepEqual([f2.comprimento, f2.estreitamento, f2.pedras, f2.curvas], [8, 4, 8, 3]);
  assert.equal(f2.correnteza, 1.2);
  assert.deepEqual(falhasDe(relatorio, "progressao"), []);
});

test("barquinho: a dificuldade não pode cair de uma fase para a outra (pedras, canal, curvas e correnteza)", () => {
  const comPedras = ["#..B..#", "#.o...#", "#...o.#", "#.....#"];
  const semPedras = ["#..B..#", "#.....#", "#.....#", "#.....#", "#.....#"];
  const relatorio = avaliarCatalogo([jogo("barquinho", [
    rioCom(1.2, comPedras, comPedras.map((l) => l.replace("B.", ".B"))),
    rioCom(1, semPedras, semPedras.map((l) => l.replace("B.", ".B"))),
  ])]);
  assert.deepEqual(falhasDe(relatorio, "progressao").map((f) => f.detalhe).sort(), [
    "correnteza 1.2 → 1: a dificuldade cai",
    "pedras 10 → 0: a dificuldade cai",
  ]);
});

// Mãe e filhote e Metades saíram do ticket 04 por decisão do responsável (2026-11-27);
// serão substituídos depois do Marco 1.
// PILOTO-01, ticket 14p (GOV-JOG-19-14): Adivinha pela pista, arquivada no 05A, saiu do catálogo.
test("DEV-CAT-P01: Letra inicial com 15 fases aprovadas", () => {
  const letra = CATALOGO_JOGOS_E5.find((j) => j.id === "letra-inicial");
  assert.ok(letra, "Letra inicial está na carga");
  assert.deepEqual(avaliarCatalogo([letra]).falhas, []);
  assert.equal(letra.fases.length, 15);
  assert.equal(estaAtivo(letra), true);
  for (const id of ["mae-filhote", "metades", "adivinha-pista"]) assert.equal(CATALOGO_JOGOS_E5.some((j) => j.id === id), false, `${id} fora da carga`);
  // Escolha sem rótulo que entregue: nomes ocultos, regra declarada e dica de 1º nível curada.
  assert.ok(letra.fases.every((f) => f.configuracao.conjuntos.every((c) => c.ocultarNomes === true && c.inicio && c.dica)));
});

// ---- DEV-CAT-M1-CONTEUDO, ticket 06: motor contagem (Conte e toque / Qual tem mais?) ----
// tocar: marcar N entre as figuras com conta:true, que precisam sobrar (homologação de 2026-11-27:
// sem sobra a criança toca todas do tipo sem contar); comparar: um só grupo vence o critério.
const figConta = (id, nome, simbolo, conta) => ({ id, nome, simbolo, conta });
const tocar = (alvo, figuras, dica) => ({ conjuntos: [{ modo: "tocar", enunciado: "Toque", alvo, figuras, ...(dica ? { dica } : {}) }] });
const comparar = (criterio, enunciado, grupos, resposta, dica) => ({
  conjuntos: [{ modo: "comparar", criterio, enunciado, grupos, resposta, ...(dica ? { dica } : {}) }],
});
const grupo = (id, nome, simbolo, quantidade) => ({ id, nome, simbolo, quantidade });
const macas = (n) => Array.from({ length: n }, (_, i) => figConta(`a${i + 1}`, "Maçã", "🍎", true));

test("contagem tocar: alvo maior que as que contam, zero ou sem distrator reprova", () => {
  const ok = [...macas(3), figConta("p1", "Pera", "🍐", false)];
  const semDistrator = macas(3);
  const relatorio = avaliarCatalogo([jogo("contagem", [
    tocar(2, ok),
    tocar(4, ok),
    tocar(0, ok),
    tocar(2, semDistrator),
  ])]);
  assert.deepEqual(falhasDe(relatorio, "solucao").map((f) => [f.fase, f.detalhe]), [
    [2, "alvo 4 maior que as 3 figura(s) que contam"],
    [3, "alvo deve ser ao menos 1"],
    [4, "tocar precisa de ao menos um distrator"],
  ]);
  assert.deepEqual(relatorio.jogos[0].fases[0].metricas, { quantidade: 2, sobra: 1, variedade: 2, aproximacao: 1 });
});

test("contagem tocar: pedir todas as figuras do tipo reprova, porque dispensa contar", () => {
  const relatorio = avaliarCatalogo([jogo("contagem", [
    tocar(3, [...macas(3), figConta("p1", "Pera", "🍐", false)]),
  ])]);
  assert.deepEqual(falhasDe(relatorio, "contar").map((f) => [f.fase, f.detalhe]), [
    [1, "o pedido é tocar todas as 3 figuras do tipo: sem sobra, não é preciso contar"],
  ]);
});

test("contagem comparar: empate no critério reprova; um único grupo vencedor aprova", () => {
  const empate = comparar("mais", "Qual tem mais?", [
    grupo("g1", "Maçãs", "🍎", 3),
    grupo("g2", "Peras", "🍐", 3),
  ], "g1");
  const ok = comparar("menos", "Qual tem menos?", [
    grupo("g1", "Maçãs", "🍎", 6),
    grupo("g2", "Peras", "🍐", 2),
    grupo("g3", "Uvas", "🍇", 3),
  ], "g2");
  const relatorio = avaliarCatalogo([jogo("contagem", [empate, ok])]);
  assert.deepEqual(falhasDe(relatorio, "resposta-unica").map((f) => f.fase), [1]);
  assert.deepEqual(falhasDe(relatorio, "solucao"), []);
  // Aproximação mede a disputa real: vencedor (2) contra o segundo colocado (3), não o maior contra o menor.
  assert.deepEqual(relatorio.jogos[0].fases[1].metricas, { quantidade: 6, sobra: 0, variedade: 3, aproximacao: 19 });
});

test("contagem: a quantidade cresce; sobra, variedade e aproximação desempatam e não caem", () => {
  const f1 = tocar(2, [...macas(3), figConta("p1", "Pera", "🍐", false)]);
  const f2 = tocar(2, [...macas(4), figConta("p1", "Pera", "🍐", false), figConta("u1", "Uva", "🍇", false)]);
  const f3 = tocar(3, [...macas(4), figConta("p1", "Pera", "🍐", false)]);
  const relatorio = avaliarCatalogo([jogo("contagem", [f1, f2, f3])]);
  assert.deepEqual(relatorio.jogos[0].fases.map((f) => [f.metricas.quantidade, f.metricas.sobra, f.metricas.aproximacao]), [
    [2, 1, 1],
    [2, 2, 2],
    [3, 1, 1],
  ]);
  assert.deepEqual(falhasDe(relatorio, "progressao").map((f) => [f.fase, f.detalhe]), [
    [3, "sobra 2 → 1: a dificuldade cai"],
    [3, "aproximacao 2 → 1: a dificuldade cai"],
  ]);
});

// ---- DEV-CAT-M1-CONTEUDO, ticket 07: motor classificar (Separar o lixo / Animais por habitat) ----
// Cada item tem uma só caixa correta, conferida contra a classificação revisada pela curadoria.
const caixaLixo = (id, nome, cor) => ({ id, nome, cor });
const caixaHab = (id, nome, simbolo) => ({ id, nome, simbolo });
const item = (id, nome, simbolo, caixa) => ({ id, nome, simbolo, caixa });
const classificar = (tema, caixas, itens, dica) => ({
  conjuntos: [{ tema, enunciado: "Separe.", caixas, itens, ...(dica ? { dica } : {}) }],
});
const PAPEL = caixaLixo("papel", "Papel", "azul");
const ORGANICO = caixaLixo("organico", "Orgânico", "marrom");
const FAZENDA = caixaHab("fazenda", "Fazenda", "🚜");
const MAR = caixaHab("mar", "Mar", "🌊");
const GELO = caixaHab("gelo", "Gelo", "🧊");

test("classificar: item na caixa errada, fora da curadoria ou caixa ausente reprova", () => {
  const relatorio = avaliarCatalogo([jogo("classificar", [
    classificar("lixo", [PAPEL, ORGANICO], [item("j", "Jornal", "📰", "organico"), item("b", "Casca de banana", "🍌", "organico")]),
    classificar("lixo", [PAPEL, ORGANICO], [item("j", "Jornal", "📰", "papel"), item("x", "Pera", "🍐", "organico")]),
    classificar("lixo", [PAPEL, ORGANICO], [item("j", "Jornal", "📰", "papel"), item("v", "Garrafa de vidro", "🍾", "vidro")]),
  ])]);
  assert.deepEqual(falhasDe(relatorio, "classificacao").map((f) => [f.fase, f.detalhe]), [
    [1, "“Jornal” vai em “papel” pela curadoria, não em “organico”"],
    [2, "🍐 sem classificação revisada em lixo"],
    [3, "“Garrafa de vidro” vai em “vidro”, caixa que não está na fase"],
  ]);
});

test("classificar: caixa da coleta seletiva com cor ou rótulo trocados reprova", () => {
  const relatorio = avaliarCatalogo([jogo("classificar", [
    classificar("lixo", [caixaLixo("papel", "Papel", "verde"), ORGANICO], [item("j", "Jornal", "📰", "papel"), item("b", "Casca de banana", "🍌", "organico")]),
    classificar("habitat", [caixaHab("fazenda", "Floresta", "🚜"), MAR], [item("v", "Vaca", "🐄", "fazenda"), item("p", "Polvo", "🐙", "mar")]),
  ])]);
  assert.deepEqual(falhasDe(relatorio, "caixa").map((f) => [f.fase, f.detalhe]), [
    [1, "caixa “papel” precisa ser “Papel”, azul"],
    [2, "caixa “fazenda” precisa ser “Fazenda”, 🚜"],
  ]);
});

test("classificar: item contestável ao lado da outra caixa plausível reprova (pinguim com mar)", () => {
  const relatorio = avaliarCatalogo([jogo("classificar", [
    classificar("habitat", [GELO, MAR], [item("g", "Pinguim", "🐧", "gelo"), item("p", "Polvo", "🐙", "mar")]),
    classificar("habitat", [GELO, FAZENDA], [item("g", "Pinguim", "🐧", "gelo"), item("v", "Vaca", "🐄", "fazenda")]),
  ])]);
  assert.deepEqual(falhasDe(relatorio, "classificacao").map((f) => [f.fase, f.detalhe]), [
    [1, "“Pinguim” também caberia em “mar”: tire a caixa ou o item"],
  ]);
});

test("classificar: caixa vazia, uma só caixa e dica que entrega a caixa reprovam", () => {
  const relatorio = avaliarCatalogo([jogo("classificar", [
    classificar("lixo", [PAPEL, ORGANICO], [item("j", "Jornal", "📰", "papel")]),
    classificar("lixo", [PAPEL], [item("j", "Jornal", "📰", "papel")]),
    classificar("lixo", [PAPEL, ORGANICO], [item("j", "Jornal", "📰", "papel"), item("b", "Casca de banana", "🍌", "organico")], "O jornal vai no papel."),
  ])]);
  assert.deepEqual(falhasDe(relatorio, "solucao").map((f) => [f.fase, f.detalhe]), [
    [1, "caixa “organico” sem item: toda caixa recebe ao menos um"],
    [2, "classificar precisa de ao menos duas caixas"],
  ]);
  assert.deepEqual(falhasDe(relatorio, "dica").map((f) => f.fase), [3]);
});

test("classificar: nome do item que cita a caixa entrega a resposta e reprova", () => {
  const relatorio = avaliarCatalogo([jogo("classificar", [
    classificar("lixo", [PAPEL, ORGANICO], [item("f", "Folha de papel", "📄", "papel"), item("b", "Casca de banana", "🍌", "organico")]),
  ])]);
  assert.deepEqual(falhasDe(relatorio, "rotulo").map((f) => [f.fase, f.detalhe]), [
    [1, "“Folha de papel” cita a caixa “Papel”"],
  ]);
});

test("classificar: itens crescem; caixas e casos menos óbvios desempatam e não caem", () => {
  const f1 = classificar("lixo", [PAPEL, ORGANICO], [item("j", "Jornal", "📰", "papel"), item("b", "Casca de banana", "🍌", "organico")]);
  const f2 = classificar("lixo", [PAPEL, ORGANICO], [item("j", "Jornal", "📰", "papel"), item("c", "Caixa de papelão", "📦", "papel")]
    .concat(item("b", "Casca de banana", "🍌", "organico")));
  const f3 = classificar("lixo", [PAPEL, ORGANICO], [item("j", "Jornal", "📰", "papel"), item("e", "Envelope", "✉️", "papel"), item("b", "Casca de banana", "🍌", "organico")]);
  const relatorio = avaliarCatalogo([jogo("classificar", [f1, f2, f3])]);
  assert.deepEqual(relatorio.jogos[0].fases.map((f) => [f.metricas.itens, f.metricas.caixas, f.metricas.menosObvios]), [
    [2, 2, 0],
    [3, 2, 1],
    [3, 2, 0],
  ]);
  assert.deepEqual(falhasDe(relatorio, "progressao").map((f) => [f.fase, f.detalhe]), [
    [3, "itens 3 → 3: a métrica do motor não cresce"],
    [3, "menosObvios 1 → 0: a dificuldade cai"],
  ]);
});

// ---- DEV-CAT-M1-CONTEUDO, ticket 08: motor diferencas (Encontre as diferenças / Ache o objeto escondido) ----
// Cenas em grade (null = casa vazia). O número de diferenças declarado é o número real (Régua, Solução).
const _ = null;
const NOMES_CENA = { "🍎": "Maçã", "🍐": "Pera", "🍓": "Morango", "🐄": "Vaca", "🚗": "Carro", "⚽": "Bola", "🌳": "Árvore", "🏠": "Casa" };
const difs = (colunas, cenaA, cenaB, diferencas, extra = {}) => ({
  conjuntos: [{ modo: "diferencas", enunciado: "Encontre as diferenças.", colunas, cenaA, cenaB, diferencas, nomes: NOMES_CENA, ...extra }],
});
const escondido = (colunas, cena, alvo, extra = {}) => ({
  conjuntos: [{ modo: "escondido", enunciado: "Ache o morango.", colunas, cena, alvo, nomes: NOMES_CENA, ...extra }],
});
// Três diferenças: maçã → pera (mesmo grupo, sutil), árvore aparece, bola some.
const CENA_A = ["🍎", "🐄", _, "🚗", _, "⚽", "🌳", _, "🏠"];
const CENA_B = ["🍐", "🐄", "🌳", "🚗", _, _, "🌳", _, "🏠"];

test("diferencas: número declarado diferente do real ou fora de 3 a 7 reprova", () => {
  const duas = ["🍐", "🐄", _, "🚗", _, _, "🌳", _, "🏠"];
  const relatorio = avaliarCatalogo([jogo("diferencas", [
    difs(3, CENA_A, CENA_B, 4),
    difs(3, CENA_A, duas, 2),
  ])]);
  assert.deepEqual(falhasDe(relatorio, "solucao").map((f) => [f.fase, f.detalhe]), [
    [1, "declara 4 diferenças, mas as cenas têm 3"],
    [2, "2 diferenças: o jogo pede de 3 a 7"],
  ]);
});

test("diferencas: cenas que não fecham a grade ou de tamanhos diferentes reprovam", () => {
  const relatorio = avaliarCatalogo([jogo("diferencas", [
    difs(4, CENA_A, CENA_B, 3),
    difs(3, CENA_A, CENA_B.slice(0, 6), 3),
  ])]);
  assert.deepEqual(falhasDe(relatorio, "solucao").map((f) => [f.fase, f.detalhe]), [
    [1, "a cena não fecha a grade de 4 colunas"],
    [2, "as duas cenas precisam ter o mesmo tamanho"],
  ]);
});

test("diferencas: mais de 5 colunas reprova no celular (casa menor que 44 px em 320 px)", () => {
  const a = ["🍎", "🐄", "🚗", "⚽", "🌳", "🏠", _, _, _, _, _, _];
  const b = ["🍐", "🐄", "🚗", _, "🌳", "🏠", _, _, _, "⚽", _, _];
  const relatorio = avaliarCatalogo([jogo("diferencas", [difs(6, a, b, 3)])]);
  assert.deepEqual(falhasDe(relatorio, "celular").map((f) => [f.fase, f.detalhe]), [
    [1, "6 colunas: no celular de 320 px a casa fica menor que 44 px (máximo 5)"],
  ]);
});

test("diferencas: objeto escondido ausente, repetido ou sem distrator parecido reprova", () => {
  const relatorio = avaliarCatalogo([jogo("diferencas", [
    escondido(3, ["🍎", "🐄", _, "🚗", _, "⚽", "🌳", _, "🏠"], "🍓"),
    escondido(3, ["🍓", "🐄", _, "🚗", "🍓", "🍎", "🌳", _, "🏠"], "🍓"),
    escondido(3, ["🍓", "🐄", _, "🚗", _, "⚽", "🌳", _, "🏠"], "🍓"),
  ])]);
  assert.deepEqual(falhasDe(relatorio, "solucao").map((f) => [f.fase, f.detalhe]), [
    [1, "o objeto aparece 0 vezes: precisa aparecer uma só"],
    [2, "o objeto aparece 2 vezes: precisa aparecer uma só"],
    [3, "sem distrator parecido com o objeto"],
  ]);
});

test("diferencas: figura sem nome, nome trocado e dica que entrega a diferença reprovam", () => {
  const relatorio = avaliarCatalogo([jogo("diferencas", [
    difs(3, CENA_A, CENA_B, 3, { nomes: { ...NOMES_CENA, "🏠": undefined } }),
    difs(3, CENA_A, CENA_B, 3, { nomes: { ...NOMES_CENA, "🍐": "Maçã" } }),
    difs(3, CENA_A, CENA_B, 3, { dica: "Olhe bem a pera." }),
  ])]);
  assert.deepEqual(falhasDe(relatorio, "nome-figura").map((f) => [f.fase, f.detalhe]), [
    [1, "🏠 sem nome na cena"],
    [2, "“Maçã” não corresponde a 🍐 (pera)"],
  ]);
  assert.deepEqual(falhasDe(relatorio, "dica").map((f) => [f.fase, f.detalhe]), [
    [3, "a dica entrega a diferença “Pera”"],
  ]);
});

test("diferencas: figuras crescem; alvos e casos sutis desempatam e não caem", () => {
  const maior = ["🍎", "🐄", "🚗", "🚗", _, "⚽", "🌳", _, "🏠"];
  const maiorB = ["🍐", "🐄", "🚗", "🏠", _, _, "🌳", _, "🍓"];
  const relatorio = avaliarCatalogo([jogo("diferencas", [
    difs(3, CENA_A, CENA_B, 3),
    difs(3, maior, maiorB, 4),
    difs(3, maior, ["🍐", "🐄", "🚗", "🚗", _, _, "🌳", _, "🍓"], 3),
    escondido(3, ["🍓", "🍎", "🐄", "🚗", "🍐", "⚽", "🌳", _, "🏠"], "🍓"),
  ])]);
  assert.deepEqual(relatorio.jogos[0].fases.map((f) => [f.metricas.figuras, f.metricas.alvos, f.metricas.sutis]), [
    [6, 3, 1],
    [7, 4, 1],
    [7, 3, 1],
    [8, 1, 2],
  ]);
  assert.deepEqual(falhasDe(relatorio, "progressao").map((f) => [f.fase, f.detalhe]), [
    [3, "figuras 7 → 7: a métrica do motor não cresce"],
    [3, "alvos 4 → 3: a dificuldade cai"],
    [4, "alvos 3 → 1: a dificuldade cai"],
  ]);
});

// ---- DEV-CAT-M1-CONTEUDO, ticket 09: motor tracado (Ligue os pontos) ----
// Quadro de 100 × 100; o último ponto fecha a figura no primeiro (Régua, Solução).
const QUADRADO = [[10, 10], [50, 10], [90, 10], [90, 50], [90, 90], [50, 90], [10, 90], [10, 50]];
const tracado = (pontos, extra = {}) => ({
  conjuntos: [{ enunciado: "Ligue os pontos do 1 ao fim.", nome: "Casa", simbolo: "🏠", inicio: 1, passo: 1, pontos, ...extra }],
});

test("tracado: contorno coerente aprova, com pontos e passo como métricas", () => {
  const [casa] = tracado(QUADRADO).conjuntos;
  const outra = { ...casa, nome: "Estrela", simbolo: "⭐", pontos: QUADRADO.toReversed() };
  const relatorio = avaliarCatalogo([jogo("tracado", [{ conjuntos: [casa, outra] }])]);
  assert.deepEqual(relatorio.falhas, []);
  assert.deepEqual(relatorio.jogos[0].fases[0].metricas, { pontos: 8, passo: 1, curvas: 4, escolhas: 3 });
});

test("tracado: pontos sobrepostos, fora do quadro, poucos ou demais e passo inválido reprovam", () => {
  const colado = [[10, 10], [16, 12], [90, 10], [90, 90], [10, 90]];
  const fora = [[10, 10], [90, 10], [105, 50], [90, 90], [10, 90]];
  // 31 pontos num círculo de raio 48 (cerca de 9,7 entre vizinhos).
  const muitos = Array.from({ length: 31 }, (_, i) => [50 + 48 * Math.cos((i * 2 * Math.PI) / 31), 50 + 48 * Math.sin((i * 2 * Math.PI) / 31)]);
  const relatorio = avaliarCatalogo([jogo("tracado", [
    tracado(colado),
    tracado(fora),
    tracado(QUADRADO.slice(0, 4)),
    tracado(muitos),
    tracado(QUADRADO, { passo: 3 }),
  ])]);
  assert.deepEqual(falhasDe(relatorio, "solucao").map((f) => [f.fase, f.detalhe]), [
    [1, "pontos 1 e 2 sobrepostos (distância 6; mínimo 9)"],
    [2, "ponto 3 fora do quadro de 100 × 100"],
    [3, "4 pontos: o jogo pede de 5 a 30"],
    [4, "31 pontos: o jogo pede de 5 a 30"],
    [5, "passo 3: a contagem vai de 1 em 1 ou de 2 em 2"],
  ]);
});

test("tracado: traço que se cruza ou passa por cima de outro ponto reprova (figura reconhecível)", () => {
  // Laço: o traço do 2 ao 3 corta o traço que fecha a figura (do 5 de volta ao 1).
  const cruzado = [[10, 10], [90, 10], [10, 90], [90, 90], [90, 50]];
  // O ponto 5 fica a 3 de distância do traço do 1 ao 2: a criança veria o traço passar por ele.
  const porCima = [[10, 10], [50, 10], [90, 10], [90, 90], [30, 13], [10, 90]];
  const relatorio = avaliarCatalogo([jogo("tracado", [tracado(cruzado), tracado(porCima), tracado(QUADRADO, { passo: 2, inicio: 2 })])]);
  assert.deepEqual(falhasDe(relatorio, "figura").map((f) => [f.fase, f.detalhe]), [
    [1, "o traço do 2 ao 3 cruza o do 5 ao 1"],
    [2, "o traço do 1 ao 2 passa por cima do ponto 5"],
  ]);
});

test("tracado: figura pequena, nome trocado e enunciado ou dica que entregam a figura reprovam", () => {
  const pequeno = [[40, 40], [50, 40], [60, 40], [60, 60], [40, 60]];
  const relatorio = avaliarCatalogo([jogo("tracado", [
    tracado(pequeno),
    tracado(QUADRADO, { nome: "Peixe" }),
    tracado(QUADRADO, { enunciado: "Ligue os pontos e veja a casa." }),
    tracado(QUADRADO, { dica: "É uma casinha." }),
  ])]);
  assert.deepEqual(falhasDe(relatorio, "figura").map((f) => [f.fase, f.detalhe]), [
    [1, "figura com 20 de largura e 20 de altura: a maior medida precisa de ao menos 60"],
  ]);
  assert.deepEqual(falhasDe(relatorio, "nome-figura").map((f) => [f.fase, f.detalhe]), [
    [2, "“Peixe” não corresponde a 🏠 (casa)"],
  ]);
  assert.deepEqual(falhasDe(relatorio, "rotulo").map((f) => [f.fase, f.detalhe]), [
    [3, "o enunciado entrega a figura (“Casa”)"],
  ]);
  assert.deepEqual(falhasDe(relatorio, "dica").map((f) => [f.fase, f.detalhe]), [
    [4, "a dica entrega a figura (“Casa”)"],
  ]);
});

test("tracado: os pontos crescem; o passo desempata e não cai", () => {
  const nove = [...QUADRADO, [10, 30]];
  const relatorio = avaliarCatalogo([jogo("tracado", [
    tracado(QUADRADO),
    tracado(QUADRADO, { passo: 2, inicio: 2 }),
    tracado(nove),
  ])]);
  assert.deepEqual(relatorio.jogos[0].fases.map((f) => [f.metricas.pontos, f.metricas.passo]), [[8, 1], [8, 2], [9, 1]]);
  assert.deepEqual(falhasDe(relatorio, "progressao").map((f) => [f.fase, f.detalhe]), [
    [3, "passo 2 → 1: a dificuldade cai"],
  ]);
});

// PILOTO-01, ticket 02 (PIL-P03-03): mudanças de direção medem a forma, não só a quantidade de pontos.
test("tracado: curvas contam as mudanças de direção de 30° ou mais e desempatam pontos e passo", () => {
  // Oito pontos num círculo: viradas de 45° em todos (8 curvas); no quadrado, só os 4 cantos viram.
  const circulo = Array.from({ length: 8 }, (_, i) => [Math.round(50 + 40 * Math.cos((i * Math.PI) / 4)), Math.round(50 + 40 * Math.sin((i * Math.PI) / 4))]);
  // Dezesseis pontos num círculo: viradas de 22,5°, abaixo de 30° (nenhuma curva).
  const redondo = Array.from({ length: 16 }, (_, i) => [Math.round(50 + 45 * Math.cos((i * Math.PI) / 8)), Math.round(50 + 45 * Math.sin((i * Math.PI) / 8))]);
  const relatorio = avaliarCatalogo([jogo("tracado", [tracado(QUADRADO), tracado(circulo), tracado(QUADRADO), tracado(redondo, { nome: "Lua", simbolo: "🌙" })])]);
  assert.deepEqual(relatorio.jogos[0].fases.map((f) => f.metricas.curvas), [4, 8, 4, 0]);
  assert.deepEqual(falhasDe(relatorio, "progressao").map((f) => [f.fase, f.detalhe]), [
    [3, "pontos 8 → 8: a métrica do motor não cresce"],
  ]);
});

// ---- V2-JOGOS-2D, ticket 02: Trilha das Estrelas (RAP-04, RAP-ACE) ----
// Coordenadas normalizadas na área 4:3, origem no alto à esquerda; pedras com (x, y, raio).
const linhaDeEstrelas = [[0.2, 0.5], [0.3, 0.5], [0.4, 0.5], [0.5, 0.5], [0.6, 0.5]];
const cenario = (raposa, estrelas, pedras = [], pedraMovel) => ({ raposa, estrelas, pedras, ...(pedraMovel ? { pedraMovel } : {}) });
const comCenarios = (...cenarios) => ({ cenarios });
const aberto = cenario([0.1, 0.5], linhaDeEstrelas);
const outroAberto = cenario([0.1, 0.3], linhaDeEstrelas.map(([x]) => [x, 0.3]));

test("estrelas: estrela cercada por pedras reprova (RAP-ACE: as cinco alcançáveis); com caminho, aprova", () => {
  const cerco = [[0.85, 0.42, 0.06], [0.85, 0.78, 0.06], [0.75, 0.6, 0.06], [0.95, 0.6, 0.06], [0.79, 0.47, 0.05], [0.91, 0.47, 0.05], [0.79, 0.73, 0.05], [0.91, 0.73, 0.05]];
  const cercada = cenario([0.1, 0.5], [...linhaDeEstrelas.slice(0, 4), [0.85, 0.6]], cerco);
  const relatorio = avaliarCatalogo([jogo("estrelas", [comCenarios(aberto, cercada)])]);
  assert.deepEqual(falhasDe(relatorio, "solucao").map((f) => [f.variante, f.detalhe]), [[2, "estrela 5 sem caminho até a raposa"]]);
});

test("estrelas: cinco estrelas, coordenadas na área e raposa e estrelas fora das pedras", () => {
  const quatro = cenario([0.1, 0.5], linhaDeEstrelas.slice(0, 4));
  const fora = cenario([0.1, 0.5], [...linhaDeEstrelas.slice(0, 4), [1.2, 0.5]]);
  const raposaNaPedra = cenario([0.1, 0.5], linhaDeEstrelas, [[0.1, 0.5, 0.05]]);
  const estrelaNaPedra = cenario([0.1, 0.8], linhaDeEstrelas, [[0.4, 0.5, 0.05]]);
  const relatorio = avaliarCatalogo([jogo("estrelas", [comCenarios(quatro, fora, raposaNaPedra, estrelaNaPedra)])]);
  assert.deepEqual([...new Set(falhasDe(relatorio, "solucao").map((f) => f.variante))], [1, 2, 3, 4]);
});

test("estrelas: o trecho da pedra móvel não cobre estrela, largada nem pedra fixa (espaço de espera seguro)", () => {
  const movel = { centro: 0.4, y: 0.5, alcance: 0.2, raio: 0.04, velocidade: 1 };
  const noAlto = linhaDeEstrelas.map(([x]) => [x, 0.2]);
  const livre = cenario([0.1, 0.8], noAlto, [], movel);
  const cobre = cenario([0.1, 0.8], [...noAlto.slice(0, 4), [0.45, 0.52]], [], movel);
  const sobrePedra = cenario([0.1, 0.8], noAlto, [[0.5, 0.55, 0.04]], movel);
  const relatorio = avaliarCatalogo([jogo("estrelas", [comCenarios(livre, cobre, sobrePedra)])]);
  assert.deepEqual([...new Set(falhasDe(relatorio, "solucao").map((f) => f.variante))], [2, 3]);
});

test("estrelas: métricas de pedras, percurso, contorno e alcance da pedra móvel", () => {
  const comPedra = cenario([0.1, 0.3], linhaDeEstrelas.map(([x]) => [x, 0.3]), [[0.45, 0.3, 0.03]]);
  const movel = { centro: 0.5, y: 0.85, alcance: 0.15, raio: 0.04, velocidade: 1 };
  const relatorio = avaliarCatalogo([jogo("estrelas", [
    comCenarios(aberto, outroAberto),
    comCenarios(comPedra, cenario([0.1, 0.6], linhaDeEstrelas.map(([x]) => [x, 0.6]), [[0.45, 0.6, 0.03]])),
    comCenarios(cenario([0.1, 0.3], linhaDeEstrelas.map(([x]) => [x, 0.3]), [[0.45, 0.3, 0.03]], movel), cenario([0.1, 0.6], linhaDeEstrelas.map(([x]) => [x, 0.6]), [[0.45, 0.6, 0.03]], movel)),
  ])]);
  const [f1, f2, f3] = relatorio.jogos[0].fases.map((f) => f.metricas);
  assert.deepEqual([f1.pedras, f1.contorno, f1.alcance, f1.desvios], [0, 0, 0, 0]);
  assert.equal(f1.percurso, 67, "da raposa até a última estrela, em centésimos da altura");
  assert.equal(f2.pedras, 1);
  assert.equal(f2.desvios, 1, "em qualquer ordem de coleta, um trecho reto bate de frente na pedra");
  assert.ok(f2.contorno > 0, "a pedra no caminho obriga a contornar");
  assert.deepEqual([f3.pedras, f3.alcance], [2, 15]);
  assert.deepEqual(falhasDe(relatorio, "solucao"), []);
  assert.deepEqual(falhasDe(relatorio, "progressao"), []);
});

test("estrelas: menos pedras ou empate sem percurso, contorno ou alcance maior reprova a progressão", () => {
  const comPedra = cenario([0.1, 0.3], linhaDeEstrelas.map(([x]) => [x, 0.3]), [[0.45, 0.3, 0.03]]);
  const relatorio = avaliarCatalogo([jogo("estrelas", [
    comCenarios(comPedra, cenario([0.1, 0.6], linhaDeEstrelas.map(([x]) => [x, 0.6]), [[0.45, 0.6, 0.03]])),
    comCenarios(aberto, outroAberto),
    comCenarios(aberto, outroAberto),
  ])]);
  assert.deepEqual(falhasDe(relatorio, "progressao").map((f) => [f.fase, f.detalhe]), [
    [2, "desvios 1 → 0: a dificuldade cai"],
    [3, "desvios 0 → 0: a métrica do motor não cresce"],
  ]);
});

test("estrelas (14a): pedra fora de toda rota reta reprova — há ordem de coleta sem desvio", () => {
  const naLinha = linhaDeEstrelas.map(([x]) => [x, 0.3]);
  const longe = cenario([0.1, 0.3], naLinha, [[0.45, 0.75, 0.06]]);
  const deRaspao = cenario([0.1, 0.3], naLinha, [[0.45, 0.3 + 0.9 * (0.06 + 0.04), 0.06]]);
  const deFrente = cenario([0.1, 0.3], naLinha, [[0.45, 0.31, 0.06]]);
  const relatorio = avaliarCatalogo([jogo("estrelas", [comCenarios(longe, deRaspao, deFrente)])]);
  const falhas = relatorio.falhas.filter((f) => f.regra === "desvio").map((f) => f.variante);
  assert.deepEqual(falhas, [1, 2], "pedra longe e pedra de raspão não obrigam desvio");
});

test("estrelas: variante que é só o espelho horizontal da outra reprova (Variedade)", () => {
  const espelho = cenario([0.9, 0.5], linhaDeEstrelas.map(([x, y]) => [1 - x, y]));
  const relatorio = avaliarCatalogo([jogo("estrelas", [comCenarios(aberto, espelho)])]);
  assert.deepEqual(falhasDe(relatorio, "variedade").map((f) => [f.variante, f.detalhe]), [[2, "variante 2 é só espelhamento da variante 1"]]);
});


// Tickets 09, 12 e 13, mais tickets 04–09 de DEV-CAT-M1-CONTEUDO; V2-PALCO 05A (CAT-01 A) arquiva oito títulos
// e o 05B arquiva Robô com setas; V2-JOGOS-2D 07 ativa o lote 2D (5 jogos); PILOTO-01 13 integra Canais do
// Jardim e o 14, Quebra-cabeça da Clareira: 16 ativos × 15 fases. PILOTO-01 14p (GOV-JOG-19-14): os 14
// arquivados saíram do catálogo; a carga os desativa no banco.
test("DEV-CAT-P01 e P03, CAT-01 A, PALCO 05B, JOGOS-2D 07, PILOTO-01 13 e 14: catálogo com 16 jogos ativos de 15 fases aprovado pela régua", () => {
  const relatorio = avaliarCatalogo(CATALOGO_JOGOS_E5);
  assert.deepEqual(relatorio.falhas, []);
  const jogosAtivos = ativos(CATALOGO_JOGOS_E5);
  assert.deepEqual(jogosAtivos.map((j) => j.id).sort(), [
    "canais-jardim", "cobrinha-no-saida", "entrega-jardim", "feira-quintal", "forme-palavra", "historias-cenas", "jardim-cristais",
    "labirinto", "letra-inicial", "ligue-pontos", "memoria", "menor-maior", "orquestra-bosque", "quebra-cabeca-clareira",
    "sudoku-figuras", "trilha-estrelas",
  ]);
  assert.ok(jogosAtivos.every((jogo) => jogo.fases.length === 15));
  assert.equal(jogosAtivos.reduce((total, jogo) => total + jogo.fases.length, 0), 240);
  // 14p: o catálogo composto é só dos ativos.
  assert.deepEqual(CATALOGO_JOGOS_E5.filter((j) => !estaAtivo(j)).map((j) => j.id), []);
  assert.equal(CATALOGO_JOGOS_E5.length, jogosAtivos.length);
  assert.ok(CATALOGO_JOGOS_E5.every((jogo) => jogo.fases.every((f) => f.trilha === (f.numero <= 5 ? "pequenos" : f.numero <= 10 ? "medios" : "grandes"))));
  // Ticket 13: Histórias com nome até a fase 5, só figuras a partir da 6 e intrusas a partir da 11.
  const historias = CATALOGO_JOGOS_E5.find((j) => j.id === "historias-cenas");
  assert.ok(historias.fases.every((f) => f.configuracao.conjuntos.every((c) => Boolean(c.ocultarNomes) === f.numero >= 6)));
  assert.ok(historias.fases.every((f) => f.configuracao.conjuntos.every((c) => ((c.intrusas ?? []).length > 0) === f.numero >= 11)));
});

test("orquestra: o elenco de seis músicos (SOCRTE, HOM-08E-05) é válido como no motor; outra letra não", () => {
  const fase = (seqs) => ({ cenarios: [seqs, seqs.map((s) => s.split("").reverse().join(""))] });
  const seis = avaliarCatalogo([jogo("orquestra", [fase(["SOC", "CRT", "ETRC"])])]);
  assert.deepEqual(falhasDe(seis, "solucao"), []);
  const invalida = avaliarCatalogo([jogo("orquestra", [fase(["SOX", "CRT", "ETRC"])])]);
  assert.ok(falhasDe(invalida, "solucao").some((f) => f.detalhe === "sequência inválida"));
});
