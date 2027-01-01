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

test("protótipo: forma válida, 8 peças e nenhum encaixe errado plausível (o desafio trivial da reprovação de 18/12)", () => {
  assert.deepEqual(M.problemasDeForma(PROTOTIPO), []);
  assert.deepEqual(M.medir(PROTOTIPO), { pecas: 8, parecidas: 0, discriminacao: 0 });
});

const fig = (figura, alvo, corte = "v", desvio = 10, encaixe = 1) => ({ figura, alvo, corte, desvio, encaixe });
const fase = (figuras) => ({ figuras, ordem: figuras.flatMap((_, i) => [2 * i, 2 * i + 1]) });

test("semelhança: a mesma metade é 1; contorno parecido com o mesmo corte é plausível, a família sozinha não", () => {
  const s = (a, b) => M.semelhanca(fig(a, [100, 100]), fig(b, [300, 100]), 0);
  assert.equal(s("gato", "gato"), 1);
  for (const [a, b] of [["gato", "raposa"], ["maca", "laranja"], ["coruja", "maca"]]) {
    assert.ok(s(a, b) >= M.LIMIAR_PLAUSIVEL, `${a} × ${b}: ${s(a, b)}`);
  }
  // Mesma família, contorno diferente: não é encaixe plausível (o proxy por família do 14b não vale).
  for (const [a, b] of [["coelho", "raposa"], ["passaro", "coruja"], ["morango", "pera"]]) {
    assert.ok(s(a, b) < M.LIMIAR_PLAUSIVEL, `${a} × ${b}: ${s(a, b)}`);
  }
});

test("semelhança: corte em outro lugar, encaixe virado ou outro eixo separam contornos parecidos", () => {
  const gato = fig("gato", [100, 100]);
  for (const outro of [fig("raposa", [300, 100], "v", 10, -1), fig("raposa", [300, 100], "v", -10), fig("raposa", [300, 100], "h")]) {
    assert.ok(M.semelhanca(gato, outro, 0) < M.LIMIAR_PLAUSIVEL, JSON.stringify(outro));
  }
});

test("união (14o): conta as duas máscaras inteiras, mesmo a parte transladada para fora da grade", () => {
  const L = 5;
  const grade = (...celulas) => Uint8Array.from({ length: L * L }, (_, k) => (celulas.includes(k) ? 1 : 0));
  const a = grade(0, 1, 5, 6); // 2×2 no canto de cima à esquerda
  assert.equal(M.iouMascaras(a, a, 0, 0, L), 1);
  // Translação além da grade: nada em comum, a união é |A| + |B| (a fórmula recortada dava 0 ÷ 4 também, mas por acaso).
  assert.equal(M.iouMascaras(a, a, L, 0, L), 0);
  // Fronteira: B nas duas bordas (coluna 0, linha 0; coluna 4, linhas 0–1). Com dx = 3 a célula i de A olha a
  // i + 3 de B: a coluna 1 de A cruza a coluna 4 de B (2 células em comum) e a coluna 0 de B fica fora da grade de A.
  const b = grade(0, 4, 9);
  // União integral = 4 + 3 − 2 = 5; a recortada contava 4 (perdia a célula de B fora do alcance de A) e dava 0,5.
  assert.equal(M.iouMascaras(a, b, 3, 0, L), 2 / 5);
  // Simetria da fórmula: trocar as máscaras e inverter a translação dá o mesmo valor.
  for (const [dx, dy] of [[3, 0], [-2, 1], [4, -4], [5, 5], [0, -1]]) {
    assert.equal(M.iouMascaras(a, b, dx, dy, L), M.iouMascaras(b, a, -dx, -dy, L), `${dx},${dy}`);
  }
  assert.equal(M.iouMascaras(grade(), grade(), 0, 0, L), 0, "máscaras vazias não dividem por zero");
});

test("semelhança (14o): simétrica entre peças e lados, também no meio-passo da grade (coelho × morango)", () => {
  // Centros a 4,5 células: o arredondamento comum (Math.round) desloca 4 num sentido e 5 no outro.
  const coelho = fig("coelho", [100, 100], "v", -8, -1);
  const morango = fig("morango", [300, 100], "v", 8, 1);
  assert.equal(M.semelhanca(coelho, morango, 1), M.semelhanca(morango, coelho, 1));
  const cortes = [["v", -12, 1], ["v", 8, -1], ["h", 12, 1], ["h", 0, 1]];
  const pecas = Object.keys(M.FIGURAS).flatMap((f) => cortes.map(([c, d, e]) => fig(f, [100, 100], c, d, e)));
  for (const [i, a] of pecas.entries()) {
    for (const b of pecas.slice(i + 1)) {
      for (const lado of [0, 1]) {
        const [ab, ba] = [M.semelhanca(a, b, lado), M.semelhanca(b, a, lado)];
        assert.equal(ab, ba, `${JSON.stringify(a)} × ${JSON.stringify(b)} lado ${lado}`);
        assert.ok(ab >= 0 && ab <= 1);
      }
    }
  }
});

