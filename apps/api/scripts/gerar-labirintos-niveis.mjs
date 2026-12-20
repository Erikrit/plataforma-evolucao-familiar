#!/usr/bin/env node
/**
 * Caminhos e labirintos e Entrega no jardim — gerador dos níveis Médio, Difícil e Expert (PILOTO-01, ticket 14d;
 * PIL-P03-09..11).
 *
 * Determinístico: a mesma semente dá sempre o mesmo mapa. A matriz diz, por nível e fase, o tamanho do mapa e as
 * decisões do menor percurso (métrica de desafio da régua), que sobem uma por fase até a 15; os passos saem de
 * `passosDaFase`. O Fácil aceito fica intacto e não entra aqui.
 *
 * Cada mapa é uma árvore de salas (nenhum caminho dá a volta): primeiro a rota até a chegada, com o tamanho pedido;
 * depois os caminhos falsos, que saem só das salas escolhidas como decisão e ocupam o resto do mapa. Na Entrega, os
 * pontos são sorteados nas salas. O mapa só é aceito se a régua (`avaliarConfiguracao`) não acusa falha e mede
 * exatamente a matriz, se ao menos metade das decisões tem caminho falso que não se descarta de relance
 * (`FUNDO_FALSO`) e se as paredes, também espelhadas, não existem em outra variante, fase, nível ou título, inclusive
 * no Fácil. O catálogo lê a saída congelada em `prisma/catalogo-jogos-labirintos-niveis-dados.mjs`. `--conferir` não
 * grava: sai com 1 se os dados divergem.
 * O gerador lê o Fácil do catálogo, que importa esses dados: apagado o arquivo, restaurá-lo pelo Git antes de regenerar.
 *
 *   npm run labirintos:gerar -w @pef/api [-- --conferir]
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { CATALOGO_JOGOS_EXPANSAO_E5 } from "../prisma/catalogo-jogos-expansao-e5.mjs";
import { CATALOGO_JOGOS_PILOTO_E5 } from "../prisma/catalogo-jogos-piloto-e5.mjs";
import { configRaizSemNiveis } from "../prisma/niveis-catalogo.mjs";
import { avaliarConfiguracao } from "./lib-regua-jogos.mjs";

const destino = fileURLToPath(new URL("../prisma/catalogo-jogos-labirintos-niveis-dados.mjs", import.meta.url));
const VARIANTES = 2;
const TENTATIVAS = 200000;
/** Salas de um caminho falso que não se descarta de relance: 2 salas são 4 casas fora da rota. */
const FUNDO_FALSO = 2;

/**
 * Matriz [colunas, linhas, decisoes] por fase. Pisos e marcos 1/3/5/8/15 de `decisoes` na REGUA_DESAFIO: Médio
 * 4/6/8/10/12, Difícil 7/9/11/12/13, Expert 9/11/12/13/14. Nenhum mapa tem mais casas que o da antiga cópia deslocada
 * na mesma fase (o tempo-base é um por fase) nem passa de 15 × 23 (320 px).
 */
export const MATRIZ = {
  medio: [[9, 9, 4], [11, 9, 5], [11, 11, 6], [11, 13, 7], [13, 13, 8], [13, 15, 9], [15, 15, 10], [15, 17, 11], [15, 17, 12], [15, 19, 13], [15, 19, 14], [15, 21, 15], [15, 21, 16], [15, 23, 17], [15, 23, 18]],
  dificil: [[11, 11, 7], [11, 13, 8], [13, 13, 9], [13, 15, 10], [15, 15, 11], [15, 17, 12], [15, 17, 13], [15, 19, 14], [15, 19, 15], [15, 21, 16], [15, 21, 17], [15, 23, 18], [15, 23, 19], [15, 23, 20], [15, 23, 21]],
  expert: [[13, 13, 9], [13, 15, 10], [15, 15, 11], [15, 17, 12], [15, 17, 13], [15, 19, 14], [15, 19, 15], [15, 21, 16], [15, 21, 17], [15, 23, 18], [15, 23, 19], [15, 23, 20], [15, 23, 21], [15, 23, 22], [15, 23, 23]],
};

/** Entregas por fase: as mesmas do Fácil, porque o objetivo da fase ("Passe pelos 2 pontos...") vale nos 4 níveis. */
const ENTREGAS = [1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4];

