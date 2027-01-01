#!/usr/bin/env node
/**
 * Do menor ao maior — gerador dos níveis Médio, Difícil e Expert (PILOTO-01, ticket 14e; PIL-P03-09..11).
 *
 * Determinístico: a mesma semente dá sempre os mesmos números. Cada variante é feita de famílias: números que só
 * diferem nos dois últimos algarismos (no Médio de 2 algarismos, só na unidade), sempre com um par invertido (4127 e
 * 4172), para a ordem depender de ler o valor de cada posição. As sobras ficam a menos de 10 dos limites do pedido,
 * a primeira sempre abaixo: ordenar tudo e parar quando os espaços acabam não resolve.
 * O catálogo lê a saída congelada em `prisma/catalogo-jogos-numeros-niveis-dados.mjs`. `--conferir` não grava: sai
 * com 1 se os dados divergem.
 *
 *   npm run numeros:gerar -w @pef/api [-- --conferir]
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const destino = fileURLToPath(new URL("../prisma/catalogo-jogos-numeros-niveis-dados.mjs", import.meta.url));
const VARIANTES = 2;
const TENTATIVAS = 10000;

/**
 * Matriz [números, sobras, pista, vizinhos, algarismos] por fase. `candidatos` da régua = números − 1 + sobras; pisos e
 * marcos 1/3/5/8/15: Médio 2/3/4/5/8, Difícil 3/3/4/6/9, Expert 4/5/6/7/10. Vizinhos são pares seguidos da mesma
 * família. Nunca mais números a colocar que na antiga cópia deslocada (o tempo-base é um por fase).
 */
export const MATRIZ = {
  medio: [[4, 0, 1, 1, 2], [4, 0, 0, 1, 2], [4, 1, 1, 1, 3], [5, 0, 0, 2, 3], [5, 1, 1, 2, 3], [5, 1, 0, 2, 3], [6, 0, 1, 3, 3], [6, 1, 1, 3, 3], [6, 1, 0, 3, 3], [7, 0, 1, 3, 4], [7, 1, 1, 4, 4], [7, 1, 0, 4, 4], [7, 2, 1, 4, 4], [7, 2, 0, 4, 4], [8, 1, 0, 5, 4]],
  dificil: [[5, 0, 1, 2, 3], [5, 0, 0, 2, 3], [5, 1, 1, 2, 3], [5, 1, 0, 2, 4], [6, 1, 1, 3, 4], [6, 1, 0, 3, 4], [7, 0, 1, 3, 4], [7, 1, 1, 4, 4], [7, 1, 0, 4, 4], [7, 2, 1, 4, 4], [7, 2, 0, 4, 5], [8, 1, 1, 5, 5], [8, 2, 1, 5, 5], [8, 2, 0, 5, 5], [9, 1, 0, 6, 5]],
  expert: [[6, 1, 1, 3, 4], [6, 1, 0, 3, 4], [7, 1, 1, 4, 4], [7, 1, 0, 4, 4], [7, 2, 1, 4, 4], [7, 2, 0, 4, 4], [8, 1, 1, 5, 4], [8, 2, 1, 5, 5], [8, 2, 0, 5, 5], [9, 1, 1, 6, 5], [9, 1, 0, 6, 5], [9, 2, 1, 6, 5], [9, 2, 0, 6, 5], [10, 1, 1, 7, 5], [10, 1, 0, 7, 5]],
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

/** `quantos` valores distintos entre `de` e `ate`, em ordem crescente. */
function sortearDistintos(quantos, de, ate, sortear) {
  const valores = new Set();
  while (valores.size < quantos) valores.add(de + sortear(ate - de + 1));
  return [...valores].sort((a, b) => a - b);
}

/** Finais de uma família; com dois ou mais de dois algarismos, dois são o mesmo par invertido (27 e 72). */
function finais(quantos, casas, sortear) {
  if (casas === 1 || quantos === 1) return sortearDistintos(quantos, 1, 10 ** casas - 1, sortear);
  const [a, b] = sortearDistintos(2, 1, 9, sortear);
  const valores = new Set([10 * a + b, 10 * b + a]);
  while (valores.size < quantos) valores.add(1 + sortear(99));
  return [...valores].sort((x, y) => x - y);
}

function gerarVariante([quantos, sobras, pista, vizinhos, algarismos], sortear) {
  const casas = Math.min(2, algarismos - 1);
  const familias = Array(quantos - vizinhos).fill(1);
  for (let i = 0; i < vizinhos; i += 1) familias[sortear(familias.length)] += 1;
  // Prefixos próximos entre si (o algarismo da frente quase nunca decide) e longe das pontas, para o limite caber.
  const [piso, topo] = [10 ** (algarismos - casas - 1), 10 ** (algarismos - casas) - 2];
  const largura = Math.min(topo - piso, familias.length + 3);
  const inicio = piso + sortear(topo - piso - largura + 1);
  const numeros = sortearDistintos(familias.length, inicio, inicio + largura, sortear)
    .flatMap((prefixo, i) => finais(familias[i], casas, sortear).map((final) => prefixo * 10 ** casas + final));
  const menor = 10 * Math.floor((numeros[0] - 1) / 10);
  const maior = 10 * (Math.floor(numeros.at(-1) / 10) + 1);
  const perto = () => 1 + sortear(9);
  return {
    numeros,
    limites: [menor, maior].slice(0, sobras),
    sobras: [menor - perto(), maior + perto()].slice(0, sobras),
    pista: Boolean(pista),
  };
}

export function gerarNumerosNiveis() {
  const vistas = new Set();
  return Object.fromEntries(Object.entries(MATRIZ).map(([nivel, fases]) => [nivel, fases.map((alvo, i) =>
    Array.from({ length: VARIANTES }, (_, v) => {
      const sortear = prng(sementeDe(`menor-maior|${nivel}|f${i + 1}|v${v}`));
      for (let t = 0; t < TENTATIVAS; t += 1) {
        const variante = gerarVariante(alvo, sortear);
        const chave = variante.numeros.join(",");
        // Limite e sobras com a mesma quantidade de algarismos das outras peças: o tamanho não entrega quem sobra.
        const mesmoTamanho = [...variante.sobras, ...variante.limites].every((n) => String(n).length === alvo[4]);
        if (vistas.has(chave) || !mesmoTamanho) continue;
        vistas.add(chave);
        return variante;
      }
      throw new Error(`numeros:gerar — ${nivel} fase ${i + 1} variante ${v + 1}: matriz ${alvo} sem números`);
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
    " * GERADO por `npm run numeros:gerar -w @pef/api` (scripts/gerar-numeros-niveis.mjs).",
    " * Não editar à mão: regua-niveis.test.mjs confere que estes dados são a saída do gerador.",
    " * Por nível, 15 fases × 2 variantes: números em ordem, limites do pedido, sobras (fora do limite) e se há pista.",
    " */",
    "export const NUMEROS_NIVEIS = {",
    ...blocos,
    "};",
    "",
  ].join("\n");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const texto = serializarDados(gerarNumerosNiveis());
  if (process.argv.includes("--conferir")) {
    if (readFileSync(destino, "utf8").replace(/\r\n/g, "\n") !== texto) {
      console.error("numeros:gerar — dados congelados divergem do gerador; rode npm run numeros:gerar -w @pef/api");
      process.exit(1);
    }
    console.log("numeros:gerar — dados congelados conferem com o gerador");
  } else {
    writeFileSync(destino, texto);
    console.log(`numeros:gerar — gravado ${destino}`);
  }
}
