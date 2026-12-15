#!/usr/bin/env node
// PreToolUse (Read): recusa arquivo de texto acima de `leituraMaxBytes` (esteira.config.json)
// lido sem offset/limit (exit 2). Imagens e PDFs ficam fora da trava. Sem limite configurado,
// caminho inexistente ou entrada ilegível, deixa passar: a trava poupa contexto, não protege dados.
import { readFileSync, statSync } from "node:fs";
import { dirname, extname, isAbsolute, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const FORA_DA_TRAVA = new Set([
  ".png", ".jpg", ".jpeg", ".gif", ".webp", ".bmp", ".ico", ".tif", ".tiff", ".avif", ".heic", ".pdf",
]);

const partes = [];
for await (const parte of process.stdin) partes.push(parte);

let evento;
try {
  evento = JSON.parse(Buffer.concat(partes).toString("utf8"));
} catch {
  console.error("Esteira: entrada do hook de leitura ilegível — leitura liberada sem checar o tamanho.");
  process.exit(0);
}

let limite;
try {
  limite = JSON.parse(readFileSync(join(RAIZ, "esteira.config.json"), "utf8")).leituraMaxBytes;
} catch {
  process.exit(0);
}
if (!(Number.isInteger(limite) && limite > 0)) process.exit(0);

const entrada = evento?.tool_input ?? {};
const caminho = entrada.file_path;
if (typeof caminho !== "string" || !caminho) process.exit(0);
if (entrada.offset !== undefined || entrada.limit !== undefined) process.exit(0);
if (FORA_DA_TRAVA.has(extname(caminho).toLowerCase())) process.exit(0);

const absoluto = isAbsolute(caminho) ? caminho : resolve(evento.cwd ?? process.cwd(), caminho);
let tamanho;
try {
  const info = statSync(absoluto);
  if (!info.isFile()) process.exit(0);
  tamanho = info.size;
} catch {
  process.exit(0);
}

if (tamanho > limite) {
  console.error(
    `Leitura recusada pela esteira: ${caminho} tem ${tamanho} bytes, acima do limite de ${limite} ` +
      `(leituraMaxBytes em esteira.config.json). Localize o trecho com \`grep -n '<termo>' ${caminho}\` ` +
      "e leia só a faixa com offset e limit.",
  );
  process.exit(2);
}
