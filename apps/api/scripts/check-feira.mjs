import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fonteApi, fonteWeb } from "./lib-fonte-api.mjs";
import { CATALOGO_JOGO_FEIRA_V2 } from "../prisma/catalogo-jogos-feira-v2.mjs";
import { avaliarCatalogo } from "./lib-regua-jogos.mjs";
import { avaliarNiveisCatalogo, pendenciaDoAchado } from "./lib-regua-niveis.mjs";

const [jogo] = CATALOGO_JOGO_FEIRA_V2;
const { montarConteudoMotor } = fonteApi("desenvolvimento/jogos/motores-jogos");
const { criarPartida, diferencaPedido, LIMITE_CESTA } = fonteWeb(
  "componentes/desenvolvimento/jogos/feira/partida",
);

assert.notEqual(jogo.ativo, false, "lote 2D ativo no ticket 07");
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
// HOM-08E-04: pedido certo avança na hora (sem segundo toque em Próximo pedido).
assert.equal(partida.conferir(), "proximo");
assert.equal(partida.rodada(), 1);
assert.deepEqual(partida.cesta(), []);
assert.equal(partida.estado(), "editando");
assert.equal(partida.conferir(), "erro", "cesta vazia no segundo pedido");
for (const t of [1, 1, 1]) partida.acrescentar(t);
assert.equal(partida.conferir(), "proximo");
assert.equal(partida.rodada(), 2);
// Terceiro pedido [1,1,1]: sobra de tipo ok; testar remoção de tipo ausente no segundo pedido.
partida.reiniciar();
for (const t of [0, 0, 2, 2]) partida.acrescentar(t);
assert.equal(partida.conferir(), "proximo");
partida.acrescentar(0);
assert.equal(partida.conferir(), "erro", "maçã não pedida no segundo pedido");
assert.match(partida.diferenca(), /Retire 1 maçã/);
partida.remover(0);
for (const t of [1, 1, 1]) partida.acrescentar(t);
assert.equal(partida.conferir(), "proximo");
for (const t of [0, 1, 2]) partida.acrescentar(t);
assert.equal(partida.conferir(), "concluida");
assert.equal(partida.estado(), "concluida");
assert.equal(partida.conferir(), null);
assert.equal(partida.conferir(), null, "clique repetido não avança após concluir");

const cheia = criarPartida([[2, 0, 0], [0, 2, 0], [0, 0, 2]]);
for (let i = 0; i < LIMITE_CESTA; i += 1) assert.ok(cheia.acrescentar(0));
assert.match(cheia.acrescentar(0), /Cesta cheia/);

// PIL-P03-01/06 (PILOTO-01 05): o nível sobe a composição (tipos por pedido) e a fase sobe a quantidade.
// Pareceres de 17/12/2026 registrados no ticket; Fácil aceito intacto.
const { NIVEIS_JOGO, configDoNivel, niveisComConteudo } = fonteApi("desenvolvimento/jogos/regras-niveis");
const somaPedido = (p) => p[0] + p[1] + p[2];
const tiposPedido = (p) => p.filter((n) => n > 0).length;
const padrao = (pedidos) => pedidos.map(tiposPedido).sort().join("-");
const PADROES = {
  medio: ["2-2-2", "2-2-3", "2-3-3"],
  dificil: ["2-2-3", "2-3-3", "3-3-3"],
  expert: ["2-3-3", "3-3-3", "3-3-3"],
};
/** Tetos da pedagogia e da ux-ui por nível e fase (1 a 15): por tipo e por pedido. */
const TETOS = {
  medio: (n) => ({ tipo: n <= 2 ? 2 : 5, pedido: 11 }),
  dificil: () => ({ tipo: 5, pedido: 10 }),
  expert: (n) => ({ tipo: n >= 13 ? 7 : 6, pedido: n >= 12 ? 11 : 10 }),
};

assert.equal(
  createHash("sha256").update(JSON.stringify(jogo.fases.map((f) => configDoNivel(f.configuracao, "facil").cenarios))).digest("hex"),
  // 14m: só a f6 mudou (terceiro pedido com três tipos, mesma quantidade), para a composição não cair da f5.
  "23c372217811a3de81b367defbcc6b9d3fc5c71e2dcd335d88d4b73d34f8b627",
  "Fácil aceito na V2, salvo a f6 do 14m",
);

