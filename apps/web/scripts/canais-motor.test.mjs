/**
 * Canais do Jardim — motor puro (PILOTO-01, ticket 13). As seis fases da revisão v1 aceita em 18/12/2026
 * (prototipo-12/PARECER.md) servem de casos de referência: o motor integrado devolve os mesmos números.
 * Rodar: node --test scripts/canais-motor.test.mjs (em apps/web)
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

async function importarTs(caminho, trocas = {}) {
  let fonte = readFileSync(new URL(caminho, import.meta.url), "utf8");
  for (const [de, para] of Object.entries(trocas)) fonte = fonte.replace(de, para);
  const { outputText } = ts.transpileModule(fonte, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  });
  return import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);
}

const CANAIS = "../src/componentes/desenvolvimento/jogos/canais/";
const fonteMotor = ts.transpileModule(readFileSync(new URL(`${CANAIS}motor.ts`, import.meta.url), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const urlMotor = `data:text/javascript;base64,${Buffer.from(fonteMotor).toString("base64")}`;
const M = await import(urlMotor);
const P = await importarTs(`${CANAIS}partida.ts`, { "\"./motor\"": JSON.stringify(urlMotor) });
const tabuleiro = readFileSync(new URL(`${CANAIS}tabuleiro.tsx`, import.meta.url), "utf8");
const css = readFileSync(new URL(`${CANAIS}tabuleiro.module.css`, import.meta.url), "utf8");
const { N, E, S, W } = M;
const cano = (x, y, m, giro) => ({ tipo: "cano", x, y, m, giro });
const fixo = (x, y, m) => ({ tipo: "fixo", x, y, m });
const comporta = (x, y, m, aberta) => ({ tipo: "comporta", x, y, m, aberta });

/** As seis fases da revisão v1 (Canais-do-Jardim-revisao-v1.html, sha256 060e40901ac5…). */
const REVISAO_V1 = [
  { fonte: [0, 2, E], reservatorio: 8, canteiros: [[5, 1, W]],
    pecas: [cano(1, 2, W | N, 1), cano(1, 1, S | E, 2), cano(2, 1, W | E, 1), cano(3, 1, W | E, 0), cano(4, 1, W | E, 1)] },
  { fonte: [0, 2, E], reservatorio: 12, canteiros: [[5, 1, W], [5, 3, W]],
    pecas: [cano(1, 2, W | E, 1), cano(2, 2, W | N | S, 1), cano(2, 1, S | E, 0), cano(3, 1, W | E, 1), cano(4, 1, W | E, 0), cano(2, 3, N | E, 1), cano(3, 3, W | E, 0), cano(4, 3, W | E, 1)] },
  { fonte: [0, 2, E], reservatorio: 8, canteiros: [[5, 1, W]],
    pecas: [cano(1, 2, W | E, 1), fixo(2, 2, W | N | E), comporta(2, 1, N | S, true), fixo(2, 0, N | S), comporta(3, 2, W | E, false), cano(4, 2, W | N, 2), cano(4, 1, S | E, 1)] },
  { fonte: [0, 2, E], reservatorio: 6, canteiros: [[5, 2, W | N]],
    pecas: [fixo(1, 2, W | N | E), comporta(1, 1, N | S, true), cano(1, 0, S | E, 0), cano(2, 0, W | E, 0), cano(3, 0, W | E, 0), cano(4, 0, W | E, 1), fixo(5, 0, W | S), fixo(5, 1, N | S), comporta(2, 2, W | E, false), cano(3, 2, W | E, 1), cano(4, 2, W | E, 0)] },
  { fonte: [0, 2, E], reservatorio: 17, canteiros: [[5, 0, W], [5, 2, W], [5, 4, W]],
    pecas: [cano(1, 2, W | N | E, 2), cano(1, 1, S | N, 1), cano(1, 0, S | E, 0), cano(2, 0, W | E, 1), cano(3, 0, W | E, 0), cano(4, 0, W | E, 1), cano(2, 2, W | S | E, 1), cano(3, 2, W | E, 0), cano(4, 2, W | E, 1), comporta(2, 3, N | S, false), cano(2, 4, N | E, 2), cano(3, 4, W | E, 1), cano(4, 4, W | E, 0)] },
  { fonte: [0, 2, E], reservatorio: 14, canteiros: [[5, 0, W | S], [5, 4, W]],
    pecas: [fixo(1, 2, W | N | E | S), comporta(1, 1, N | S, true), cano(1, 0, S | E, 1), cano(2, 0, W | E, 1), cano(3, 0, W | E, 0), cano(4, 0, W | E, 0), comporta(2, 2, W | E, true), cano(3, 2, W | E, 1), cano(4, 2, W | N, 2), cano(4, 1, S | E, 0), cano(5, 1, W | N, 1), cano(1, 3, N | S, 1), cano(1, 4, N | E, 2), cano(2, 4, W | E, 1), cano(3, 4, W | E, 0), cano(4, 4, W | E, 1)] },
];

