/**
 * Canais do Jardim (PILOTO-01, ticket 13; PIL-P04-01/02/04). Confere o catálogo que a carga publica:
 * 4 níveis × 15 fases × 2 cenários resolúveis e próprios, matriz de conceitos da revisão v1, régua
 * estrita por nível, motor da API, dados congelados iguais ao gerador, dica que sempre aponta progresso
 * e busca do solucionador dentro do orçamento do aparelho.
 * Rodar: node scripts/check-canais.mjs (também em npm run check:e5 -w @pef/api)
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fonteApi, fonteWeb } from "./lib-fonte-api.mjs";
import { CATALOGO_JOGO_CANAIS_V2 } from "../prisma/catalogo-jogos-canais-v2.mjs";
import { REFERENCIAS_CANAIS } from "../prisma/catalogo-jogos-canais-referencias.mjs";
import { avaliarCatalogo } from "./lib-regua-jogos.mjs";
import { avaliarNiveisCatalogo } from "./lib-regua-niveis.mjs";
import { gerarCenariosCanais, serializarDados } from "./gerar-canais.mjs";

const [jogo] = CATALOGO_JOGO_CANAIS_V2;
const M = fonteWeb("componentes/desenvolvimento/jogos/canais/motor");
const { montarConteudoMotor } = fonteApi("desenvolvimento/jogos/motores-jogos");
const { configDoNivel, NIVEIS_JOGO } = fonteApi("desenvolvimento/jogos/regras-niveis");

assert.equal(jogo.id, "canais-jardim");
assert.equal(jogo.tipoMecanica, "canais");
assert.notEqual(jogo.ativo, false);
assert.equal(jogo.fases.length, 15);
assert.deepEqual(avaliarCatalogo([jogo]).falhas, []);

// Régua estrita por nível: 4 × 15 × todas as variantes, sem achado.
const regua = avaliarNiveisCatalogo([jogo]);
assert.deepEqual(regua.achados.map((a) => `${a.id} ${a.detalhe}`), []);
assert.equal(regua.cobertura.configuracoes, 60);

// Dados congelados = saída do gerador (mudou o gerador: npm run canais:gerar -w @pef/api).
const congelados = readFileSync(new URL("../prisma/catalogo-jogos-canais-dados.mjs", import.meta.url), "utf8").replace(/\r\n/g, "\n");
assert.equal(congelados, serializarDados(gerarCenariosCanais()), "dados de Canais divergem do gerador");

// Referências da versão aprovada, idênticas, como variante 1 das fases 1 e 3 do Fácil.
assert.deepEqual(jogo.fases[0].configuracao.cenarios[0], REFERENCIAS_CANAIS[1]);
assert.deepEqual(jogo.fases[2].configuracao.cenarios[0], REFERENCIAS_CANAIS[3]);

const tempoBusca = [];
const vistos = new Map();
for (const nivel of NIVEIS_JOGO) {
  for (const [i, fase] of jogo.fases.entries()) {
    const { cenarios } = configDoNivel(fase.configuracao, nivel);
    assert.equal(cenarios.length, 2, `${nivel} f${i + 1}: duas variantes`);
    for (const [v, f] of cenarios.entries()) {
      const onde = `${nivel} f${i + 1} v${v + 1}`;
      assert.deepEqual(M.problemasDeForma(f), [], onde);
      const chave = JSON.stringify(f);
      assert.equal(vistos.get(chave), undefined, `${onde} repete ${vistos.get(chave)}`);
      vistos.set(chave, onde);

      const inicio = performance.now();
      const med = M.medir(f);
      tempoBusca.push(performance.now() - inicio);
      assert.ok(med && med.solucoes >= 1 && med.solucoes <= 2, `${onde}: 1 ou 2 soluções`);
      assert.equal(med.resolvidaNoInicio, false, `${onde} começa resolvida`);

      // Matriz de conceitos (decisão 5 do aceite): giro → bifurcação → comportas → reservatório → três
      // canteiros → escolha entre caminhos; Médio, Difícil e Expert começam com comportas.
      if (nivel === "facil" && i < 2) assert.ok(med.canteiros === 1 && med.comportas === 0, `${onde}: só giro`);
      if (nivel === "facil" && i >= 2 && i < 4) assert.ok(med.canteiros === 2 && med.comportas === 0, `${onde}: bifurcação`);
      if (nivel !== "facil" || i >= 4) assert.ok(med.comportas >= 1, `${onde}: comporta no caminho`);
      if (nivel === "facil" && i >= 7 && i < 10) assert.ok(med.armadilhas >= 1, `${onde}: reservatório decide`);
      if (nivel === "facil" && i >= 10 && i < 13) assert.equal(med.canteiros, 3, `${onde}: três canteiros`);
      // Escolha entre caminhos: há outro caminho até um canteiro, que o reservatório não deixa somar ao primeiro.
      if (nivel === "facil" && i >= 13) assert.ok(med.armadilhas >= 1 && med.canteiros >= 2, `${onde}: escolha entre caminhos`);
      if (nivel !== "facil" && i >= 5) assert.ok(med.armadilhas >= 1, `${onde}: reservatório decide`);
      if (nivel !== "facil" && i >= 10) assert.equal(med.canteiros, 3, `${onde}: três canteiros`);

      // Toda solução aplicada vence, com o gasto do solucionador.
      for (const sol of M.solucoes(f)) {
        const est = M.estadoInicial(f);
        for (const p of M.toques(f, est, sol)) {
          if (f.pecas[p].tipo === "cano") est.giros[p] = (est.giros[p] + 1) % 4;
          else est.abertas[p] = !est.abertas[p];
        }
        const r = M.simular(f, est);
        assert.ok(r.vitoria && r.gasto === sol.custo, `${onde}: solução aplicada vence`);
      }

      // J2D-04: o 1º pedido de dica não destaca peça; seguir só o 2º resolve.
      const est = M.estadoInicial(f);
      assert.equal(M.dica(f, est, 1, false).destaque, null, onde);
      let passos = 0;
      while (!M.simular(f, est).vitoria) {
        assert.ok(++passos <= 60, `${onde}: a dica não leva à solução`);
        const { destaque } = M.dica(f, est, 2, true);
        assert.notEqual(destaque, null, `${onde}: dica sem destaque antes de resolver`);
        if (f.pecas[destaque].tipo === "cano") est.giros[destaque] = (est.giros[destaque] + 1) % 4;
        else est.abertas[destaque] = !est.abertas[destaque];
      }

      // Motor da API: valida a forma e entrega o cenário sorteado.
      assert.deepEqual(montarConteudoMotor("canais", { cenarios }, () => v), { tipo: "canais", fase: f });
    }
  }
}
assert.equal(vistos.size, 120);

// Orçamento do aparelho (PIL-P04-03): resolver e medir cabe folgado num toque de dica.
const pior = Math.max(...tempoBusca);
assert.ok(pior < 400, `busca mais lenta ${pior.toFixed(0)} ms`);

// O motor da API recusa cenário mal formado.
const base = REFERENCIAS_CANAIS[1];
const recusa = (cenario) => assert.throws(() => montarConteudoMotor("canais", { cenarios: [cenario] }));
recusa({ ...base, reservatorio: 0 });
recusa({ ...base, pecas: [...base.pecas, { tipo: "cano", x: 6, y: 0, m: 5 }] });
recusa({ ...base, pecas: [...base.pecas, { tipo: "cano", x: 1, y: 2, m: 5 }] });
recusa({ ...base, pecas: [...base.pecas, { tipo: "comporta", x: 3, y: 3, m: 3, aberta: true }] });
recusa({ ...base, pecas: [...base.pecas, { tipo: "torneira", x: 3, y: 3, m: 5 }] });
recusa({ ...base, canteiros: [] });
assert.throws(() => montarConteudoMotor("canais", { cenarios: [] }));

console.log(`check-canais: ok — 4 níveis × 15 fases × 2 cenários; busca mais lenta ${pior.toFixed(0)} ms`);
