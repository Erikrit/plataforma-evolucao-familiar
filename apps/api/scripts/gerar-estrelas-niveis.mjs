#!/usr/bin/env node
/**
 * Regrava a saída congelada do gerador da Trilha das Estrelas (PILOTO-01, ticket 03) em
 * `prisma/catalogo-jogos-estrelas-niveis-dados.mjs`. A geração leva dezenas de segundos; o catálogo
 * só lê os dados. `--conferir` não grava: sai com 1 se os dados divergem do gerador.
 *
 *   npm run estrelas:gerar -w @pef/api [-- --conferir]
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { gerarCenariosPorNivel } from "../prisma/catalogo-jogos-estrelas-niveis.mjs";

const destino = fileURLToPath(new URL("../prisma/catalogo-jogos-estrelas-niveis-dados.mjs", import.meta.url));

/** Módulo com um cenário por linha, para o diff mostrar o cenário que mudou. */
export function serializarDados(porNivel) {
  const niveis = Object.entries(porNivel).map(([nivel, fases]) => {
    const linhas = fases.map((cenarios, i) => {
      if (cenarios === null) return `    null, // fase ${i + 1}: escrita no catálogo`;
      return `    [ // fase ${i + 1}\n${cenarios.map((c) => `      ${JSON.stringify(c)},`).join("\n")}\n    ],`;
    });
    return `  ${nivel}: [\n${linhas.join("\n")}\n  ],`;
  });
  return [
    "/**",
    " * GERADO por `npm run estrelas:gerar -w @pef/api` a partir de catalogo-jogos-estrelas-niveis.mjs.",
    " * Não editar à mão: regua-niveis.test.mjs confere que estes dados são a saída do gerador.",
    " * Por nível, 15 fases × 2 cenários `{ raposa, estrelas, pedras, pedraMovel? }`.",
    " */",
    "export const CENARIOS_ESTRELAS_NIVEIS = {",
    ...niveis,
    "};",
    "",
  ].join("\n");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const texto = serializarDados(gerarCenariosPorNivel());
  if (process.argv.includes("--conferir")) {
    const atual = readFileSync(destino, "utf8").replace(/\r\n/g, "\n");
    if (atual !== texto) {
      console.error("estrelas:gerar — dados congelados divergem do gerador; rode npm run estrelas:gerar -w @pef/api");
      process.exit(1);
    }
    console.log("estrelas:gerar — dados congelados conferem com o gerador");
  } else {
    writeFileSync(destino, texto);
    console.log(`estrelas:gerar — gravado ${destino}`);
  }
}
