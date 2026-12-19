#!/usr/bin/env node
/**
 * Quebra-cabeça da Clareira — gerador das fases dos quatro níveis (PILOTO-01, ticket 14; PIL-P04-02).
 *
 * Determinístico: a mesma semente dá sempre a mesma fase. A matriz diz, por nível e fase, quantas figuras
 * entram, quantos encaixes errados plausíveis a fase oferece (`discriminacao`, métrica principal da régua) e
 * quantos pares de figuras são confundíveis (`parecidas`). Os dois números vêm da geometria que o tabuleiro
 * desenha (`quebra-cabeca/motor.ts`, `medir`): contorno e corte juntos. Todo corte é assimétrico — fora do meio,
 * vertical ou horizontal, com o encaixe da costura para um lado ou outro —, sempre em duas partes.
 *
 * Busca local a partir de figuras e cortes sorteados: troca uma figura ou o corte de uma figura enquanto a
 * distância até a matriz não piora, até acertar os números exatos. Silhuetas separadas dentro da área e a ordem
 * da bandeja vêm do mesmo sorteio. O catálogo lê a saída congelada em `prisma/catalogo-jogos-quebra-cabeca-dados.mjs`.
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
 * Matriz de progressão: [figuras, discriminacao, parecidas] por fase. A cada fase sobe a discriminação ou, no
 * empate, os pares confundíveis; só no empate dos dois entra uma figura a mais (peças não sobem o desafio na
 * régua). O piso e os marcos 1/3/5/8/15 sobem de nível a nível (Fácil 2 → Médio 4 → Difícil 6 → Expert 8 na
 * fase 1), acima dos mínimos de REGUA_DESAFIO. Duas partes por figura em todo o jogo.
 */
export const MATRIZ = {
  facil: [[2, 2, 1], [3, 2, 1], [3, 4, 1], [3, 4, 2], [4, 4, 2], [4, 6, 2], [4, 6, 3], [4, 8, 3], [5, 8, 3], [5, 8, 4], [5, 10, 4], [5, 10, 5], [5, 12, 5], [6, 12, 5], [6, 12, 6]],
  medio: [[3, 4, 2], [3, 6, 2], [4, 6, 3], [4, 8, 3], [4, 8, 4], [5, 10, 4], [5, 10, 5], [5, 12, 5], [5, 12, 6], [6, 14, 6], [6, 14, 7], [6, 16, 7], [6, 16, 8], [6, 18, 8], [6, 20, 9]],
  dificil: [[4, 6, 3], [4, 8, 3], [4, 8, 4], [5, 10, 4], [5, 10, 5], [5, 12, 5], [5, 12, 6], [5, 14, 6], [6, 14, 7], [6, 16, 7], [6, 16, 8], [6, 18, 8], [6, 18, 9], [6, 20, 9], [6, 22, 10]],
  expert: [[4, 8, 4], [4, 10, 4], [5, 10, 5], [5, 12, 5], [5, 12, 6], [5, 14, 6], [6, 14, 7], [6, 16, 7], [6, 16, 8], [6, 18, 8], [6, 18, 9], [6, 20, 9], [6, 22, 10], [6, 24, 10], [6, 24, 11]],
};

/** Cortes que o gerador usa: fora do meio (8 ou 12 unidades para um lado), nos dois eixos, encaixe para os dois lados. */
export const CORTES = ["v", "h"].flatMap((corte) => [-12, -8, 8, 12].flatMap((desvio) => [1, -1].map((encaixe) => ({ corte, desvio, encaixe }))));

const VARIANTES = 2;
const FIGURAS = Object.keys(M.FIGURAS);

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
const sortear = (rnd, lista) => lista[Math.floor(rnd() * lista.length)];
function embaralhar(rnd, lista) {
  const l = [...lista];
  for (let i = l.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rnd() * (i + 1));
    [l[i], l[j]] = [l[j], l[i]];
  }
  return l;
}

/** Distância até o alvo: discriminação pesa mais que pares; zero é acerto exato. */
function distancia(figuras, [, disc, par]) {
  const m = M.medir({ figuras, ordem: [] });
  return 2 * Math.abs(m.discriminacao - disc) + Math.abs(m.parecidas - par);
}

