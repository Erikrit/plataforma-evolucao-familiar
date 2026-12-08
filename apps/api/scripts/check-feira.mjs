import assert from "node:assert/strict";
import { fonteApi, fonteWeb } from "./lib-fonte-api.mjs";
import { CATALOGO_JOGO_FEIRA_V2 } from "../prisma/catalogo-jogos-feira-v2.mjs";
import { avaliarCatalogo } from "./lib-regua-jogos.mjs";

const [jogo] = CATALOGO_JOGO_FEIRA_V2;
const { montarConteudoMotor } = fonteApi("desenvolvimento/jogos/motores-jogos");
const { criarPartida, diferencaPedido, LIMITE_CESTA } = fonteWeb(
  "componentes/desenvolvimento/jogos/feira/partida",
);

assert.equal(jogo.ativo, false, "ativação do lote é do ticket 07");
assert.equal(jogo.tipoMecanica, "feira");
assert.equal(jogo.categoria, "numeros");
assert.equal(jogo.fases.length, 15);
assert.deepEqual(avaliarCatalogo([jogo]).falhas, []);

for (const [i, fase] of jogo.fases.entries()) {
  const { cenarios } = fase.configuracao;
  assert.ok(cenarios.length >= 2, `fase ${fase.numero}: duas variantes`);
  for (const [v, pedidos] of cenarios.entries()) {
    assert.equal(pedidos.length, 3, `fase ${fase.numero} v${v}: três pedidos`);
    assert.equal(new Set(pedidos.map((p) => p.join(","))).size, 3, `fase ${fase.numero} v${v}: pedidos distintos`);
    for (const pedido of pedidos) {
      assert.equal(pedido.length, 3);
      const soma = pedido.reduce((a, b) => a + b, 0);
      assert.ok(soma >= 1 && soma <= 12, `fase ${fase.numero}: soma ${soma}`);
      for (const n of pedido) assert.ok(Number.isInteger(n) && n >= 0);
    }
    assert.deepEqual(
      montarConteudoMotor("feira", fase.configuracao, () => v),
      { tipo: "feira", pedidos },
    );
  }
}

assert.deepEqual(jogo.fases[2].configuracao.cenarios[0], [[3, 0, 0], [0, 4, 0], [2, 0, 2]]);
assert.deepEqual(jogo.fases[7].configuracao.cenarios[0], [[0, 0, 5], [3, 0, 2], [0, 4, 3]]);
assert.deepEqual(jogo.fases[12].configuracao.cenarios[0], [[4, 3, 0], [5, 0, 3], [2, 3, 4]]);

assert.throws(() => montarConteudoMotor("feira", { cenarios: [[[1, 0, 0], [0, 1, 0]]] }));
assert.throws(() => montarConteudoMotor("feira", { cenarios: [[[1, 0, 0], [1, 0, 0], [0, 1, 0]]] }));
assert.throws(() => montarConteudoMotor("feira", { cenarios: [[[13, 0, 0], [0, 1, 0], [0, 0, 1]]] }));

// FEI-ACE — pedido 2M+2P: 4 maçãs falham; corrigir; tipo ausente exige remoção; três pedidos; sem avanço duplo.
const partida = criarPartida([[2, 0, 2], [0, 3, 0], [1, 1, 1]]);
assert.equal(partida.acrescentar(0), "Na cesta: 1 item.");
partida.acrescentar(0);
partida.acrescentar(0);
partida.acrescentar(0);
assert.equal(partida.conferir(), "erro");
assert.match(diferencaPedido([2, 0, 2], partida.cesta()), /Retire 2 maçãs/);
assert.match(partida.diferenca(), /Retire 2 maçãs/);
partida.remover(0);
partida.remover(0);
assert.equal(partida.acrescentar(2), "Na cesta: 3 itens.");
partida.acrescentar(2);
assert.equal(partida.conferir(), "ok");
assert.equal(partida.estado(), "pedido_ok");
assert.equal(partida.acrescentar(0), null, "edição bloqueada após pedido certo");
assert.equal(partida.conferir(), "proximo");
assert.equal(partida.rodada(), 1);
assert.deepEqual(partida.cesta(), []);
assert.equal(partida.estado(), "editando");
assert.equal(partida.conferir(), "erro", "cesta vazia no segundo pedido");
for (const t of [1, 1, 1]) partida.acrescentar(t);
assert.equal(partida.conferir(), "ok");
assert.equal(partida.conferir(), "proximo");
assert.equal(partida.rodada(), 2);
// Terceiro pedido [1,1,1]: sobra de tipo ok; testar remoção de tipo ausente no segundo pedido.
partida.reiniciar();
for (const t of [0, 0, 2, 2]) partida.acrescentar(t);
assert.equal(partida.conferir(), "ok");
assert.equal(partida.conferir(), "proximo");
partida.acrescentar(0);
assert.equal(partida.conferir(), "erro", "maçã não pedida no segundo pedido");
assert.match(partida.diferenca(), /Retire 1 maçã/);
partida.remover(0);
for (const t of [1, 1, 1]) partida.acrescentar(t);
assert.equal(partida.conferir(), "ok");
assert.equal(partida.conferir(), "proximo");
for (const t of [0, 1, 2]) partida.acrescentar(t);
assert.equal(partida.conferir(), "concluida");
assert.equal(partida.estado(), "concluida");
assert.equal(partida.conferir(), null);
assert.equal(partida.conferir(), null, "clique repetido não avança após concluir");

const cheia = criarPartida([[2, 0, 0], [0, 2, 0], [0, 0, 2]]);
for (let i = 0; i < LIMITE_CESTA; i += 1) assert.ok(cheia.acrescentar(0));
assert.match(cheia.acrescentar(0), /Cesta cheia/);

console.log("FEI-ACE: 15 fases, referências, conferência por tipo, avanço único e limite da cesta.");
