/**
 * Quebra-cabeça da Clareira (PILOTO-01, ticket 14; PIL-P04-01/02/04). Confere o catálogo que a carga
 * publica: 4 níveis × 15 fases × 2 variantes próprias e resolúveis, matriz de progressão do gerador,
 * régua estrita por nível, motor da API, dados congelados iguais ao gerador, cortes assimétricos em duas partes,
 * encaixes errados plausíveis recusados pelo motor e dica que leva à solução. O protótipo aprovado fica fora da
 * trilha: mede 0 encaixe errado plausível (o desafio trivial reprovado em 18/12).
 * Rodar: node scripts/check-quebra-cabeca.mjs (também em npm run check:e5 -w @pef/api)
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fonteApi, fonteWeb } from "./lib-fonte-api.mjs";
import { CATALOGO_JOGO_QUEBRA_CABECA_V2 } from "../prisma/catalogo-jogos-quebra-cabeca-v2.mjs";
import { PROTOTIPO_QUEBRA_CABECA } from "../prisma/catalogo-jogos-quebra-cabeca-referencia.mjs";
import { avaliarCatalogo } from "./lib-regua-jogos.mjs";
import { avaliarNiveisCatalogo } from "./lib-regua-niveis.mjs";
import { CORTES, MATRIZ, gerarFasesQuebraCabeca, serializarDados } from "./gerar-quebra-cabeca.mjs";

const [jogo] = CATALOGO_JOGO_QUEBRA_CABECA_V2;
const M = fonteWeb("componentes/desenvolvimento/jogos/quebra-cabeca/motor");
const { montarConteudoMotor } = fonteApi("desenvolvimento/jogos/motores-jogos");
const { configDoNivel, NIVEIS_JOGO } = fonteApi("desenvolvimento/jogos/regras-niveis");

assert.equal(jogo.id, "quebra-cabeca-clareira");
assert.equal(jogo.tipoMecanica, "quebra-cabeca");
assert.notEqual(jogo.ativo, false);
assert.equal(jogo.fases.length, 15);
assert.deepEqual(avaliarCatalogo([jogo]).falhas, []);

// Régua estrita por nível: 4 × 15 × todas as variantes, sem achado.
const regua = avaliarNiveisCatalogo([jogo]);
assert.deepEqual(regua.achados.map((a) => `${a.id} ${a.detalhe}`), []);
assert.equal(regua.cobertura.configuracoes, 60);

// Dados congelados = saída do gerador (mudou o gerador: npm run quebra-cabeca:gerar -w @pef/api).
const congelados = readFileSync(new URL("../prisma/catalogo-jogos-quebra-cabeca-dados.mjs", import.meta.url), "utf8").replace(/\r\n/g, "\n");
assert.equal(congelados, serializarDados(gerarFasesQuebraCabeca()), "dados do Quebra-cabeça divergem do gerador");

// Protótipo aprovado: forma válida e nenhum encaixe errado plausível; por isso não entra em nenhuma fase.
assert.deepEqual(M.problemasDeForma(PROTOTIPO_QUEBRA_CABECA), []);
assert.equal(M.medir(PROTOTIPO_QUEBRA_CABECA).discriminacao, 0);
const chaveCorte = ({ corte, desvio, encaixe }) => [corte, desvio, encaixe].join();
const cortesValidos = new Set(CORTES.map(chaveCorte));

const vistos = new Map();
for (const nivel of NIVEIS_JOGO) {
  for (const [i, fase] of jogo.fases.entries()) {
    const { cenarios } = configDoNivel(fase.configuracao, nivel);
    assert.equal(cenarios.length, 2, `${nivel} f${i + 1}: duas variantes`);
    const [n, disc, par] = MATRIZ[nivel][i];
    assert.notEqual(
      cenarios[0].figuras.map((f) => f.figura).sort().join(),
      cenarios[1].figuras.map((f) => f.figura).sort().join(),
      `${nivel} f${i + 1}: variantes com as mesmas figuras`,
    );
    for (const [v, f] of cenarios.entries()) {
      const onde = `${nivel} f${i + 1} v${v + 1}`;
      assert.deepEqual(M.problemasDeForma(f), [], onde);
      const chave = JSON.stringify(f);
      assert.equal(vistos.get(chave), undefined, `${onde} repete ${vistos.get(chave)}`);
      vistos.set(chave, onde);
      // Matriz: figuras, encaixes errados plausíveis e pares confundíveis exatos em cada variante.
      assert.deepEqual(M.medir(f), { pecas: 2 * n, parecidas: par, discriminacao: disc }, onde);
      // Cortes assimétricos (fora do meio), duas partes por figura.
      for (const figura of f.figuras) assert.ok(cortesValidos.has(chaveCorte(figura)), `${onde}: corte ${chaveCorte(figura)}`);
      // Todo encaixe errado plausível é recusado pelo motor com "diferente" (a peça volta e segue escolhida).
      f.figuras.forEach((a, ia) => f.figuras.forEach((b, ib) => {
        if (ia === ib) return;
        for (const lado of [0, 1]) {
          if (M.semelhanca(a, b, lado) < M.LIMIAR_PLAUSIVEL) continue;
          const tentativa = M.criarPartida(f);
          assert.equal(tentativa.encaixar(2 * ia + lado, ib), "diferente", `${onde}: ${a.figura} em ${b.figura}`);
        }
      }));

      // Resolúvel: encaixar cada peça na própria silhueta conclui; seguir só a 2ª dica também.
      const partida = M.criarPartida(f);
      f.ordem.forEach((peca) => assert.equal(partida.encaixar(peca, M.figuraDaPeca(peca)), "encaixou", onde));
      assert.ok(partida.concluida(), onde);
      const pelaDica = M.criarPartida(f);
      assert.equal(pelaDica.dica().destaque, null, `${onde}: 1º pedido não destaca`);
      for (let passos = 0; !pelaDica.concluida(); passos += 1) {
        assert.ok(passos < 2 * n, `${onde}: a dica não leva à solução`);
        pelaDica.dica();
        const { destaque } = pelaDica.dica();
        assert.equal(pelaDica.encaixar(destaque.peca, destaque.figura), "encaixou", onde);
      }

      // Motor da API: valida a forma e entrega o cenário sorteado.
      assert.deepEqual(montarConteudoMotor("quebra-cabeca", { cenarios }, () => v), { tipo: "quebra-cabeca", fase: f });
    }
  }
}
assert.equal(vistos.size, 120);

// O motor da API recusa cenário mal formado.
const base = PROTOTIPO_QUEBRA_CABECA;
const recusa = (cenario) => assert.throws(() => montarConteudoMotor("quebra-cabeca", { cenarios: [cenario] }));
recusa({ ...base, figuras: base.figuras.slice(0, 1), ordem: [0, 1] });
recusa({ ...base, figuras: [...base.figuras.slice(0, 3), { ...base.figuras[0] }] });
recusa({ ...base, figuras: [{ ...base.figuras[0], corte: "x" }, ...base.figuras.slice(1)] });
recusa({ ...base, figuras: [{ ...base.figuras[0], alvo: [600, 10] }, ...base.figuras.slice(1)] });
// API e motor web com o mesmo limite de desvio: o maior aceito passa, um a mais é recusado.
const { DESVIO_MAX_QUEBRA_CABECA } = fonteApi("desenvolvimento/jogos/motores-jogos");
assert.equal(DESVIO_MAX_QUEBRA_CABECA, M.DESVIO_MAX);
montarConteudoMotor("quebra-cabeca", { cenarios: [{ ...base, figuras: [{ ...base.figuras[0], desvio: M.DESVIO_MAX }, ...base.figuras.slice(1)] }] });
recusa({ ...base, figuras: [{ ...base.figuras[0], desvio: M.DESVIO_MAX + 1 }, ...base.figuras.slice(1)] });
recusa({ ...base, figuras: [{ ...base.figuras[0], encaixe: 2 }, ...base.figuras.slice(1)] });
recusa({ ...base, ordem: [0, 1, 2, 3, 4, 5, 6, 6] });
recusa({ ...base, ordem: [0, 1, 2, 3, 4, 5, 6] });
assert.throws(() => montarConteudoMotor("quebra-cabeca", { cenarios: [] }));

console.log("check-quebra-cabeca: ok — 4 níveis × 15 fases × 2 variantes pela matriz de discriminação, cortes assimétricos, régua estrita, protótipo fora da trilha (0 encaixe plausível)");
