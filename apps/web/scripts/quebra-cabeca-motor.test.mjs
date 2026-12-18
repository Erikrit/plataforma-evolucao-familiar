/**
 * Quebra-cabeça da Clareira — motor puro (PILOTO-01, ticket 14). O protótipo aprovado
 * (Quebra-Cabeca-da-Clareira-8-Pecas.html) é o caso de referência: quatro figuras, oito peças.
 * Rodar: node --test scripts/quebra-cabeca-motor.test.mjs (em apps/web)
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const PASTA = "../src/componentes/desenvolvimento/jogos/quebra-cabeca/";
const fonte = ts.transpileModule(readFileSync(new URL(`${PASTA}motor.ts`, import.meta.url), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const M = await import(`data:text/javascript;base64,${Buffer.from(fonte).toString("base64")}`);
const tabuleiro = readFileSync(new URL(`${PASTA}tabuleiro.tsx`, import.meta.url), "utf8");
const css = readFileSync(new URL(`${PASTA}tabuleiro.module.css`, import.meta.url), "utf8");

/** Protótipo: coelho, pássaro, morango e pera, com as silhuetas e a ordem da bandeja originais. */
const PROTOTIPO = {
  figuras: [
    { figura: "coelho", alvo: [117, 230], corte: "v" },
    { figura: "passaro", alvo: [347, 126], corte: "v" },
    { figura: "morango", alvo: [376, 277], corte: "v" },
    { figura: "pera", alvo: [224, 143], corte: "v" },
  ],
  ordem: [3, 4, 1, 6, 7, 0, 5, 2],
};

test("protótipo: forma válida, 8 peças, morango e pera parecidos, cortes verticais", () => {
  assert.deepEqual(M.problemasDeForma(PROTOTIPO), []);
  assert.deepEqual(M.medir(PROTOTIPO), { pecas: 8, parecidas: 1, horizontais: 0 });
});

test("forma: figura desconhecida ou repetida, silhuetas fora ou encostadas e ordem incompleta reprovam", () => {
  const com = (mudar) => M.problemasDeForma(mudar(structuredClone(PROTOTIPO)));
  assert.ok(com((f) => ((f.figuras[0].figura = "dragao"), f)).some((p) => p.includes("desconhecida")));
  assert.ok(com((f) => ((f.figuras[1].figura = "coelho"), f)).some((p) => p.includes("repetida")));
  assert.ok(com((f) => ((f.figuras[0].alvo = [30, 230]), f)).some((p) => p.includes("fora da área")));
  assert.ok(com((f) => ((f.figuras[0].alvo = [300, 120]), f)).some((p) => p.includes("encostadas")));
  assert.ok(com((f) => ((f.ordem = [0, 1, 2, 3, 4, 5, 6, 6]), f)).some((p) => p.includes("ordem")));
  assert.ok(com((f) => ((f.figuras = f.figuras.slice(0, 1)), f)).length > 0);
});

test("bandeja: 4 peças numa linha; 6 a 12 em duas; vagas e áreas de toque não se sobrepõem", () => {
  for (const total of [4, 6, 8, 10, 12]) {
    const b = M.bandeja(total);
    assert.equal(b.vagas.length, total);
    const linhas = new Set(b.vagas.map(([, y]) => y)).size;
    assert.equal(linhas, total <= 4 ? 1 : 2, `${total} peças`);
    // Área de toque ≥ 73 unidades: 44 px num palco de 304 px (320 px de tela).
    assert.ok(b.largura >= 73 && b.altura >= 73, `${total} peças: alvo ${b.largura}×${b.altura}`);
    for (const [x, y] of b.vagas) {
      assert.ok(x - b.largura / 2 >= 0 && x + b.largura / 2 <= M.LARGURA, `${total}: vaga dentro`);
      assert.ok(y - b.altura / 2 >= 336 && y + b.altura / 2 <= M.ALTURA, `${total}: vaga na bandeja`);
    }
    // Peça (±50 × escala) cabe na vaga.
    assert.ok(100 * b.escala <= b.largura && 100 * b.escala <= b.altura + 6, `${total}: escala ${b.escala}`);
  }
});

test("partida: silhueta errada não encaixa e mantém a escolha; as oito peças concluem uma vez", () => {
  const p = M.criarPartida(PROTOTIPO);
  assert.equal(p.selecionar(3), true);
  assert.equal(p.encaixar(3, 0), "diferente");
  assert.equal(p.selecionada(), 3);
  assert.equal(p.colocada(3), false);
  assert.equal(p.encaixar(3, 1), "encaixou");
  assert.equal(p.selecionada(), null);
  assert.equal(p.encaixar(3, 1), "ignorada", "peça encaixada não volta");
  assert.equal(p.selecionar(3), false);
  assert.equal(p.completa(1), false);
  assert.equal(p.encaixar(2, 1), "encaixou");
  assert.equal(p.completa(1), true);
  for (const peca of [0, 1, 4, 5, 6]) assert.equal(p.encaixar(peca, M.figuraDaPeca(peca)), "encaixou");
  assert.equal(p.concluida(), false);
  assert.equal(p.encaixar(7, 3), "encaixou");
  assert.equal(p.concluida(), true);
  assert.equal(p.quantas(), 8);
  p.reiniciar();
  assert.equal(p.quantas(), 0);
});

test("dica: o 1º pedido não destaca; seguir o 2º resolve a fase; a peça escolhida tem prioridade", () => {
  const p = M.criarPartida(PROTOTIPO);
  assert.equal(p.dica().destaque, null);
  p.selecionar(5);
  const { destaque } = p.dica();
  assert.deepEqual(destaque, { peca: 5, figura: 2 });
  assert.equal(p.encaixar(5, 2), "encaixou");
  assert.equal(p.destaque(), null, "encaixar limpa a dica");
  let passos = 0;
  while (!p.concluida()) {
    assert.ok(++passos <= 16);
    p.dica();
    const d = p.dica().destaque;
    assert.equal(p.encaixar(d.peca, d.figura), "encaixou");
  }
  assert.deepEqual(p.dica(), { texto: "", destaque: null });
});

test("metades: âncora do protótipo (-17/+19), vertical à esquerda/direita, horizontal em cima/embaixo", () => {
  assert.deepEqual(M.centroDaMetade("v", 0), [-17, 0]);
  assert.deepEqual(M.centroDaMetade("v", 1), [19, 0]);
  assert.deepEqual(M.centroDaMetade("h", 1), [0, 19]);
  assert.equal(M.nomeDaMetade("h", 0), "metade de cima");
});

test("tabuleiro: arraste e toque, teclado, pausa própria, reduzir movimento e contrato", () => {
  for (const trecho of ["onPointerDown", "setPointerCapture", "getScreenCTM", "onKeyDown", "ModalPausaPalco", "registrarObterDica", "aoAgir", "aoConcluir", "useReducedMotion", "role=\"status\""]) {
    assert.ok(tabuleiro.includes(trecho), trecho);
  }
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /trilha\/clareira\.webp/, "cenário: arte local da clareira da Trilha");
});
