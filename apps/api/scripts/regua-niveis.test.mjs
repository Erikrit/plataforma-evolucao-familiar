/**
 * Régua de progressão por nível (PIL-P03-01, PILOTO-01 ticket 01).
 * Rodar: npm run test:regua-niveis -w @pef/api
 * Diagnóstico: npm run regua:niveis -w @pef/api [-- --jogo <id> | --json | --estrito]
 * Linha de base: scripts/regua-niveis-baseline.json; fiscalizados: scripts/regua-niveis-migrados.json
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { gerarCenariosPorNivel } from "../prisma/catalogo-jogos-estrelas-niveis.mjs";
import { CATALOGO_JOGO_ESTRELAS_V2 } from "../prisma/catalogo-jogos-estrelas-v2.mjs";
import { ativos, CATALOGO_JOGOS_E5 } from "../prisma/catalogos-oficiais.mjs";
import { enriquecerFasesComNiveis } from "../prisma/niveis-catalogo.mjs";
import { tempoBaseDaFase } from "../prisma/tempos-jogos.mjs";
import { CRISTAIS_NIVEIS } from "../prisma/catalogo-jogos-cristais-niveis-dados.mjs";
import { MATRIZ as MATRIZ_CRISTAIS, serializarDados as serializarDadosCristais } from "./gerar-cristais-niveis.mjs";
import { serializarDados } from "./gerar-estrelas-niveis.mjs";
import { gerarConjuntosLetra, LEXICO, semAcento, serializarDados as serializarDadosLetra } from "./gerar-letra-niveis.mjs";
import { chaveParedes, gerarMapasLabirintos, serializarDados as serializarDadosLabirintos } from "./gerar-labirintos-niveis.mjs";
import { FIGURAS_POR_GRUPO, gerarConjuntosMemoria, serializarDados as serializarDadosMemoria } from "./gerar-memoria-niveis.mjs";
import { gerarNumerosNiveis, serializarDados as serializarDadosNumeros } from "./gerar-numeros-niveis.mjs";
import { ehMelodia, gerarMelodiasOrquestra, serializarDados as serializarDadosOrquestra } from "./gerar-orquestra-niveis.mjs";
import { gerarGradesSudoku, serializarDados as serializarDadosSudoku } from "./gerar-sudoku-niveis.mjs";
import { fonteApi, fonteWeb } from "./lib-fonte-api.mjs";
import { avaliarConfiguracao, deduzirSudoku } from "./lib-regua-jogos.mjs";
import {
  aplicarPoliticaNiveis,
  avaliarNiveisCatalogo,
  CRITERIOS_DESAFIO,
  FASES_MARCO,
  PLATO_MAX_FASES,
  PLATO_MAX_FASES_TETO,
  gerarBaseline,
  REGUA_DESAFIO,
} from "./lib-regua-niveis.mjs";

const NIVEIS = ["facil", "medio", "dificil", "expert"];
const { configDoNivel } = fonteApi("desenvolvimento/jogos/regras-niveis");

/**
 * Pedidos da Feira com `itens` no total. `s` desloca a distribuição (um por nível, para não repetir
 * configuração entre níveis); `rot` gira as colunas e gera outra variante com as mesmas métricas.
 */
function pedidos(itens, rot = 0, misto = false, s = 0) {
  const a = Math.ceil(itens / 3) + s;
  const b = Math.floor(itens / 3);
  const c = itens - Math.ceil(itens / 3) - b - s;
  const base = misto ? [[a - 1, 1, 0], [0, b, 0], [0, 0, c]] : [[a, 0, 0], [0, b, 0], [0, 0, c]];
  return base.map((p) => p.map((_, i) => p[(i + rot) % 3]));
}

const cenarios = (itens, misto = false, s = 0) => ({ cenarios: [pedidos(itens, 0, misto, s), pedidos(itens, 1, misto, s)] });

/** Feira com 15 fases; `itensDe(nivel, fase)` dá o total de itens da variante mais fácil. */
function feira(itensDe, id = "feira-teste", ajustar = () => {}) {
  const fases = Array.from({ length: 15 }, (_, i) => {
    const numero = i + 1;
    const niveis = Object.fromEntries(
      NIVEIS.slice(1).map((n) => [n, cenarios(itensDe(n, numero), false, NIVEIS.indexOf(n))]),
    );
    return { numero, configuracao: { ...cenarios(itensDe("facil", numero)), niveis } };
  });
  ajustar(fases);
  return { id, nome: id, tipoMecanica: "feira", fases };
}

const progressaoReal = (nivel, fase) => 3 + fase + 3 * NIVEIS.indexOf(nivel);
const achadosDe = (relatorio, criterio) => relatorio.achados.filter((a) => a.criterio === criterio);

/**
 * Régua de desafio da Feira sintética: mede os itens de `progressaoReal` (piso 4/7/10/13, +1 por fase), para os
 * testes de conteúdo, repetição, progressão de fase e política não dependerem da calibração real (14b).
 */
const marcosReais = (nivel) => FASES_MARCO.map((fase) => progressaoReal(nivel, fase));
const REGUA_SINTETICA = { feira: { metrica: "itens", secundarias: ["mistos"], marcos: Object.fromEntries(NIVEIS.map((n) => [n, marcosReais(n)])) } };
const avaliar = (catalogo) => avaliarNiveisCatalogo(catalogo, { regua: REGUA_SINTETICA });

test("progressão real fase a fase e entre níveis é aprovada em todas as variantes", () => {
  const relatorio = avaliar([feira(progressaoReal)]);
  assert.deepEqual(relatorio.achados, []);
  assert.equal(relatorio.aprovado, true);
  const [jogo] = relatorio.jogos;
  assert.equal(jogo.status, "PASS");
  assert.deepEqual(Object.keys(jogo.niveis), NIVEIS);
  assert.equal(jogo.niveis.expert[14].fase, 15);
  assert.equal(jogo.niveis.expert[14].metricas.itens, 27);
  assert.equal(jogo.niveis.expert[14].variantes.length, 2);
  assert.equal(jogo.niveis.medio[0].criterios.piso, "PASS");
  assert.equal(jogo.niveis.medio[7].criterios.marco, "PASS");
  assert.equal(jogo.niveis.medio[4].criterios.cresceCedo, "PASS");
  assert.equal(jogo.niveis.medio[6].criterios.marco, "NAO_APLICAVEL");
  assert.equal(jogo.niveis.medio[6].criterios.piso, "NAO_APLICAVEL");
  assert.equal("progressaoNivel" in jogo.niveis.medio[7].criterios, false, "14b: sem portão ponto a ponto entre níveis");
  assert.equal(jogo.niveis.facil[0].criterios.progressaoFase, "NAO_APLICAVEL");
});

test("quatro níveis montáveis com configuração repetida (deslocamento com teto) são reprovados", () => {
  const facil = Array.from({ length: 15 }, (_, i) => ({
    numero: i + 1,
    configuracao: cenarios(progressaoReal("facil", i + 1)),
  }));
  const saturado = { id: "feira-saturada", nome: "x", tipoMecanica: "feira", fases: enriquecerFasesComNiveis(facil) };
  const relatorio = avaliar([saturado]);
  assert.equal(relatorio.aprovado, false);
  const repeticoes = achadosDe(relatorio, "repeticao");
  // Expert na fase 15 repete exatamente o Fácil da fase 15.
  assert.ok(repeticoes.some((a) => a.nivel === "expert" && a.fase === 15 && /facil fase 15/.test(a.detalhe)));
  // Médio fase 1 é o Fácil da fase 6: repetição mesmo com métrica maior.
  assert.ok(repeticoes.some((a) => a.nivel === "medio" && a.fase === 1));
  // Na fase 15 os quatro níveis param no teto do Fácil: abaixo do marco de cada nível (14b), sem comparar níveis.
  for (const nivel of ["medio", "dificil", "expert"]) {
    assert.ok(achadosDe(relatorio, "marco").some((a) => a.nivel === nivel && a.fase === 15), nivel);
  }
  assert.deepEqual(achadosDe(relatorio, "progressao-nivel"), []);
  assert.equal(relatorio.jogos[0].niveis.expert[14].criterios.repeticao, "FAIL");
});

test("regressão na fase seguinte e entre níveis é reprovada; empate com dimensão secundária maior é aceito", () => {
  const relatorio = avaliar([
    feira(progressaoReal, "feira-regride", (fases) => {
      fases[7].configuracao.niveis.medio = cenarios(progressaoReal("facil", 8) - 1, false, 1);
      // Expert fase 10 empata em itens com a fase 9, mas com pedidos mistos (mais difícil).
      fases[9].configuracao.niveis.expert = cenarios(progressaoReal("expert", 9), true, 3);
    }),
  ]);
  assert.ok(achadosDe(relatorio, "desafio").some((a) => a.nivel === "medio" && a.fase === 8 && /cai/.test(a.detalhe)));
  assert.ok(achadosDe(relatorio, "marco").some((a) => a.nivel === "medio" && a.fase === 8));
  assert.ok(achadosDe(relatorio, "progressao-fase").some((a) => a.nivel === "medio" && a.fase === 8));
  assert.ok(!relatorio.achados.some((a) => a.nivel === "expert" && a.fase === 10 && a.criterio.startsWith("progressao")));
});

test("contagem igual e conteúdo só reordenado não demonstram progressão", () => {
  const relatorio = avaliar([
    feira(progressaoReal, "feira-plana", (fases) => {
      // Difícil fase 5 com as mesmas métricas da fase 4 do mesmo nível, só com pedidos em outra ordem.
      const itens = progressaoReal("dificil", 4);
      const [[a], [, b], [, , c]] = pedidos(itens, 0, false, 2);
      fases[4].configuracao.niveis.dificil = { cenarios: [pedidos(itens, 2, false, 2), [[0, 0, c], [0, b, 0], [a, 0, 0]]] };
    }),
  ]);
  assert.ok(achadosDe(relatorio, "progressao-fase").some((a) => a.nivel === "dificil" && a.fase === 5 && /não cresce/.test(a.detalhe)));
});

test("a variante mais fácil conta, e falha de solução de qualquer variante é registrada", () => {
  const relatorio = avaliar([
    feira(progressaoReal, "feira-variante", (fases) => {
      const itens = progressaoReal("expert", 12);
      fases[11].configuracao.niveis.expert = {
        cenarios: [pedidos(itens, 0, false, 3), pedidos(5, 0, false, 1), [[13, 0, 0], [0, 1, 0], [0, 0, 1]]],
      };
    }),
  ]);
  assert.ok(achadosDe(relatorio, "desafio").some((a) => a.nivel === "expert" && a.fase === 12));
  const solucao = achadosDe(relatorio, "solucao").find((a) => a.nivel === "expert" && a.fase === 12);
  assert.equal(solucao?.variante, 3);
  assert.equal(relatorio.jogos[0].niveis.expert[11].variantes.length, 3);
});

test("nível sem conteúdo ou mecânica sem verificador não é aprovada por ausência de verificação", () => {
  const semNivel = feira(progressaoReal, "feira-sem-expert", (fases) => {
    delete fases[2].configuracao.niveis.expert;
  });
  const relatorio = avaliar([
    semNivel,
    { id: "mecanica-nova", nome: "x", tipoMecanica: "inexistente", fases: semNivel.fases },
  ]);
  assert.ok(achadosDe(relatorio, "conteudo").some((a) => a.jogo === "feira-sem-expert" && a.nivel === "expert" && a.fase === 3));
  const lacuna = relatorio.jogos.find((j) => j.id === "mecanica-nova");
  assert.equal(lacuna.status, "LACUNA");
  assert.ok(achadosDe(relatorio, "lacuna").some((a) => a.jogo === "mecanica-nova"));
  assert.equal(relatorio.aprovado, false);
});

test("cada achado tem identificador estável por jogo/nível/fase/variante/critério", () => {
  const relatorio = avaliar([
    feira(progressaoReal, "feira-id", (fases) => {
      fases[7].configuracao.niveis.medio = cenarios(progressaoReal("facil", 8) - 1, false, 1);
    }),
  ]);
  const achado = achadosDe(relatorio, "desafio").find((a) => a.nivel === "medio" && a.fase === 8);
  assert.equal(achado.id, "feira-id|medio|f8|v0|desafio");
  assert.match(relatorio.hashCatalogo, /^sha256:[0-9a-f]{64}$/);
});

// --- Política incremental (PIL-P03-01c) ---

const saturada = (id) => {
  const facil = Array.from({ length: 15 }, (_, i) => ({ numero: i + 1, configuracao: cenarios(progressaoReal("facil", i + 1)) }));
  return { id, nome: id, tipoMecanica: "feira", fases: enriquecerFasesComNiveis(facil) };
};
const linhaDeBase = gerarBaseline(avaliar([saturada("legado"), feira(progressaoReal, "corrigido-depois")]), {
  geradoEm: "2026-12-13",
});

test("título fora da migração com falha da linha de base continua diagnosticado, sem reprovar", () => {
  const politica = aplicarPoliticaNiveis(avaliar([saturada("legado")]), { baseline: linhaDeBase, migrados: [] });
  assert.equal(politica.aprovado, true);
  assert.deepEqual(politica.novos, []);
  assert.ok(politica.pendentes.length > 0);
  assert.ok(politica.pendentes.every((a) => a.jogo === "legado"));
  assert.equal(politica.diagnosticoAprovado, false, "pendência preexistente não vira PASS geral");
});

test("nova regressão em título fora da migração reprova", () => {
  const legado = saturada("legado");
  legado.fases[2].configuracao.niveis.medio = cenarios(4, false, 1);
  const politica = aplicarPoliticaNiveis(avaliar([legado]), { baseline: linhaDeBase, migrados: [] });
  assert.equal(politica.aprovado, false);
  assert.ok(politica.novos.some((a) => a.jogo === "legado" && a.nivel === "medio" && a.fase === 3));
});

test("piora numérica no mesmo lugar de um achado antigo reprova, mesmo sem id novo", () => {
  const legado = saturada("legado");
  // Médio fase 15 passa a ser o Fácil da fase 14: os mesmos achados (repetição, progressão), porém mais fácil.
  legado.fases[14].configuracao.niveis.medio = cenarios(progressaoReal("facil", 14));
  const relatorio = avaliar([legado]);
  const politica = aplicarPoliticaNiveis(relatorio, { baseline: linhaDeBase, migrados: [] });
  // A queda 18 → 17 também é achado de desafio novo (14b); os demais ids no lugar são os da linha de base.
  const antigos = relatorio.achados.filter((a) => a.nivel === "medio" && a.fase === 15 && !CRITERIOS_DESAFIO.includes(a.criterio));
  assert.ok(antigos.length > 0 && antigos.every((a) => linhaDeBase.achados.includes(a.id)));
  assert.equal(politica.aprovado, false);
  assert.ok(politica.novos.some((a) => a.id === "legado|medio|f15|v0|piora" && /itens 18 → 17/.test(a.detalhe)));
});

test("título marcado como migrado com a mesma falha da linha de base reprova", () => {
  const politica = aplicarPoliticaNiveis(avaliar([saturada("legado")]), { baseline: linhaDeBase, migrados: ["legado"] });
  assert.equal(politica.aprovado, false);
  assert.ok(politica.estritos.length > 0);
  assert.ok(politica.estritos.every((a) => a.jogo === "legado"));
});

test("título novo, fora da linha de base, é fiscalizado de forma estrita", () => {
  const politica = aplicarPoliticaNiveis(avaliar([saturada("titulo-novo")]), { baseline: linhaDeBase, migrados: [] });
  assert.equal(politica.aprovado, false);
  assert.ok(politica.estritos.some((a) => a.jogo === "titulo-novo"));
});

test("aprovação após a correção não reabre o achado antigo", () => {
  const corrigido = feira(progressaoReal, "legado");
  const politica = aplicarPoliticaNiveis(avaliar([corrigido]), { baseline: linhaDeBase, migrados: ["legado"] });
  assert.equal(politica.aprovado, true);
  assert.deepEqual(politica.pendentes, []);
  assert.ok(politica.resolvidos.some((id) => id.startsWith("legado|expert|f15|")));
});

test("lista de migrados com título desconhecido reprova em vez de deixar de fiscalizar", () => {
  const politica = aplicarPoliticaNiveis(avaliar([saturada("legado")]), { baseline: linhaDeBase, migrados: ["legad0"] });
  assert.equal(politica.aprovado, false);
  assert.deepEqual(politica.migradosDesconhecidos, ["legad0"]);
});

test("linha de base guarda versão do catálogo, estado por critério e achados reexecutáveis", () => {
  assert.equal(linhaDeBase.geradoEm, "2026-12-13");
  assert.match(linhaDeBase.hashCatalogo, /^sha256:/);
  assert.match(linhaDeBase.comando, /regua:niveis/);
  assert.deepEqual(linhaDeBase.jogos.map((j) => j.id), ["legado", "corrigido-depois"]);
  const legado = linhaDeBase.jogos[0];
  assert.equal(legado.status, "FAIL");
  assert.equal(legado.niveis.expert.length, 15);
  assert.match(legado.niveis.expert[14], /^f15 itens=18 mistos=0 pico=6 triplos=0 composicao=3 \| v=2 \[18\/0\/6\/0\/3; 18\/0\/6\/0\/3\] \| .*repeticao=FAIL marco=FAIL/);
  assert.ok(linhaDeBase.achados.includes("legado|expert|f15|v0|marco"));
});

// --- Catálogo real (PIL-P03-01b/d) ---

const P03 = ["historias-cenas", "ligue-pontos", "trilha-estrelas", "cobrinha-no-saida", "feira-quintal"];
const lerJson = (nome) => JSON.parse(readFileSync(new URL(nome, import.meta.url), "utf8"));
const jogosAtivos = ativos(CATALOGO_JOGOS_E5);
const real = avaliarNiveisCatalogo(jogosAtivos);

