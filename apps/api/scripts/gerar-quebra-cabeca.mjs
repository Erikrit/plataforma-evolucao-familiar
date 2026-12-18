#!/usr/bin/env node
/**
 * Quebra-cabeça da Clareira — gerador das fases dos quatro níveis (PILOTO-01, ticket 14; PIL-P04-02).
 *
 * Determinístico: a mesma semente dá sempre a mesma fase. A matriz diz, por nível e fase, quantas
 * figuras entram (peças = 2 × figuras, métrica principal da régua), quantos pares de figuras parecidas
 * (mesma família de contorno) e quantas figuras cortadas na horizontal. O gerador sorteia figuras que
 * dão exatamente esses números, silhuetas separadas dentro da área e a ordem da bandeja; o motor do
 * tabuleiro (`quebra-cabeca/motor.ts`) confere a forma e mede.
 *
 * O catálogo lê a saída congelada em `prisma/catalogo-jogos-quebra-cabeca-dados.mjs`.
 * `--conferir` não grava: sai com 1 se os dados divergem.
 *
 *   npm run quebra-cabeca:gerar -w @pef/api [-- --conferir]
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { fonteWeb } from "./lib-fonte-api.mjs";
import { compararProgressao } from "./lib-regua-jogos.mjs";

const M = fonteWeb("componentes/desenvolvimento/jogos/quebra-cabeca/motor");
const destino = fileURLToPath(new URL("../prisma/catalogo-jogos-quebra-cabeca-dados.mjs", import.meta.url));

export const NIVEIS = ["facil", "medio", "dificil", "expert"];

/**
 * Matriz de progressão: [figuras, parecidas, horizontais] por fase. Figuras crescem devagar (2 → 6);
 * no empate, sobe a semelhança entre contornos ou o número de cortes horizontais. Cada fase cresce sobre
 * a anterior do mesmo nível e sobre a mesma fase do nível de baixo (régua estrita).
 * Fácil f8 é o protótipo aprovado (4 figuras, morango e pera parecidos, cortes verticais).
 */
export const MATRIZ = {
  facil: [[2, 0, 0], [2, 1, 0], [2, 1, 1], [3, 0, 0], [3, 1, 0], [3, 1, 1], [3, 1, 2], [4, 1, 0], [4, 1, 1], [4, 2, 1], [4, 2, 2], [5, 1, 1], [5, 2, 1], [5, 2, 2], [5, 3, 2]],
  medio: [[3, 0, 0], [3, 1, 0], [3, 1, 1], [3, 1, 2], [4, 1, 0], [4, 1, 1], [4, 2, 1], [4, 2, 2], [4, 3, 2], [5, 1, 2], [5, 2, 2], [5, 2, 3], [5, 3, 3], [5, 4, 3], [5, 4, 4]],
  dificil: [[3, 1, 1], [3, 1, 2], [3, 3, 2], [4, 1, 1], [4, 2, 1], [4, 2, 2], [4, 3, 2], [4, 3, 3], [5, 2, 2], [5, 2, 3], [5, 3, 3], [5, 3, 4], [5, 4, 4], [5, 6, 4], [5, 6, 5]],
  expert: [[3, 1, 2], [3, 3, 2], [3, 3, 3], [4, 2, 1], [4, 2, 2], [4, 3, 2], [4, 3, 3], [4, 6, 3], [5, 2, 3], [5, 3, 3], [5, 3, 4], [5, 4, 4], [5, 6, 4], [5, 6, 5], [6, 4, 4]],
};

/** Fase da referência aprovada (variante 1). */
export const REFERENCIA = { nivel: "facil", fase: 8 };

const VARIANTES = 2;

/** PRNG pequeno e estável (mulberry32). */
function sementeDe(texto) {
  let h = 2166136261;
  for (const c of texto) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}
