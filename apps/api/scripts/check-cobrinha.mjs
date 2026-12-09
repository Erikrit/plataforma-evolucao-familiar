import assert from "node:assert/strict";
import { fonteApi, fonteWeb } from "./lib-fonte-api.mjs";
import {
  CATALOGO_JOGO_COBRINHA_V2,
  COBRINHA_REFERENCIA_SEIS,
} from "../prisma/catalogo-jogos-cobrinha-v2.mjs";
import { enriquecerFasesComNiveis } from "../prisma/niveis-catalogo.mjs";
import { avaliarCatalogo } from "./lib-regua-jogos.mjs";

const [bruto] = CATALOGO_JOGO_COBRINHA_V2;
const jogo = { ...bruto, fases: enriquecerFasesComNiveis(bruto.fases) };
const { montarConteudoMotor } = fonteApi("desenvolvimento/jogos/motores-jogos");
const { NIVEIS_JOGO, configDoNivel, niveisComConteudo } = fonteApi("desenvolvimento/jogos/regras-niveis");
assert.deepEqual(avaliarCatalogo([jogo]).falhas, []);

const { CELULA, LADO_GRADE, criarPartida } = fonteWeb(
  "componentes/desenvolvimento/jogos/cobrinha/partida",
);
assert.equal(CELULA, 64, "HOM-08F-01: grade alinhada aos botões de toque");
assert.equal(LADO_GRADE, 512);

for (const fase of jogo.fases) {
  assert.deepEqual(niveisComConteudo(fase.configuracao), [...NIVEIS_JOGO]);
  const facil = configDoNivel(fase.configuracao, "facil");
  const comprimentoMinimo = 3 + Math.floor((fase.numero - 1) / 5);
  for (const [i, cenario] of facil.cenarios.entries()) {
    // Curva vigente: 4 → 5 → 6 a cada 5 fases. Teto Fácil=5 = NEEDS_DECISION (régua).
    assert.equal(cenario.length, 4 + Math.floor((fase.numero - 1) / 5));
    const maxCorpo = Math.max(...cenario.map((cobra) => cobra.length));
    assert.ok(
      maxCorpo >= Math.min(comprimentoMinimo, fase.numero <= 10 ? comprimentoMinimo : 4),
      `fase ${fase.numero} v${i}: comprimento máximo ${maxCorpo} < curva`,
    );
    assert.deepEqual(montarConteudoMotor("cobrinha", facil, () => i), { tipo: "cobrinha", cobras: cenario });
  }
  const medio = configDoNivel(fase.configuracao, "medio");
  for (const [i, cenario] of medio.cenarios.entries()) {
    // HOM-08F-03: Médio inicia e permanece com 6 cobras.
    assert.equal(cenario.length, 6, `Médio fase ${fase.numero} v${i}: 6 cobras`);
    assert.deepEqual(montarConteudoMotor("cobrinha", medio, () => i), { tipo: "cobrinha", cobras: cenario });
  }
  for (const nivel of NIVEIS_JOGO) {
    if (nivel === "facil" || nivel === "medio") continue;
    const config = configDoNivel(fase.configuracao, nivel);
    assert.ok(config.cenarios.length >= 2, `${nivel} fase ${fase.numero} precisa de variantes`);
    for (const [i, cenario] of config.cenarios.entries()) {
      assert.ok(
        Math.max(...cenario.map((cobra) => cobra.length)) >= 3,
        `${nivel} fase ${fase.numero} v${i}: corpo com segmentos`,
      );
      assert.deepEqual(montarConteudoMotor("cobrinha", config, () => i), { tipo: "cobrinha", cobras: cenario });
    }
  }
}

const referencia = COBRINHA_REFERENCIA_SEIS;
assert.deepEqual(configDoNivel(jogo.fases[0].configuracao, "medio").cenarios[0], referencia);
assert.deepEqual(referencia, [
  [43,44,45,53,61,62,54,55,47,46], [0,8,16,17,25,33,32,40,41],
  [56,48,49,57,58,59,51,50,42], [9,10,18,26,27,35,34],
  [19,20,12,13,21,29,28,36], [15,14,22,23,31,30,38,39],
]);
for (const invalido of [
  [[7,8], [10,11], [20,21], [30,31]], // Quebra entre linhas.
  [[1,0], [0,8], [20,21], [30,31]], // Segmento compartilhado.
  [[1,0], [6,7], [20,21], [30,31]], // Duas rotas se bloqueiam.
  [[1,0,8,9,10,2], [16,17], [25,26], [32,33]], // Próprio corpo na rota.
]) assert.throws(() => montarConteudoMotor("cobrinha", { cenarios: [invalido] }));
const distante = criarPartida([[1,0], [7,15], [20,21], [30,31]]);
assert.equal(distante.tentar(0).bloqueador, 1);
assert.equal(distante.restantes().length, 4);
const partida = criarPartida(referencia);
assert.equal(partida.tentar(34).bloqueador, 1);
assert.equal(partida.tentar(18).bloqueador, 1);
const roxa = partida.tentar(41);
assert.equal(roxa.cobra, 1);
assert.equal(partida.tentar(0), null);
partida.reiniciar();
assert.equal(partida.finalizar(roxa), false);
assert.equal(partida.restantes().length, 6);
for (const casa of [17, 34, 19, 56, 43, 15]) {
  const saida = partida.tentar(casa);
  assert.equal(saida.bloqueador, null);
  assert.equal(partida.finalizar(saida), true);
  assert.equal(partida.finalizar(saida), false);
}
assert.equal(partida.restantes().length, 0);
console.log("COB-ACE: 15 fases, Médio=6, referência, bloqueio, concorrência e reinício.");