test("PARECER: soluções, gasto e mudanças mínimas das seis fases da revisão v1", () => {
  const esperado = [
    { solucoes: 1, custo: 6, mudancas: 4 },
    { solucoes: 1, custo: 10, mudancas: 5 },
    { solucoes: 1, custo: 6, mudancas: 5 },
    { solucoes: 1, custo: 5, mudancas: 3 },
    { solucoes: 1, custo: 16, mudancas: 9 },
    { solucoes: 2, custo: 13, mudancas: 7 },
  ];
  const semLimite = [1, 1, 1, 3, 1, 3];
  REVISAO_V1.forEach((f, i) => {
    assert.deepEqual(M.problemasDeForma(f), [], `fase ${i + 1}`);
    const medidas = M.medir(f);
    assert.equal(medidas.resolvidaNoInicio, false, `fase ${i + 1} começa resolvida`);
    assert.deepEqual(
      { solucoes: medidas.solucoes, custo: medidas.custo, mudancas: medidas.mudancas },
      esperado[i],
      `fase ${i + 1}`,
    );
    assert.equal(M.resolver(f, Infinity).length, semLimite[i], `fase ${i + 1} sem limite`);
  });
});

test("toda solução aplicada vence na simulação, com o gasto do solucionador", () => {
  for (const f of REVISAO_V1) {
    for (const sol of M.solucoes(f)) {
      const est = M.estadoInicial(f);
      for (const i of M.toques(f, est, sol)) {
        if (f.pecas[i].tipo === "cano") est.giros[i] = (est.giros[i] + 1) % 4;
        else est.abertas[i] = !est.abertas[i];
      }
      const r = M.simular(f, est);
      assert.equal(r.vitoria, true);
      assert.equal(r.gasto, sol.custo);
    }
  }
});

test("vazamento gasta água; comporta fechada segura sem vazar", () => {
  const f = REVISAO_V1[2];
  const est = M.estadoInicial(f);
  est.giros[0] = 0; // primeiro cano alinhado: a água chega à bifurcação fixa
  const r = M.simular(f, est);
  assert.equal(r.vitoria, false);
  assert.ok(r.vazamentos.length > 0);
  assert.ok(r.bloqueadas.includes(4), "comporta (3,2) fechada segura a água");
  assert.equal(r.gasto, f.reservatorio - r.sobra);
});

test("reservatório decide: na fase 4 o caminho longo esgota a água e deixa a gota vazia", () => {
  const f = REVISAO_V1[3];
  const est = M.estadoInicial(f);
  // Monta o caminho longo, já quase pronto: gira o último cano de cima.
  est.giros[5] = 0;
  const r = M.simular(f, est);
  assert.equal(r.faltou, true);
  assert.ok(r.secas.length > 0);
  assert.equal(r.vitoria, false);
});

test("dica: o 1º pedido não destaca peça; seguir só o 2º nível resolve todas as fases", () => {
  for (const [n, f] of REVISAO_V1.entries()) {
    const est = M.estadoInicial(f);
    assert.equal(M.dica(f, est, 1, false).destaque, null);
    assert.match(M.dica(f, est, 1, false).texto, /nascente/);
    for (let passo = 0; passo < 40 && !M.simular(f, est).vitoria; passo++) {
      const { destaque } = M.dica(f, est, 2, true);
      assert.notEqual(destaque, null, `fase ${n + 1}: dica sem destaque antes de resolver`);
      if (f.pecas[destaque].tipo === "cano") est.giros[destaque] = (est.giros[destaque] + 1) % 4;
      else est.abertas[destaque] = !est.abertas[destaque];
    }
    assert.equal(M.simular(f, est).vitoria, true, `fase ${n + 1}`);
  }
});