test("discriminação: conta peça × silhueta errada plausível; mais peças sem contorno parecido não sobem", () => {
  const distintas = ["coelho", "passaro", "pera", "pato", "raposa", "caracol"].map((f, i) => fig(f, [70 + 120 * (i % 3), i < 3 ? 70 : 230]));
  assert.deepEqual(M.medir(fase(distintas)), { pecas: 12, parecidas: 0, discriminacao: 0 });
  const par = M.medir(fase([fig("gato", [100, 100]), fig("raposa", [300, 100])]));
  assert.ok(par.discriminacao >= 2 && par.parecidas === 1, JSON.stringify(par));
  const virado = M.medir(fase([fig("gato", [100, 100]), fig("raposa", [300, 100], "v", 10, -1)]));
  assert.equal(virado.discriminacao, 0, "encaixe virado: o contorno parecido deixa de ser plausível");
});

test("corte: o centro sem desvio é a costura do protótipo; o desvio desloca a costura e a âncora", () => {
  assert.equal(M.costura({ corte: "v" }), "M0 -65L0 -15C0 -10 13 -14 13 -3C13 8 0 5 0 11L0 65");
  assert.equal(M.costura({ corte: "v", desvio: 10, encaixe: -1 }), "M10 -65L10 -15C10 -10 -3 -14 -3 -3C-3 8 10 5 10 11L10 65");
  assert.equal(M.costura({ corte: "h", desvio: -8 }), "M65 -8L15 -8C10 -8 14 5 3 5C-8 5 -5 -8 -11 -8L-65 -8");
  assert.match(M.recorte({ corte: "v" }, 0), /L-65 65L-65 -65Z$/);
  assert.deepEqual(M.centroDaMetade({ corte: "v", desvio: 10 }, 0), [-12, 0]);
  assert.deepEqual(M.centroDaMetade({ corte: "h", desvio: -8 }, 1), [0, 15]);
});

test("forma: figura desconhecida ou repetida, silhuetas fora ou encostadas e ordem incompleta reprovam", () => {
  const com = (mudar) => M.problemasDeForma(mudar(structuredClone(PROTOTIPO)));
  assert.ok(com((f) => ((f.figuras[0].figura = "dragao"), f)).some((p) => p.includes("desconhecida")));
  assert.ok(com((f) => ((f.figuras[1].figura = "coelho"), f)).some((p) => p.includes("repetida")));
  assert.ok(com((f) => ((f.figuras[0].alvo = [30, 230]), f)).some((p) => p.includes("fora da área")));
  assert.ok(com((f) => ((f.figuras[0].alvo = [300, 120]), f)).some((p) => p.includes("encostadas")));
  assert.ok(com((f) => ((f.ordem = [0, 1, 2, 3, 4, 5, 6, 6]), f)).some((p) => p.includes("ordem")));
  assert.ok(com((f) => ((f.figuras = f.figuras.slice(0, 1)), f)).length > 0);
  assert.ok(com((f) => ((f.figuras[0].desvio = 15), f)).some((p) => p.includes("desvio")));
  assert.ok(com((f) => ((f.figuras[0].desvio = 2.5), f)).some((p) => p.includes("desvio")));
  assert.ok(com((f) => ((f.figuras[0].encaixe = 0), f)).some((p) => p.includes("encaixe")));
});

test("bandeja: 4 peças numa linha; 6 a 12 em duas; vagas e áreas de toque não se sobrepõem", () => {
  for (const total of [4, 6, 8, 10, 12]) {
    const b = M.bandeja(total);
    assert.equal(b.vagas.length, total);
    const linhas = new Set(b.vagas.map(([, y]) => y)).size;
    assert.equal(linhas, total <= 4 ? 1 : 2, `${total} peças`);
    // Área de toque ≥ 81 unidades (14o): 44 px num quadro de 272 px, o da paisagem baixa de 667 × 375.
    assert.ok(b.largura >= 81 && b.altura >= 81, `${total} peças: alvo ${b.largura}×${b.altura}`);
    for (const [k, [x, y]] of b.vagas.entries()) {
      assert.ok(x - b.largura / 2 >= 0 && x + b.largura / 2 <= M.LARGURA, `${total}: vaga dentro`);
      assert.ok(y - b.altura / 2 >= 336 && y + b.altura / 2 <= M.ALTURA, `${total}: vaga na bandeja`);
      // Sem sobreposição: entre duas áreas vizinhas sobra pelo menos 1 unidade.
      for (const [x2, y2] of b.vagas.slice(k + 1)) {
        assert.ok(Math.abs(x - x2) >= b.largura + 1 || Math.abs(y - y2) >= b.altura + 1, `${total}: áreas ${k} sobrepostas`);
      }
    }
    // Peça (±50 × escala) cabe na vaga.
    assert.ok(100 * b.escala <= b.largura && 100 * b.escala <= b.altura, `${total}: escala ${b.escala}`);
  }
  // A peça desenhada não muda de tamanho com a área de toque maior (mesma escala de antes do 14o).
  assert.deepEqual([4, 6, 8, 10, 12].map((t) => +M.bandeja(t).escala.toFixed(4)), [0.86, 0.74, 0.74, 0.74, 0.6333]);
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
  assert.deepEqual(M.centroDaMetade({ corte: "v" }, 0), [-17, 0]);
  assert.deepEqual(M.centroDaMetade({ corte: "v" }, 1), [19, 0]);
  assert.deepEqual(M.centroDaMetade({ corte: "h" }, 1), [0, 19]);
  assert.equal(M.nomeDaMetade("h", 0), "metade de cima");
});