test("diagnóstico cobre todos os jogos ativos nos 4 níveis × 15 fases e todas as variantes", () => {
  assert.deepEqual(real.jogos.map((j) => j.id), jogosAtivos.map((j) => j.id));
  assert.equal(real.cobertura.configuracoes, jogosAtivos.length * 4 * 15);
  for (const jogo of real.jogos) {
    for (const nivel of NIVEIS) {
      assert.equal(jogo.niveis[nivel].length, 15, `${jogo.id} ${nivel}`);
      for (const fase of jogo.niveis[nivel]) assert.ok(fase.variantes.length >= 1, `${jogo.id} ${nivel} fase ${fase.fase}`);
    }
  }
  assert.equal(real.aprovado, false, "achado de progressão impede PASS geral");
});

test("saturação na fase 15 dos jogos do P03 ainda não migrados não passa silenciosamente", () => {
  const { migrados } = lerJson("./regua-niveis-migrados.json");
  for (const id of P03.filter((jogo) => !migrados.includes(jogo))) {
    const jogo = real.jogos.find((j) => j.id === id);
    assert.equal(jogo?.status, "FAIL", id);
    for (const nivel of ["medio", "dificil", "expert"]) {
      assert.equal(jogo.niveis[nivel][14].criterios.marco, "FAIL", `${id} ${nivel} fase 15`);
      assert.equal(jogo.niveis[nivel][14].criterios.repeticao, "FAIL", `${id} ${nivel} fase 15`);
    }
  }
});

// PILOTO-01, tickets 02 a 05 (PIL-P03-01/02/03/04/05/06): títulos corrigidos e fiscalizados.
/** Achados do jogo fora das pendências de desafio registradas (14b) com ticket dono. */
const semDono = (id) => {
  const { pendencias } = lerJson("./regua-niveis-migrados.json");
  const registrada = (a) => CRITERIOS_DESAFIO.includes(a.criterio) && pendencias.some((p) => p.ids.includes(a.id));
  return real.achados.filter((a) => a.jogo === id && !registrada(a)).map((a) => a.id);
};

test("Histórias, Ligue os Pontos, Trilha das Estrelas, Cobrinha e Feira migrados passam a régua estrita nos 4 níveis × 15 fases, salvo desafio registrado (14b)", () => {
  const { migrados } = lerJson("./regua-niveis-migrados.json");
  for (const id of P03) {
    assert.ok(migrados.includes(id), `${id} na lista de migrados`);
    const jogo = real.jogos.find((j) => j.id === id);
    assert.deepEqual(semDono(id), [], id);
    for (const nivel of NIVEIS) assert.equal(jogo.niveis[nivel].length, 15, `${id} ${nivel}`);
  }
});

// PILOTO-01, ticket 13 (PIL-P04-02): título novo do P04 entra fiscalizado de forma estrita.
test("Canais do Jardim passa a régua estrita nos 4 níveis × 15 fases × 2 variantes", () => {
  const { migrados } = lerJson("./regua-niveis-migrados.json");
  assert.ok(migrados.includes("canais-jardim"));
  const jogo = real.jogos.find((j) => j.id === "canais-jardim");
  assert.deepEqual(real.achados.filter((a) => a.jogo === "canais-jardim").map((a) => a.id), []);
  assert.equal(jogo.status, "PASS");
  for (const nivel of NIVEIS) {
    assert.equal(jogo.niveis[nivel].length, 15, nivel);
    for (const fase of jogo.niveis[nivel]) assert.equal(fase.variantes.length, 2, `${nivel} fase ${fase.fase}`);
  }
});

// PILOTO-01, ticket 14 (PIL-P04-02): título novo do P04 entra fiscalizado de forma estrita.
test("Quebra-cabeça da Clareira passa a régua estrita nos 4 níveis × 15 fases × 2 variantes, sem pendência de desafio", () => {
  const { migrados, pendencias } = lerJson("./regua-niveis-migrados.json");
  assert.ok(migrados.includes("quebra-cabeca-clareira"));
  assert.ok(!pendencias.some((p) => p.jogo === "quebra-cabeca-clareira"), "reexecução do 14: nenhum achado de desafio registrado");
  const jogo = real.jogos.find((j) => j.id === "quebra-cabeca-clareira");
  assert.equal(jogo.status, "PASS");
  for (const nivel of NIVEIS) {
    assert.equal(jogo.niveis[nivel].length, 15, nivel);
    for (const fase of jogo.niveis[nivel]) assert.equal(fase.variantes.length, 2, `${nivel} fase ${fase.fase}`);
  }
});

// PILOTO-01, ticket 14c (PIL-P03-09..11; GOV-JOG-19-13, opção 1): Memória com níveis próprios e sombras.
test("Memória passa a régua estrita nos 4 níveis × 15 fases × 2 variantes, sem pendência de desafio, com o Fácil intacto", () => {
  const { migrados, pendencias } = lerJson("./regua-niveis-migrados.json");
  assert.ok(migrados.includes("memoria"));
  assert.ok(!pendencias.some((p) => p.jogo === "memoria"), "os 2 ids de platô do 14c saíram");
  assert.deepEqual(real.achados.filter((a) => a.jogo === "memoria").map((a) => a.id), []);
  const jogo = real.jogos.find((j) => j.id === "memoria");
  assert.equal(jogo.status, "PASS");
  for (const nivel of NIVEIS) {
    assert.equal(jogo.niveis[nivel].length, 15, nivel);
    for (const fase of jogo.niveis[nivel]) {
      assert.equal(fase.variantes.length, 2, `${nivel} fase ${fase.fase}`);
      assert.ok(fase.metricas.pares <= 10, `${nivel} fase ${fase.fase}: no máximo 10 pares (20 cartas)`);
    }
  }
  // Fácil aceito: sem sombra, mesma curva de pares e semelhança.
  assert.deepEqual(jogo.niveis.facil.map((f) => [f.metricas.pares, f.metricas.semelhanca, f.metricas.sombras]),
    [[2, 0, 0], [3, 0, 0], [3, 1, 0], [4, 1, 0], [4, 2, 0], [5, 2, 0], [5, 3, 0], [6, 3, 0], [6, 4, 0], [7, 4, 0], [7, 5, 0], [8, 5, 0], [8, 6, 0], [9, 6, 0], [10, 7, 0]]);
  // Níveis de cima: piso pela semelhança, sombras crescem sem oscilar e nunca cobrem todos os pares.
  for (const nivel of ["medio", "dificil", "expert"]) {
    const fases = jogo.niveis[nivel];
    assert.equal(fases[0].metricas.semelhanca, REGUA_DESAFIO.memoria.marcos[nivel][0], `${nivel}: piso da fase 1`);
    fases.slice(1).forEach((f, i) => assert.ok(f.metricas.sombras >= fases[i].metricas.sombras, `${nivel} fase ${f.fase}: sombras não caem`));
    assert.ok(fases.every((f) => f.metricas.sombras < f.metricas.pares), `${nivel}: sempre há par de figuras iguais`);
    assert.ok(fases[14].metricas.sombras >= 8, `${nivel}: a fase 15 chega a 8 ou mais sombras`);
  }
});

test("Memória: dados congelados do catálogo são a saída do gerador", () => {
  const atual = readFileSync(new URL("../prisma/catalogo-jogos-memoria-niveis-dados.mjs", import.meta.url), "utf8").replace(/\r\n/g, "\n");
  assert.equal(atual, serializarDadosMemoria(gerarConjuntosMemoria()));
});

test("Memória: o motor real monta e resolve todas as variantes dos 4 níveis (uma sombra por par de sombra)", () => {
  const { montarConteudoMotor } = fonteApi("desenvolvimento/jogos/motores-jogos");
  const memoria = jogosAtivos.find((j) => j.id === "memoria");
  let variantes = 0;
  for (const nivel of NIVEIS) {
    for (const fase of memoria.fases) {
      const config = configDoNivel(fase.configuracao, nivel);
      config.conjuntos.forEach((conjunto, indice) => {
        let sorteios = 0;
        const { tipo, cartas } = montarConteudoMotor("memoria", config, (limite) => (sorteios++ === 0 ? indice : limite - 1));
        assert.equal(tipo, "memoria");
        assert.equal(cartas.length, conjunto.length * 2, `${nivel} fase ${fase.numero} variante ${indice + 1}`);
        // Resolver pelo id: cada par fecha com exatamente duas cartas; par de sombra tem uma face objeto e uma sombra.
        for (const par of conjunto) {
          const doPar = cartas.filter((c) => c.id === par.id);
          assert.equal(doPar.length, 2, `${nivel} f${fase.numero} ${par.id}`);
          if (par.faces) assert.deepEqual(doPar.map((c) => c.face).sort(), ["objeto", "sombra"]);
          else assert.ok(doPar.every((c) => c.face === undefined && c.nome === par.nome));
        }
        variantes += 1;
      });
    }
  }
  assert.equal(variantes, 4 * 15 * 2);
});

// PILOTO-01, ticket 14d (PIL-P03-09..11): Caminhos e labirintos e Entrega no jardim com níveis próprios.
const LABIRINTOS = ["labirinto", "entrega-jardim"];
/** Entregas por fase nos quatro níveis: as que o objetivo da fase anuncia ("Passe pelos 2 pontos..."). */
const ENTREGAS_POR_FASE = [1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4];

test("Labirinto e Entrega passam a régua estrita nos 4 níveis × 15 fases × 2 variantes, sem pendência, com o Fácil intacto", () => {
  const { migrados, pendencias } = lerJson("./regua-niveis-migrados.json");
  for (const id of LABIRINTOS) {
    assert.ok(migrados.includes(id), id);
    assert.ok(!pendencias.some((p) => p.jogo === id), `${id}: os 4 ids de platô do 14d saíram`);
    assert.deepEqual(real.achados.filter((a) => a.jogo === id).map((a) => a.id), [], id);
    const { niveis, status } = real.jogos.find((j) => j.id === id);
    assert.equal(status, "PASS", id);
    // Uma decisão a mais por fase, do começo ao fim: sem cópia deslocada e sem teto.
    const decisoes = Object.fromEntries(NIVEIS.map((n) => [n, niveis[n].map((f) => f.metricas.decisoes)]));
    const de = (inicio) => Array.from({ length: 15 }, (_, i) => inicio + i);
    assert.deepEqual(decisoes, { facil: de(1), medio: de(4), dificil: de(7), expert: de(9) }, id);
    for (const nivel of NIVEIS) {
      assert.ok(niveis[nivel].every((f) => f.variantes.length === 2), `${id} ${nivel}: duas variantes`);
    }
  }
});

test("Labirinto e Entrega: mapas cabem em 320 px, não passam das casas da cópia deslocada e mantêm as entregas do objetivo", () => {
  const casas = (mapa) => mapa.join("").replaceAll("#", "").length;
  for (const id of LABIRINTOS) {
    const { fases } = realDe(id);
    const doFacil = fases.map((f) => Math.max(...configDoNivel(f.configuracao, "facil").mapas.map(casas)));
    // Tempo-base é um por fase: mapa maior que o da antiga cópia deslocada criaria pressão de tempo nova.
    for (const [nivel, deslocamento] of Object.entries({ medio: 5, dificil: 8, expert: 10 })) {
      fases.forEach((fase, i) => {
        for (const mapa of configDoNivel(fase.configuracao, nivel).mapas) {
          const onde = `${id} ${nivel} fase ${fase.numero}`;
          assert.ok(mapa[0].length <= 15 && mapa.length <= 23, onde);
          assert.ok(casas(mapa) <= doFacil[Math.min(i + deslocamento, 14)], `${onde}: casas`);
          assert.equal([...mapa.join("")].filter((c) => c === "P").length, id === "labirinto" ? 0 : ENTREGAS_POR_FASE[i], onde);
        }
      });
    }
  }
});

test("Labirinto e Entrega: sem pressão de tempo nova — cada passo tem a folga da cópia deslocada ou ao menos 2 segundos", () => {
  // Maior percurso da fase: é a variante em que o tempo-base (um por fase) fica mais curto.
  const passos = (config) => Math.max(...avaliarConfiguracao("labirinto", config).avaliacoes.map((a) => a.metricas.passos));
  for (const id of LABIRINTOS) {
    const jogo = realDe(id);
    const doFacil = jogo.fases.map((f) => passos(configDoNivel(f.configuracao, "facil")));
    for (const [nivel, deslocamento] of Object.entries({ medio: 5, dificil: 8, expert: 10 })) {
      jogo.fases.forEach((fase, i) => {
        const agora = passos(configDoNivel(fase.configuracao, nivel));
        const folga = tempoBaseDaFase(jogo, fase) / agora;
        assert.ok(agora <= doFacil[Math.min(i + deslocamento, 14)] || folga >= 2, `${id} ${nivel} fase ${fase.numero}: ${agora} passos, ${folga.toFixed(1)} s por passo`);
      });
    }
  }
});

test("Labirinto: ao menos metade das decisões tem caminho falso de 4 casas ou mais, que não se descarta de relance", () => {
  const { fases } = realDe("labirinto");
  for (const nivel of NIVEIS.slice(1)) for (const fase of fases) for (const mapa of configDoNivel(fase.configuracao, nivel).mapas) {
    const abertas = (l, c) => [[l - 1, c], [l + 1, c], [l, c - 1], [l, c + 1]].filter(([a, b]) => (mapa[a]?.[b] ?? "#") !== "#");
    const linhaInicio = mapa.findIndex((linha) => linha.includes("I"));
    // Percorre o labirinto (sem voltas) a partir do início: `falsos` são as casas até o fundo de cada saída que não leva à chegada.
    const andar = ([l, c], de) => {
      const saidas = abertas(l, c).filter((v) => String(v) !== String(de)).map((v) => andar(v, [l, c]));
      const certa = saidas.find((s) => s.chega);
      const falsos = saidas.filter((s) => s !== certa).map((s) => s.fundo);
      const chega = mapa[l][c] === "F" || Boolean(certa);
      return { chega, fundo: 1 + Math.max(0, ...saidas.map((s) => s.fundo)), decisoes: [...(certa && falsos.length ? [Math.max(...falsos)] : []), ...(certa?.decisoes ?? [])] };
    };
    const { decisoes } = andar([linhaInicio, mapa[linhaInicio].indexOf("I")], null);
    assert.ok(decisoes.filter((fundo) => fundo >= 4).length * 2 >= decisoes.length, `${nivel} fase ${fase.numero}: ${decisoes}`);
    assert.ok(decisoes.length >= 4, `${nivel} fase ${fase.numero}`);
  }
});

test("Labirinto e Entrega: nenhum desenho de paredes se repete entre fases, níveis e títulos, nem espelhado", () => {
  const vistos = new Map();
  const repetidos = [];
  for (const id of LABIRINTOS) for (const nivel of NIVEIS) for (const fase of realDe(id).fases) {
    configDoNivel(fase.configuracao, nivel).mapas.forEach((mapa, v) => {
      const chave = chaveParedes(mapa);
      const onde = `${id} ${nivel} f${fase.numero} v${v + 1}`;
      if (vistos.has(chave) && nivel !== "facil") repetidos.push(`${onde} = ${vistos.get(chave)}`);
      vistos.set(chave, onde);
    });
  }
  assert.deepEqual(repetidos, []);
  // A chave reconhece o mesmo desenho espelhado e com outros marcos.
  assert.equal(chaveParedes(["#####", "#I.F#", "#.###", "#####"]), chaveParedes(["#####", "###P#", "#F.I#", "#####"]));
});

test("Labirinto e Entrega: dados congelados do catálogo são a saída do gerador", () => {
  const atual = readFileSync(new URL("../prisma/catalogo-jogos-labirintos-niveis-dados.mjs", import.meta.url), "utf8").replace(/\r\n/g, "\n");
  assert.equal(atual, serializarDadosLabirintos(gerarMapasLabirintos()));
});

// PILOTO-01, ticket 14e (PIL-P03-09..11): Forme a palavra e Do menor ao maior com níveis próprios.
const ORDENACAO = ["forme-palavra", "menor-maior"];
const conjuntosDe = (fase, nivel) => configDoNivel(fase.configuracao, nivel).conjuntos;

test("Forme a palavra e Do menor ao maior passam a régua estrita nos 4 níveis × 15 fases × 2 variantes, sem pendência, com o Fácil intacto", () => {
  const { migrados, pendencias } = lerJson("./regua-niveis-migrados.json");
  const esperado = {
    "forme-palavra": {
      facil: [2, 3, 3, 4, 4, 4, 5, 5, 5, 6, 6, 6, 7, 7, 8],
      medio: [3, 3, 4, 4, 5, 5, 6, 6, 6, 6, 7, 7, 8, 8, 8],
      dificil: [4, 4, 5, 5, 6, 6, 7, 7, 7, 8, 8, 8, 8, 9, 9],
      expert: [5, 5, 6, 6, 7, 7, 8, 8, 8, 9, 9, 9, 10, 10, 10],
    },
    "menor-maior": {
      facil: [2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9],
      medio: [3, 3, 4, 4, 5, 5, 5, 6, 6, 6, 7, 7, 8, 8, 8],
      dificil: [4, 4, 5, 5, 6, 6, 6, 7, 7, 8, 8, 8, 9, 9, 9],
      expert: [6, 6, 7, 7, 8, 8, 8, 9, 9, 9, 9, 10, 10, 10, 10],
    },
  };
  for (const id of ORDENACAO) {
    assert.ok(migrados.includes(id), id);
    assert.ok(!pendencias.some((p) => p.jogo === id), `${id}: os ids de marco e platô do 14e saíram`);
    assert.deepEqual(real.achados.filter((a) => a.jogo === id).map((a) => a.id), [], id);
    const { niveis, status } = real.jogos.find((j) => j.id === id);
    assert.equal(status, "PASS", id);
    assert.deepEqual(Object.fromEntries(NIVEIS.map((n) => [n, niveis[n].map((f) => f.metricas.candidatos)])), esperado[id], id);
    for (const nivel of NIVEIS) assert.ok(niveis[nivel].every((f) => f.variantes.length === 2), `${id} ${nivel}: duas variantes`);
  }
});