test("forma: fora da grade, sobreposição e comporta torta são acusadas", () => {
  const base = REVISAO_V1[0];
  assert.match(M.problemasDeForma({ ...base, pecas: [...base.pecas, cano(6, 0, N | S, 0)] }).join(), /fora da grade/);
  assert.match(M.problemasDeForma({ ...base, pecas: [...base.pecas, cano(1, 2, N | S, 0)] }).join(), /ocupada/);
  assert.match(M.problemasDeForma({ ...base, pecas: [...base.pecas, comporta(3, 3, N | E, true)] }).join(), /reta/);
});

test("partida: mexer depois do teste seca a água; Soltar água não corre duas vezes; vitória trava a montagem", () => {
  const f = REVISAO_V1[0];
  const partida = P.criarPartida(f);
  assert.equal(P.objetivoDaFase(f), "Regue o canteiro.");
  const r = partida.soltar();
  assert.equal(partida.modo(), "correndo");
  assert.equal(partida.soltar(), null, "segundo toque durante o percurso não solta de novo");
  partida.concluirTeste();
  assert.equal(partida.modo(), "testado");
  assert.match(P.textoResultado(r), /0 de 1 canteiro regado\. A água vazou\./);
  assert.ok(P.gotasNoPasso(f, r, r.ultimoPasso) < f.reservatorio);
  assert.equal(partida.mexer(0), true);
  assert.equal(partida.modo(), "montando");
  assert.equal(partida.resultado(), null, "a água secou e as gotas voltaram");
  assert.equal(P.gotasNoPasso(f, partida.resultado(), 0), f.reservatorio);
  // Resolve pelos toques do motor e testa.
  partida.reiniciar();
  for (const i of M.toquesParaResolver(f, partida.estado())) partida.mexer(i);
  partida.soltar();
  assert.equal(partida.concluirTeste().vitoria, true);
  assert.equal(partida.modo(), "vencida");
  assert.equal(partida.mexer(0), false);
  assert.equal(partida.soltar(), null);
  assert.equal(partida.dica(), null);
});

test("partida: dica em dois níveis; mexer volta ao 1º; peça fixa não mexe", () => {
  const f = REVISAO_V1[2];
  const partida = P.criarPartida(f);
  assert.match(partida.dica(), /nascente/);
  assert.equal(partida.destaque(), null);
  assert.match(partida.dica(), /destacad/);
  const peca = partida.destaque();
  assert.notEqual(peca, null);
  assert.equal(partida.mexer(1), false, "bifurcação fixa não gira");
  partida.mexer(peca);
  assert.equal(partida.destaque(), null);
  partida.dica();
  assert.equal(partida.destaque(), null, "depois de mexer, o pedido volta ao 1º nível");
});

test("tabuleiro: sem bancada nem gancho de teste; pausa, dica e conclusão da plataforma", () => {
  assert.doesNotMatch(tabuleiro, /__canais|[Bb]ancada/);
  assert.match(tabuleiro, /ModalPausaPalco/);
  assert.match(tabuleiro, /registrarObterDica/);
  assert.match(tabuleiro, /aoConcluir\(\)/);
  assert.match(tabuleiro, /role="status"/);
  assert.match(tabuleiro, /Soltar água/);
  assert.match(tabuleiro, /aria-label=\{`Nascente: soltar a água/);
  // Movimento reduzido: o resultado aparece pronto, sem animação.
  assert.match(tabuleiro, /if \(reduzido\) \{\s*concluirTeste\(\);/);
  assert.match(css, /prefers-reduced-motion: reduce[\s\S]*\.agua[\s\S]*animation: none/);
  // Alvos de toque: a casa tem 80 de 500 da largura (cerca de 47 px em 320 px) e o botão, 48 px.
  assert.match(tabuleiro, /width=\{80\} height=\{80\}/);
  assert.match(css, /\.soltar \{[^}]*min-height: 48px/);
});

export { REVISAO_V1 };
