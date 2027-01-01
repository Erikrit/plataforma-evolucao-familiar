#!/usr/bin/env node
/**
 * Jardim dos Cristais — gerador dos níveis Médio, Difícil e Expert (PILOTO-01, ticket 14h; PIL-P03-09..11).
 *
 * Determinístico: a mesma semente dá sempre os mesmos tabuleiros. Os candidatos saem de `gerarGrade`, do próprio jogo, e
 * só fica o que o medidor da régua (`medidor-cristais.ts`) confirma com os valores da matriz.
 * O catálogo lê a saída congelada em `prisma/catalogo-jogos-cristais-niveis-dados.mjs`. `--conferir` não grava: refaz a
 * busca (alguns minutos) e sai com 1 se os dados divergem.
 *
 *   npm run cristais:gerar -w @pef/api [-- --conferir]
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { fonteWeb } from "./lib-fonte-api.mjs";

const { criarPartidaCristais, gerarGrade, jogarTroca } = fonteWeb("componentes/desenvolvimento/jogos/cristais/simulacao-cristais");
const { compararTrocas, medirCristais } = fonteWeb("componentes/desenvolvimento/jogos/cristais/medidor-cristais");

const destino = fileURLToPath(new URL("../prisma/catalogo-jogos-cristais-niveis-dados.mjs", import.meta.url));
const VARIANTES = 2;
const TAMANHO = 6;
const TENTATIVAS = 400000;
/** Tabuleiro com muitos empates entre trocas é descartado cedo: a busca fica rápida e a medida, inequívoca. */
const LIMITE_ESTADOS = 60;

/** Toda troca junta ao menos 3: a que se destaca junta 4 ou mais; a que se destaca só pela queda, duas combinações. */
const CUSTO_DECISAO = 4;
const CUSTO_ANTECIPACAO = 6;

/**
 * Matriz [meta, tipos, antecipações, decisões, iscas?] por fase. A meta nunca passa da antiga cópia deslocada (o tempo-base
 * é um por fase, calculado do Fácil). No fim do Expert a meta de 24 não comporta mais antecipações: crescem as iscas, de
 * `iscas` a `iscas + 1` por tabuleiro. Pisos e marcos das antecipações em REGUA_DESAFIO.
 */
export const MATRIZ = {
  medio: [
    [10, 5, 1, 2], [11, 5, 1, 2], [12, 5, 1, 2], [13, 5, 2, 2], [14, 5, 2, 2], [15, 5, 2, 3], [16, 5, 2, 3], [17, 5, 2, 3],
    [18, 5, 2, 3], [19, 5, 2, 3], [20, 6, 3, 3], [21, 6, 3, 3], [22, 6, 3, 4], [23, 6, 3, 4], [24, 6, 3, 4],
  ],
  dificil: [
    [12, 5, 2, 2], [13, 5, 2, 2], [14, 5, 2, 3], [15, 5, 2, 3], [16, 5, 3, 3], [17, 5, 3, 3], [18, 5, 3, 3], [18, 6, 3, 3],
    [19, 6, 3, 3], [20, 6, 3, 4], [21, 6, 3, 4], [22, 6, 3, 4], [22, 6, 4, 4], [23, 6, 4, 4], [24, 6, 4, 4],
  ],
  expert: [
    [16, 5, 3, 3], [17, 5, 3, 3], [18, 5, 3, 3], [19, 5, 3, 3], [20, 5, 3, 4], [20, 6, 3, 4], [21, 6, 3, 4], [22, 6, 3, 4],
    [22, 6, 4, 4, 6], [23, 6, 4, 4, 6], [24, 6, 4, 4, 8], [24, 6, 4, 4, 10], [24, 6, 4, 4, 12], [24, 6, 4, 4, 14], [24, 6, 4, 4, 16],
  ],
};

/** Cristais que o alvo ainda pede no mínimo; a última jogada só precisa do que falta para se destacar. */
const custoMinimo = (antecipacoes, decisoes) =>
  CUSTO_DECISAO * decisoes + (CUSTO_ANTECIPACAO - CUSTO_DECISAO) * Math.max(0, antecipacoes - 1);

