import assert from "node:assert/strict";
import { fonteApi, fonteWeb } from "./lib-fonte-api.mjs";
import { CATALOGO_JOGO_ORQUESTRA_V2 } from "../prisma/catalogo-jogos-orquestra-v2.mjs";
import { avaliarCatalogo } from "./lib-regua-jogos.mjs";

const COMPRIMENTOS = [
  [2, 2, 3], [2, 3, 3], [2, 3, 4], [3, 3, 4], [3, 4, 4],
  [3, 4, 4], [3, 4, 5], [3, 4, 5], [3, 4, 5], [4, 4, 5],
  [4, 5, 5], [4, 5, 6], [4, 5, 6], [5, 6, 6], [5, 6, 7],
];

const [jogo] = CATALOGO_JOGO_ORQUESTRA_V2;
const { montarConteudoMotor } = fonteApi("desenvolvimento/jogos/motores-jogos");
const { criarPartida } = fonteWeb("componentes/desenvolvimento/jogos/orquestra/partida");

assert.equal(jogo.ativo, false, "ativação do lote é do ticket 07");
assert.equal(jogo.tipoMecanica, "orquestra");
assert.equal(jogo.categoria, "memoria_atencao");
assert.equal(jogo.fases.length, 15);
assert.deepEqual(avaliarCatalogo([jogo]).falhas, []);

for (const [i, fase] of jogo.fases.entries()) {
  const { cenarios } = fase.configuracao;
  assert.ok(cenarios.length >= 2, `fase ${fase.numero}: duas variantes`);
  for (const [v, sequencias] of cenarios.entries()) {
    assert.equal(sequencias.length, 3);
    assert.deepEqual(sequencias.map((s) => s.length), COMPRIMENTOS[i], `fase ${fase.numero} v${v}`);
    assert.equal(new Set(sequencias).size, 3, `fase ${fase.numero} v${v}: sequências distintas`);
    for (const seq of sequencias) assert.match(seq, /^[SOCR]+$/);
    assert.deepEqual(
      montarConteudoMotor("orquestra", fase.configuracao, () => v),
      { tipo: "orquestra", sequencias },
    );
  }
}

assert.deepEqual(jogo.fases[2].configuracao.cenarios[0], ["SO", "CSR", "OCSR"]);
assert.deepEqual(jogo.fases[7].configuracao.cenarios[0], ["COR", "SCOR", "OSRCO"]);
assert.deepEqual(jogo.fases[12].configuracao.cenarios[0], ["ROCS", "CRSRO", "SCOSRC"]);

assert.throws(() => montarConteudoMotor("orquestra", { cenarios: [["SO", "OS"]] }));
assert.throws(() => montarConteudoMotor("orquestra", { cenarios: [["SO", "SO", "SOS"]] }));
assert.throws(() => montarConteudoMotor("orquestra", { cenarios: [["SO", "OX", "SOS"]] }));
assert.throws(() => montarConteudoMotor("orquestra", { cenarios: [["", "OS", "SOS"]] }));

// ORQ-ACE — fase 3 de referência.
const partida = criarPartida(["SO", "CSR", "OCSR"]);
assert.equal(partida.tocar("S"), null, "toque na pronta é descartado");
const token1 = partida.iniciarApresentacao();
assert.equal(partida.estado(), "apresentacao");
assert.equal(partida.tocar("S"), null, "toque durante apresentação é descartado");
assert.equal(partida.finalizarApresentacao(token1), true);
assert.equal(partida.estado(), "resposta");
assert.deepEqual(partida.tocar("S"), { certo: true, cursor: 1 });
assert.deepEqual(partida.tocar("C"), { certo: false, cursor: 1 }, "errar no segundo");
assert.equal(partida.estado(), "erro");
const token2 = partida.iniciarApresentacao();
assert.equal(partida.rodada(), 0, "erro recupera a mesma rodada");
assert.equal(partida.cursor(), 0);
partida.finalizarApresentacao(token2);
assert.deepEqual(partida.tocar("S"), { certo: true, cursor: 1 });
assert.deepEqual(partida.tocar("O"), { certo: true, cursor: 2 });
assert.equal(partida.estado(), "rodada_ok");
const token3 = partida.iniciarApresentacao();
assert.equal(partida.rodada(), 1);
partida.interromperApresentacao();
assert.equal(partida.estado(), "pronta");
assert.notEqual(partida.revisao(), token3);
const token4 = partida.iniciarApresentacao();
partida.finalizarApresentacao(token4);
for (const codigo of "CSR") assert.equal(partida.tocar(codigo).certo, true);
assert.equal(partida.estado(), "rodada_ok");
const tokenRepetir = partida.iniciarApresentacao();
assert.equal(partida.rodada(), 2);
partida.finalizarApresentacao(tokenRepetir);
assert.deepEqual(partida.tocar("O"), { certo: true, cursor: 1 });
const tokenReplay = partida.iniciarApresentacao();
assert.equal(partida.rodada(), 2, "repetir não avança a rodada");
assert.equal(partida.cursor(), 0);
partida.finalizarApresentacao(tokenReplay);
for (const codigo of "OCSR") assert.equal(partida.tocar(codigo).certo, true);
assert.equal(partida.estado(), "concluida");
partida.reiniciar();
assert.equal(partida.estado(), "pronta");
assert.equal(partida.rodada(), 0);

const dupla = criarPartida(["SSROC", "SSROCS", "SSROCSO"]);
const t = dupla.iniciarApresentacao();
dupla.finalizarApresentacao(t);
assert.deepEqual(dupla.tocar("S"), { certo: true, cursor: 1 });
assert.deepEqual(dupla.tocar("S"), { certo: true, cursor: 2 });

console.log("ORQ-ACE: 15 fases, referências, reapresentação, repetição, conclusão e consecutivo.");