function prng(semente) {
  let a = semente;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const inteiro = (rnd, min, max) => min + Math.floor(rnd() * (max - min + 1));
function embaralhar(rnd, lista) {
  const l = [...lista];
  for (let i = l.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rnd() * (i + 1));
    [l[i], l[j]] = [l[j], l[i]];
  }
  return l;
}

const POR_FAMILIA = Object.entries(M.FIGURAS).reduce((acc, [id, { familia }]) => {
  (acc[familia] ??= []).push(id);
  return acc;
}, {});
const FAMILIAS = Object.keys(POR_FAMILIA);
const pares = (k) => (k * (k - 1)) / 2;

/** Partições de `n` figuras em famílias (tamanhos ≤ família) que somam `p` pares parecidos. */
function particoes(n, p) {
  const tamanhos = FAMILIAS.map((f) => POR_FAMILIA[f].length);
  const saida = [];
  const busca = (i, resto, soma, atual) => {
    if (i === FAMILIAS.length) {
      if (resto === 0 && soma === p) saida.push([...atual]);
      return;
    }
    for (let k = 0; k <= Math.min(resto, tamanhos[i]); k += 1) {
      atual.push(k);
      busca(i + 1, resto - k, soma + pares(k), atual);
      atual.pop();
    }
  };
  busca(0, n, 0, []);
  return saida;
}

function sortearFiguras(rnd, n, p) {
  const opcoes = particoes(n, p);
  if (!opcoes.length) throw new Error(`sem figuras para ${n} figuras e ${p} pares parecidos`);
  const escolha = opcoes[Math.floor(rnd() * opcoes.length)];
  return embaralhar(rnd, escolha.flatMap((k, i) => embaralhar(rnd, POR_FAMILIA[FAMILIAS[i]]).slice(0, k)));
}

function sortearAlvos(rnd, n) {
  for (let tentativa = 0; tentativa < 2000; tentativa += 1) {
    const alvos = [];
    while (alvos.length < n) {
      const candidato = [inteiro(rnd, M.AREA.xMin, M.AREA.xMax), inteiro(rnd, M.AREA.yMin, M.AREA.yMax)];
      const livre = alvos.every(([x, y]) => Math.max(Math.abs(x - candidato[0]), Math.abs(y - candidato[1])) >= M.DISTANCIA_MIN + 5);
      if (livre) alvos.push(candidato);
      else if (rnd() < 0.02) break;
    }
    if (alvos.length === n) return alvos;
  }
  throw new Error(`sem lugar para ${n} silhuetas`);
}

function gerarFase(rnd, [n, p, h]) {
  const figuras = sortearFiguras(rnd, n, p);
  const alvos = sortearAlvos(rnd, n);
  const horizontais = new Set(embaralhar(rnd, figuras.map((_, i) => i)).slice(0, h));
  let ordem = embaralhar(rnd, Array.from({ length: 2 * n }, (_, i) => i));
  // As duas metades da mesma figura não começam lado a lado na bandeja.
  for (let t = 0; t < 50 && ordem.some((a, i) => i > 0 && M.figuraDaPeca(a) === M.figuraDaPeca(ordem[i - 1])); t += 1) {
    ordem = embaralhar(rnd, ordem);
  }
  return {
    figuras: figuras.map((figura, i) => ({ figura, alvo: alvos[i], corte: horizontais.has(i) ? "h" : "v" })),
    ordem,
  };
}

const conjunto = (fase) => fase.figuras.map((f) => f.figura).sort().join(",");

