#!/usr/bin/env node
/**
 * Sudoku de figuras — gerador dos níveis Médio, Difícil e Expert (PILOTO-01, ticket 14f; PIL-P03-09..11).
 *
 * Determinístico: a mesma semente dá sempre as mesmas grades. Todo nível abre uma casa a mais por fase; o que separa os
 * níveis é o raciocínio: a cadeia de dedução (casas que só se resolvem depois de outras) e as rodadas em que nenhuma
 * casa se resolve sozinha e é preciso procurar o único lugar da figura. Nenhuma grade trava nessas regras: não há
 * chute, e por isso a solução é única.
 * O catálogo lê a saída congelada em `prisma/catalogo-jogos-sudoku-niveis-dados.mjs`. `--conferir` não grava: sai com
 * 1 se os dados divergem.
 *
 *   npm run sudoku:gerar -w @pef/api [-- --conferir]
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { deduzirSudoku } from "./lib-regua-jogos.mjs";

const destino = fileURLToPath(new URL("../prisma/catalogo-jogos-sudoku-niveis-dados.mjs", import.meta.url));
const VARIANTES = 2;
const N = 6;
const CASAS = N * N;
const [LINHAS_BLOCO, COLUNAS_BLOCO] = [2, 3];
const SOLUCOES_POR_VARIANTE = 2000;
const TROCAS_POR_SOLUCAO = 300;

/**
 * Casas vazias da fase 1 à 15. Nunca mais que na antiga cópia deslocada (o tempo-base é um por fase, calculado do
 * Fácil) e uma a mais por fase, como a régua pede do motor.
 */
const vaziasDaFase = (indice) => 11 + indice;

/**
 * Matriz [dedução, único lugar] por fase. Pisos e marcos 1/3/5/8/15 da dedução: Médio 2/2/3/4/5, Difícil 3/3/4/5/6,
 * Expert 4/4/5/6/6.
 */
export const MATRIZ = {
  medio: [[2, 0], [2, 0], [3, 0], [3, 0], [3, 0], [4, 0], [4, 0], [4, 0], [4, 0], [5, 0], [5, 0], [5, 0], [5, 0], [5, 0], [6, 0]],
  dificil: [[3, 0], [3, 0], [4, 0], [4, 0], [4, 0], [5, 0], [5, 0], [5, 1], [5, 1], [6, 1], [6, 1], [6, 1], [6, 2], [6, 2], [6, 2]],
  expert: [[4, 0], [4, 0], [5, 0], [5, 1], [5, 1], [6, 1], [6, 1], [6, 2], [6, 2], [6, 2], [7, 2], [7, 2], [7, 3], [7, 3], [7, 3]],
};

/** Semente estável (FNV-1a) e gerador mulberry32, como nos outros geradores de níveis. */
const sementeDe = (texto) => [...texto].reduce((h, c) => Math.imul(h ^ c.codePointAt(0), 0x01000193) >>> 0, 0x811c9dc5);
function prng(semente) {
  let s = semente | 0;
  return (limite) => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * limite);
  };
}

function embaralhar(itens, sortear) {
  const lista = [...itens];
  for (let i = lista.length - 1; i > 0; i -= 1) {
    const j = sortear(i + 1);
    [lista[i], lista[j]] = [lista[j], lista[i]];
  }
  return lista;
}

const linhaDe = (casa) => Math.floor(casa / N);
const colunaDe = (casa) => casa % N;
const blocoDe = (casa) => Math.floor(linhaDe(casa) / LINHAS_BLOCO) * LINHAS_BLOCO + Math.floor(colunaDe(casa) / COLUNAS_BLOCO);

/** Grade completa sorteada, como lista de 36 casas. */
function sortearSolucao(sortear) {
  const grade = [];
  const preencher = () => {
    const casa = grade.length;
    if (casa === CASAS) return true;
    const usados = new Set(grade.filter((_, outra) => linhaDe(outra) === linhaDe(casa) || colunaDe(outra) === colunaDe(casa) || blocoDe(outra) === blocoDe(casa)));
    for (const valor of embaralhar([1, 2, 3, 4, 5, 6].filter((v) => !usados.has(v)), sortear)) {
      grade.push(valor);
      if (preencher()) return true;
      grade.pop();
    }
    return false;
  };
  preencher();
  return grade;
}