/** Figuras e cortes com a discriminação e os pares exatos; `null` se a busca não chega em `passos`. */
function buscarFiguras(rnd, alvo, passos = 4000) {
  const n = alvo[0];
  let atual = embaralhar(rnd, FIGURAS).slice(0, n).map((figura) => ({ figura, ...sortear(rnd, CORTES) }));
  let d = distancia(atual, alvo);
  for (let passo = 0; passo < passos && d > 0; passo += 1) {
    const i = Math.floor(rnd() * n);
    const proxima = [...atual];
    if (rnd() < 0.4) {
      const livres = FIGURAS.filter((f) => !atual.some((a) => a.figura === f));
      proxima[i] = { ...atual[i], figura: sortear(rnd, livres) };
    } else {
      // Metade das vezes copia o corte de outra figura: é o que cria encaixes plausíveis.
      const corte = rnd() < 0.5 ? atual[Math.floor(rnd() * n)] : sortear(rnd, CORTES);
      proxima[i] = { ...atual[i], corte: corte.corte, desvio: corte.desvio, encaixe: corte.encaixe };
    }
    const dp = distancia(proxima, alvo);
    if (dp <= d) [atual, d] = [proxima, dp];
  }
  return d === 0 ? atual : null;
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

function gerarFase(rnd, alvo) {
  const escolhidas = buscarFiguras(rnd, alvo);
  if (!escolhidas) return null;
  const n = alvo[0];
  const alvos = sortearAlvos(rnd, n);
  let ordem = embaralhar(rnd, Array.from({ length: 2 * n }, (_, i) => i));
  // As duas partes da mesma figura não começam lado a lado na bandeja.
  for (let t = 0; t < 50 && ordem.some((a, i) => i > 0 && M.figuraDaPeca(a) === M.figuraDaPeca(ordem[i - 1])); t += 1) {
    ordem = embaralhar(rnd, ordem);
  }
  return {
    figuras: escolhidas.map(({ figura, corte, desvio, encaixe }, i) => ({ figura, alvo: alvos[i], corte, desvio, encaixe })),
    ordem,
  };
}

const conjunto = (fase) => fase.figuras.map((f) => f.figura).sort().join(",");

/** Gera 4 níveis × 15 fases × 2 variantes, cada variante com figuras diferentes da outra. */
export function gerarFasesQuebraCabeca() {
  const saida = {};
  const vistas = new Set();
  NIVEIS.forEach((nivel) => {
    saida[nivel] = [];
    let antes;
    MATRIZ[nivel].forEach((alvo, i) => {
      const variantes = [];
      const conjuntos = new Set();
      for (let s = 0; variantes.length < VARIANTES; s += 1) {
        if (s > 300) throw new Error(`${nivel} f${i + 1}: variantes insuficientes para ${alvo.join("/")}`);
        const fase = gerarFase(prng(sementeDe(`${nivel}:${i + 1}:${s}`)), alvo);
        if (!fase) continue;
        const chave = JSON.stringify(fase);
        if (vistas.has(chave) || conjuntos.has(conjunto(fase)) || M.problemasDeForma(fase).length) continue;
        vistas.add(chave);
        conjuntos.add(conjunto(fase));
        variantes.push(fase);
      }
      const metricas = { pecas: alvo[0] * 2, discriminacao: alvo[1], parecidas: alvo[2] };
      const motivos = antes ? compararProgressao("quebra-cabeca", antes, metricas) : [];
      if (motivos.length) throw new Error(`matriz ${nivel} f${i + 1} não cresce sobre a fase anterior: ${motivos.join("; ")}`);
      antes = metricas;
      saida[nivel].push(variantes);
    });
  });
  return saida;
}

/** Módulo com uma fase por linha, para o diff mostrar a fase que mudou. */
export function serializarDados(porNivel) {
  const niveis = Object.entries(porNivel).map(([nivel, fases]) => {
    const linhas = fases.map((variantes, i) => `    [ // fase ${i + 1}\n${variantes.map((v) => `      ${JSON.stringify(v)},`).join("\n")}\n    ],`);
    return `  ${nivel}: [\n${linhas.join("\n")}\n  ],`;
  });
  return [
    "/**",
    " * GERADO por `npm run quebra-cabeca:gerar -w @pef/api` (scripts/gerar-quebra-cabeca.mjs).",
    " * Não editar à mão: check-quebra-cabeca.mjs confere que estes dados são a saída do gerador.",
    " * Por nível, 15 fases × 2 variantes `{ figuras: [{ figura, alvo, corte, desvio, encaixe }], ordem }`.",
    " */",
    "export const FASES_QUEBRA_CABECA_NIVEIS = {",
    ...niveis,
    "};",
    "",
  ].join("\n");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const texto = serializarDados(gerarFasesQuebraCabeca());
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