test("Forme a palavra e Do menor ao maior: sem pressão de tempo nova — nunca mais peças a colocar que na cópia deslocada", () => {
  for (const id of ORDENACAO) {
    const { fases } = realDe(id);
    const doFacil = fases.map((f) => conjuntosDe(f, "facil")[0].cenas.length);
    for (const [nivel, deslocamento] of Object.entries({ medio: 5, dificil: 8, expert: 10 })) {
      fases.forEach((fase, i) => {
        for (const { cenas, intrusas = [] } of conjuntosDe(fase, nivel)) {
          assert.ok(cenas.length <= doFacil[Math.min(i + deslocamento, 14)], `${id} ${nivel} fase ${fase.numero}`);
          assert.ok(cenas.length + intrusas.length <= 12, `${id} ${nivel} fase ${fase.numero}: peças na mesa`);
        }
      });
    }
  }
});

test("Forme a palavra: 90 palavras novas, sem letra repetida, e toda letra que sobra se confunde com uma da palavra", () => {
  // Trocas de som ou de grafia em português, escritas aqui à parte do catálogo.
  const trocas = "BP BD TD FV BV MN CG CQ CS GJ GQ SZ SÇ SX ZX CÇ LR LU HX EI OU AÃ AÁ AÂ EÉ EÊ IÍ OÓ OÔ UÚ".split(" ");
  const confunde = (a, b) => trocas.includes(a + b) || trocas.includes(b + a);
  const { fases } = realDe("forme-palavra");
  const palavras = new Map();
  for (const nivel of NIVEIS) for (const fase of fases) for (const { enunciado, cenas, intrusas = [], dica } of conjuntosDe(fase, nivel)) {
    const palavra = cenas.map((c) => c.nome).join("");
    const onde = `${nivel} fase ${fase.numero} ${palavra}`;
    assert.equal(palavras.get(palavra), undefined, `${onde} repete`);
    palavras.set(palavra, onde);
    assert.equal(new Set(palavra).size, palavra.length, onde);
    if (nivel === "facil") continue;
    assert.match(enunciado, /^Forme a palavra da figura \p{Extended_Pictographic}\uFE0F?$/u, onde);
    if (dica) assert.equal(dica, `A palavra começa com ${palavra[0]}.`, onde);
    for (const { nome, plausivel } of intrusas) {
      assert.ok(plausivel && !palavra.includes(nome) && [...palavra].some((l) => confunde(l, nome)), `${onde}: sobra ${nome}`);
    }
  }
  assert.equal(palavras.size, 120);
});

test("Do menor ao maior: o limite do pedido decide o que sobra, e a menor peça da mesa é sempre a que fica de fora", () => {
  const { fases } = realDe("menor-maior");
  for (const nivel of NIVEIS.slice(1)) for (const fase of fases) for (const { enunciado, cenas, intrusas = [] } of conjuntosDe(fase, nivel)) {
    const onde = `${nivel} fase ${fase.numero}`;
    const valores = cenas.map((c) => Number(c.nome));
    const fora = intrusas.map((c) => Number(c.nome));
    const limites = [...enunciado.matchAll(/\d+/g)].map((m) => Number(m[0]));
    if (intrusas.length === 0) {
      assert.equal(enunciado, "Coloque do menor para o maior.", onde);
      continue;
    }
    assert.match(enunciado, intrusas.length === 1 ? /^Do menor ao maior, só maiores que \d+\.$/ : /^Do menor ao maior, só entre \d+ e \d+\.$/, onde);
    const [menor, maior = Infinity] = limites;
    const cabe = (v) => v > menor && v < maior;
    assert.ok(valores.every(cabe) && !fora.some(cabe), onde);
    // Sem isso, ordenar tudo e parar quando os espaços acabam resolveria sem ler o limite.
    assert.ok(Math.min(...fora) < Math.min(...valores), `${onde}: ordenar sem ler o limite não resolve`);
    assert.ok(fora.every((v) => limites.some((l) => v !== l && Math.abs(v - l) < 10)), `${onde}: sobra perto do limite`);
    assert.ok(intrusas.every((c) => c.plausivel), onde);
  }
});

test("Do menor ao maior: além da quantidade, sobe o número de vizinhos que só se decidem nos dois últimos algarismos", () => {
  const { fases } = realDe("menor-maior");
  const vizinhos = ({ cenas }) => cenas.filter(({ nome }, i) => {
    const antes = cenas[i - 1]?.nome;
    const iguais = Math.max(1, nome.length - 2);
    return antes?.length === nome.length && antes.slice(0, iguais) === nome.slice(0, iguais);
  }).length;
  const esperado = {
    medio: [1, 1, 1, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5],
    dificil: [2, 2, 2, 2, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 6],
    expert: [3, 3, 4, 4, 4, 4, 5, 5, 5, 6, 6, 6, 6, 7, 7],
  };
  for (const [nivel, porFase] of Object.entries(esperado)) for (const v of [0, 1]) {
    assert.deepEqual(fases.map((f) => vizinhos(conjuntosDe(f, nivel)[v])), porFase, `${nivel} variante ${v + 1}`);
  }
});

test("Do menor ao maior: dados congelados do catálogo são a saída do gerador", () => {
  const atual = readFileSync(new URL("../prisma/catalogo-jogos-numeros-niveis-dados.mjs", import.meta.url), "utf8").replace(/\r\n/g, "\n");
  assert.equal(atual, serializarDadosNumeros(gerarNumerosNiveis()));
});

test("Forme a palavra e Do menor ao maior: título e objetivo da fase não contam peças, porque valem nos 4 níveis", () => {
  for (const id of ORDENACAO) {
    const { fases } = realDe(id);
    assert.equal(new Set(fases.map((f) => f.titulo)).size, 15, id);
    for (const { titulo, objetivo } of fases) assert.doesNotMatch(`${titulo} ${objetivo}`, /\d|\bsobras?\b|\bsobram?\b/, id);
  }
});

test("Forme a palavra e Do menor ao maior: o motor real monta e a ordem certa resolve todas as variantes dos 4 níveis", () => {
  const { montarConteudoMotor } = fonteApi("desenvolvimento/jogos/motores-jogos");
  let variantes = 0;
  for (const id of ORDENACAO) for (const fase of realDe(id).fases) for (const nivel of NIVEIS) {
    const config = configDoNivel(fase.configuracao, nivel);
    config.conjuntos.forEach((conjunto, v) => {
      let sorteios = 0;
      const conteudo = montarConteudoMotor("ordenacao", config, (limite) => (sorteios++ === 0 ? v : limite - 1));
      const onde = `${id} ${nivel} fase ${fase.numero} variante ${v + 1}`;
      const peca = new Map(conteudo.cenas.map((c) => [c.id, c.nome]));
      assert.equal(peca.size, conjunto.cenas.length + (conjunto.intrusas?.length ?? 0), onde);
      const resposta = conteudo.ordemCorreta.map((i) => peca.get(i));
      if (id === "menor-maior") {
        // Resolve só com o que a criança vê: lê o limite do pedido, separa e ordena.
        const [menor = -1, maior = Infinity] = [...conteudo.enunciado.matchAll(/\d+/g)].map((m) => Number(m[0]));
        assert.deepEqual(resposta.map(Number), [...peca.values()].map(Number).filter((n) => n > menor && n < maior).sort((a, b) => a - b), onde);
      } else {
        assert.equal(resposta.join(""), conjunto.cenas.map((c) => c.nome).join(""), onde);
      }
      assert.equal(conteudo.intrusas ?? 0, conjunto.intrusas?.length ?? 0, onde);
      assert.ok(!JSON.stringify(conteudo).includes("plausivel"), `${onde}: a partida não recebe a marca da sobra`);
      variantes += 1;
    });
  }
  assert.equal(variantes, 2 * 4 * 15 * 2);
});

// PILOTO-01, ticket 14f (PIL-P03-09..11): Sudoku de figuras com níveis próprios.
const sudokuDe = (fase, nivel) => configDoNivel(fase.configuracao, nivel);
const lerCasas = (linhas) => linhas.map((linha) => [...linha].map((x) => (x === "." ? 0 : Number(x))));
const vaziasDe = ({ inicial }) => inicial.join("").replaceAll(/[^.]/g, "").length;

test("Sudoku passa a régua estrita nos 4 níveis × 15 fases × 2 variantes, sem pendência", () => {
  const { migrados, pendencias } = lerJson("./regua-niveis-migrados.json");
  assert.ok(migrados.includes("sudoku-figuras"));
  assert.ok(!pendencias.some((p) => p.jogo === "sudoku-figuras"), "os ids do 14f saíram");
  assert.deepEqual(real.achados.filter((a) => a.jogo === "sudoku-figuras").map((a) => a.id), []);
  const { niveis, status } = real.jogos.find((j) => j.id === "sudoku-figuras");
  assert.equal(status, "PASS");
  assert.deepEqual(Object.fromEntries(NIVEIS.map((n) => [n, niveis[n].map((f) => f.metricas.deducoes)])), {
    facil: [1, 1, 2, 2, 2, 2, 2, 2, 3, 4, 4, 4, 6, 6, 6],
    medio: [2, 2, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 5, 6],
    dificil: [3, 3, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6, 6, 6],
    expert: [4, 4, 5, 5, 5, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7],
  });
  for (const nivel of NIVEIS) assert.ok(niveis[nivel].every((f) => f.variantes.length === 2), `${nivel}: duas variantes`);
});

test("Sudoku: sem pressão de tempo nova — nunca mais casas a completar que na cópia deslocada", () => {
  const { fases } = realDe("sudoku-figuras");
  const doFacil = fases.map((f) => Math.max(...sudokuDe(f, "facil").grades.map(vaziasDe)));
  for (const [nivel, deslocamento] of Object.entries({ medio: 5, dificil: 8, expert: 10 })) {
    fases.forEach((fase, i) => {
      for (const grade of sudokuDe(fase, nivel).grades) {
        assert.ok(vaziasDe(grade) <= doFacil[Math.min(i + deslocamento, 14)], `${nivel} fase ${fase.numero}`);
      }
    });
  }
});

test("Sudoku: nos níveis próprios ninguém precisa chutar, e procurar o único lugar da figura entra no Difícil e cresce no Expert", () => {
  const { fases } = realDe("sudoku-figuras");
  const esperado = {
    medio: Array(15).fill(0),
    dificil: [0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 2, 2, 2],
    expert: [0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3],
  };
  for (const [nivel, porFase] of Object.entries(esperado)) for (const v of [0, 1]) {
    const deducoes = fases.map((f) => deduzirSudoku(lerCasas(sudokuDe(f, nivel).grades[v].inicial), 6));
    assert.ok(deducoes.every((d) => !d.travou), `${nivel} variante ${v + 1}`);
    assert.deepEqual(deducoes.map((d) => d.unicoLugar), porFase, `${nivel} variante ${v + 1}`);
  }
});

test("Sudoku: nenhuma grade 6×6 é outra disfarçada por troca de figuras, linhas, colunas ou blocos", () => {
  const permutar = (itens) => (itens.length < 2 ? [itens] : itens.flatMap((x, i) => permutar(itens.toSpliced(i, 1)).map((resto) => [x, ...resto])));
  const ordens = (blocos) => permutar(blocos).flatMap((ordem) => ordem.reduce((feitas, bloco) => feitas.flatMap((f) => permutar(bloco).map((p) => [...f, ...p])), [[]]));
  const linhas = ordens([[0, 1], [2, 3], [4, 5]]);
  const colunas = ordens([[0, 1, 2], [3, 4, 5]]);
  // Menor leitura entre as equivalentes: figuras renomeadas pela ordem em que aparecem, casa vazia em minúscula.
  const canonica = ({ inicial, solucao }) => {
    let menor = null;
    for (const ls of linhas) for (const cs of colunas) {
      const nomes = new Map();
      let leitura = "";
      for (const l of ls) for (const c of cs) {
        const v = solucao[l][c];
        if (!nomes.has(v)) nomes.set(v, nomes.size);
        leitura += (inicial[l][c] === "." ? "abcdef" : "ABCDEF")[nomes.get(v)];
      }
      if (menor === null || leitura < menor) menor = leitura;
    }
    return menor;
  };
  const vistas = new Map();
  const solucoes = new Map();
  for (const nivel of NIVEIS) for (const fase of realDe("sudoku-figuras").fases) {
    const { tamanho, grades } = sudokuDe(fase, nivel);
    if (tamanho !== 6) continue;
    grades.forEach((grade, v) => {
      const onde = `${nivel} fase ${fase.numero} variante ${v + 1}`;
      const chave = canonica(grade);
      assert.equal(vistas.get(chave), undefined, `${onde} repete`);
      vistas.set(chave, onde);
      const solucao = grade.solucao.join("");
      assert.equal(solucoes.get(solucao), undefined, `${onde} repete a solução`);
      solucoes.set(solucao, onde);
    });
  }
  assert.equal(vistas.size, (10 + 45) * 2);
});

test("Sudoku: na mesma fase, cada nível mostra um conjunto de figuras diferente", () => {
  for (const fase of realDe("sudoku-figuras").fases) {
    const conjuntos = NIVEIS.map((n) => sudokuDe(fase, n).simbolos.map((s) => s.simbolo).join(""));
    assert.equal(new Set(conjuntos).size, 4, `fase ${fase.numero}`);
  }
});

test("Sudoku: dados congelados do catálogo são a saída do gerador", () => {
  const atual = readFileSync(new URL("../prisma/catalogo-jogos-sudoku-niveis-dados.mjs", import.meta.url), "utf8").replace(/\r\n/g, "\n");
  assert.equal(atual, serializarDadosSudoku(gerarGradesSudoku()));
});

test("Sudoku: título e objetivo da fase não contam casas nem tamanho, porque valem nos 4 níveis", () => {
  for (const { titulo, objetivo } of realDe("sudoku-figuras").fases) assert.doesNotMatch(`${titulo} ${objetivo}`, /\d/);
});

test("Sudoku: o motor real monta e as regras da grade, sem ver a solução, resolvem todas as variantes dos 4 níveis", () => {
  const { montarConteudoMotor } = fonteApi("desenvolvimento/jogos/motores-jogos");
  let variantes = 0;
  for (const fase of realDe("sudoku-figuras").fases) for (const nivel of NIVEIS) {
    const config = sudokuDe(fase, nivel);
    config.grades.forEach((_, v) => {
      const { tamanho: n, caixa, inicial, solucao, simbolos } = montarConteudoMotor("sudoku", config, () => v);
      const onde = `${nivel} fase ${fase.numero} variante ${v + 1}`;
      assert.equal(simbolos.length, n, onde);
      const cabe = (g, l, c, x) => g.every((linha, i) => linha.every((y, j) => y !== x
        || !(i === l || j === c || (Math.floor(i / caixa.linhas) === Math.floor(l / caixa.linhas) && Math.floor(j / caixa.colunas) === Math.floor(c / caixa.colunas)))));
      const achadas = [];
      const resolver = (g) => {
        const l = g.findIndex((linha) => linha.includes(0));
        if (l < 0) return achadas.push(g.map((linha) => [...linha]));
        const c = g[l].indexOf(0);
        for (let x = 1; x <= n; x += 1) if (cabe(g, l, c, x)) resolver(g.with(l, g[l].with(c, x)));
      };
      resolver(inicial);
      assert.deepEqual(achadas, [solucao], onde);
      variantes += 1;
    });
  }
  assert.equal(variantes, 4 * 15 * 2);
});

// PILOTO-01, ticket 14g (PIL-P03-09..11): Letra inicial com níveis próprios.
const letrasDe = (fase, nivel) => configDoNivel(fase.configuracao, nivel).conjuntos;
const cadaLetra = (conferir, niveis = NIVEIS) => {
  for (const nivel of niveis) for (const fase of realDe("letra-inicial").fases) {
    letrasDe(fase, nivel).forEach((conjunto, v) => conferir(conjunto, { nivel, fase, v, onde: `${nivel} fase ${fase.numero} variante ${v + 1} (${conjunto.inicio})` }));
  }
};

