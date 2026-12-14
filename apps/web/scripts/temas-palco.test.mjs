/**
 * Tema do palco por motor (V2-PALCO, ticket 01B; PAL-IM-01, PAL-IM-ACE-02): cada jogo tem cenário e
 * controles com a sua cara, o comportamento do HUD é um só. Contraste WCAG 2.2 AA nos controles.
 * Rodar: npm run test -w @pef/web
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const fonte = readFileSync(new URL("../src/componentes/desenvolvimento/jogos/temas-palco.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(fonte, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { temaDoJogo, variaveisDoTema } = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
);

function luminancia(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const canal = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * canal(r) + 0.7152 * canal(g) + 0.0722 * canal(b);
}
function contraste(a, b) {
  const [l1, l2] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

const TEMAS = [
  "trilha-estrelas",
  "jardim-cristais",
  "ligue-pontos",
  "memoria",
  "letra-inicial",
  "labirinto",
  "entrega-jardim",
  "historias-cenas",
  "forme-palavra",
  "menor-maior",
  "sudoku-figuras",
  "pares-sombras",
].map(temaDoJogo);

test("Trilha, Ligue os pontos, Memória de figuras e Letra inicial têm tema por título, mesmo em motores compartilhados", () => {
  const [estrelas, cristais, tracado, memoria, letra, lunar, postal, historias, palavra, menor, sudoku, sombras] = TEMAS;
  assert.equal(cristais.id, "cristais");
  assert.notEqual(estrelas.fundo, cristais.fundo, "Trilha e Jardim dos Cristais com o mesmo cenário");
  // Lote Labirinto (PALCO 05): mesmo motor, cenário próprio por título; o Robô com setas fica no padrão.
  assert.equal(lunar.id, "labirinto");
  assert.equal(postal.id, "jardim");
  assert.notEqual(lunar.fundo, postal.fundo, "Caminhos e labirintos e Entrega no jardim com o mesmo cenário");
  assert.equal(temaDoJogo("robo-setas").id, "padrao", "o mapa compartilhado não leva o jardim ao Robô com setas");
  assert.equal(letra.id, "letra");
  assert.equal(temaDoJogo("adivinha-pista").id, "padrao", "o motor de Escolha não leva a gráfica a outro título");
  // Lote Ordenação e dupla Do menor ao maior + Sudoku: tema por título no mesmo motor.
  assert.equal(historias.id, "historias");
  assert.equal(palavra.id, "palavra");
  assert.equal(menor.id, "menor");
  assert.equal(sudoku.id, "sudoku");
  assert.equal(estrelas.id, "estrelas");
  assert.equal(tracado.id, "tracado");
  assert.equal(memoria.id, "memoria");
  assert.equal(sombras.id, "padrao");
  assert.equal(temaDoJogo("constructor").id, "padrao");
  // HOM-08F-05: Ligue os pontos reutiliza a linguagem noturna da Trilha (lua/estrelas/floresta).
  assert.equal(tracado.fundo, estrelas.fundo, "Ligue os pontos sem o céu noturno da Trilha");
  assert.equal(tracado.texto, estrelas.texto);
  assert.equal(tracado.destaque, estrelas.destaque);
  assert.notEqual(tracado.id, estrelas.id);
});

test("texto do HUD e do botão principal com contraste AA (4,5:1) em todo tema", () => {
  for (const tema of TEMAS) {
    assert.ok(contraste(tema.texto, tema.superficie) >= 4.5, `${tema.id}: texto sobre a superfície`);
    assert.ok(contraste(tema.textoDestaque, tema.destaque) >= 4.5, `${tema.id}: texto do botão principal`);
    // Contorno do controle visível contra a superfície (componente de interface: 3:1).
    assert.ok(contraste(tema.borda, tema.superficie) >= 3, `${tema.id}: contorno do controle`);
  }
});

test("o tema vira variáveis CSS do palco, sem regra de jogo", () => {
  const vars = variaveisDoTema(temaDoJogo("trilha-estrelas"));
  assert.equal(vars["--tema-superficie"], temaDoJogo("trilha-estrelas").superficie);
  assert.ok(Object.keys(vars).every((nome) => nome.startsWith("--tema-")));
  // O padrão deixa o fundo para o gradiente da cor do jogo (JOG-V2-02).
  assert.equal(variaveisDoTema(temaDoJogo("pares-sombras"))["--tema-fundo"], undefined);
});