/** Títulos e as entregas de cada fase (0 = só achar a chegada). */
const TITULOS = {
  labirinto: () => 0,
  "entrega-jardim": (indice) => ENTREGAS[indice],
};

/** Passos do menor percurso: só o necessário para as decisões caberem, mais o desvio de cada entrega. */
export const passosDaFase = (decisoes, entregas) => 2 * Math.round(1.15 * decisoes + 2.4) + 4 * entregas;

/** Semente estável por título, nível, fase e variante (FNV-1a) e gerador mulberry32. */
const sementeDe = (texto) => [...texto].reduce((h, c) => Math.imul(h ^ c.codePointAt(0), 0x01000193) >>> 0, 0x811c9dc5);
function prng(semente) {
  let s = semente | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const embaralhar = (lista, sortear) => {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i -= 1) {
    const j = Math.floor(sortear() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
};

/** Salas vizinhas de cada sala; a sala n fica na casa (2l + 1, 2c + 1) do mapa. */
function vizinhancas(larg, alt) {
  return Array.from({ length: larg * alt }, (_, n) => {
    const [l, c] = [Math.floor(n / larg), n % larg];
    return [[l - 1, c], [l + 1, c], [l, c - 1], [l, c + 1]]
      .filter(([a, b]) => a >= 0 && b >= 0 && a < alt && b < larg)
      .map(([a, b]) => a * larg + b);
  });
}

/** Rota sorteada de `salas` salas sem passar duas vezes na mesma, ou `null` se esta caminhada ficou presa. */
function sortearRota(vizinhas, salas, sortear) {
  const rota = [Math.floor(sortear() * vizinhas.length)];
  while (rota.length < salas) {
    const livres = vizinhas[rota.at(-1)].filter((n) => !rota.includes(n));
    if (!livres.length) return null;
    rota.push(livres[Math.floor(sortear() * livres.length)]);
  }
  return rota;
}

/**
 * Árvore com a rota e os caminhos falsos: `decisoes` salas do meio da rota ganham ao menos uma saída falsa e o resto
 * do mapa é ocupado a partir delas. Devolve as ligações entre salas ou `null` nesta tentativa.
 */
function ligarSalas(vizinhas, rota, decisoes, sortear) {
  const ligacoes = rota.slice(1).map((n, i) => [rota[i], n]);
  const usadas = new Set(rota);
  const livresDe = (n) => vizinhas[n].filter((v) => !usadas.has(v));
  const ligar = (de) => {
    const livres = livresDe(de);
    const para = livres[Math.floor(sortear() * livres.length)];
    usadas.add(para);
    ligacoes.push([de, para]);
    return para;
  };
  const ativas = [];
  let faltam = embaralhar(rota.slice(1, -1).filter((n) => livresDe(n).length), sortear).slice(0, decisoes);
  if (faltam.length < decisoes) return null;
  while (faltam.length) {
    // A sala com menos saídas livres escolhe primeiro.
    const sala = faltam.reduce((a, b) => (livresDe(b).length < livresDe(a).length ? b : a));
    if (!livresDe(sala).length) return null;
    ativas.push(ligar(sala), sala);
    faltam = faltam.filter((n) => n !== sala);
  }
  // Primeiro aprofunda cada caminho falso; só depois ocupa o resto do mapa.
  for (const n of embaralhar(ativas.filter((sala) => !rota.includes(sala)), sortear)) {
    if (livresDe(n).length) ativas.push(ligar(n));
  }
  while (ativas.length) {
    // Metade das vezes segue o caminho mais recente: alonga os caminhos falsos em vez de só multiplicar becos curtos.
    const i = sortear() < 0.5 ? ativas.length - 1 : Math.floor(sortear() * ativas.length);
    if (livresDe(ativas[i]).length) ativas.push(ligar(ativas[i]));
    else ativas.splice(i, 1);
  }
  return usadas.size === vizinhas.length ? ligacoes : null;
}

const casaDaSala = (larg, n) => [2 * Math.floor(n / larg) + 1, 2 * (n % larg) + 1];

function desenhar([colunas, linhas], larg, ligacoes, marcos) {
  const grade = Array.from({ length: linhas }, () => Array(colunas).fill("#"));
  for (const [a, b] of ligacoes) {
    const [[la, ca], [lb, cb]] = [casaDaSala(larg, a), casaDaSala(larg, b)];
    grade[la][ca] = grade[lb][cb] = grade[(la + lb) / 2][(ca + cb) / 2] = ".";
  }
  for (const [n, marco] of marcos) {
    const [l, c] = casaDaSala(larg, n);
    grade[l][c] = marco;
  }
  return grade.map((linha) => linha.join(""));
}

/**
 * Salas que o menor percurso visita numa árvore: a rota até a chegada e o desvio até cada entrega. `pai` aponta para
 * o lado da rota.
 */
function salasVisitadas(rota, saidas, entregas) {
  const pai = new Map(rota.map((n) => [n, null]));
  const fila = [...rota];
  for (const n of fila) for (const v of saidas[n]) if (!pai.has(v)) { pai.set(v, n); fila.push(v); }
  const visitadas = new Set(rota);
  for (const entrega of entregas) for (let n = entrega; n != null && !visitadas.has(n); n = pai.get(n)) visitadas.add(n);
  return visitadas;
}

/** Salas visitadas em que há caminho falso e quantas delas têm um de `FUNDO_FALSO` salas ou mais (árvore: `fundo` termina). */
function caminhosFalsos(visitadas, saidas) {
  const fundo = (n, de) => 1 + Math.max(0, ...saidas[n].filter((v) => v !== de).map((v) => fundo(v, n)));
  const fundos = [...visitadas]
    .map((n) => saidas[n].filter((v) => !visitadas.has(v)).map((v) => fundo(v, n)))
    .filter((lista) => lista.length);
  return { salas: fundos.length, fundos: fundos.filter((lista) => Math.max(...lista) >= FUNDO_FALSO).length };
}

/** Um mapa com a métrica exata da matriz, ou `null` nesta tentativa. */
function tentarMapa([colunas, linhas, decisoes], entregas, vizinhas, sortear) {
  const larg = (colunas - 1) / 2;
  const passos = passosDaFase(decisoes, entregas);
  // Na Entrega a rota direta é mais curta; os desvios até os pontos completam decisões e passos.
  const encurtar = entregas ? entregas + Math.floor(sortear() * 3 * entregas) : 0;
  const rota = sortearRota(vizinhas, passos / 2 + 1 - encurtar, sortear);
  if (!rota) return null;
  const naRota = entregas ? decisoes - Math.floor(sortear() * (2 * entregas + 1)) : decisoes;
  const ligacoes = ligarSalas(vizinhas, rota, Math.max(1, naRota), sortear);
  if (!ligacoes) return null;
  const saidas = vizinhas.map(() => []);
  ligacoes.forEach(([a, b]) => { saidas[a].push(b); saidas[b].push(a); });

  const [inicio, chegada] = [rota[0], rota.at(-1)];
  const salas = vizinhas.map((_, n) => n).filter((n) => n !== inicio && n !== chegada);
  for (let t = 0; t < (entregas ? 10 : 1); t += 1) {
    const pontos = embaralhar(salas, sortear).slice(0, entregas);
    // Ao menos metade das entregas fora da rota direta: ir só até a caixa postal não resolve.
    if (pontos.filter((n) => !rota.includes(n)).length < Math.ceil(entregas / 2)) continue;
    const visitadas = salasVisitadas(rota, saidas, pontos);
    // Numa árvore, cada desvio é andado na ida e na volta.
    if (2 * (rota.length - 1) + 4 * (visitadas.size - rota.length) !== passos) continue;
    const falsos = caminhosFalsos(visitadas, saidas);
    // Passar de novo pela mesma bifurcação conta na régua: no máximo uma vez por entrega.
    if (falsos.salas < decisoes - entregas || 2 * falsos.fundos < falsos.salas) continue;
    const marcos = [...pontos.map((n) => [n, "P"]), [inicio, "I"], [chegada, "F"]];
    const mapa = desenhar([colunas, linhas], larg, ligacoes, marcos);
    const [{ metricas, falhas }] = avaliarConfiguracao("labirinto", { mapas: [mapa] }).avaliacoes;
    if (falhas.length === 0 && metricas.decisoes === decisoes && metricas.passos === passos) return mapa;
  }
  return null;
}

/** Só as paredes, na orientação canônica: o mesmo mapa espelhado ou com outros marcos tem a mesma chave. */
export function chaveParedes(mapa) {
  const linhas = mapa.map((linha) => linha.replace(/[IFP]/g, "."));
  const espelho = (m) => m.map((linha) => [...linha].reverse().join(""));
  const virado = [...linhas].reverse();
  return [linhas, espelho(linhas), virado, espelho(virado)].map((m) => m.join("/")).sort()[0];
}

/** Paredes do Fácil aceito dos dois títulos, que nenhum nível de cima pode repetir. */
function paredesDoFacil() {
  return [...CATALOGO_JOGOS_PILOTO_E5, ...CATALOGO_JOGOS_EXPANSAO_E5]
    .filter((jogo) => Object.hasOwn(TITULOS, jogo.id))
    .flatMap((jogo) => jogo.fases.flatMap((fase) => configRaizSemNiveis(fase.configuracao).mapas.map(chaveParedes)));
}

/** `{ labirinto, "entrega-jardim" }`, cada um `{ medio, dificil, expert }`: por nível, 15 fases × 2 mapas. */
export function gerarMapasLabirintos() {
  const vistas = new Set(paredesDoFacil());
  const gerarMapa = (titulo, nivel, indice, variante) => {
    const alvo = MATRIZ[nivel][indice];
    const vizinhas = vizinhancas((alvo[0] - 1) / 2, (alvo[1] - 1) / 2);
    const sortear = prng(sementeDe(`${titulo}|${nivel}|f${indice + 1}|v${variante}`));
    for (let t = 0; t < TENTATIVAS; t += 1) {
      const mapa = tentarMapa(alvo, TITULOS[titulo](indice), vizinhas, sortear);
      if (!mapa || vistas.has(chaveParedes(mapa))) continue;
      vistas.add(chaveParedes(mapa));
      return mapa;
    }
    throw new Error(`labirintos:gerar — ${titulo} ${nivel} fase ${indice + 1} variante ${variante + 1}: matriz ${alvo} sem mapa`);
  };
  return Object.fromEntries(Object.keys(TITULOS).map((titulo) => [
    titulo,
    Object.fromEntries(Object.entries(MATRIZ).map(([nivel, fases]) => [
      nivel,
      fases.map((_, indice) => Array.from({ length: VARIANTES }, (_v, variante) => gerarMapa(titulo, nivel, indice, variante))),
    ])),
  ]));
}

/** Módulo com um mapa por linha, para o diff mostrar o mapa que mudou. */
export function serializarDados(porTitulo) {
  const titulos = Object.entries(porTitulo).map(([titulo, niveis]) => {
    const blocos = Object.entries(niveis).map(([nivel, fases]) => {
      const linhas = fases.map((mapas, i) => {
        const [colunas, linhasMapa, decisoes] = MATRIZ[nivel][i];
        const nota = `fase ${i + 1}: ${colunas} × ${linhasMapa}, ${decisoes} decisões, ${passosDaFase(decisoes, TITULOS[titulo](i))} passos`;
        return `      [ // ${nota}\n${mapas.map((mapa) => `        ${JSON.stringify(mapa)},`).join("\n")}\n      ],`;
      });
      return `    ${nivel}: [\n${linhas.join("\n")}\n    ],`;
    });
    return `  ${JSON.stringify(titulo)}: {\n${blocos.join("\n")}\n  },`;
  });
  return [
    "/**",
    " * GERADO por `npm run labirintos:gerar -w @pef/api` (scripts/gerar-labirintos-niveis.mjs).",
    " * Não editar à mão: regua-niveis.test.mjs confere que estes dados são a saída do gerador.",
    " * Por título e nível, 15 fases × 2 mapas (I início, F chegada, P entrega, # sebe).",
    " */",
    "export const MAPAS_LABIRINTOS_NIVEIS = {",
    ...titulos,
    "};",
    "",
  ].join("\n");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const texto = serializarDados(gerarMapasLabirintos());
  if (process.argv.includes("--conferir")) {
    const atual = readFileSync(destino, "utf8").replace(/\r\n/g, "\n");
    if (atual !== texto) {
      console.error("labirintos:gerar — dados congelados divergem do gerador; rode npm run labirintos:gerar -w @pef/api");
      process.exit(1);
    }
    console.log("labirintos:gerar — dados congelados conferem com o gerador");
  } else {
    writeFileSync(destino, texto);
    console.log(`labirintos:gerar — gravado ${destino}`);
  }
}
