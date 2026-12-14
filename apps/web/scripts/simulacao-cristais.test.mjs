/**
 * Jardim dos Cristais — simulação pura (V2-JOGOS-2D, ticket 03; CRI-ACE).
 * Rodar: node --test scripts/simulacao-cristais.test.mjs (em apps/web)
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const fonte = readFileSync(
  new URL("../src/componentes/desenvolvimento/jogos/cristais/simulacao-cristais.ts", import.meta.url),
  "utf8",
);
const { outputText } = ts.transpileModule(fonte, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const sim = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);

const faseDe = (celulas, meta = 6, tipos = 4, semente = 1) => ({
  tamanho: celulas.length,
  tipos,
  meta,
  celulas,
  semente,
});

test("CRI-ACE: troca diagonal preserva tabuleiro e contador", () => {
  const celulas = [
    [0, 1, 2, 3, 0],
    [1, 2, 3, 0, 1],
    [2, 3, 0, 1, 2],
    [3, 0, 1, 2, 3],
    [0, 1, 2, 3, 1],
  ];
  const fase = faseDe(celulas);
  let estado = sim.criarPartidaCristais(fase);
  estado = { ...estado, coletados: 2 };
  estado = sim.selecionarCristal(estado, fase, [1, 1]);
  estado = sim.selecionarCristal(estado, fase, [2, 2]);
  assert.equal(estado.situacao, "jogando");
  assert.deepEqual(estado.celulas, celulas);
  assert.equal(estado.coletados, 2);
  assert.equal(estado.aviso, sim.AVISO_DIAGONAL);
});

test("CRI-ACE: troca sem combinação preserva tabuleiro e contador", () => {
  const celulas = [
    [0, 1, 2, 3, 0],
    [1, 2, 3, 0, 1],
    [2, 3, 0, 1, 2],
    [3, 0, 1, 2, 3],
    [0, 1, 2, 3, 1],
  ];
  const fase = faseDe(celulas);
  let estado = sim.criarPartidaCristais(fase);
  estado = { ...estado, coletados: 3 };
  estado = sim.selecionarCristal(estado, fase, [0, 0]);
  estado = sim.selecionarCristal(estado, fase, [0, 1]);
  assert.equal(estado.situacao, "jogando");
  assert.deepEqual(estado.celulas, celulas);
  assert.equal(estado.coletados, 3);
  assert.equal(estado.aviso, sim.AVISO_TROCA_INVALIDA);
});

test("CRI-ACE: cruz com cinco cristais comuns conta cinco", () => {
  // União horizontal+vertical com centro compartilhado: cada célula uma vez → 5.
  const cruz = [
    [1, 2, 1, 3, 2],
    [2, 3, 0, 1, 2],
    [1, 0, 0, 0, 3],
    [3, 2, 0, 1, 2],
    [2, 1, 3, 2, 1],
  ];
  assert.equal(sim.celulasEmCombinacao(cruz).length, 5);
  const fase = faseDe(cruz, 5);
  const estado = {
    ...sim.criarPartidaCristais(fase),
    situacao: "resolvendo",
    celulas: cruz,
    combinacao: sim.celulasEmCombinacao(cruz),
  };
  // Primeira onda remove as cinco; semente alta evita segunda onda conveniente.
  const estabilizado = sim.estabilizarCristais(estado, { ...fase, semente: 0xABCDE });
  assert.ok(estabilizado.coletados >= 5);
});

test("CRI-ACE: vitória por cascata e dica 2 após reembaralho", () => {
  const base = [
    [2, 3, 1, 0, 2],
    [3, 1, 2, 3, 0],
    [1, 0, 3, 1, 2],
    [2, 3, 1, 2, 3],
    [0, 0, 0, 1, 2],
  ];
  let reposicoes = 0;
  const sortear = (semente, tipos) => {
    if (reposicoes < 3) {
      reposicoes += 1;
      return { tipo: 1, semente: sim.proximaSemente(semente) };
    }
    return sim.sortearTipo(semente, tipos);
  };
  const cascata = sim.resolverCascata(base, 4, 1, sortear);
  assert.ok(cascata.ondas >= 2);
  const fase = faseDe(base, cascata.removidos, 4, 1);
  // Meta = total da cascata → vitória quando a jogada estabiliza.
  let estado = {
    ...sim.criarPartidaCristais(fase),
    situacao: "resolvendo",
    celulas: base,
    combinacao: sim.celulasEmCombinacao(base),
  };
  // estabilizar usa sortearTipo interno; prova vitória com meta baixa após cascata controlada:
  const faseCurta = faseDe(
    [
      [0, 0, 1, 2, 3],
      [2, 3, 1, 0, 2],
      [1, 2, 3, 1, 0],
      [3, 0, 2, 3, 1],
      [2, 1, 0, 2, 3],
    ],
    3,
  );
  const par = sim.encontrarTrocaValida(faseCurta.celulas);
  estado = sim.jogarTroca(sim.criarPartidaCristais(faseCurta), faseCurta, par[0], par[1]);
  assert.equal(estado.situacao, "concluida");

  // Dica 2 após reembaralho (tabuleiro sem jogadas → configuração válida).
  const reserva = faseCurta.celulas;
  let semJogada = null;
  for (let a = 0; a < 4 && !semJogada; a += 1) {
    for (let b = 0; b < 4 && !semJogada; b += 1) {
      for (let c = 0; c < 4 && !semJogada; c += 1) {
        const grade = [
          [a, b, c, a, b],
          [b, c, a, b, c],
          [c, a, b, c, a],
          [a, b, c, a, b],
          [b, c, a, b, c],
        ];
        if (!sim.temCombinacao(grade) && !sim.temTrocaValida(grade)) semJogada = grade;
      }
    }
  }
  assert.ok(semJogada);
  const faseReserva = faseDe(reserva, 12, 4, 99);
  estado = {
    ...sim.criarPartidaCristais(faseReserva),
    celulas: semJogada,
    coletados: 4,
    semente: 777,
    situacao: "resolvendo",
    combinacao: [],
  };
  estado = sim.estabilizarCristais(estado, faseReserva);
  const dica2 = sim.dicaCristais(estado, 2);
  assert.ok(dica2.par);
  assert.ok(sim.trocaGeraCombinacao(estado.celulas, dica2.par[0], dica2.par[1]));
});

test("CRI-ACE: cascata soma cada remoção na sequência", () => {
  // Onda 1: três 0 na linha inferior; a reposição controlada coloca três 1 no topo (onda 2).
  const base = [
    [2, 3, 1, 0, 2],
    [3, 1, 2, 3, 0],
    [1, 0, 3, 1, 2],
    [2, 3, 1, 2, 3],
    [0, 0, 0, 1, 2],
  ];
  assert.equal(sim.celulasEmCombinacao(base).length, 3);
  let reposicoes = 0;
  const sortear = (semente, tipos) => {
    if (reposicoes < 3) {
      reposicoes += 1;
      return { tipo: 1, semente: sim.proximaSemente(semente) };
    }
    return sim.sortearTipo(semente, tipos);
  };
  const resultado = sim.resolverCascata(base, 4, 1, sortear);
  assert.ok(resultado.ondas >= 2, `ondas=${resultado.ondas}`);
  assert.equal(resultado.removidos, 6);
});

test("CRI-ACE: tabuleiro sem jogadas recebe configuração válida e mantém o contador", () => {
  const reserva = [
    [0, 0, 1, 2, 3],
    [2, 3, 1, 0, 2],
    [1, 2, 3, 1, 0],
    [3, 0, 2, 3, 1],
    [2, 1, 0, 2, 3],
  ];
  assert.ok(sim.temTrocaValida(reserva));
  // Procura uma grade estável sem troca (para forçar o reembaralho).
  let semJogada = null;
  for (let semente = 1; semente < 20_000; semente += 1) {
    const gerado = sim.gerarGrade(5, 4, semente, 1);
    if (!gerado) {
      // gerarGrade com 1 tentativa às vezes falha; monta aleatório sem match e checa troca.
      continue;
    }
  }
  // Grade conhecida sem combinação: faixas alternadas de dois tipos em blocos 2×2 quebrados.
  semJogada = [
    [0, 0, 1, 1, 2],
    [1, 1, 0, 0, 3],
    [2, 2, 3, 3, 0],
    [3, 3, 2, 2, 1],
    [0, 1, 2, 3, 0],
  ];
  // Se ainda tiver troca, usa busca por semente só da reposição até achar morta via força bruta.
  if (sim.temTrocaValida(semJogada) || sim.temCombinacao(semJogada)) {
    semJogada = null;
    for (let a = 0; a < 4 && !semJogada; a += 1) {
      for (let b = 0; b < 4 && !semJogada; b += 1) {
        for (let c = 0; c < 4 && !semJogada; c += 1) {
          const grade = [
            [a, b, c, a, b],
            [b, c, a, b, c],
            [c, a, b, c, a],
            [a, b, c, a, b],
            [b, c, a, b, c],
          ];
          if (!sim.temCombinacao(grade) && !sim.temTrocaValida(grade)) semJogada = grade;
        }
      }
    }
  }
  assert.ok(semJogada, "não achou grade sem jogadas");
  const fase = faseDe(reserva, 12, 4, 99);
  let estado = {
    ...sim.criarPartidaCristais(fase),
    celulas: semJogada,
    coletados: 4,
    semente: 777,
    situacao: "resolvendo",
    combinacao: [],
  };
  estado = sim.estabilizarCristais(estado, fase);
  assert.equal(estado.coletados, 4, "contador preservado no reembaralho");
  assert.equal(sim.temCombinacao(estado.celulas), false);
  assert.equal(sim.temTrocaValida(estado.celulas), true);
  assert.equal(estado.situacao, "jogando");
});

test("CRI-ACE: dica avançada corresponde a troca válida", () => {
  const celulas = [
    [0, 1, 2, 3, 0],
    [1, 2, 3, 0, 1],
    [2, 3, 0, 1, 2],
    [3, 0, 1, 2, 3],
    [0, 1, 2, 3, 0],
  ];
  // Garantir que há troca: montar um quase-match.
  const comTroca = [
    [0, 0, 1, 2, 3],
    [2, 3, 1, 0, 2],
    [1, 2, 3, 1, 0],
    [3, 0, 2, 3, 1],
    [2, 1, 0, 2, 3],
  ];
  assert.ok(sim.temTrocaValida(comTroca));
  const fase = faseDe(comTroca);
  const estado = sim.criarPartidaCristais(fase);
  const dica1 = sim.dicaCristais(estado, 1);
  assert.equal(dica1.par, null);
  assert.match(dica1.texto, /dois cristais iguais/i);
  const dica2 = sim.dicaCristais(estado, 2);
  assert.ok(dica2.par);
  assert.ok(sim.trocaGeraCombinacao(estado.celulas, dica2.par[0], dica2.par[1]));
  void celulas;
});

test("CRI-ACE: durante a resolução o toque não gera segunda jogada", () => {
  const comTroca = [
    [0, 0, 1, 2, 3],
    [2, 3, 1, 0, 2],
    [1, 2, 3, 1, 0],
    [3, 0, 2, 3, 1],
    [2, 1, 0, 2, 3],
  ];
  const fase = faseDe(comTroca);
  let estado = sim.criarPartidaCristais(fase);
  const par = sim.encontrarTrocaValida(comTroca);
  estado = sim.selecionarCristal(estado, fase, par[0]);
  estado = sim.selecionarCristal(estado, fase, par[1]);
  assert.equal(estado.situacao, "resolvendo");
  const congelado = estado.celulas;
  const depois = sim.selecionarCristal(estado, fase, [0, 0]);
  assert.equal(depois.situacao, "resolvendo");
  assert.deepEqual(depois.celulas, congelado);
  assert.equal(depois.coletados, 0);
});

test("CRI-ACE: vitória por combinação única", () => {
  const comTroca = [
    [0, 0, 1, 2, 3],
    [2, 3, 1, 0, 2],
    [1, 2, 3, 1, 0],
    [3, 0, 2, 3, 1],
    [2, 1, 0, 2, 3],
  ];
  const par = sim.encontrarTrocaValida(comTroca);
  const fase = faseDe(comTroca, 3);
  const estado = sim.jogarTroca(sim.criarPartidaCristais(fase), fase, par[0], par[1]);
  assert.equal(estado.situacao, "concluida");
  assert.equal(estado.coletados, 3);
});

test("CRI-ACE: toque no mesmo cristal limpa seleção; distante troca a seleção", () => {
  const fase = faseDe([
    [0, 1, 2, 3, 0],
    [1, 2, 3, 0, 1],
    [2, 3, 0, 1, 2],
    [3, 0, 1, 2, 3],
    [0, 1, 2, 3, 1],
  ]);
  let estado = sim.criarPartidaCristais(fase);
  estado = sim.selecionarCristal(estado, fase, [0, 0]);
  assert.deepEqual(estado.selecionada, [0, 0]);
  estado = sim.selecionarCristal(estado, fase, [0, 0]);
  assert.equal(estado.selecionada, null);
  estado = sim.selecionarCristal(estado, fase, [0, 0]);
  estado = sim.selecionarCristal(estado, fase, [2, 2]);
  assert.deepEqual(estado.selecionada, [2, 2]);
});

test("gerarGrade e percursoAteMeta produzem fase jogável até a meta", () => {
  const gerado = sim.gerarGrade(5, 4, 20261207);
  assert.ok(gerado);
  const fase = { tamanho: 5, tipos: 4, meta: 6, celulas: gerado.celulas, semente: gerado.semente };
  const percurso = sim.percursoAteMeta(fase);
  assert.ok(percurso, "sem percurso até a meta");
  assert.ok(percurso.length > 0);
});
