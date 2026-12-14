/**
 * Composição da Trilha V2 (V2-PALCO 04B; DEC-01 a 04, VIS-01): a clareira aprovada cobre a tela sem
 * esticar, com lua e copa em cima e cogumelos embaixo; a raposa do atlas 3×2 fica em repouso no
 * quadro 0 e corre nos quadros 1 a 5 conforme a distância; tamanhos seguem o protótipo aprovado.
 * Conferida sem o PixiJS: são só números.
 * Rodar: npm run test -w @pef/web
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const fonte = readFileSync(new URL("../src/componentes/desenvolvimento/jogos/estrelas/composicao-trilha.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(fonte, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } });
const {
  planoDoCenario,
  quadroDaRaposa,
  tamanhoDaRaposa,
  raioDaEstrela,
  aproximar,
  ATLAS_RAPOSA,
} = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);

const CLAREIRA = { largura: 992, altura: 1586 };
const TELAS = [
  [320, 568],
  [390, 844],
  [412, 915],
  [768, 1024],
  [1280, 800],
  [844, 390],
];

/** Escala de cada recorte nos dois eixos: igual quando a arte não estica. */
function escalas(recorte) {
  const { origem, destino } = recorte;
  return [destino.largura / (origem.largura * CLAREIRA.largura), destino.altura / (origem.altura * CLAREIRA.altura)];
}

test("em toda tela o cenário cobre a tela inteira, sem esticar a arte", () => {
  for (const [largura, altura] of TELAS) {
    const plano = planoDoCenario({ largura, altura }, CLAREIRA);
    const [fundo] = plano.recortes;
    assert.ok(fundo.destino.x <= 0 && fundo.destino.y <= 0, `${largura}×${altura}: fundo não começa no canto`);
    assert.ok(fundo.destino.x + fundo.destino.largura >= largura - 1e-6, `${largura}×${altura}: sobra à direita`);
    assert.ok(fundo.destino.y + fundo.destino.altura >= altura - 1e-6, `${largura}×${altura}: sobra embaixo`);
    for (const recorte of plano.recortes) {
      const [sx, sy] = escalas(recorte);
      assert.ok(Math.abs(sx - sy) / sx < 1e-9, `${largura}×${altura}: recorte esticado (${sx} × ${sy})`);
      for (const v of [recorte.origem.x, recorte.origem.y, recorte.origem.x + recorte.origem.largura, recorte.origem.y + recorte.origem.altura]) {
        assert.ok(v >= -1e-9 && v <= 1 + 1e-9, `${largura}×${altura}: recorte fora da imagem`);
      }
    }
  }
});

test("celular em pé: a clareira inteira na altura, centrada; lua e copa no topo, cogumelos embaixo", () => {
  for (const [largura, altura] of [[320, 568], [390, 844], [412, 915]]) {
    const plano = planoDoCenario({ largura, altura }, CLAREIRA);
    assert.equal(plano.modo, "cobrir");
    assert.equal(plano.recortes.length, 1);
    const [fundo] = plano.recortes;
    // Altura inteira: nenhuma linha da arte cortada em cima ou embaixo.
    assert.ok(Math.abs(fundo.destino.y) < 1e-6 && Math.abs(fundo.destino.altura - altura) < 1e-6, `${largura}×${altura}: cortou em cima ou embaixo`);
    // A lua (x ≈ 0,75 da arte) continua dentro da tela.
    const xLua = fundo.destino.x + 0.75 * fundo.destino.largura;
    assert.ok(xLua > 0 && xLua < largura, `${largura}×${altura}: lua fora da tela`);
  }
});

test("tablet em pé: corta pouco em cima para manter a lua e o resto embaixo", () => {
  const plano = planoDoCenario({ largura: 768, altura: 1024 }, CLAREIRA);
  assert.equal(plano.modo, "cobrir");
  const [fundo] = plano.recortes;
  const corte = fundo.destino.altura - 1024;
  assert.ok(corte > 0);
  // Lua começa a cerca de 3% da arte: o corte de cima fica abaixo disso.
  assert.ok(-fundo.destino.y < 0.03 * fundo.destino.altura, "cortou a lua");
});