/** Descarte rápido, por um só percurso: para na primeira jogada em que o que falta da meta já não comporta o alvo. */
function podeAlcancar(fase, antecipacoes, decisoes) {
  let estado = criarPartidaCristais(fase);
  let [faltamAntecipacoes, faltamDecisoes] = [antecipacoes, decisoes];
  while (estado.situacao !== "concluida") {
    const falta = fase.meta - estado.coletados;
    if (custoMinimo(faltamAntecipacoes, faltamDecisoes) > falta) return false;
    const { melhores: [melhor], decide, iscas } = compararTrocas(estado.celulas, falta);
    if (decide) faltamDecisoes -= 1;
    if (iscas) faltamAntecipacoes -= 1;
    if (faltamDecisoes < 0 || faltamAntecipacoes < 0) return false;
    estado = jogarTroca(estado, fase, ...melhor);
  }
  return faltamDecisoes === 0 && faltamAntecipacoes === 0;
}

/** Semente estável (FNV-1a), como nos outros geradores de níveis. */
const sementeDe = (texto) => [...texto].reduce((h, c) => Math.imul(h ^ c.codePointAt(0), 0x01000193) >>> 0, 0x811c9dc5);

function gerarCenario(nivel, indice, variante, [meta, tipos, antecipacoes, decisoes, iscas], vistas) {
  for (let t = 0; t < TENTATIVAS; t += 1) {
    const grade = gerarGrade(TAMANHO, tipos, sementeDe(`jardim-cristais|${nivel}|f${indice + 1}|v${variante}|${t}`));
    if (!grade || vistas.has(grade.celulas.join("/"))) continue;
    const fase = { tamanho: TAMANHO, tipos, meta, ...grade };
    if (!podeAlcancar(fase, antecipacoes, decisoes)) continue;
    const medida = medirCristais(fase, LIMITE_ESTADOS);
    if (medida?.decisoes !== decisoes || medida.antecipacoes !== antecipacoes) continue;
    if (iscas && medida.iscas !== iscas && medida.iscas !== iscas + 1) continue;
    vistas.add(grade.celulas.join("/"));
    return grade;
  }
  throw new Error(`cristais:gerar — ${nivel} fase ${indice + 1} variante ${variante + 1}: matriz sem tabuleiro`);
}

export function gerarCristaisNiveis() {
  const vistas = new Set();
  return Object.fromEntries(Object.entries(MATRIZ).map(([nivel, fases]) => [nivel, fases.map((alvo, i) => ({
    tamanho: TAMANHO,
    tipos: alvo[1],
    meta: alvo[0],
    cenarios: Array.from({ length: VARIANTES }, (_, v) => gerarCenario(nivel, i, v, alvo, vistas)),
  }))]));
}

/** Módulo com uma variante por linha, para o diff mostrar a que mudou. */
export function serializarDados(porNivel) {
  const blocos = Object.entries(porNivel).map(([nivel, fases]) => {
    const linhas = fases.map(({ tamanho, tipos, meta, cenarios }, i) =>
      `    { // fase ${i + 1}\n      tamanho: ${tamanho}, tipos: ${tipos}, meta: ${meta}, cenarios: [\n${cenarios.map((c) => `        ${JSON.stringify(c)},`).join("\n")}\n      ],\n    },`);
    return `  ${nivel}: [\n${linhas.join("\n")}\n  ],`;
  });
  return [
    "/**",
    " * GERADO por `npm run cristais:gerar -w @pef/api` (scripts/gerar-cristais-niveis.mjs).",
    " * Não editar à mão: regua-niveis.test.mjs confere cada tabuleiro com a matriz do gerador.",
    " * Por nível, 15 fases × 2 variantes: tabuleiro inicial e semente das peças que caem.",
    " */",
    "export const CRISTAIS_NIVEIS = {",
    ...blocos,
    "};",
    "",
  ].join("\n");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const texto = serializarDados(gerarCristaisNiveis());
  if (process.argv.includes("--conferir")) {
    if (readFileSync(destino, "utf8").replace(/\r\n/g, "\n") !== texto) {
      console.error("cristais:gerar — dados congelados divergem do gerador; rode npm run cristais:gerar -w @pef/api");
      process.exit(1);
    }
    console.log("cristais:gerar — dados congelados conferem com o gerador");
  } else {
    writeFileSync(destino, texto);
    console.log(`cristais:gerar — gravado ${destino}`);
  }
}
