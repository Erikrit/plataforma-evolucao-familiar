/**
 * CAT-03 — curadoria das fases e validação pelos motores. Desde o PILOTO-01, ticket 14p
 * (GOV-JOG-19-14), só Entrega no jardim segue no arquivo: Pares de sombras, Ache o intruso e
 * Palavra e figura saíram do catálogo.
 */
import assert from "node:assert/strict";
import { fonteApi } from "./lib-fonte-api.mjs";
import { CATALOGO_JOGOS_EXPANSAO_E5 } from "../prisma/catalogo-jogos-expansao-e5.mjs";

const { montarConteudoMotor, obterMotor } = fonteApi("desenvolvimento/jogos/motores-jogos");
const { CATEGORIAS_BIBLIOTECA } = fonteApi("desenvolvimento/constantes-desenvolvimento");

assert.deepEqual(CATALOGO_JOGOS_EXPANSAO_E5.map((jogo) => jogo.id), ["entrega-jardim"]);

const totalFases = CATALOGO_JOGOS_EXPANSAO_E5.reduce((acc, jogo) => acc + jogo.fases.length, 0);
// Ticket 09: 15 fases por jogo, em três trilhas; a dificuldade é medida pela régua (test:regua).
assert.equal(totalFases, 15);

function rodada(tipo, config, indice) {
  let sorteios = 0;
  return montarConteudoMotor(tipo, config, () => (sorteios++ === 0 ? indice : 0));
}

function alcancavel(mapa, origem, destino, exigidos = []) {
  const indicePonto = new Map(
    exigidos.map((ponto, indice) => [`${ponto.linha}/${ponto.coluna}`, indice]),
  );
  const mascaraCompleta = (1 << exigidos.length) - 1;
  const fila = [{ ...origem, mascara: 0 }];
  const visitados = new Set([`${origem.linha}/${origem.coluna}/0`]);
  for (let i = 0; i < fila.length; i += 1) {
    const atual = fila[i];
    let mascara = atual.mascara;
    const chaveCelula = `${atual.linha}/${atual.coluna}`;
    if (indicePonto.has(chaveCelula)) {
      mascara |= 1 << indicePonto.get(chaveCelula);
    }
    if (
      atual.linha === destino.linha
      && atual.coluna === destino.coluna
      && mascara === mascaraCompleta
    ) {
      return true;
    }
    for (const [dl, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const linha = atual.linha + dl;
      const coluna = atual.coluna + dc;
      const celula = mapa[linha]?.[coluna];
      if (!celula || celula === "#") continue;
      const chave = `${linha}/${coluna}/${mascara}`;
      if (visitados.has(chave)) continue;
      visitados.add(chave);
      fila.push({ linha, coluna, mascara });
    }
  }
  return false;
}

for (const jogo of CATALOGO_JOGOS_EXPANSAO_E5) {
  assert.ok(CATEGORIAS_BIBLIOTECA.includes(jogo.categoria));
  assert.ok(jogo.tipoMecanica);
  obterMotor(jogo.tipoMecanica);
  assert.deepEqual(jogo.fases.map((fase) => fase.numero), Array.from({ length: 15 }, (_, i) => i + 1));
  for (const fase of jogo.fases) {
    assert.ok(fase.titulo && fase.objetivo);
    const config = obterMotor(jogo.tipoMecanica).validarConfiguracao(fase.configuracao);
    assert.ok(config);

    if (jogo.tipoMecanica === "labirinto") {
      const esperados = [...fase.configuracao.mapas[0].join("")].filter((c) => c === "P").length;
      assert.ok(esperados >= 1 && fase.configuracao.mapas.length >= 2);
      for (const [indice, mapa] of fase.configuracao.mapas.entries()) {
        const conteudo = rodada("labirinto", fase.configuracao, indice);
        assert.equal(conteudo.tipo, "labirinto");
        assert.equal(conteudo.pontos.length, esperados);
        assert.ok(alcancavel(mapa, conteudo.inicio, conteudo.chegada, conteudo.pontos));
      }
    }
  }
}

console.log("check-cat-03: Entrega no jardim, 15 fases, variantes e motor validados");
