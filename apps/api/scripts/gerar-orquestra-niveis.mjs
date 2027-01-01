#!/usr/bin/env node
/**
 * Orquestra do Bosque — gerador dos níveis Médio, Difícil e Expert (PILOTO-01, ticket 14i; PIL-P03-09..11).
 *
 * Determinístico: a mesma semente dá sempre as mesmas melodias. Cada fase segue a matriz; cada rodada é uma melodia dos
 * seis músicos (HOM-08E-05), nunca repetida no jogo. O catálogo lê a saída congelada em
 * `prisma/catalogo-jogos-orquestra-niveis-dados.mjs`. `--conferir` não grava: sai com 1 se os dados divergem.
 *
 *   npm run orquestra:gerar -w @pef/api [-- --conferir]
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { CATALOGO_JOGO_ORQUESTRA_V2 } from "../prisma/catalogo-jogos-orquestra-v2.mjs";
import { ecosOrquestra } from "./lib-regua-jogos.mjs";

const destino = fileURLToPath(new URL("../prisma/catalogo-jogos-orquestra-niveis-dados.mjs", import.meta.url));
const VARIANTES = 2;
const TENTATIVAS = 200000;
/** Dó, ré, mi, fá, sol e lá nos códigos dos músicos. */
const ESCALA = "SOCRTE";

/**
 * Matriz [comprimentos das três rodadas, ecos, notas seguidas iguais] por fase. Sobem a maior sequência e os ecos (nota
 * que volta depois de outra). O total de toques nunca passa da antiga cópia deslocada (o tempo-base é um por fase,
 * calculado do Fácil); com a maior sequência em 7, sobem os ecos. A nota repetida em seguida entra na f13 (ORQ-03), na
 * primeira ou na segunda rodada, e não conta como memória. Pisos e marcos em REGUA_DESAFIO.
 */
const MATRIZ = {
  medio: [
    [[3, 3, 4], 0, 0], [[3, 4, 4], 0, 0], [[3, 4, 5], 0, 0], [[3, 4, 5], 1, 0], [[4, 4, 5], 1, 0],
    [[4, 5, 5], 1, 0], [[4, 5, 5], 2, 0], [[4, 5, 6], 2, 0], [[4, 5, 6], 3, 0], [[5, 5, 6], 3, 0],
    [[5, 5, 6], 4, 0], [[5, 6, 6], 4, 0], [[5, 6, 6], 5, 1], [[5, 6, 7], 5, 1], [[5, 6, 7], 6, 1],
  ],
  dificil: [
    [[3, 4, 5], 1, 0], [[4, 4, 5], 1, 0], [[4, 4, 6], 1, 0], [[4, 5, 6], 1, 0], [[4, 5, 6], 2, 0],
    [[5, 5, 6], 2, 0], [[5, 5, 6], 3, 0], [[5, 6, 6], 3, 0], [[5, 6, 6], 4, 0], [[5, 6, 6], 5, 0],
    [[5, 6, 7], 5, 0], [[5, 6, 7], 6, 0], [[5, 6, 7], 6, 1], [[5, 6, 7], 7, 1], [[5, 6, 7], 8, 1],
  ],
  expert: [
    [[4, 4, 6], 1, 0], [[4, 5, 6], 1, 0], [[4, 5, 6], 2, 0], [[5, 5, 6], 2, 0], [[5, 6, 6], 2, 0],
    [[5, 6, 6], 3, 0], [[5, 6, 7], 3, 0], [[5, 6, 7], 4, 0], [[5, 6, 7], 5, 0], [[5, 6, 7], 6, 0],
    [[5, 6, 7], 7, 0], [[5, 6, 7], 8, 0], [[5, 6, 7], 8, 1], [[5, 6, 7], 9, 1], [[5, 6, 7], 10, 1],
  ],
};

const intervalos = (s) => [...s].slice(1).map((nota, i) => ESCALA.indexOf(nota) - ESCALA.indexOf(s[i]));
const seguidas = (s) => intervalos(s).filter((d) => d === 0).length;

/**
 * Melodia que se canta e não se adivinha: passos de um ou dois graus, com no máximo um salto de três; até quatro notas
 * no mesmo sentido e, da quarta nota em diante, com virada (a escala corrida é um gesto só); sem vaivém de duas notas;
 * nenhuma nota mais de três vezes nem três vezes seguidas; e músicos bastantes (três da quarta nota em diante, quatro com
 * sete notas), para o eco não vir de um motivo de duas notas.
 */