/** Razão de contraste WCAG entre duas cores RGB (0–255). */
function contraste(a, b) {
  const lum = (c) => {
    const [r, g, bl] = c.map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

test("contraste (14o): o contorno da silhueta tem 3:1 ou mais sobre a lua, o céu, os morros e o chão", () => {
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const sobre = (fundo, cor, opacidade) => fundo.map((v, i) => v * (1 - opacidade) + cor[i] * opacidade);
  const regra = (classe) => css.match(new RegExp(`\\n\\.${classe} \\{([^}]*)\\}`))?.[1] ?? "";
  const traco = (classe) => hex(regra(classe).match(/stroke: (#[0-9a-f]{6})/)[1]);
  const [claro, halo] = [traco("contorno"), traco("halo")];
  assert.match(regra("halo"), /stroke-width: [4-9]/, "faixa escura mais larga que o tracejado");
  // Cenário do quadro, lido do tabuleiro: céu (3 paradas em 520), lua, morros e chão.
  const ceuParadas = [...tabuleiro.match(/id="qc-ceu"[^\n]*/)[0].matchAll(/stopColor="(#[0-9a-f]{6})"/g)].map((m) => hex(m[1]));
  const ceu = (y) => (y < 286 ? sobre(ceuParadas[0], ceuParadas[1], y / 286) : sobre(ceuParadas[1], ceuParadas[2], (y - 286) / 234));
  const [, corLua, opLua] = tabuleiro.match(/<circle cx=\{410\} cy=\{58\} r=\{30\} fill="(#[0-9a-f]{6})" opacity="([.\d]+)"/);
  const fundos = {
    ...Object.fromEntries([5, 60, 150, 286, 335].map((y) => [`céu y${y}`, ceu(y)])),
    lua: sobre(ceu(58), hex(corLua), Number(opLua)),
    morro: hex("#3f6a58"),
    chao: hex("#4f7a4c"),
    chaoFundo: hex("#2f5238"),
  };
  for (const [nome, fundo] of Object.entries(fundos)) {
    const melhor = Math.max(contraste(claro, fundo), contraste(halo, fundo));
    assert.ok(melhor >= 3, `${nome}: ${melhor.toFixed(2)}`);
  }
  assert.ok(contraste(claro, fundos.lua) < 3, "sem a faixa, o tracejado claro some na lua (achado do 14)");
  assert.ok(contraste(claro, halo) >= 3, "tracejado legível sobre a faixa");
  assert.match(tabuleiro, /estilos\.halo/, "a silhueta desenha a faixa escura");
  // Foco e dica: o anel claro ganha borda escura (filtro qc-anel) da mesma cor da faixa, nas peças e nas silhuetas.
  const anel = hex(regra("anel").match(/stroke: (#[0-9a-f]{6})/)[1]);
  const bordaAnel = hex(tabuleiro.match(/<filter id="qc-anel"[\s\S]*?floodColor="(#[0-9a-f]{6})"/)[1]);
  assert.ok(contraste(anel, bordaAnel) >= 3 && contraste(bordaAnel, fundos.lua) >= 3, "anel legível sobre a lua");
  assert.equal(tabuleiro.match(/className=\{estilos\.anel\} filter="url\(#qc-anel\)"/g)?.length, 2, "anel com borda nas peças e nas silhuetas");
});

test("tabuleiro: arraste e toque, teclado, pausa própria, reduzir movimento e contrato", () => {
  for (const trecho of ["onPointerDown", "setPointerCapture", "getScreenCTM", "onKeyDown", "ModalPausaPalco", "registrarObterDica", "aoAgir", "aoConcluir", "useReducedMotion", "role=\"status\""]) {
    assert.ok(tabuleiro.includes(trecho), trecho);
  }
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /trilha\/clareira\.webp/, "cenário: arte local da clareira da Trilha");
});