test("Letra inicial passa a régua estrita nos 4 níveis × 15 fases × 2 variantes, sem pendência", () => {
  const { migrados, pendencias } = lerJson("./regua-niveis-migrados.json");
  assert.ok(migrados.includes("letra-inicial"));
  assert.ok(!pendencias.some((p) => p.jogo === "letra-inicial"), "os ids do 14g saíram");
  assert.deepEqual(real.achados.filter((a) => a.jogo === "letra-inicial").map((a) => a.id), []);
  const { niveis, status } = real.jogos.find((j) => j.id === "letra-inicial");
  assert.equal(status, "PASS");
  const curva = (nome) => Object.fromEntries(NIVEIS.slice(1).map((n) => [n, niveis[n].map((f) => f.metricas[nome])]));
  assert.deepEqual(curva("parecidas"), {
    medio: [2, 3, 3, 4, 5, 5, 6, 6, 7, 7, 7, 7, 7, 7, 7],
    dificil: [4, 4, 5, 5, 6, 6, 7, 7, 7, 7, 7, 7, 7, 7, 7],
    expert: [6, 6, 6, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7],
  });
  assert.deepEqual(curva("semelhanca"), {
    medio: [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 3, 4, 5, 6],
    dificil: [0, 0, 0, 0, 0, 0, 0, 1, 2, 3, 4, 5, 6, 7, 8],
    expert: [0, 1, 1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  });
  for (const nivel of NIVEIS) assert.ok(niveis[nivel].every((f) => f.variantes.length === 2), `${nivel}: duas variantes`);
});

test("Letra inicial: o nível sobe o que é preciso ouvir — letra vizinha, sílaba de duas letras, sílaba de três", () => {
  const letras = { medio: (n) => (n < 9 ? 1 : 2), dificil: () => 2, expert: () => 3 };
  const silabas = new Map(LEXICO.map((p) => [p.nome, p.silaba]));
  cadaLetra(({ inicio, opcoes, resposta }, { nivel, fase, onde }) => {
    assert.equal(inicio.length, letras[nivel](fase.numero), onde);
    const certa = opcoes.find((o) => o.id === resposta);
    // O cartaz mostra uma sílaba inteira da palavra, escrita como na palavra, e nunca a palavra toda.
    if (inicio.length > 1) assert.equal(silabas.get(certa.nome), inicio, onde);
    assert.ok(certa.nome.toUpperCase().startsWith(inicio) && certa.nome.length > inicio.length, onde);
    if (nivel !== "expert") return;
    const quaseIguais = opcoes.filter((o) => o !== certa && semAcento(o.nome).startsWith(inicio.slice(0, 2)));
    assert.ok(quaseIguais.length >= 2, `${onde}: só a terceira letra separa ao menos duas figuras`);
  }, NIVEIS.slice(1));
});

test("Letra inicial: nenhum pedido se repete no jogo, nenhuma resposta se repete no nível e toda dica tem exemplo fora da mesa", () => {
  const pedidos = new Map();
  const respostas = new Set();
  cadaLetra(({ inicio, enunciado, dica, ocultarNomes, opcoes, resposta }, { nivel, onde }) => {
    const pedido = `${inicio}:${resposta}`;
    assert.equal(pedidos.get(pedido), undefined, `${onde} repete o pedido`);
    pedidos.set(pedido, onde);
    if (nivel === "facil") return;
    assert.ok(!respostas.has(`${nivel}:${resposta}`), `${onde} repete a resposta no nível`);
    respostas.add(`${nivel}:${resposta}`);
    assert.equal(enunciado, `Qual figura começa com ${inicio}?`, onde);
    assert.equal(ocultarNomes, true, onde);
    const [exemplo] = [...dica.matchAll(/“([^”]+)”/g)].map((m) => semAcento(m[1])).slice(-1);
    assert.ok(exemplo.startsWith(inicio) && exemplo.length > inicio.length, `${onde}: exemplo ${exemplo}`);
    assert.ok(!LEXICO.some((p) => [p.nome, ...p.outros].some((n) => semAcento(n) === exemplo)), `${onde}: o exemplo é figura do jogo`);
  });
  assert.equal(pedidos.size, 120);
});

test("Letra inicial: figura de outro nome possível não vira segunda resposta, e som igual com letra diferente fica fora", () => {
  const palavras = new Map(LEXICO.map((p) => [p.nome, p]));
  assert.equal(palavras.size, LEXICO.length);
  assert.equal(new Set(LEXICO.map((p) => p.simbolo)).size, LEXICO.length, "uma figura, um nome");
  for (const { nome, silaba } of LEXICO) {
    assert.ok(semAcento(nome).startsWith(silaba), nome);
    assert.doesNotMatch(semAcento(nome), /^(C[EIH]|G[EI]|Q|K|H|X|J|Z)/, `${nome}: C e G brandos, CH e letras de mesmo som`);
  }
  // A mesma figura tem o mesmo nome em todo o jogo, também no Fácil aceito.
  const nomes = new Map();
  cadaLetra(({ inicio, opcoes, resposta }, { nivel, onde }) => {
    for (const { id, nome, simbolo } of opcoes) {
      assert.equal(nomes.get(simbolo) ?? nome, nome, `${onde}: ${simbolo} com dois nomes`);
      nomes.set(simbolo, nome);
      if (nivel === "facil" || id === resposta) continue;
      assert.ok(!palavras.get(nome).outros.some((outro) => semAcento(outro).startsWith(inicio)), `${onde}: ${nome} também serve`);
    }
  });
});

test("Letra inicial: sem pressão de tempo nova — nunca mais figuras que na antiga cópia deslocada", () => {
  const { fases } = realDe("letra-inicial");
  const doFacil = fases.map((f) => Math.max(...letrasDe(f, "facil").map((c) => c.opcoes.length)));
  const deslocamentos = { medio: 5, dificil: 8, expert: 10 };
  cadaLetra(({ opcoes }, { nivel, fase, onde }) => {
    assert.ok(opcoes.length <= doFacil[Math.min(fase.numero - 1 + deslocamentos[nivel], 14)], onde);
  }, NIVEIS.slice(1));
});

test("Letra inicial: dados congelados do catálogo são a saída do gerador", () => {
  const atual = readFileSync(new URL("../prisma/catalogo-jogos-letra-niveis-dados.mjs", import.meta.url), "utf8").replace(/\r\n/g, "\n");
  assert.equal(atual, serializarDadosLetra(gerarConjuntosLetra()));
});

test("Letra inicial: título e objetivo da fase não contam figuras nem prometem só letra ou só sílaba, porque valem nos 4 níveis", () => {
  const { fases } = realDe("letra-inicial");
  assert.equal(new Set(fases.map((f) => f.titulo)).size, 15);
  for (const { titulo, objetivo } of fases) {
    assert.doesNotMatch(`${titulo} ${objetivo}`, /\d/);
    assert.match(objetivo, /letra ou a sílaba/);
  }
});

test("Letra inicial: o motor real monta e só uma figura começa com o que o cartaz pede, em todas as variantes dos 4 níveis", () => {
  const { montarConteudoMotor } = fonteApi("desenvolvimento/jogos/motores-jogos");
  let variantes = 0;
  cadaLetra((conjunto, { nivel, fase, v, onde }) => {
    let sorteios = 0;
    const conteudo = montarConteudoMotor("escolha", configDoNivel(fase.configuracao, nivel), (limite) => (sorteios++ === 0 ? v : limite - 1));
    // Resolve só com o que a criança vê e fala: o começo do cartaz e o nome de cada figura.
    const servem = conteudo.opcoes.filter((o) => semAcento(o.nome).startsWith(conteudo.inicio));
    assert.deepEqual(servem.map((o) => o.id), [conteudo.resposta], onde);
    assert.equal(conteudo.resposta, conjunto.resposta, onde);
    assert.equal(conteudo.opcoes.length, conjunto.opcoes.length, onde);
    variantes += 1;
  });
  assert.equal(variantes, 4 * 15 * 2);
});

// PILOTO-01, ticket 14h (PIL-P03-09..11, GOV-JOG-19-07): Jardim dos Cristais com níveis próprios e medidor de decisões.
const simCristais = fonteWeb("componentes/desenvolvimento/jogos/cristais/simulacao-cristais");
const { compararTrocas, medirCristais, rendimentosVisiveis } = fonteWeb("componentes/desenvolvimento/jogos/cristais/medidor-cristais");
const cristaisDe = (fase, nivel) => configDoNivel(fase.configuracao, nivel);
const cadaCristais = (conferir, niveis = NIVEIS) => {
  for (const nivel of niveis) realDe("jardim-cristais").fases.forEach((fase, i) => {
    const { cenarios: lista, ...config } = cristaisDe(fase, nivel);
    lista.forEach((cenario, v) => conferir({ ...config, ...cenario }, { nivel, i, v, fase, onde: `${nivel} fase ${fase.numero} variante ${v + 1}` }));
  });
};

test("Jardim dos Cristais passa a régua estrita nos 4 níveis × 15 fases × 2 variantes, sem pendência", () => {
  const { migrados, pendencias } = lerJson("./regua-niveis-migrados.json");
  assert.ok(migrados.includes("jardim-cristais"));
  assert.ok(!pendencias.some((p) => p.jogo === "jardim-cristais"), "a lacuna do 14h saiu");
  assert.deepEqual(real.achados.filter((a) => a.jogo === "jardim-cristais").map((a) => a.id), []);
  const { niveis, status } = real.jogos.find((j) => j.id === "jardim-cristais");
  assert.equal(status, "PASS");
  assert.deepEqual(Object.fromEntries(NIVEIS.map((n) => [n, niveis[n].map((f) => f.metricas.antecipacoes)])), {
    facil: [0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2],
    medio: [1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3],
    dificil: [2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4],
    expert: [3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4],
  });
});

test("Jardim dos Cristais: o Fácil mantém grade, tipos e metas da especificação (CRI-03)", () => {
  const { fases } = realDe("jardim-cristais");
  assert.deepEqual(fases.map((f) => cristaisDe(f, "facil").meta), [6, 9, 10, 11, 12, 12, 14, 15, 16, 18, 18, 20, 21, 23, 24]);
  fases.forEach((fase, i) => {
    const { tamanho, tipos } = cristaisDe(fase, "facil");
    assert.deepEqual([tamanho, tipos], [[5, 4], [6, 5], [6, 6]][Math.floor(i / 5)], `fase ${fase.numero}`);
  });
});

test("Jardim dos Cristais: cada tabuleiro congelado tem as medidas da matriz do gerador", () => {
  const atual = readFileSync(new URL("../prisma/catalogo-jogos-cristais-niveis-dados.mjs", import.meta.url), "utf8").replace(/\r\n/g, "\n");
  assert.equal(atual, serializarDadosCristais(CRISTAIS_NIVEIS));
  cadaCristais((fase, { nivel, i, onde }) => {
    const medida = medirCristais(fase);
    const [meta, tipos, antecipacoes, decisoes, iscas] = MATRIZ_CRISTAIS[nivel][i];
    assert.deepEqual([fase.meta, fase.tipos, medida.antecipacoes, medida.decisoes], [meta, tipos, antecipacoes, decisoes], onde);
    if (iscas) assert.ok([iscas, iscas + 1].includes(medida.iscas), onde);
  }, NIVEIS.slice(1));
});

test("Jardim dos Cristais: sem pressão de tempo nova — meta nunca acima da cópia deslocada e ao menos 10 s por jogada", () => {
  const jogo = realDe("jardim-cristais");
  const doFacil = jogo.fases.map((f) => cristaisDe(f, "facil").meta);
  cadaCristais((fase, { nivel, i, fase: daTrilha, onde }) => {
    const deslocamento = { medio: 5, dificil: 8, expert: 10 }[nivel];
    assert.ok(fase.meta <= doFacil[Math.min(i + deslocamento, 14)], onde);
    assert.ok(tempoBaseDaFase(jogo, daTrilha) / medirCristais(fase).jogadas >= 10, onde);
  }, NIVEIS.slice(1));
});

test("Jardim dos Cristais: título e objetivo da fase não contam cristais nem cores, porque valem nos 4 níveis", () => {
  for (const { titulo, objetivo } of realDe("jardim-cristais").fases) assert.doesNotMatch(`${titulo} ${objetivo}`, /\d|cinco/i);
});

test("Jardim dos Cristais: o motor real monta e a melhor troca à vista, jogada na simulação, conclui todas as variantes", () => {
  const { montarConteudoMotor } = fonteApi("desenvolvimento/jogos/motores-jogos");
  let variantes = 0;
  cadaCristais((esperada, { nivel, v, fase: daTrilha, onde }) => {
    const { tipo, ...fase } = montarConteudoMotor("cristais", cristaisDe(daTrilha, nivel), () => v);
    assert.equal(tipo, "cristais");
    assert.deepEqual(fase, esperada, onde);
    let estado = simCristais.criarPartidaCristais(fase);
    for (let jogada = 0; jogada < 30 && estado.situacao !== "concluida"; jogada += 1) {
      estado = simCristais.jogarTroca(estado, fase, ...compararTrocas(estado.celulas, fase.meta - estado.coletados).melhores[0]);
    }
    assert.equal(estado.situacao, "concluida", onde);
    assert.ok(simCristais.percursoAteMeta(fase), `${onde}: seguir sempre a dica também chega`);
    variantes += 1;
  });
  assert.equal(variantes, 4 * 15 * 2);
});

test("Jardim dos Cristais: quem só olha a combinação imediata gasta mais jogadas que quem prevê a queda, em todo nível", () => {
  for (const nivel of NIVEIS) {
    let [semPrever, prevendo] = [0, 0];
    cadaCristais((fase) => {
      prevendo += medirCristais(fase).jogadas;
      let estado = simCristais.criarPartidaCristais(fase);
      for (; estado.situacao !== "concluida"; semPrever += 1) {
        const { par } = rendimentosVisiveis(estado.celulas).reduce((a, b) => (b.imediato > a.imediato ? b : a));
        estado = simCristais.jogarTroca(estado, fase, ...par);
      }
    }, [nivel]);
    assert.ok(semPrever > prevendo, `${nivel}: ${semPrever} sem prever, ${prevendo} prevendo`);
  }
});

// PILOTO-01, ticket 14i (PIL-P03-09..11): Orquestra do Bosque com melodias próprias por nível.
const orquestraDe = (fase, nivel) => configDoNivel(fase.configuracao, nivel).cenarios;
const cadaOrquestra = (conferir, niveis = NIVEIS) => {
  for (const nivel of niveis) realDe("orquestra-bosque").fases.forEach((fase, i) =>
    orquestraDe(fase, nivel).forEach((sequencias, v) => conferir(sequencias, { nivel, i, v, fase, onde: `${nivel} fase ${fase.numero} variante ${v + 1}` })));
};
const toquesDe = (sequencias) => sequencias.join("").length;

test("Orquestra do Bosque passa a régua estrita nos 4 níveis × 15 fases × 2 variantes, sem pendência", () => {
  const { migrados, pendencias } = lerJson("./regua-niveis-migrados.json");
  assert.ok(migrados.includes("orquestra-bosque"));
  assert.ok(!pendencias.some((p) => p.jogo === "orquestra-bosque"), "os ids do 14i saíram");
  assert.deepEqual(real.achados.filter((a) => a.jogo === "orquestra-bosque").map((a) => a.id), []);
  const { niveis, status } = real.jogos.find((j) => j.id === "orquestra-bosque");
  assert.equal(status, "PASS");
  const curva = (nome) => Object.fromEntries(NIVEIS.map((n) => [n, niveis[n].map((f) => f.metricas[nome])]));
  assert.deepEqual(curva("span"), {
    facil: [3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 5, 6, 6, 6, 6],
    medio: [4, 4, 5, 5, 5, 5, 5, 6, 6, 6, 6, 6, 6, 7, 7],
    dificil: [5, 5, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7],
    expert: [6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 7, 7, 7],
  });
  const { facil: _facil, ...ecosDeCima } = curva("ecos");
  assert.deepEqual(ecosDeCima, {
    medio: [0, 0, 0, 1, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6],
    dificil: [1, 1, 1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6, 7, 8],
    expert: [1, 1, 2, 2, 2, 3, 3, 4, 5, 6, 7, 8, 8, 9, 10],
  });
  for (const nivel of NIVEIS) assert.ok(niveis[nivel].every((f) => f.variantes.length === 2), `${nivel}: duas variantes`);
});

test("Orquestra do Bosque: o Fácil mantém os comprimentos que já tinha e as referências da especificação (ORQ-03)", () => {
  const { fases } = realDe("orquestra-bosque");
  assert.deepEqual(fases.map((f) => orquestraDe(f, "facil")[0].map((s) => s.length).join("/")), [
    "2/2/3", "2/3/3", "2/3/4", "3/3/4", "3/4/4", "3/4/4", "3/4/5", "3/4/5", "3/4/5", "4/4/5", "4/5/5", "4/5/6", "4/5/6", "5/6/6", "5/6/7",
  ]);
  assert.deepEqual([3, 8, 13].map((n) => orquestraDe(fases[n - 1], "facil")[0].join("/")), ["SO/CSR/OCSR", "COR/SCOR/OSRCO", "ROCS/CRSRO/SCOSRC"]);
});

test("Orquestra do Bosque: nenhuma rodada dos níveis próprios se repete no jogo nem está contida em outra da mesma fase", () => {
  const vistas = new Map();
  cadaOrquestra((sequencias, { onde }) => sequencias.forEach((s) => vistas.set(s, onde)), ["facil"]);
  cadaOrquestra((sequencias, { onde }) => {
    for (const s of sequencias) {
      assert.ok(!vistas.has(s), `${onde}: ${s} já está em ${vistas.get(s)}`);
      vistas.set(s, onde);
      assert.ok(!sequencias.some((outra) => outra !== s && outra.includes(s)), `${onde}: ${s} é pedaço de outra rodada`);
    }
  }, NIVEIS.slice(1));
});

test("Orquestra do Bosque: do Médio em diante são melodias dos seis músicos, sem escala corrida nem vaivém (HOM-08E-05)", () => {
  cadaOrquestra((sequencias, { onde }) => {
    assert.equal(new Set(sequencias.join("")).size, 6, onde);
    for (const s of sequencias) assert.ok(ehMelodia(s), `${onde}: ${s}`);
  }, NIVEIS.slice(1));
  assert.ok(ehMelodia("SCOR"));
  for (const [s, motivo] of [["SOCRT", "escala corrida"], ["SOSO", "vaivém"], ["SEOT", "saltos grandes"], ["TEETE", "motivo de duas notas"]]) assert.equal(ehMelodia(s), false, motivo);
});

test("Orquestra do Bosque: sem pressão de tempo nova — nunca mais toques que na antiga cópia deslocada e ao menos 3 s por toque", () => {
  // Toques da antiga cópia deslocada (antes do 14i), por nível e fase.
  const antes = {
    medio: [11, 12, 12, 12, 13, 14, 15, 15, 17, 18, 18, 18, 18, 18, 18],
    dificil: [12, 13, 14, 15, 15, 17, 18, 18, 18, 18, 18, 18, 18, 18, 18],
    expert: [14, 15, 15, 17, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18],
  };
  const APRESENTAR_S = 0.93; // sinal mais longo (movimento reduzido, 700 ms) e a pausa de 230 ms
  const jogo = realDe("orquestra-bosque");
  cadaOrquestra((sequencias, { nivel, i, fase, onde }) => {
    const toques = toquesDe(sequencias);
    assert.ok(toques <= antes[nivel][i], onde);
    assert.ok(tempoBaseDaFase(jogo, fase) / toques - APRESENTAR_S >= 3, onde);
  }, NIVEIS.slice(1));
});

test("Orquestra do Bosque: dados congelados do catálogo são a saída do gerador", () => {
  const atual = readFileSync(new URL("../prisma/catalogo-jogos-orquestra-niveis-dados.mjs", import.meta.url), "utf8").replace(/\r\n/g, "\n");
  assert.equal(atual, serializarDadosOrquestra(gerarMelodiasOrquestra()));
});

test("Orquestra do Bosque: o objetivo da fase não conta toques, porque vale nos 4 níveis", () => {
  for (const { objetivo } of realDe("orquestra-bosque").fases) assert.doesNotMatch(objetivo, /\d/);
});

test("Orquestra do Bosque: o motor real monta e a partida do jogo conclui todas as variantes dos 4 níveis", () => {
  const { montarConteudoMotor } = fonteApi("desenvolvimento/jogos/motores-jogos");
  const { criarPartida, elencoDaPartida } = fonteWeb("componentes/desenvolvimento/jogos/orquestra/partida");
  let variantes = 0;
  cadaOrquestra((esperadas, { nivel, v, fase, onde }) => {
    const { tipo, sequencias } = montarConteudoMotor("orquestra", configDoNivel(fase.configuracao, nivel), () => v);
    assert.equal(tipo, "orquestra");
    assert.deepEqual(sequencias, esperadas, onde);
    const elenco = elencoDaPartida(sequencias);
    assert.equal(elenco.length, nivel === "facil" ? 4 : 6, onde);
    const partida = criarPartida(sequencias);
    for (const [rodada, sequencia] of sequencias.entries()) {
      partida.finalizarApresentacao(partida.iniciarApresentacao());
      assert.equal(partida.rodada(), rodada, onde);
      for (const codigo of sequencia) assert.ok(elenco.includes(codigo) && partida.tocar(codigo).certo, onde);
    }
    assert.equal(partida.estado(), "concluida", onde);
    variantes += 1;
  });
  assert.equal(variantes, 4 * 15 * 2);
});

test("Ligue os Pontos: na mesma fase, o nível de cima nunca tem figura com menos curvas que o de baixo", () => {
  const { niveis } = real.jogos.find((j) => j.id === "ligue-pontos");
  const recuos = [];
  for (let i = 1; i < NIVEIS.length; i += 1) {
    niveis[NIVEIS[i]].forEach((fase, f) => {
      const abaixo = niveis[NIVEIS[i - 1]][f].metricas.curvas;
      if (fase.metricas.curvas < abaixo) recuos.push(`${NIVEIS[i]} fase ${f + 1}: ${abaixo} → ${fase.metricas.curvas}`);
    });
  }
  assert.deepEqual(recuos, []);
});

/**
 * PIL-P03-04: nenhuma pedra é decorativa. Sem a pedra fixa, o menor percurso de coleta encurta; com o
 * trecho inteiro da pedra móvel tratado como pedras fixas (uma barreira), ele alonga ou some. Assim a
 * contagem de pedras da régua só mede obstáculo que de fato muda o caminho.
 */
const percursoEstrelas = (cenario) => {
  const [avaliacao] = avaliarConfiguracao("estrelas", { cenarios: [cenario] }).avaliacoes;
  // A falha "desvio" (14a) julga o cenário inteiro, não o caminho: só falha de alcance vira Infinity.
  return avaliacao.falhas.some(([regra]) => regra !== "desvio") ? Infinity : avaliacao.metricas.percurso;
};
const trechoComoPedras = ({ centro, y, alcance, raio }) => {
  // Centros a no máximo um raio de distância (x vale 4/3 da altura): a barreira não tem fresta.
  const n = Math.ceil((2 * alcance * (4 / 3)) / raio);
  return Array.from({ length: n + 1 }, (_, i) => [centro - alcance + (2 * alcance * i) / n, y, raio]);
};

test("Trilha das Estrelas: toda pedra fixa e a pedra móvel mudam o caminho em todos os níveis e variantes", () => {
  const trilha = jogosAtivos.find((j) => j.id === "trilha-estrelas");
  const decorativas = [];
  for (const nivel of NIVEIS) {
    for (const fase of trilha.fases) {
      configDoNivel(fase.configuracao, nivel).cenarios.forEach((cenario, v) => {
        const onde = `${nivel} f${fase.numero} v${v + 1}`;
        const { pedraMovel: _movel, ...fixas } = cenario;
        const comPedras = percursoEstrelas(fixas);
        cenario.pedras.forEach((_, k) => {
          const sem = { ...fixas, pedras: cenario.pedras.filter((__, o) => o !== k) };
          if (percursoEstrelas(sem) >= comPedras) decorativas.push(`${onde} pedra ${k + 1}`);
        });
        if (cenario.pedraMovel) {
          const barreira = { ...fixas, pedras: [...cenario.pedras, ...trechoComoPedras(cenario.pedraMovel)] };
          if (percursoEstrelas(barreira) <= comPedras) decorativas.push(`${onde} pedra móvel`);
        }
      });
    }
  }
  assert.deepEqual(decorativas, []);
});

test("Trilha das Estrelas: dados congelados do catálogo são a saída do gerador", () => {
  // O gerador leva dezenas de segundos; o catálogo lê os dados. Divergiu: npm run estrelas:gerar -w @pef/api.
  const atual = readFileSync(new URL("../prisma/catalogo-jogos-estrelas-niveis-dados.mjs", import.meta.url), "utf8").replace(/\r\n/g, "\n");
  assert.equal(atual, serializarDados(gerarCenariosPorNivel()));
});

test("Trilha das Estrelas: níveis com conteúdo próprio no catálogo de origem, sem o deslocamento de fase", () => {
  // O catálogo oficial já vem enriquecido; o de origem só tem `niveis` quando eles são próprios.
  const [trilha] = CATALOGO_JOGO_ESTRELAS_V2;
  const vistos = new Map();
  for (const fase of trilha.fases) {
    for (const nivel of NIVEIS) {
      const config = configDoNivel(fase.configuracao, nivel);
      if (nivel !== "facil") assert.ok(Array.isArray(fase.configuracao.niveis?.[nivel]?.cenarios), `${nivel} fase ${fase.numero} no catálogo`);
      config.cenarios.forEach((cenario, v) => {
        const chave = JSON.stringify(cenario);
        const onde = `${nivel} fase ${fase.numero} variante ${v + 1}`;
        assert.equal(vistos.get(chave), undefined, `${onde} repete um cenário de outra fase ou nível`);
        vistos.set(chave, onde);
      });
    }
  }
});

test("portão incremental passa no catálogo atual contra a linha de base versionada, sem dar conteúdo por corrigido", () => {
  const baseline = lerJson("./regua-niveis-baseline.json");
  const { migrados } = lerJson("./regua-niveis-migrados.json");
  for (const id of P03) assert.equal(baseline.jogos.find((j) => j.id === id)?.status, "FAIL", `linha de base ${id}`);
  assert.equal(baseline.cobertura.configuracoes, baseline.jogos.length * 60);
  const { pendencias } = lerJson("./regua-niveis-migrados.json");
  const politica = aplicarPoliticaNiveis(real, { baseline, migrados, pendencias });
  assert.deepEqual([...politica.novos, ...politica.estritos].map((a) => a.id), []);
  assert.deepEqual(politica.pendenciasSemAchado, [], "pendência registrada sem achado: revisar o registro");
  assert.ok(politica.registrados.length > 0 && politica.registrados.every((a) => CRITERIOS_DESAFIO.includes(a.criterio)));
  assert.ok(politica.retirados.length > 0 && politica.retirados.every((id) => id.endsWith("|progressao-nivel")));
  assert.deepEqual(politica.migradosDesconhecidos, []);
  assert.equal(politica.aprovado, true);
  assert.equal(politica.diagnosticoAprovado, false);
});

// --- Desafio por mecânica (PILOTO-01, ticket 14b; PIL-P03-10, GOV-JOG-19-01..03) ---

/** Jogo de 15 fases com `configDe(nivel, fase)` em cada nível. */
const jogoPorNivel = (id, tipoMecanica, configDe) => ({
  id,
  nome: id,
  tipoMecanica,
  fases: Array.from({ length: 15 }, (_, i) => ({
    numero: i + 1,
    configuracao: { ...configDe("facil", i + 1), niveis: Object.fromEntries(NIVEIS.slice(1).map((n) => [n, configDe(n, i + 1)])) },
  })),
});
const corredor = (k) => ["#".repeat(k + 4), `#I${".".repeat(k)}F#`, "#".repeat(k + 4)];
const desafioDe = (relatorio, jogo) => relatorio.achados.filter((a) => a.jogo === jogo && CRITERIOS_DESAFIO.includes(a.criterio));
const realDe = (id) => jogosAtivos.find((j) => j.id === id);

test("régua de desafio: todo motor ativo tem métrica medida, pisos que crescem de nível a nível e marcos que não caem", () => {
  const { pendencias } = lerJson("./regua-niveis-migrados.json");
  for (const jogo of real.jogos) {
    const definicao = REGUA_DESAFIO[jogo.motor];
    assert.ok(definicao, `${jogo.id}: motor ${jogo.motor} sem métrica de desafio`);
    for (const nome of [definicao.metrica, ...definicao.secundarias]) {
      assert.equal(typeof jogo.niveis.facil[0].metricas[nome], "number", `${jogo.motor}: ${nome} medido`);
    }
    for (const { metrica, marcos: porNivel } of [definicao, ...(definicao.dimensoes ?? [])]) {
      assert.equal(typeof jogo.niveis.facil[0].metricas[metrica], "number", `${jogo.motor}: ${metrica} medido`);
      const pisos = NIVEIS.map((n) => porNivel[n][0]);
      assert.ok(pisos.every((p, i) => i === 0 || p > pisos[i - 1]), `${jogo.motor} ${metrica}: pisos ${pisos}`);
      for (const nivel of NIVEIS) {
        const marcos = porNivel[nivel];
        assert.equal(marcos.length, FASES_MARCO.length);
        assert.ok(marcos.every((m, i) => i === 0 || m >= marcos[i - 1]), `${jogo.motor} ${metrica} ${nivel}: marcos ${marcos}`);
      }
    }
  }
});

test("sem portão ponto a ponto: o Fácil acima do Médio na mesma fase não reprova quando cada trilha cumpre piso e marcos", () => {
  const ingreme = (nivel, fase) => (nivel === "facil" ? 4 + 2 * (fase - 1) : progressaoReal(nivel, fase));
  const regua = { feira: { ...REGUA_SINTETICA.feira, marcos: { ...REGUA_SINTETICA.feira.marcos, facil: FASES_MARCO.map((f) => ingreme("facil", f)) } } };
  const jogo = feira(ingreme, "feira-ingreme");
  const relatorio = avaliarNiveisCatalogo([jogo], { regua });
  assert.ok(relatorio.jogos[0].niveis.facil[14].metricas.itens > relatorio.jogos[0].niveis.medio[14].metricas.itens);
  assert.deepEqual(relatorio.achados, []);
});

test("negativo: cresce só em contagem (corredor mais longo, nenhuma bifurcação) reprova piso e cresce cedo", () => {
  const relatorio = avaliarNiveisCatalogo([
    jogoPorNivel("corredor", "labirinto", (nivel, fase) => {
      const k = 2 + fase + 3 * NIVEIS.indexOf(nivel);
      return { mapas: [corredor(k), corredor(k + 20)] };
    }),
  ]);
  for (const nivel of NIVEIS) {
    assert.equal(relatorio.jogos[0].niveis[nivel][4].metricas.decisoes, 0, nivel);
    assert.ok(relatorio.jogos[0].niveis[nivel][4].metricas.passos > relatorio.jogos[0].niveis[nivel][0].metricas.passos, nivel);
    assert.ok(achadosDe(relatorio, "piso").some((a) => a.nivel === nivel && a.fase === 1), `${nivel} piso`);
    assert.ok(achadosDe(relatorio, "cresce-cedo").some((a) => a.nivel === nivel && a.fase === 5), `${nivel} cresce cedo`);
  }
});

test("negativo: alvo automático (sem pedra) e obstáculo irrelevante (pedra fora da rota) reprovam o piso da Trilha", () => {
  const trilha = realDe("trilha-estrelas");
  const medio = (fase) => configDoNivel(fase.configuracao, "medio");
  const casos = {
    "alvo-automatico": (c) => ({ ...c, pedras: [] }),
    "obstaculo-irrelevante": (c) => ({ ...c, pedras: [[0.95, 0.06, 0.02]] }),
  };
  for (const [id, trocar] of Object.entries(casos)) {
    const jogo = {
      ...trilha,
      id,
      fases: trilha.fases.map((fase) => ({
        ...fase,
        configuracao: { ...fase.configuracao, niveis: { ...fase.configuracao.niveis, medio: { cenarios: medio(fase).cenarios.map(trocar) } } },
      })),
    };
    const relatorio = avaliarNiveisCatalogo([jogo]);
    const inicio = relatorio.jogos[0].niveis.medio[0];
    assert.equal(inicio.metricas.desvios, 0, id);
    if (id === "obstaculo-irrelevante") assert.equal(inicio.metricas.pedras, 1, "a pedra existe e não conta como desafio");
    assert.ok(achadosDe(relatorio, "piso").some((a) => a.nivel === "medio" && a.fase === 1), id);
  }
});

test("negativo: variante só espelhada não conta como variante nova, também sob a régua de desafio", () => {
  const mapa = ["#######", "#I..#.#", "#.#...#", "#...#F#", "#######"];
  const espelho = mapa.map((linha) => [...linha].reverse().join(""));
  const relatorio = avaliarNiveisCatalogo([jogoPorNivel("espelhado", "labirinto", () => ({ mapas: [mapa, espelho] }))]);
  assert.ok(achadosDe(relatorio, "variedade").some((a) => a.variante === 2 && /espelha/.test(a.detalhe)));
});

test("negativo: início trivial (Médio que começa com o Fácil) reprova o piso de Canais", () => {
  const canais = realDe("canais-jardim");
  const [primeira, ...resto] = canais.fases;
  const trivial = { ...primeira, configuracao: { ...primeira.configuracao, niveis: { ...primeira.configuracao.niveis, medio: configDoNivel(primeira.configuracao, "facil") } } };
  const relatorio = avaliarNiveisCatalogo([{ ...canais, id: "canais-trivial", fases: [trivial, ...resto] }]);
  const piso = achadosDe(relatorio, "piso").find((a) => a.nivel === "medio" && a.fase === 1);
  assert.match(piso?.detalhe ?? "", /decisoes 5 na fase 1; piso do medio: 8/);
  assert.ok(achadosDe(relatorio, "repeticao").some((a) => a.nivel === "medio" && a.fase === 1), "repetição segue fiscalizada");
});

/** Memória real com o nível `nivel` trocado fase a fase por `conjuntosDe(indiceFase, configAtual)`. */
const memoriaCom = (nivel, conjuntosDe) => {
  const memoria = realDe("memoria");
  return {
    ...memoria,
    id: `memoria-${nivel}-negativo`,
    fases: memoria.fases.map((fase, i) => {
      const conjuntos = conjuntosDe(i, configDoNivel(fase.configuracao, nivel));
      return conjuntos ? { ...fase, configuracao: { ...fase.configuracao, niveis: { ...fase.configuracao.niveis, [nivel]: { conjuntos } } } } : fase;
    }),
  };
};

test("Memória negativo: crescer só em pares (um par por grupo, nenhuma sombra) reprova piso, cresce cedo e platô", () => {
  const grupos = Object.values(FIGURAS_POR_GRUPO);
  const conjunto = (i, v) => grupos.slice(0, Math.min(5 + i, 10)).map((g) => {
    const [simbolo, id, nome] = g[(2 * i + v) % g.length];
    return { id, nome, simbolo };
  });
  const relatorio = avaliarNiveisCatalogo([memoriaCom("medio", (i) => [conjunto(i, 0), conjunto(i, 1)])]);
  const doMedio = (criterio) => achadosDe(relatorio, criterio).filter((a) => a.nivel === "medio");
  assert.match(doMedio("piso")[0]?.detalhe ?? "", /semelhanca 0 na fase 1; piso do medio: 2/);
  assert.equal(doMedio("cresce-cedo").length, 1);
  assert.ok(doMedio("desafio").some((a) => a.regra === "plato"), "pares a mais não tiram do platô");
});

test("Memória negativo: sem as sombras (mesmas figuras, pares idênticos), o empate de pares não progride", () => {
  const semSombra = (conjunto) => conjunto.map((par) => (par.faces ? { id: par.id, nome: par.faces[0].nome, simbolo: par.faces[0].simbolo } : par));
  const relatorio = avaliarNiveisCatalogo([memoriaCom("medio", (_, config) => config.conjuntos.map(semSombra))]);
  const progressao = achadosDe(relatorio, "progressao-fase").filter((a) => a.nivel === "medio").map((a) => a.fase);
  assert.deepEqual(progressao, [2, 4, 8, 11, 14], "fases em que a sombra era o único avanço");
  assert.deepEqual(achadosDe(relatorio, "repeticao"), [], "a chave é a das figuras: sem sombra não vira solução nova nem repetida");
});

test("Memória negativo: variante equivalente (mesmas figuras com outra face e outros ids) e início trivial reprovam", () => {
  const equivalente = avaliarNiveisCatalogo([memoriaCom("expert", (i, config) => {
    if (i !== 7) return null;
    const [v0] = config.conjuntos;
    const renomeada = v0.map((par) => (par.faces ? { id: `${par.id}-b`, nome: par.faces[0].nome, simbolo: par.faces[0].simbolo } : { ...par, id: `${par.id}-b` }));
    return [v0, renomeada];
  })]);
  assert.ok(achadosDe(equivalente, "variedade").some((a) => a.nivel === "expert" && a.fase === 8 && a.variante === 2));
  assert.ok(achadosDe(equivalente, "repeticao").some((a) => a.nivel === "expert" && a.fase === 8 && a.variante === 2));
  const trivial = avaliarNiveisCatalogo([memoriaCom("dificil", (i, config) => (i === 0 ? configDoNivel(realDe("memoria").fases[0].configuracao, "facil").conjuntos : null))]);
  const piso = achadosDe(trivial, "piso").find((a) => a.nivel === "dificil" && a.fase === 1);
  assert.match(piso?.detalhe ?? "", /semelhanca 0 na fase 1; piso do dificil: 4/);
  assert.ok(achadosDe(trivial, "repeticao").some((a) => a.nivel === "dificil" && a.fase === 1), "repete o Fácil");
});

/** Título real do motor labirinto com o nível `nivel` trocado fase a fase por `mapasDe(indiceFase, mapasAtuais)`. */
const labirintoCom = (id, nivel, mapasDe) => {
  const jogo = realDe(id);
  return {
    ...jogo,
    id: `${id}-negativo`,
    fases: jogo.fases.map((fase, i) => ({
      ...fase,
      configuracao: { ...fase.configuracao, niveis: { ...fase.configuracao.niveis, [nivel]: { mapas: mapasDe(i, configDoNivel(fase.configuracao, nivel).mapas) } } },
    })),
  };
};

test("Labirinto e Entrega negativo: trilha que só cresce em passos, com as mesmas decisões, reprova progressão e platô", () => {
  // Corredor de 4 bifurcações (becos de uma casa) que só se alonga: mais passos, nenhuma decisão nova.
  const pente = (extra, v) => {
    const larg = 13 + extra;
    const bifurcacoes = [2, 4, 6, 8 + v];
    return ["#".repeat(larg), `#I${".".repeat(larg - 4)}F#`, [...Array(larg).keys()].map((c) => (bifurcacoes.includes(c) ? "." : "#")).join(""), "#".repeat(larg)];
  };
  for (const id of LABIRINTOS) {
    const relatorio = avaliarNiveisCatalogo([labirintoCom(id, "medio", (i) => [pente(2 * i, 0), pente(2 * i, 1)])]);
    const doMedio = (criterio) => achadosDe(relatorio, criterio).filter((a) => a.nivel === "medio");
    const { metricas } = relatorio.jogos[0].niveis.medio[14];
    assert.deepEqual([metricas.decisoes, metricas.passos], [4, 38], id);
    assert.deepEqual(doMedio("piso"), [], "começa no piso do Médio");
    assert.equal(doMedio("progressao-fase").length, 14, "passos a mais não são progressão");
    assert.equal(doMedio("cresce-cedo").length, 1);
    assert.ok(doMedio("desafio").some((a) => a.regra === "plato"), "passos a mais não tiram do platô");
  }
});

test("Labirinto e Entrega negativo: variante equivalente, início trivial e a antiga cópia deslocada reprovam", () => {
  for (const id of LABIRINTOS) {
    const espelhar = (mapa) => mapa.map((linha) => [...linha].reverse().join(""));
    const equivalente = avaliarNiveisCatalogo([labirintoCom(id, "expert", (i, mapas) => (i === 7 ? [mapas[0], espelhar(mapas[0])] : mapas))]);
    assert.ok(achadosDe(equivalente, "variedade").some((a) => a.nivel === "expert" && a.fase === 8 && a.variante === 2), id);

    const doFacil = realDe(id).fases.map((fase) => configDoNivel(fase.configuracao, "facil").mapas);
    const trivial = avaliarNiveisCatalogo([labirintoCom(id, "dificil", (i, mapas) => (i === 0 ? doFacil[0] : mapas))]);
    const piso = achadosDe(trivial, "piso").find((a) => a.nivel === "dificil" && a.fase === 1);
    assert.match(piso?.detalhe ?? "", /decisoes 1 na fase 1; piso do dificil: 7/, id);

    const deslocada = avaliarNiveisCatalogo([labirintoCom(id, "expert", (i) => doFacil[Math.min(i + 10, 14)])]);
    assert.equal(achadosDe(deslocada, "repeticao").length, 30, `${id}: as 15 fases × 2 variantes repetem o Fácil`);
    assert.ok(achadosDe(deslocada, "desafio").some((a) => a.nivel === "expert" && a.regra === "plato"), id);
  }
});

/** Título real do motor ordenacao com o nível `nivel` trocado fase a fase por `trocar(indiceFase, conjuntosAtuais)`. */
const ordenacaoCom = (id, nivel, trocar) => {
  const jogo = realDe(id);
  return {
    ...jogo,
    id: `${id}-negativo`,
    fases: jogo.fases.map((fase, i) => ({
      ...fase,
      configuracao: { ...fase.configuracao, niveis: { ...fase.configuracao.niveis, [nivel]: { conjuntos: trocar(i, conjuntosDe(fase, nivel)) } } },
    })),
  };
};

test("Forme a palavra e Do menor ao maior negativo: crescer só em peças que sobram sem confundir reprova cresce cedo e platô", () => {
  for (const id of ORDENACAO) {
    // Mesmo começo do Médio; a cada fase só há mais uma sobra que nada tem a ver com a resposta.
    const alheia = (k) => (id === "forme-palavra" ? "KWYJQXZHGNTDFV"[k] : String(7000001 + k));
    const base = conjuntosDe(realDe(id).fases[0], "medio");
    const relatorio = avaliarNiveisCatalogo([ordenacaoCom(id, "medio", (i) => base.map(({ dica: _dica, ...conjunto }) => ({
      ...conjunto,
      intrusas: Array.from({ length: i }, (_, k) => ({ id: `x${k}`, nome: alheia(k), simbolo: alheia(k) })),
    })))]);
    const doMedio = (criterio) => achadosDe(relatorio, criterio).filter((a) => a.nivel === "medio");
    assert.deepEqual(doMedio("piso"), [], id);
    assert.equal(relatorio.jogos[0].niveis.medio[14].metricas.intrusas, 14, id);
    assert.equal(doMedio("cresce-cedo").length, 1, id);
    assert.ok(doMedio("desafio").some((a) => a.regra === "plato"), `${id}: sobras a mais não tiram do platô`);
    assert.ok(doMedio("marco").some((a) => a.fase === 15), id);
  }
});

test("Forme a palavra e Do menor ao maior negativo: variante equivalente, início trivial e a antiga cópia deslocada reprovam", () => {
  for (const id of ORDENACAO) {
    const equivalente = avaliarNiveisCatalogo([ordenacaoCom(id, "expert", (i, conjuntos) => (i === 7 ? [conjuntos[0], { ...conjuntos[0], intrusas: [] }] : conjuntos))]);
    assert.ok(achadosDe(equivalente, "variedade").some((a) => a.nivel === "expert" && a.fase === 8 && a.variante === 2), `${id}: mudar só as sobras não é variante nova`);

    const doFacil = realDe(id).fases.map((fase) => conjuntosDe(fase, "facil"));
    const trivial = avaliarNiveisCatalogo([ordenacaoCom(id, "dificil", (i, conjuntos) => (i === 0 ? doFacil[0] : conjuntos))]);
    const piso = achadosDe(trivial, "piso").find((a) => a.nivel === "dificil" && a.fase === 1);
    assert.match(piso?.detalhe ?? "", /candidatos 2 na fase 1; piso do dificil: 3/, id);

    const deslocada = avaliarNiveisCatalogo([ordenacaoCom(id, "expert", (i) => doFacil[Math.min(i + 10, 14)])]);
    assert.equal(achadosDe(deslocada, "repeticao").length, 30, `${id}: as 15 fases × 2 variantes repetem o Fácil`);
    assert.ok(achadosDe(deslocada, "desafio").some((a) => a.nivel === "expert" && a.regra === "plato"), id);
  }
});

/** Sudoku real com o nível `nivel` trocado fase a fase por `trocar(indiceFase, configuracaoAtual)`. */
const sudokuCom = (nivel, trocar) => {
  const jogo = realDe("sudoku-figuras");
  return {
    ...jogo,
    id: "sudoku-negativo",
    fases: jogo.fases.map((fase, i) => ({
      ...fase,
      configuracao: { ...fase.configuracao, niveis: { ...fase.configuracao.niveis, [nivel]: trocar(i, sudokuDe(fase, nivel)) } },
    })),
  };
};

test("Sudoku negativo: crescer só em casas vazias, com a mesma cadeia de dedução, reprova cresce cedo, platô e marco", () => {
  // Grades reais de dedução 2, abertas casa a casa enquanto a cadeia continua em 2.
  const base = sudokuDe(realDe("sudoku-figuras").fases[0], "medio");
  const abrir = (grade, quantas) => {
    let inicial = lerCasas(grade.inicial);
    for (let k = 0; k < quantas; k += 1) {
      const casa = inicial.flatMap((linha, l) => linha.map((v, c) => [v, l, c])).find(([v, l, c]) => v && deduzirSudoku(inicial.with(l, inicial[l].with(c, 0)), 6).rodadas === 2);
      if (!casa) break;
      inicial = inicial.with(casa[1], inicial[casa[1]].with(casa[2], 0));
    }
    return { ...grade, inicial: inicial.map((linha) => linha.map((v) => v || ".").join("")) };
  };
  const relatorio = avaliarNiveisCatalogo([sudokuCom("medio", (i) => ({ ...base, grades: base.grades.map((g) => abrir(g, i)) }))]);
  const doMedio = (criterio) => achadosDe(relatorio, criterio).filter((a) => a.nivel === "medio");
  const { medio } = relatorio.jogos[0].niveis;
  assert.ok(medio[4].metricas.vazias > medio[0].metricas.vazias, "as casas vazias crescem");
  assert.ok(medio.every((f) => f.metricas.deducoes === 2), "a dedução não");
  assert.deepEqual(doMedio("piso"), []);
  assert.equal(doMedio("cresce-cedo").length, 1);
  assert.ok(doMedio("desafio").some((a) => a.regra === "plato"));
  assert.ok(doMedio("marco").some((a) => a.fase === 15));
});

test("Sudoku negativo: variante equivalente, início trivial, duas soluções e a antiga cópia deslocada reprovam", () => {
  const doFacil = realDe("sudoku-figuras").fases.map((fase) => sudokuDe(fase, "facil"));
  const equivalente = avaliarNiveisCatalogo([sudokuCom("expert", (i, config) => (i === 7 ? { ...config, grades: [config.grades[0], config.grades[0]] } : config))]);
  assert.ok(equivalente.achados.some((a) => a.nivel === "expert" && a.fase === 8 && a.variante === 2 && ["variedade", "repeticao"].includes(a.criterio)));

  const trivial = avaliarNiveisCatalogo([sudokuCom("dificil", (i, config) => (i === 0 ? doFacil[0] : config))]);
  assert.match(achadosDe(trivial, "piso").find((a) => a.nivel === "dificil")?.detalhe ?? "", /deducoes 1 na fase 1; piso do dificil: 3/);

  const ambigua = avaliarNiveisCatalogo([sudokuCom("medio", (i, config) => (i === 0 ? { ...config, grades: [{ ...config.grades[0], inicial: Array(6).fill("......") }, config.grades[1]] } : config))]);
  assert.ok(ambigua.achados.some((a) => a.nivel === "medio" && a.fase === 1 && a.regra === "resposta-unica"));

  const deslocada = avaliarNiveisCatalogo([sudokuCom("expert", (i) => doFacil[Math.min(i + 10, 14)])]);
  assert.equal(achadosDe(deslocada, "repeticao").length, 30, "as 15 fases × 2 variantes repetem o Fácil");
  assert.ok(achadosDe(deslocada, "desafio").some((a) => a.nivel === "expert" && a.regra === "plato"));
});

/** Letra inicial real com o nível `nivel` trocado fase a fase por `trocar(indiceFase, conjuntosAtuais)`. */
const letraCom = (nivel, trocar) => {
  const jogo = realDe("letra-inicial");
  return {
    ...jogo,
    id: "letra-negativo",
    fases: jogo.fases.map((fase, i) => ({
      ...fase,
      configuracao: { ...fase.configuracao, niveis: { ...fase.configuracao.niveis, [nivel]: { conjuntos: trocar(i, letrasDe(fase, nivel)) } } },
    })),
  };
};

test("Letra inicial negativo: crescer só em figuras que não confundem reprova cresce cedo, platô e marco", () => {
  const base = letrasDe(realDe("letra-inicial").fases[0], "medio");
  const relatorio = avaliarNiveisCatalogo([letraCom("medio", (i) => base.map((conjunto) => ({
    ...conjunto,
    // Figura fora dos grupos, de letra sem parentesco com o pedido.
    opcoes: [...conjunto.opcoes, ...Array.from({ length: i }, (_, k) => ({ id: `x${k}`, nome: "Osso", simbolo: "🦴" }))],
  })))]);
  const doMedio = (criterio) => achadosDe(relatorio, criterio).filter((a) => a.nivel === "medio");
  assert.deepEqual(doMedio("piso"), []);
  assert.equal(relatorio.jogos[0].niveis.medio[14].metricas.opcoes, 18);
  assert.equal(doMedio("cresce-cedo").length, 1);
  assert.ok(doMedio("desafio").some((a) => a.regra === "plato"));
  assert.ok(doMedio("marco").some((a) => a.fase === 15));
});

test("Letra inicial negativo: variante equivalente, início trivial, duas respostas e a antiga cópia deslocada reprovam", () => {
  const doFacil = realDe("letra-inicial").fases.map((fase) => letrasDe(fase, "facil"));
  const equivalente = avaliarNiveisCatalogo([letraCom("expert", (i, [a, b]) => (i === 7 ? [a, { ...a, opcoes: a.opcoes.toReversed() }] : [a, b]))]);
  assert.ok(achadosDe(equivalente, "variedade").some((a) => a.nivel === "expert" && a.fase === 8 && a.variante === 2), "trocar a ordem não é variante nova");

  const trivial = avaliarNiveisCatalogo([letraCom("dificil", (i, conjuntos) => (i === 0 ? doFacil[0] : conjuntos))]);
  assert.match(achadosDe(trivial, "piso").find((a) => a.nivel === "dificil")?.detalhe ?? "", /parecidas 0 na fase 1; piso do dificil: 4/);

  const ambigua = avaliarNiveisCatalogo([letraCom("expert", (i, [a, b]) => (i === 0 ? [{ ...a, inicio: a.inicio[0] }, b] : [a, b]))]);
  assert.ok(ambigua.achados.some((a) => a.nivel === "expert" && a.fase === 1 && a.regra === "resposta-unica"));

  const deslocada = avaliarNiveisCatalogo([letraCom("expert", (i) => doFacil[Math.min(i + 10, 14)])]);
  assert.equal(achadosDe(deslocada, "repeticao").length, 30, "as 15 fases × 2 variantes repetem o Fácil");
  assert.ok(achadosDe(deslocada, "desafio").some((a) => a.nivel === "expert" && a.regra === "plato"));
});

/** Cristais real com o nível `nivel` trocado fase a fase por `trocar(indiceFase, configAtual)`. */
const cristaisCom = (nivel, trocar) => {
  const jogo = realDe("jardim-cristais");
  return {
    ...jogo,
    id: "cristais-negativo",
    fases: jogo.fases.map((fase, i) => ({
      ...fase,
      configuracao: { ...fase.configuracao, niveis: { ...fase.configuracao.niveis, [nivel]: trocar(i, cristaisDe(fase, nivel)) } },
    })),
  };
};
/** Antiga fase 15 do Fácil, variante 1 (antes do 14h): só duas trocas na abertura, e todas rendem o mesmo. */
const SEM_ESCOLHA = {
  tamanho: 6, tipos: 6, semente: 1290888371,
  celulas: [[2, 4, 4, 5, 1, 0], [3, 0, 3, 4, 2, 5], [0, 5, 2, 3, 0, 1], [0, 1, 4, 5, 2, 3], [2, 5, 0, 1, 4, 1], [4, 1, 2, 1, 0, 5]],
};

test("Jardim dos Cristais negativo: meta maior e mais jogadas, sem troca melhor que outra, não somam desafio", () => {
  const medidas = [6, 12, 24].map((meta) => medirCristais({ ...SEM_ESCOLHA, meta }));
  assert.deepEqual(medidas.map((m) => [m.antecipacoes, m.decisoes, m.iscas]), [[0, 0, 0], [0, 0, 0], [0, 0, 0]]);
  assert.ok(medidas[2].jogadas > medidas[0].jogadas);
  // Na fase 15 do Expert, com a meta cheia e mais jogadas que os tabuleiros do catálogo, ainda assim reprova.
  const fim = cristaisDe(realDe("jardim-cristais").fases[14], "expert");
  assert.ok(fim.cenarios.every((c) => medirCristais({ ...fim, ...c }).jogadas < medidas[2].jogadas));
  const { tamanho, tipos, ...cenario } = SEM_ESCOLHA;
  const relatorio = avaliarNiveisCatalogo([cristaisCom("expert", (i, config) => (i === 14 ? { tamanho, tipos, meta: 24, cenarios: [cenario, config.cenarios[1]] } : config))]);
  const daFase = relatorio.achados.filter((a) => a.nivel === "expert" && a.fase === 15).map((a) => a.detalhe);
  assert.ok(daFase.some((d) => /antecipacoes 0 na fase 15; marco do expert: 4/.test(d)), daFase.join(" | "));
  assert.ok(daFase.some((d) => /todas as trocas rendem o mesmo: decisoes 0/.test(d)));
});

test("Jardim dos Cristais negativo: trilha que só infla a meta, com as mesmas antecipações, reprova cresce cedo, platô e marco", () => {
  const base = cristaisDe(realDe("jardim-cristais").fases[0], "medio");
  const medidas = [10, 11].map((meta) => base.cenarios.map((c) => {
    const { jogadas: _jogadas, ...desafio } = medirCristais({ ...base, ...c, meta });
    return desafio;
  }));
  assert.deepEqual(medidas[1], medidas[0], "a meta maior pode pedir mais uma jogada, mas não muda o desafio");
  const relatorio = avaliarNiveisCatalogo([cristaisCom("medio", (i) => ({ ...base, meta: i ? 11 : 10 }))]);
  const doMedio = (criterio) => achadosDe(relatorio, criterio).filter((a) => a.nivel === "medio");
  assert.deepEqual(doMedio("piso"), []);
  assert.ok(doMedio("marco").some((a) => a.fase === 15));
  assert.ok(doMedio("desafio").some((a) => a.regra === "plato"));
  assert.equal(doMedio("cresce-cedo").length, 1);
});

test("Jardim dos Cristais negativo: meta que uma jogada só fecha (cascata imediata) reprova em qualquer fase", () => {
  const relatorio = avaliarNiveisCatalogo([cristaisCom("expert", (i, config) => (i === 9 ? { ...config, meta: 3 } : config))]);
  assert.ok(achadosDe(relatorio, "desafio").some((a) => a.nivel === "expert" && a.fase === 10 && /uma jogada só fecha a meta: jogadas 1/.test(a.detalhe)));
});

test("Jardim dos Cristais negativo: grade sem troca, com combinação pronta ou sem percurso demonstrável reprova solução e integridade", () => {
  const semTroca = Array.from({ length: 6 }, (_, l) => Array.from({ length: 6 }, (_, c) => (l * 2 + c) % 5));
  assert.equal(simCristais.trocasValidas(semTroca).length, 0);
  const casos = {
    "sem troca válida na abertura": (config) => ({ ...config, cenarios: [{ ...config.cenarios[0], celulas: semTroca }, config.cenarios[1]] }),
    "combinação já na abertura": (config) => ({ ...config, cenarios: [{ ...config.cenarios[0], celulas: semTroca.with(0, [1, 1, 1, 2, 3, 4]) }, config.cenarios[1]] }),
    "sem percurso até a meta nos limites do medidor": (config) => ({ ...config, meta: 5000 }),
  };
  for (const [detalhe, estragar] of Object.entries(casos)) {
    const relatorio = avaliarNiveisCatalogo([cristaisCom("medio", (i, config) => (i === 2 ? estragar(config) : config))]);
    const daFase = relatorio.achados.filter((a) => a.nivel === "medio" && a.fase === 3 && a.variante === 1);
    assert.ok(daFase.some((a) => a.criterio === "solucao" && a.detalhe === detalhe), detalhe);
    assert.ok(daFase.some((a) => a.criterio === "integridade" && a.regra === "antecipacoes"), `${detalhe}: não vira 0`);
  }
});

test("Jardim dos Cristais negativo: cores renomeadas, espelho, início trivial e a antiga cópia deslocada reprovam", () => {
  const doFacil = realDe("jardim-cristais").fases.map((fase) => cristaisDe(fase, "facil"));
  const comSegunda = (celulasDe) => avaliarNiveisCatalogo([cristaisCom("expert", (i, config) => (i === 7
    ? { ...config, cenarios: [config.cenarios[0], { ...config.cenarios[1], celulas: celulasDe(config.cenarios[0].celulas) }] } : config))]);
  for (const celulasDe of [(g) => g.map((l) => l.map((t) => (t + 1) % 6)), (g) => g.map((l) => l.toReversed())]) {
    assert.ok(achadosDe(comSegunda(celulasDe), "variedade").some((a) => a.nivel === "expert" && a.fase === 8 && a.variante === 2));
  }
  const trivial = avaliarNiveisCatalogo([cristaisCom("dificil", (i, config) => (i === 0 ? doFacil[0] : config))]);
  assert.match(achadosDe(trivial, "piso").find((a) => a.nivel === "dificil")?.detalhe ?? "", /antecipacoes 0 na fase 1; piso do dificil: 2/);
  const deslocada = avaliarNiveisCatalogo([cristaisCom("expert", (i) => doFacil[Math.min(i + 10, 14)])]);
  assert.equal(achadosDe(deslocada, "repeticao").length, 30, "as 15 fases × 2 variantes repetem o Fácil");
  assert.ok(achadosDe(deslocada, "desafio").some((a) => a.nivel === "expert" && a.regra === "plato"));
});

/** Orquestra real com o nível `nivel` trocado fase a fase por `trocar(indiceFase, cenariosAtuais)`. */
const orquestraCom = (nivel, trocar) => {
  const jogo = realDe("orquestra-bosque");
  return {
    ...jogo,
    id: "orquestra-negativo",
    fases: jogo.fases.map((fase, i) => ({
      ...fase,
      configuracao: { ...fase.configuracao, niveis: { ...fase.configuracao.niveis, [nivel]: { cenarios: trocar(i, orquestraDe(fase, nivel)) } } },
    })),
  };
};

test("Orquestra do Bosque negativo: crescer só em toques (a mesma nota repetida em seguida) reprova cresce cedo, platô e marco", () => {
  const base = orquestraDe(realDe("orquestra-bosque").fases[0], "medio");
  const relatorio = avaliarNiveisCatalogo([orquestraCom("medio", (i) => base.map((sequencias) => sequencias.map((s) => s + s.at(-1).repeat(i))))]);
  const doMedio = (criterio) => achadosDe(relatorio, criterio).filter((a) => a.nivel === "medio");
  assert.equal(relatorio.jogos[0].niveis.medio[14].metricas.toques, toquesDe(base[0]) + 3 * 14);
  assert.deepEqual(doMedio("progressao-fase"), [], "os toques crescem");
  assert.deepEqual(doMedio("piso"), []);
  assert.equal(doMedio("cresce-cedo").length, 1);
  assert.ok(doMedio("desafio").some((a) => a.regra === "plato"));
  assert.ok(doMedio("marco").some((a) => a.fase === 15));
});

test("Orquestra do Bosque negativo: variante equivalente, início trivial e a antiga cópia deslocada reprovam", () => {
  const doFacil = realDe("orquestra-bosque").fases.map((fase) => orquestraDe(fase, "facil"));
  const equivalente = avaliarNiveisCatalogo([orquestraCom("expert", (i, [a, b]) => (i === 7 ? [a, a.toReversed()] : [a, b]))]);
  assert.ok(achadosDe(equivalente, "variedade").some((a) => a.nivel === "expert" && a.fase === 8 && a.variante === 2), "trocar a ordem das rodadas não é variante nova");

  const trivial = avaliarNiveisCatalogo([orquestraCom("expert", (i, atuais) => (i === 0 ? doFacil[0] : atuais))]);
  assert.match(achadosDe(trivial, "piso").find((a) => a.nivel === "expert")?.detalhe ?? "", /span 3 na fase 1; piso do expert: 6/);

  const deslocada = avaliarNiveisCatalogo([orquestraCom("expert", (i) => doFacil[Math.min(i + 10, 14)])]);
  assert.equal(achadosDe(deslocada, "repeticao").length, 30, "as 15 fases × 2 variantes repetem o Fácil");
  assert.ok(achadosDe(deslocada, "desafio").some((a) => a.nivel === "expert" && a.regra === "plato"));
});

test("Cobrinha: bloqueio transitivo e segmento a mais não aumentam o desafio; precedência essencial e profundidade sim", () => {
  const medir = (cenario) => avaliarConfiguracao("cobrinha", { cenarios: [cenario] }).avaliacoes[0].metricas;
  // A (linha 0, para a direita) é parada por B e por C; B, por C. A → C é transitivo.
  const transitivo = medir([[1, 0], [3, 2], [5, 4], [55, 47]]);
  // A só é parada por B; B (para baixo) só por C: mesma cadeia, sem aresta transitiva.
  const cadeia = medir([[1, 0], [11, 3], [27, 28], [55, 47]]);
  const comprida = medir([[1, 0], [3, 2], [5, 4], [55, 47, 39, 31]]);
  assert.equal(transitivo.bloqueios, cadeia.bloqueios + 1);
  assert.deepEqual([transitivo.essenciais, transitivo.profundidade], [cadeia.essenciais, cadeia.profundidade]);
  assert.deepEqual([comprida.essenciais, comprida.profundidade], [transitivo.essenciais, transitivo.profundidade]);
  assert.equal(comprida.segmentos, transitivo.segmentos + 2);
  assert.equal(cadeia.ordens, 4, "D livre em qualquer ponto da cadeia A ← B ← C");
});

test("Cobrinha: esperas conta quem precisa sair antes, direta ou em cadeia; flecha redundante e segmento a mais não somam (14l)", () => {
  const medir = (cenario) => avaliarConfiguracao("cobrinha", { cenarios: [cenario] }).avaliacoes[0].metricas;
  const cadeia = medir([[1, 0], [11, 3], [27, 28], [55, 47]]);
  const transitivo = medir([[1, 0], [3, 2], [5, 4], [55, 47]]);
  const comprida = medir([[1, 0], [3, 2], [5, 4], [55, 47, 39, 31]]);
  assert.equal(cadeia.esperas, 3, "A espera B e C; B espera C");
  assert.equal(transitivo.esperas, cadeia.esperas, "a flecha direta de A para C não muda quem espera quem");
  assert.equal(comprida.esperas, cadeia.esperas);
  assert.equal(medir([[0, 1], [7, 6], [56, 57], [63, 62]]).esperas, 0, "todas livres");
});

// PILOTO-01, ticket 14l (GOV-JOG-19-03/07): o desafio da Cobrinha cresce pelas dependências reais.
test("Cobrinha passa a régua estrita nos 4 níveis × 15 fases × 2 variantes, sem pendência de desafio", () => {
  const { migrados, pendencias } = lerJson("./regua-niveis-migrados.json");
  assert.ok(migrados.includes("cobrinha-no-saida"));
  assert.ok(!pendencias.some((p) => p.jogo === "cobrinha-no-saida"), "os 7 ids do 14l saíram");
  assert.deepEqual(real.achados.filter((a) => a.jogo === "cobrinha-no-saida").map((a) => a.id), []);
  const jogo = real.jogos.find((j) => j.id === "cobrinha-no-saida");
  assert.equal(jogo.status, "PASS");
  for (const nivel of NIVEIS) for (const fase of jogo.niveis[nivel]) assert.equal(fase.variantes.length, 2, `${nivel} f${fase.fase}`);
});

test("Cobrinha: nas duas variantes, Médio e Difícil crescem em precedências essenciais e o Expert em precedências e esperas, sem cadeia quase única (14l)", () => {
  const { niveis } = real.jogos.find((j) => j.id === "cobrinha-no-saida");
  const serie = (nivel, nome, variante) => niveis[nivel].map((f) => f.variantes[variante].metricas[nome]);
  const essenciais = [5, 5, 6, 6, 6, 6, 6, 7, 7, 7, 7, 8, 8, 8, 8];
  for (const v of [0, 1]) {
    for (const [nivel, profundidade, ordens] of [["medio", 3, 8], ["dificil", 4, 4], ["expert", 5, 3]]) {
      assert.deepEqual(serie(nivel, "profundidade", v), Array(15).fill(profundidade), nivel);
      assert.ok(serie(nivel, "quantidade", v).every((n) => n === 6), `${nivel}: seis cobras`);
      assert.ok(Math.min(...serie(nivel, "ordens", v)) >= ordens, `${nivel}: ao menos ${ordens} ordens de saída`);
    }
    for (const nivel of ["medio", "dificil"]) assert.deepEqual(serie(nivel, "essenciais", v), essenciais, nivel);
    // Com seis cobras, profundidade 5 e duas livres, só cabem 4 ou 5 precedências essenciais (GOV-JOG-19-07).
    assert.deepEqual(serie("expert", "essenciais", v), [4, 4, ...Array(13).fill(5)]);
    assert.deepEqual(serie("expert", "esperas", v), [10, 10, 11, 11, 11, 11, 11, 12, 12, 12, 13, 13, 13, 13, 13]);
    assert.ok(serie("expert", "livres", v).every((n) => n === 2));
    assert.ok(serie("facil", "ordens", v).every((n) => n >= 2), "Fácil: solução não única");
  }
});

test("Cobrinha: no Fácil, quem chega à fase 13 (Nó de saída) e à 15 não encontra profundidade menor, em qualquer variante (14l)", () => {
  const { facil } = real.jogos.find((j) => j.id === "cobrinha-no-saida").niveis;
  for (let i = 11; i < 15; i += 1) {
    const antes = Math.max(...facil[i - 1].variantes.map((v) => v.metricas.profundidade));
    const agora = Math.min(...facil[i].variantes.map((v) => v.metricas.profundidade));
    assert.ok(agora >= antes, `f${i} → f${i + 1}: ${antes} → ${agora}`);
  }
});

test("Cobrinha: nenhum tabuleiro repete outro girado ou espelhado (14l)", () => {
  const giros = [(x, y) => [x, y], (x, y) => [7 - x, y], (x, y) => [x, 7 - y], (x, y) => [7 - x, 7 - y], (x, y) => [y, x], (x, y) => [7 - y, x], (x, y) => [y, 7 - x], (x, y) => [7 - y, 7 - x]];
  const desenho = (cobras) => giros
    .map((giro) => cobras.map((corpo) => corpo.map((casa) => giro(casa % 8, casa >> 3)).map(([x, y]) => y * 8 + x).join(",")).sort().join("|"))
    .sort()[0];
  const vistos = new Map();
  for (const fase of realDe("cobrinha-no-saida").fases) {
    for (const nivel of NIVEIS) {
      configDoNivel(fase.configuracao, nivel).cenarios.forEach((cobras, i) => {
        const [chave, onde] = [desenho(cobras), `${nivel} f${fase.numero} v${i + 1}`];
        assert.equal(vistos.get(chave), undefined, onde);
        vistos.set(chave, onde);
      });
    }
  }
  assert.equal(vistos.size, 120);
});

test("Cobrinha: esperas só avançam o platô com a profundidade no teto; abaixo dele valem as precedências essenciais (14l)", () => {
  // Sem as essenciais, o Médio só teria as esperas (9 → 11 → 12) para avançar, com profundidade 3.
  const regua = { cobrinha: { ...REGUA_DESAFIO.cobrinha, secundarias: [] } };
  const platos = avaliarNiveisCatalogo([realDe("cobrinha-no-saida")], { regua }).achados.filter((a) => a.regra === "plato");
  assert.ok(platos.some((a) => a.nivel === "medio"), "esperas não contam fora do teto");
  assert.ok(!platos.some((a) => a.nivel === "expert"), "no teto, contam");
});

test("Cobrinha: Expert parado na mesma estrutura reprova, mesmo com mais bloqueios e segmentos (14l)", () => {
  const atual = realDe("cobrinha-no-saida");
  // As fases 11 a 15 têm a mesma estrutura: repeti-las no lugar das primeiras só muda segmentos.
  const parado = {
    ...atual,
    fases: atual.fases.map((fase, i) => ({
      ...fase,
      configuracao: { ...fase.configuracao, niveis: { ...fase.configuracao.niveis, expert: atual.fases[10 + (i % 5)].configuracao.niveis.expert } },
    })),
  };
  const achados = avaliarNiveisCatalogo([parado]).achados.filter((a) => a.nivel === "expert");
  assert.ok(achados.some((a) => a.criterio === "cresce-cedo"));
  assert.ok(achados.some((a) => a.regra === "plato"));
});

test("Quebra-cabeça: discriminação conta só encaixes errados plausíveis pela geometria (contorno e corte), não pela família", () => {
  const medir = (figuras) => avaliarConfiguracao("quebra-cabeca", { cenarios: [{ figuras, ordem: figuras.flatMap((_, i) => [2 * i, 2 * i + 1]) }] }).avaliacoes[0].metricas;
  const fig = (figura, alvo, corte = "v", encaixe = 1, desvio = -8) => ({ figura, alvo, corte, desvio, encaixe });
  // Contorno parecido e o mesmo corte: as duas partes de cada lado são plausíveis.
  assert.equal(medir([fig("gato", [150, 120]), fig("raposa", [350, 220])]).discriminacao, 4);
  // Mesma família declarada antes (orelhudos), contorno diferente: nada plausível.
  assert.equal(medir([fig("gato", [150, 120]), fig("coelho", [350, 220])]).discriminacao, 0);
  // Mesmas figuras com outro eixo, encaixe virado ou corte do outro lado do meio: o contorno parecido não basta.
  for (const raposa of [fig("raposa", [350, 220], "h"), fig("raposa", [350, 220], "v", -1), fig("raposa", [350, 220], "v", 1, 8)]) {
    assert.equal(medir([fig("gato", [150, 120]), raposa]).discriminacao, 0, JSON.stringify(raposa));
  }
  // Prova negativa: seis figuras sem contorno parecido, doze peças, nenhuma decisão de discriminação.
  const distintas = ["coelho", "passaro", "pera", "pato", "raposa", "caracol"].map((f, i) => fig(f, [70 + 120 * (i % 3), i < 3 ? 70 : 230]));
  assert.deepEqual(medir(distintas), { pecas: 12, parecidas: 0, discriminacao: 0 });
});

test("Sudoku, Orquestra, Feira e Ordenação: casas vazias, toques repetidos, itens e cenas sozinhos não sobem o desafio", () => {
  const simbolos = ["manga", "pessego", "pera", "kiwi"].map((id) => ({ id, nome: id, simbolo: "🥭" }));
  const solucao = ["1234", "3412", "2143", "4321"];
  const sudoku = (inicial) => avaliarConfiguracao("sudoku", { tamanho: 4, simbolos, grades: [{ inicial, solucao }] }).avaliacoes[0].metricas;
  assert.deepEqual(sudoku(["1.34", "3412", "2143", "4321"]), { vazias: 1, tamanho: 4, deducoes: 1 });
  assert.deepEqual(sudoku([".234", "3.12", "21.3", "432."]), { vazias: 4, tamanho: 4, deducoes: 1 });
  assert.equal(sudoku(["..3.", "...2", ".1..", "4321"]).deducoes, 3);

  const orquestra = (seqs) => avaliarConfiguracao("orquestra", { cenarios: [seqs] }).avaliacoes[0].metricas;
  assert.equal(orquestra(["SO", "OS", "SOC"]).span, 3);
  assert.equal(orquestra(["SSOO", "OOSS", "SSOOCC"]).span, 3);
  assert.equal(orquestra(["SOCR", "OS", "SO"]).span, 4);
  assert.equal(orquestra(["SOOO", "OSSSS", "SOCCC"]).ecos, 0, "nota segurada não é eco");
  assert.equal(orquestra(["SOS", "SSOSS", "SOC"]).ecos, 2, "nota que volta depois de outra");

  const feiraMede = (pedidos) => avaliarConfiguracao("feira", { cenarios: [pedidos] }).avaliacoes[0].metricas.composicao;
  assert.equal(feiraMede([[2, 0, 0], [0, 2, 0], [0, 0, 2]]), 3);
  assert.equal(feiraMede([[9, 0, 0], [0, 9, 0], [0, 0, 9]]), 3);
  assert.equal(feiraMede([[1, 1, 0], [0, 1, 1], [1, 1, 1]]), 7);

  const ordem = (cenas, intrusas = []) => avaliarConfiguracao("ordenacao", { conjuntos: [{ cenas, intrusas }] }).avaliacoes[0].metricas.candidatos;
  const cena = (id) => ({ id, nome: id, simbolo: "1" });
  assert.equal(ordem([cena("a"), cena("b"), cena("c")]), 2);
  assert.equal(ordem([cena("a"), cena("b"), cena("c")], [{ ...cena("x"), plausivel: false }]), 2);
  assert.equal(ordem([cena("a"), cena("b"), cena("c")], [{ ...cena("x"), plausivel: true }]), 3);
});

test("Trilha e Canais na régua nova: Canais sem achado; Trilha com o Fácil sem achado (14k) e M/D/E sem crescer cedo (14m)", () => {
  assert.deepEqual(desafioDe(real, "canais-jardim"), []);
  // Ligue os Pontos passava só pela contagem; com a dimensão escolhas (14n) o Expert f2–f3 tem achado com dono.
  const trilha = desafioDe(real, "trilha-estrelas");
  assert.deepEqual(trilha.filter((a) => a.nivel === "facil"), [], "Fácil: f1–2 de acolhimento e desvio desde a f3 (GOV-JOG-19-02)");
  const desviosFacil = real.jogos.find((j) => j.id === "trilha-estrelas").niveis.facil.map((f) => f.metricas.desvios);
  assert.deepEqual(desviosFacil.slice(0, 5), [0, 0, 1, 1, 1]);
  assert.ok(trilha.some((a) => a.nivel === "expert" && a.fase === 5 && a.criterio === "cresce-cedo"), "Expert parado da f1 à f5");
  assert.deepEqual(semDono("trilha-estrelas"), []);
});

test("pendência registrada só cobre critério de desafio: repetição, solução e progressão de fase seguem reprovando", () => {
  const relatorio = avaliar([saturada("legado")]);
  const pendencias = [{ jogo: "legado", ticket: "14x", ids: relatorio.achados.map((a) => a.id) }];
  const politica = aplicarPoliticaNiveis(relatorio, { baseline: linhaDeBase, migrados: ["legado"], pendencias });
  assert.equal(politica.aprovado, false);
  assert.ok(politica.estritos.length > 0 && politica.estritos.every((a) => !CRITERIOS_DESAFIO.includes(a.criterio)));
  assert.ok(politica.estritos.some((a) => a.criterio === "repeticao"));
  assert.ok(politica.registrados.some((a) => a.criterio === "marco" && a.ticket === "14x"));
  assert.equal(politica.diagnosticoAprovado, false);
});

test("achado de desafio novo sem pendência registrada reprova o portão incremental", () => {
  const legado = saturada("legado");
  const politica = aplicarPoliticaNiveis(avaliar([legado]), { baseline: gerarBaseline(avaliar([]), { geradoEm: "-" }), migrados: [], pendencias: [] });
  assert.equal(politica.aprovado, false);
  assert.ok(politica.estritos.some((a) => a.criterio === "marco"), "título fora da linha de base é estrito");
});

test("pendência por id: achado novo do mesmo critério no mesmo jogo reprova, e id corrigido fica à vista", () => {
  const relatorio = avaliar([saturada("legado")]);
  const [registrado, ...outros] = achadosDe(relatorio, "marco");
  const politica = aplicarPoliticaNiveis(relatorio, {
    baseline: linhaDeBase,
    migrados: ["legado"],
    pendencias: [{ jogo: "legado", ticket: "14x", ids: [registrado.id, "legado|facil|f1|v0|piso"] }],
  });
  assert.ok(politica.registrados.some((a) => a.id === registrado.id));
  assert.ok(outros.length > 0 && outros.every((a) => politica.estritos.some((e) => e.id === a.id)));
  assert.deepEqual(politica.pendenciasSemAchado, [{ ticket: "14x", id: "legado|facil|f1|v0|piso" }]);
});

test("Cobrinha: solução única ou menos de duas livres no Expert reprova (GOV-JOG-19-03)", () => {
  // Cadeia A ← B ← C ← D sem cobra solta: uma única ordem de saída e uma só livre.
  const unica = [[1, 0], [11, 3], [27, 26], [30, 38]];
  const [avaliacao] = avaliarConfiguracao("cobrinha", { cenarios: [unica] }).avaliacoes;
  assert.equal(avaliacao.metricas.ordens, 1);
  const relatorio = avaliarNiveisCatalogo([jogoPorNivel("cobra-unica", "cobrinha", () => ({ cenarios: [unica, unica] }))]);
  const desafio = achadosDe(relatorio, "desafio");
  assert.ok(desafio.some((a) => a.nivel === "facil" && a.regra === "ordens" && /solução única/.test(a.detalhe)));
  assert.ok(desafio.some((a) => a.nivel === "expert" && a.regra === "livres"));
  assert.ok(!desafio.some((a) => a.nivel === "medio" && a.regra === "livres"), "duas livres só no Expert");
});

// --- Integridade, platô e desafio espacial (PILOTO-01, ticket 14n; GOV-JOG-19-04..06) ---

/** Ligue os Pontos real com `trocar(conjunto, nivel, fase, variante)` aplicado a cada variante. */
const pontosTrocados = (id, trocar) => {
  const pontos = realDe("ligue-pontos");
  const trocarNivel = (config, nivel, fase) => ({ ...config, conjuntos: config.conjuntos.map((c, k) => trocar(c, nivel, fase, k + 1)) });
  return {
    ...pontos,
    id,
    fases: pontos.fases.map((f) => ({
      ...f,
      configuracao: {
        ...trocarNivel(f.configuracao, "facil", f.numero),
        niveis: Object.fromEntries(NIVEIS.slice(1).map((n) => [n, trocarNivel(configDoNivel(f.configuracao, n), n, f.numero)])),
      },
    })),
  };
};

test("integridade: métrica não finita em qualquer variante e fase reprova explicitamente, sem virar 0 nem aceitar pendência", () => {
  // Fase intermediária (6), marco 8 na variante mais difícil e fase 15 na primeira variante.
  const quebrar = { 6: 1, 8: 2, 15: 1 };
  const jogo = pontosTrocados("pontos-nan", (c, nivel, fase, k) =>
    nivel === "medio" && quebrar[fase] === k ? { ...c, pontos: c.pontos.map((p, i) => (i === 2 ? [p[0], Number.NaN] : p)) } : c);
  const relatorio = avaliarNiveisCatalogo([jogo]);
  const integridade = achadosDe(relatorio, "integridade").map((a) => a.id);
  assert.deepEqual(integridade, [
    "pontos-nan|medio|f6|v1|integridade|escolhas",
    "pontos-nan|medio|f8|v2|integridade|escolhas",
    "pontos-nan|medio|f15|v1|integridade|escolhas",
  ]);
  const doMedio = relatorio.achados.filter((a) => a.nivel === "medio" && [6, 8, 15].includes(a.fase));
  assert.ok(!doMedio.some((a) => /escolhas (0|NaN) na fase/.test(a.detalhe)), "ausência não é normalizada nem comparada como número");
  assert.equal(relatorio.jogos[0].niveis.medio[7].criterios.integridade, "FAIL");
  const politica = aplicarPoliticaNiveis(relatorio, {
    baseline: linhaDeBase,
    migrados: ["pontos-nan"],
    pendencias: [{ jogo: "pontos-nan", ticket: "14x", ids: integridade }],
  });
  assert.equal(politica.aprovado, false);
  assert.deepEqual(politica.registrados.filter((a) => a.criterio === "integridade"), [], "dado inválido não tem dispensa");
});

test("integridade: métrica que o motor não produz reprova em toda variante; progressão de fase com NaN também", () => {
  const regua = { feira: { ...REGUA_SINTETICA.feira, secundarias: ["ausente"] } };
  const relatorio = avaliarNiveisCatalogo([feira(progressaoReal)], { regua });
  assert.equal(achadosDe(relatorio, "integridade").length, 4 * 15 * 2);
  assert.ok(achadosDe(relatorio, "integridade").every((a) => a.regra === "ausente" && a.variante));
  assert.equal(relatorio.aprovado, false);
  const jogo = pontosTrocados("pontos-raiz-nan", (c, nivel, fase) =>
    nivel === "facil" && fase === 8 ? { ...c, passo: undefined, pontos: [[Number.NaN, 1], ...c.pontos.slice(1)] } : c);
  const progressao = achadosDe(avaliarNiveisCatalogo([jogo]), "progressao-fase");
  assert.ok(progressao.some((a) => a.nivel === "facil" && a.fase === 8 && /passo 1 → NaN: métrica ausente ou não finita/.test(a.detalhe)));
  assert.ok(progressao.some((a) => a.nivel === "facil" && a.fase === 9 && /não finita/.test(a.detalhe)), "a fase seguinte também não compara com NaN");
});

test("novo motor sem medidor de desafio não é aprovado: lacuna impeditiva no portão", () => {
  const relatorio = avaliarNiveisCatalogo([feira(progressaoReal, "feira-nova")], { regua: {} });
  assert.ok(relatorio.achados.some((a) => a.id === "feira-nova|*|f0|v0|desafio"));
  const politica = aplicarPoliticaNiveis(relatorio, { baseline: linhaDeBase, migrados: [], pendencias: [] });
  assert.equal(politica.aprovado, false);
});

test("platô: 11 fases finais só com contagem crescente e decisão igual reprovam; consolidação de até 4 fases é aceita", () => {
  // Feira não mista: composição 3 em toda fase, por mais itens que haja; só a contagem cresce (fora da régua).
  const regua = { feira: { metrica: "composicao", secundarias: [], marcos: Object.fromEntries(NIVEIS.map((n) => [n, [3, 3, 3, 3, 3]])) } };
  const relatorio = avaliarNiveisCatalogo([feira(progressaoReal, "so-contagem")], { regua });
  const platos = relatorio.achados.filter((a) => a.regra === "plato");
  for (const nivel of NIVEIS) {
    assert.ok(relatorio.jogos[0].niveis[nivel][14].metricas.itens > relatorio.jogos[0].niveis[nivel][4].metricas.itens);
    assert.deepEqual(platos.filter((a) => a.nivel === nivel).map((a) => a.fase), [10, 15], nivel);
  }
  assert.deepEqual([PLATO_MAX_FASES, PLATO_MAX_FASES_TETO], [4, 5], "calibração do Conselho 14n");
  // Itens sobem até a f5, ficam iguais nas f6–f9 e voltam a subir: consolidação breve.
  const breve = (nivel, fase) => progressaoReal(nivel, fase <= 5 ? fase : fase <= 9 ? 5 : fase - 4);
  assert.deepEqual(avaliarNiveisCatalogo([feira(breve, "consolida")], { regua: REGUA_SINTETICA }).achados.filter((a) => a.regra === "plato"), []);
  // Uma fase a mais parada (f6–f10) é estagnação.
  const longo = (nivel, fase) => progressaoReal(nivel, fase <= 5 ? fase : fase <= 10 ? 5 : fase - 5);
  const parado = avaliarNiveisCatalogo([feira(longo, "estagna")], { regua: REGUA_SINTETICA });
  assert.deepEqual(parado.achados.filter((a) => a.regra === "plato" && a.nivel === "facil").map((a) => a.fase), [10]);
});

test("platô: no teto de referência vale até 5 fases; secundária que sobe zera a conta, oscilar não", () => {
  const longo = (nivel, fase) => progressaoReal(nivel, fase <= 5 ? fase : fase <= 10 ? 5 : fase - 5);
  const tetoFacil = progressaoReal("facil", 5);
  const comTeto = { feira: { ...REGUA_SINTETICA.feira, teto: tetoFacil } };
  const noTeto = avaliarNiveisCatalogo([feira(longo, "teto")], { regua: comTeto }).achados.filter((a) => a.regra === "plato" && a.nivel === "facil");
  assert.deepEqual(noTeto, [], "f6–f10 parado no teto: consolidação de 5 fases");
  const maisLongo = (nivel, fase) => progressaoReal(nivel, fase <= 5 ? fase : fase <= 11 ? 5 : fase - 6);
  const alem = avaliarNiveisCatalogo([feira(maisLongo, "teto-longo")], { regua: comTeto }).achados.filter((a) => a.regra === "plato" && a.nivel === "facil");
  assert.deepEqual(alem.map((a) => a.fase), [11]);
  assert.match(alem[0].detalhe, /5 fases no teto/);
  // Composição parada; itens como secundária: subir sempre conta como avanço, oscilar (sobe e desce) não.
  const regua = { feira: { metrica: "composicao", secundarias: ["itens"], marcos: Object.fromEntries(NIVEIS.map((n) => [n, [3, 3, 3, 3, 3]])) } };
  const sobe = avaliarNiveisCatalogo([feira(progressaoReal, "sobe")], { regua });
  assert.deepEqual(sobe.achados.filter((a) => a.regra === "plato"), []);
  const oscila = (nivel, fase) => progressaoReal(nivel, fase <= 5 ? fase : 5 + ((fase - 5) % 2));
  const osc = avaliarNiveisCatalogo([feira(oscila, "oscila")], { regua });
  assert.deepEqual(osc.achados.filter((a) => a.regra === "plato" && a.nivel === "facil").map((a) => a.fase), [11]);
});

test("Ligue os Pontos: mais pontos num caminho previsível não somam escolhas; a régua reprova o piso espacial", () => {
  const medir = (pontos) => avaliarConfiguracao("tracado", { conjuntos: [{ nome: "Sol", simbolo: "☀️", inicio: 1, passo: 1, pontos }] }).avaliacoes[0].metricas;
  const circulo = (n, raio = 45) => Array.from({ length: n }, (_, i) => [50 + raio * Math.cos((2 * Math.PI * i) / n), 50 + raio * Math.sin((2 * Math.PI * i) / n)].map(Math.round));
  const zigue = [[10, 10], [50, 40], [90, 10], [90, 90], [50, 60], [10, 90]];
  // Só o primeiro passo é escolha: o último ponto da roda está tão perto do 1 quanto o 2 (a direção).
  assert.deepEqual([medir(circulo(28)).pontos, medir(circulo(28)).escolhas], [28, 1]);
  assert.equal(medir(circulo(8)).escolhas, 1, "mais pontos na roda não somam escolhas");
  // A razão de distâncias não depende do tamanho do desenho: metade da escala, mesmas escolhas.
  const metade = zigue.map(([x, y]) => [10 + x / 2, 10 + y / 2]);
  assert.equal(medir(metade).escolhas, medir(zigue).escolhas);
  assert.ok(medir(zigue).escolhas > medir(circulo(28)).escolhas, "seis pontos em zigue-zague pedem mais busca que 28 em roda");
  // Médio com o mesmo número de pontos e passo, mas em roda: pontos e passo passam, escolhas não.
  const jogo = pontosTrocados("pontos-roda", (c, nivel, fase, k) => (nivel === "medio" ? { ...c, pontos: circulo(c.pontos.length, 46 - k) } : c));
  const relatorio = avaliarNiveisCatalogo([jogo]);
  const medio = relatorio.achados.filter((a) => a.nivel === "medio" && CRITERIOS_DESAFIO.includes(a.criterio));
  assert.ok(medio.length > 0 && medio.every((a) => a.regra === "escolhas"), "a contagem segue cumprindo os marcos");
  assert.deepEqual(medio.filter((a) => a.criterio === "piso").map((a) => a.fase).slice(0, 3), [1, 2, 4]);
});

test("Ligue os Pontos no catálogo: todas as variantes medidas em escolhas; Expert f2–f3 sem caminho previsível (14m)", () => {
  const jogo = real.jogos.find((j) => j.id === "ligue-pontos");
  for (const nivel of NIVEIS) for (const f of jogo.niveis[nivel]) assert.ok(f.variantes.every((v) => Number.isInteger(v.metricas.escolhas)), `${nivel} f${f.fase}`);
  for (const f of jogo.niveis.expert.slice(1, 3)) assert.ok(f.variantes.every((v) => v.metricas.escolhas >= 6), `expert f${f.fase}: escolhas`);
  assert.deepEqual(desafioDe(real, "ligue-pontos").map((a) => a.id), []);
  assert.deepEqual(semDono("ligue-pontos"), []);
});