const vistos = new Map();
for (const fase of jogo.fases) {
  assert.deepEqual(niveisComConteudo(fase.configuracao), [...NIVEIS_JOGO], `fase ${fase.numero}: 4 níveis próprios`);
  let antes = null;
  for (const nivel of NIVEIS_JOGO) {
    const config = configDoNivel(fase.configuracao, nivel);
    assert.ok(config.cenarios.length >= 2, `${nivel} fase ${fase.numero}: duas variantes`);
    const medidas = config.cenarios.map((pedidos, v) => {
      const onde = `${nivel} fase ${fase.numero} v${v + 1}`;
      assert.deepEqual(montarConteudoMotor("feira", config, () => v), { tipo: "feira", pedidos }, onde);
      // Sem repetir a configuração em outra fase ou nível, nem só trocando a ordem dos pedidos.
      const chave = pedidos.map((p) => p.join(",")).sort().join("/");
      assert.ok(!vistos.has(chave), `${onde} repete ${vistos.get(chave)}`);
      vistos.set(chave, onde);
      if (nivel !== "facil") {
        assert.equal(padrao(pedidos), PADROES[nivel][Math.floor((fase.numero - 1) / 5)], `${onde}: tipos por pedido`);
        const teto = TETOS[nivel](fase.numero);
        for (const p of pedidos) {
          assert.ok(Math.max(...p) <= teto.tipo, `${onde}: ${p} acima de ${teto.tipo} por tipo`);
          assert.ok(somaPedido(p) <= teto.pedido, `${onde}: ${p} acima de ${teto.pedido} itens`);
        }
      }
      return { tipos: pedidos.reduce((t, p) => t + tiposPedido(p), 0), itens: pedidos.reduce((t, p) => t + somaPedido(p), 0) };
    });
    const facilima = {
      tipos: Math.min(...medidas.map((m) => m.tipos)),
      itens: Math.min(...medidas.map((m) => m.itens)),
    };
    // Na mesma fase, o nível de cima não tem menos tipos nem menos itens e cresce em ao menos um.
    if (antes) {
      const onde = `fase ${fase.numero} ${nivel}`;
      assert.ok(facilima.tipos >= antes.tipos && facilima.itens >= antes.itens, `${onde}: não cai em relação ao nível de baixo`);
      assert.ok(facilima.tipos > antes.tipos || facilima.itens > antes.itens, `${onde}: cresce em tipos ou itens`);
    }
    antes = facilima;
  }
}

/**
 * Achado de desafio com pendência registrada (14b) fica com o ticket dono, como no portão da régua; qualquer outro
 * reprova. Devolve os achados sem dono, os com dono e os ids registrados para a Feira que não aparecem mais.
 */
function conferirRegua(catalogo, pendencias) {
  const { achados } = avaliarNiveisCatalogo([catalogo]);
  const comDono = achados.filter((a) => pendenciaDoAchado(a, pendencias));
  const ids = new Set(achados.map((a) => a.id));
  const obsoletos = pendencias.filter((p) => p.jogo === catalogo.id).flatMap((p) => p.ids.filter((id) => !ids.has(id)));
  return { semDono: achados.filter((a) => !comDono.includes(a)).map((a) => `${a.id}: ${a.detalhe}`), comDono, obsoletos };
}

// GOV-JOG-19-09: contrato da exceção, com a f6 de antes do 14m (composição 5 → 4 no Fácil).
{
  const idF6 = "feira-quintal|facil|f6|v0|desafio";
  const f6Antes = [[[5, 0, 0], [0, 5, 0], [3, 0, 2]], [[0, 5, 0], [0, 0, 5], [0, 3, 2]]];
  const antigo = {
    ...jogo,
    fases: jogo.fases.map((f) => (f.numero === 6 ? { ...f, configuracao: { ...f.configuracao, cenarios: f6Antes } } : f)),
  };
  const dono = (ids) => [{ ticket: "14x", jogo: jogo.id, ids }];
  const conhecido = conferirRegua(antigo, dono([idF6]));
  assert.deepEqual([conhecido.semDono, conhecido.comDono.map((a) => a.id)], [[], [idF6]], "id conhecido fica pendente com o dono");
  assert.notDeepEqual(conferirRegua(antigo, dono(["feira-quintal|facil|f7|v0|desafio"])).semDono, [], "outro id não cobre o achado");
  assert.equal(pendenciaDoAchado({ id: idF6, criterio: "integridade" }, dono([idF6])), undefined, "critério fora do desafio não tem dono");
  assert.notDeepEqual(conferirRegua(antigo, []).semDono, [], "retirar o id antes de corrigir reprova");
  assert.deepEqual(conferirRegua(jogo, dono([idF6])).obsoletos, [idF6], "id corrigido e ainda registrado fica à vista");
}

const { pendencias } = JSON.parse(readFileSync(new URL("./regua-niveis-migrados.json", import.meta.url), "utf8"));
const regua = conferirRegua(jogo, pendencias);
assert.deepEqual(regua.semDono, [], "régua por nível estrita na Feira");
assert.deepEqual(regua.obsoletos, [], "pendência da Feira sem achado: retirar o id de regua-niveis-migrados.json");

console.log("FEI-ACE: 15 fases, referências, conferência por tipo, avanço único e limite da cesta.");
if (regua.comDono.length) {
  const donos = [...new Set(regua.comDono.map((a) => pendenciaDoAchado(a, pendencias).ticket))].join(", ");
  console.log(`PIL-P03-06: 4 níveis × 15 fases, composição por nível, tetos e sem repetição; régua por nível NÃO APROVADA: ${regua.comDono.length} achado(s) de desafio com dono (${donos}).`);
} else {
  console.log("PIL-P03-06: 4 níveis × 15 fases, composição por nível, tetos, sem repetição e régua por nível sem achados.");
}
