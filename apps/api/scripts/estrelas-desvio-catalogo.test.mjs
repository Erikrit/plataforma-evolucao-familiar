/**
 * Trilha das Estrelas no catálogo (PILOTO-01, ticket 14a): os desvios que a régua conta acontecem na tela.
 * Em toda variante com pedras, na ordem de coleta mais favorável, cada trecho que a régua dá como bloqueado
 * não é resolvido por um toque direto na estrela: a raposa para na pedra e a estrela fica por recolher.
 * Rodar: node --test scripts/estrelas-desvio-catalogo.test.mjs
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { CATALOGO_JOGOS_E5, ativos } from "../prisma/catalogos-oficiais.mjs";
import { fonteApi, fonteWeb } from "./lib-fonte-api.mjs";
import { desviosEstrelas } from "./lib-regua-jogos.mjs";

const sim = fonteWeb("componentes/desenvolvimento/jogos/estrelas/simulacao-estrelas");
const { NIVEIS_JOGO, configDoNivel } = fonteApi("desenvolvimento/jogos/regras-niveis");

/** Partida com a raposa no início do trecho e só a estrela do fim por recolher. */
function tocarDireto(cenario, de, alvo) {
  const fase = { ...cenario, raposa: de, pedraMovel: undefined };
  let e = sim.iniciarEstrelas(sim.criarPartidaEstrelas(fase));
  e = sim.tocarEstrelas(e, fase, cenario.estrelas[alvo]);
  for (let i = 0; i < 1200 && e.destino; i += 1) e = sim.avancarEstrelas(e, fase, 1 / 60, false);
  return e.coletadas.includes(alvo);
}

test("14a: trecho bloqueado pela régua não se resolve com um toque direto, em todas as variantes", () => {
  const jogo = ativos(CATALOGO_JOGOS_E5).find((item) => item.id === "trilha-estrelas");
  assert.ok(jogo, "Trilha das Estrelas ativa");
  const resolvidos = [];
  let trechos = 0;
  for (const nivel of NIVEIS_JOGO) {
    for (const fase of jogo.fases) {
      for (const [indice, cenario] of configDoNivel(fase.configuracao, nivel).cenarios.entries()) {
        if (!cenario.pedras?.length) continue;
        const { desvios, ordem } = desviosEstrelas(cenario);
        assert.ok(desvios >= 1, `${nivel} f${fase.numero} v${indice + 1}: pedras sem desvio obrigatório`);
        const pontos = [cenario.raposa, ...ordem.map((k) => cenario.estrelas[k])];
        ordem.forEach((alvo, passo) => {
          const de = pontos[passo];
          // Só os trechos que a régua conta: os demais podem ser retos.
          const bloqueado = desviosEstrelas({ raposa: de, estrelas: [cenario.estrelas[alvo]], pedras: cenario.pedras }).desvios === 1;
          if (!bloqueado) return;
          trechos += 1;
          if (tocarDireto(cenario, de, alvo)) resolvidos.push(`${nivel} f${fase.numero} v${indice + 1} trecho ${passo + 1}`);
        });
      }
    }
  }
  assert.ok(trechos >= 100, `trechos bloqueados conferidos: ${trechos}`);
  assert.deepEqual(resolvidos, [], "toque direto atravessou ou contornou a pedra sozinho");
});