test("deitado: compõe sem esticar — copa à esquerda e lua à direita em cima, cogumelos nos cantos de baixo", () => {
  for (const [largura, altura] of [[844, 390], [1280, 800]]) {
    const plano = planoDoCenario({ largura, altura }, CLAREIRA);
    assert.equal(plano.modo, "composto");
    const nomes = plano.recortes.map((r) => r.nome);
    assert.deepEqual(nomes, ["chao", "copa", "lua", "cogumelosEsquerda", "cogumelosDireita"]);
    const porNome = Object.fromEntries(plano.recortes.map((r) => [r.nome, r]));
    const { copa, lua, cogumelosEsquerda, cogumelosDireita } = porNome;
    assert.equal(copa.destino.x, 0);
    assert.equal(copa.destino.y, 0);
    // A lua (≈ 48% do recorte) fica no alto, entre a placa e os botões da direita, sem sair da tela.
    const xLua = lua.destino.x + ((0.75 - 0.52) / 0.48) * lua.destino.largura;
    assert.ok(lua.destino.y === 0 && xLua > 0.6 * largura && xLua < 0.8 * largura && lua.destino.x + lua.destino.largura <= largura + 1e-6, "lua fora do alto à direita");
    assert.ok(Math.abs(cogumelosEsquerda.destino.y + cogumelosEsquerda.destino.altura - altura) < 1e-6 && cogumelosEsquerda.destino.x === 0);
    assert.ok(Math.abs(cogumelosDireita.destino.x + cogumelosDireita.destino.largura - largura) < 1e-6);
    // Copa e lua não se sobrepõem; as bordas internas são esfumadas para emendar no chão.
    assert.ok(copa.destino.largura < lua.destino.x, "copa e lua se encostam");
    assert.ok(copa.esfumar.direita > 0 && copa.esfumar.base > 0 && !copa.esfumar.esquerda && !copa.esfumar.topo);
    assert.ok(lua.esfumar.esquerda > 0 && lua.esfumar.base > 0);
    // Borda direita esfumada só quando o recorte não encosta na borda da tela.
    assert.equal(Boolean(lua.esfumar.direita), lua.destino.x + lua.destino.largura < largura - 1e-6);
    assert.ok(cogumelosEsquerda.esfumar.topo > 0 && cogumelosEsquerda.esfumar.direita > 0);
    assert.ok(cogumelosDireita.esfumar.topo > 0 && cogumelosDireita.esfumar.esquerda > 0);
  }
});

test("raposa: quadro 0 parada; correndo, 1 a 5 conforme a distância, em ciclo", () => {
  assert.deepEqual(ATLAS_RAPOSA, { colunas: 3, linhas: 2, quadros: 6, pe: 0.8 });
  assert.equal(quadroDaRaposa({ passos: 500, largura: 100, andando: false, reduzido: false }), 0);
  assert.equal(quadroDaRaposa({ passos: 500, largura: 100, andando: true, reduzido: true }), 0);
  // Um quadro a cada 19% da largura da raposa, como no protótipo.
  const quadros = [0, 18, 19, 38, 57, 76, 95, 114].map((passos) => quadroDaRaposa({ passos, largura: 100, andando: true, reduzido: false }));
  assert.deepEqual(quadros, [1, 1, 2, 3, 4, 5, 1, 2]);
});

test("tamanhos do protótipo: raposa clamp(86, 28vmin, 158) e estrela clamp(42, 10vmin, 65)", () => {
  assert.equal(tamanhoDaRaposa({ largura: 390, altura: 844 }), 0.28 * 390);
  assert.equal(tamanhoDaRaposa({ largura: 280, altura: 500 }), 86);
  assert.equal(tamanhoDaRaposa({ largura: 1280, altura: 800 }), 158);
  // Raio externo ≈ 45% do corpo da fonte do ★ no protótipo.
  assert.equal(raioDaEstrela({ largura: 390, altura: 844 }), 0.45 * 42);
  assert.equal(raioDaEstrela({ largura: 1280, altura: 800 }), 0.45 * 65);
  assert.ok(Math.abs(raioDaEstrela({ largura: 500, altura: 900 }) - 0.45 * 50) < 1e-9);
});

test("aproximar desacelera rumo ao alvo sem passar dele", () => {
  let x = 0;
  const passos = [];
  for (let k = 0; k < 30; k += 1) {
    const antes = x;
    x = aproximar(x, 100, 1 / 60, 18);
    passos.push(x - antes);
    assert.ok(x <= 100);
  }
  // Passos cada vez menores: chega devagar.
  assert.ok(passos.every((p, k) => k === 0 || p <= passos[k - 1] + 1e-9));
  assert.ok(x > 95, "não chegou perto do alvo em meio segundo");
  assert.equal(aproximar(42, 100, 0, 18), 42);
  assert.equal(aproximar(42, 100, 1, 0), 100, "taxa zero (movimento reduzido) vai direto ao alvo");
});