/** Gera 4 níveis × 15 fases × 2 variantes; `null` marca a referência aprovada, que o catálogo injeta. */
export function gerarFasesQuebraCabeca({ referencia } = {}) {
  const saida = {};
  const vistas = new Set(referencia ? [JSON.stringify(referencia)] : []);
  const anteriores = {};
  NIVEIS.forEach((nivel, indiceNivel) => {
    saida[nivel] = [];
    anteriores[nivel] = [];
    MATRIZ[nivel].forEach((alvo, i) => {
      const ehRef = nivel === REFERENCIA.nivel && i + 1 === REFERENCIA.fase;
      const variantes = ehRef ? [null] : [];
      const conjuntos = new Set(ehRef && referencia ? [conjunto(referencia)] : []);
      for (let s = 0; variantes.length < VARIANTES; s += 1) {
        if (s > 500) throw new Error(`${nivel} f${i + 1}: variantes insuficientes`);
        const fase = gerarFase(prng(sementeDe(`${nivel}:${i + 1}:${s}`)), alvo);
        const chave = JSON.stringify(fase);
        // Variantes da mesma fase com figuras diferentes, quando a família permite.
        if (vistas.has(chave) || (conjuntos.has(conjunto(fase)) && s < 200)) continue;
        if (M.problemasDeForma(fase).length) continue;
        const med = M.medir(fase);
        if (med.pecas !== alvo[0] * 2 || med.parecidas !== alvo[1] || med.horizontais !== alvo[2]) continue;
        vistas.add(chave);
        conjuntos.add(conjunto(fase));
        variantes.push(fase);
      }
      const metricas = { pecas: alvo[0] * 2, parecidas: alvo[1], horizontais: alvo[2] };
      const antes = anteriores[nivel][i - 1];
      const abaixo = indiceNivel > 0 ? anteriores[NIVEIS[indiceNivel - 1]][i] : undefined;
      for (const [onde, ref] of [["fase anterior", antes], ["nível de baixo", abaixo]]) {
        const motivos = ref ? compararProgressao("quebra-cabeca", ref, metricas) : [];
        if (motivos.length) throw new Error(`matriz ${nivel} f${i + 1} não cresce sobre a ${onde}: ${motivos.join("; ")}`);
      }
      anteriores[nivel][i] = metricas;
      saida[nivel].push(variantes);
    });
  });
  return saida;
}

/** Módulo com uma fase por linha, para o diff mostrar a fase que mudou. */
export function serializarDados(porNivel) {
  const niveis = Object.entries(porNivel).map(([nivel, fases]) => {
    const linhas = fases.map((variantes, i) =>
      `    [ // fase ${i + 1}\n${variantes.map((v) => `      ${v === null ? "null, // protótipo aprovado, no catálogo" : `${JSON.stringify(v)},`}`).join("\n")}\n    ],`);
    return `  ${nivel}: [\n${linhas.join("\n")}\n  ],`;
  });
  return [
    "/**",
    " * GERADO por `npm run quebra-cabeca:gerar -w @pef/api` (scripts/gerar-quebra-cabeca.mjs).",
    " * Não editar à mão: check-quebra-cabeca.mjs confere que estes dados são a saída do gerador.",
    " * Por nível, 15 fases × 2 variantes `{ figuras: [{ figura, alvo, corte }], ordem }`.",
    " */",
    "export const FASES_QUEBRA_CABECA_NIVEIS = {",
    ...niveis,
    "};",
    "",
  ].join("\n");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { PROTOTIPO_QUEBRA_CABECA } = await import("../prisma/catalogo-jogos-quebra-cabeca-referencia.mjs");
  const texto = serializarDados(gerarFasesQuebraCabeca({ referencia: PROTOTIPO_QUEBRA_CABECA }));
  if (process.argv.includes("--conferir")) {
    const atual = readFileSync(destino, "utf8").replace(/\r\n/g, "\n");
    if (atual !== texto) {
      console.error("quebra-cabeca:gerar — dados congelados divergem do gerador; rode npm run quebra-cabeca:gerar -w @pef/api");
      process.exit(1);
    }
    console.log("quebra-cabeca:gerar — dados congelados conferem com o gerador");
  } else {
    writeFileSync(destino, texto);
    console.log(`quebra-cabeca:gerar — gravado ${destino}`);
  }
}