export function ehMelodia(s) {
  const passos = intervalos(s);
  const sentidos = passos.filter((d) => d !== 0).map(Math.sign);
  const viradas = sentidos.filter((d, i) => i > 0 && d !== sentidos[i - 1]).length;
  return passos.every((d) => Math.abs(d) <= 3)
    && passos.filter((d) => Math.abs(d) === 3).length <= 1
    && !/(.)\1\1/.test(s)
    && !/(.)(?!\1)(.)\1\2/.test(s)
    && [...s].every((nota) => s.split(nota).length - 1 <= 3)
    && new Set(s).size >= (s.length >= 7 ? 4 : Math.min(s.length - 1, 3))
    && !sentidos.some((d, i) => i >= 3 && sentidos.slice(i - 3, i).every((outro) => outro === d))
    && viradas >= (s.length >= 5 ? 2 : s.length === 4 ? 1 : 0);
}

const combinacoes = (n) => (n === 0 ? [""] : combinacoes(n - 1).flatMap((s) => [...ESCALA].map((nota) => s + nota)));
const MELODIAS = new Map([3, 4, 5, 6, 7].map((n) => [n, combinacoes(n).filter(ehMelodia)]));

/** Semente estável (FNV-1a), como nos outros geradores de níveis. */
const sementeDe = (texto) => [...texto].reduce((h, c) => Math.imul(h ^ c.codePointAt(0), 0x01000193) >>> 0, 0x811c9dc5);

/** Três rodadas da matriz: os ecos não caem de uma para a seguinte, os seis músicos tocam e nenhuma é pedaço de outra. */
function gerarRodadas(onde, [comprimentos, ecos, repetidas], usadas, desenhos) {
  const listas = comprimentos.map((n, r) => MELODIAS.get(n).filter((s) => !usadas.has(s) && seguidas(s) <= (r < 2 ? repetidas : 0)));
  for (let t = 0; t < TENTATIVAS; t += 1) {
    const rodadas = listas.map((lista, r) => lista[sementeDe(`${onde}|${t}|${r}`) % lista.length]);
    const medidas = rodadas.map(ecosOrquestra);
    if (medidas.reduce((a, b) => a + b) !== ecos || medidas.some((e, r) => r > 0 && e < medidas[r - 1])) continue;
    if (rodadas.map(seguidas).reduce((a, b) => a + b) !== repetidas) continue;
    if (new Set(rodadas.join("")).size !== ESCALA.length) continue;
    if (rodadas.some((s, r) => rodadas.some((outra, k) => k !== r && outra.includes(s)))) continue;
    // A variante da mesma fase não é a mesma melodia mais aguda ou mais grave.
    const desenho = intervalos(rodadas[2]).join(",");
    if (desenhos.has(desenho)) continue;
    desenhos.add(desenho);
    rodadas.forEach((s) => usadas.add(s));
    return rodadas;
  }
  throw new Error(`orquestra:gerar — ${onde}: matriz sem melodia`);
}

export function gerarMelodiasOrquestra() {
  const usadas = new Set(CATALOGO_JOGO_ORQUESTRA_V2[0].fases.flatMap((fase) => fase.configuracao.cenarios.flat()));
  return Object.fromEntries(Object.entries(MATRIZ).map(([nivel, fases]) => [nivel, fases.map((alvo, i) => {
    const desenhos = new Set();
    return Array.from({ length: VARIANTES }, (_, v) => gerarRodadas(`orquestra-bosque|${nivel}|f${i + 1}|v${v}`, alvo, usadas, desenhos));
  })]));
}

/** Módulo com uma fase por linha, para o diff mostrar a que mudou. */
export function serializarDados(porNivel) {
  const blocos = Object.entries(porNivel).map(([nivel, fases]) =>
    `  ${nivel}: [\n${fases.map((variantes, i) => `    ${JSON.stringify(variantes)}, // ${i + 1}`).join("\n")}\n  ],`);
  return [
    "/**",
    " * GERADO por `npm run orquestra:gerar -w @pef/api` (scripts/gerar-orquestra-niveis.mjs).",
    " * Não editar à mão: regua-niveis.test.mjs confere com o gerador.",
    " * Por nível, 15 fases × 2 variantes × 3 rodadas.",
    " */",
    "export const ORQUESTRA_NIVEIS = {",
    ...blocos,
    "};",
    "",
  ].join("\n");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const texto = serializarDados(gerarMelodiasOrquestra());
  if (process.argv.includes("--conferir")) {
    if (readFileSync(destino, "utf8").replace(/\r\n/g, "\n") !== texto) {
      console.error("orquestra:gerar — dados congelados divergem do gerador; rode npm run orquestra:gerar -w @pef/api");
      process.exit(1);
    }
    console.log("orquestra:gerar — dados congelados conferem com o gerador");
  } else {
    writeFileSync(destino, texto);
    console.log(`orquestra:gerar — gravado ${destino}`);
  }
}
