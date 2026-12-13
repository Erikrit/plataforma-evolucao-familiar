/**
 * Cobertura de níveis nos jogos ativos (V2-PALCO 08B).
 * Inventário por jogo e motor; cada nível monta conteúdo jogável.
 * Prova existência e montagem, não progressão: a dificuldade por nível/fase/variante é medida por
 * `npm run regua:niveis -w @pef/api` (PIL-P03-01).
 */
import assert from "node:assert/strict";
import { CATALOGO_JOGOS_E5, ativos } from "../prisma/catalogos-oficiais.mjs";
import { fonteApi } from "./lib-fonte-api.mjs";

const { montarConteudoMotor } = fonteApi("desenvolvimento/jogos/motores-jogos");
const { NIVEIS_JOGO, configDoNivel, niveisComConteudo } = fonteApi("desenvolvimento/jogos/regras-niveis");
const jogosAtivos = ativos(CATALOGO_JOGOS_E5);
const cobertura = [];

assert.ok(jogosAtivos.length >= 14, `esperados ≥14 ativos, veio ${jogosAtivos.length}`);

for (const jogo of jogosAtivos) {
  assert.equal(jogo.fases.length, 15, `${jogo.id} precisa de 15 fases`);
  for (const fase of jogo.fases) {
    assert.deepEqual(
      niveisComConteudo(fase.configuracao),
      [...NIVEIS_JOGO],
      `${jogo.id} fase ${fase.numero} sem os quatro níveis`,
    );
    for (const nivel of NIVEIS_JOGO) {
      const config = configDoNivel(fase.configuracao, nivel);
      assert.ok(config != null, `${jogo.id} ${nivel} fase ${fase.numero}`);
      const montar = (indice) =>
        montarConteudoMotor(jogo.tipoMecanica, config, (n) => Math.min(indice, Math.max(n, 1) - 1));
      const primeira = montar(0);
      assert.ok(primeira?.tipo, `${jogo.id} ${nivel} fase ${fase.numero} sem conteúdo`);
      const segunda = montar(1);
      assert.ok(segunda?.tipo, `${jogo.id} ${nivel} fase ${fase.numero} variante alternativa`);
    }
  }
  cobertura.push({ id: jogo.id, motor: jogo.tipoMecanica, fases: 15, niveis: [...NIVEIS_JOGO] });
}

console.log("NIVEIS-08B cobertura:");
for (const item of cobertura) {
  console.log(`  ${item.id}\t${item.motor}\t${item.fases}×${item.niveis.join(",")}`);
}
console.log(`check-niveis-catalogo: ${cobertura.length} jogos ativos com quatro níveis e 15 fases.`);