const emLinhas = (casas) => Array.from({ length: N }, (_, l) => casas.slice(l * N, (l + 1) * N));

/** Troca uma casa vazia por uma dada enquanto a grade se aproxima do alvo; `null` se a solução não chega lá. */
function abrirCasas(solucao, vazias, [deducao, unicoLugar], sortear) {
  const ordem = embaralhar(solucao.keys(), sortear);
  const inicialCom = (lista) => {
    const abertas = new Set(lista.slice(0, vazias));
    return emLinhas(solucao.map((v, casa) => (abertas.has(casa) ? 0 : v)));
  };
  const distancia = (lista) => {
    const medida = deduzirSudoku(inicialCom(lista), N);
    return (medida.travou ? 10 : 0) + Math.abs(medida.rodadas - deducao) + 2 * Math.abs(medida.unicoLugar - unicoLugar);
  };
  let atual = distancia(ordem);
  for (let t = 0; t < TROCAS_POR_SOLUCAO && atual > 0; t += 1) {
    const [aberta, dada] = [sortear(vazias), vazias + sortear(CASAS - vazias)];
    const trocar = () => ([ordem[aberta], ordem[dada]] = [ordem[dada], ordem[aberta]]);
    trocar();
    const nova = distancia(ordem);
    if (nova <= atual) atual = nova;
    else trocar();
  }
  return atual === 0 ? inicialCom(ordem) : null;
}

export function gerarGradesSudoku() {
  const vistas = new Set();
  return Object.fromEntries(Object.entries(MATRIZ).map(([nivel, fases]) => [nivel, fases.map((alvo, i) =>
    Array.from({ length: VARIANTES }, (_, v) => {
      const sortear = prng(sementeDe(`sudoku-figuras|${nivel}|f${i + 1}|v${v}`));
      for (let t = 0; t < SOLUCOES_POR_VARIANTE; t += 1) {
        const solucao = sortearSolucao(sortear);
        if (vistas.has(solucao.join(""))) continue;
        const inicial = abrirCasas(solucao, vaziasDaFase(i), alvo, sortear);
        if (!inicial) continue;
        vistas.add(solucao.join(""));
        return {
          inicial: inicial.map((linha) => linha.map((valor) => valor || ".").join("")),
          solucao: emLinhas(solucao).map((linha) => linha.join("")),
        };
      }
      throw new Error(`sudoku:gerar — ${nivel} fase ${i + 1} variante ${v + 1}: matriz ${alvo} sem grade`);
    }))]));
}

/** Módulo com uma variante por linha, para o diff mostrar a que mudou. */
export function serializarDados(porNivel) {
  const blocos = Object.entries(porNivel).map(([nivel, fases]) => {
    const linhas = fases.map((variantes, i) => `    [ // fase ${i + 1}\n${variantes.map((v) => `      ${JSON.stringify(v)},`).join("\n")}\n    ],`);
    return `  ${nivel}: [\n${linhas.join("\n")}\n  ],`;
  });
  return [
    "/**",
    " * GERADO por `npm run sudoku:gerar -w @pef/api` (scripts/gerar-sudoku-niveis.mjs).",
    " * Não editar à mão: regua-niveis.test.mjs confere que estes dados são a saída do gerador.",
    " * Por nível, 15 fases × 2 variantes de grades 6×6 (ponto = casa vazia).",
    " */",
    "export const GRADES_SUDOKU_NIVEIS = {",
    ...blocos,
    "};",
    "",
  ].join("\n");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const texto = serializarDados(gerarGradesSudoku());
  if (process.argv.includes("--conferir")) {
    if (readFileSync(destino, "utf8").replace(/\r\n/g, "\n") !== texto) {
      console.error("sudoku:gerar — dados congelados divergem do gerador; rode npm run sudoku:gerar -w @pef/api");
      process.exit(1);
    }
    console.log("sudoku:gerar — dados congelados conferem com o gerador");
  } else {
    writeFileSync(destino, texto);
    console.log(`sudoku:gerar — gravado ${destino}`);
  }
}
