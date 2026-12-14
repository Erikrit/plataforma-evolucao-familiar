#!/usr/bin/env node
// UserPromptSubmit: um /implementar por sessão (exit 2 bloqueia o prompt).
// O contexto acumulado de um ticket é relido a cada chamada do seguinte; /clear abre sessão nova.
import { existsSync, mkdirSync, readdirSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const DIR_ESTADO =
  process.env.ESTEIRA_ESTADO_HOOKS ?? join(dirname(fileURLToPath(import.meta.url)), "state");
const VALIDADE_MS = 7 * 24 * 60 * 60 * 1000;

const partes = [];
for await (const parte of process.stdin) partes.push(parte);

let evento;
try {
  evento = JSON.parse(Buffer.concat(partes).toString("utf8"));
} catch {
  console.error("Esteira: entrada do hook um-ticket-por-sessao ilegível — deixando passar.");
  process.exit(0);
}

const prompt = String(evento?.prompt ?? "").trimStart();
if (!/^\/implementar(?:\s|$)/.test(prompt)) process.exit(0);

const sessao = String(evento?.session_id ?? "").replace(/[^A-Za-z0-9_-]/g, "");
if (!sessao) {
  console.error("Esteira: sessão sem session_id — um-ticket-por-sessao deixando passar.");
  process.exit(0);
}

const marcador = join(DIR_ESTADO, `implementar-${sessao}`);
if (existsSync(marcador)) {
  console.error("Esta sessão já executou um ticket. Rode /clear ou abra uma sessão nova.");
  process.exit(2);
}

try {
  mkdirSync(DIR_ESTADO, { recursive: true });
  // Marcadores de sessões antigas não servem mais; apagar evita pasta que só cresce.
  const agora = Date.now();
  for (const nome of readdirSync(DIR_ESTADO)) {
    const caminho = join(DIR_ESTADO, nome);
    if (nome.startsWith("implementar-") && agora - statSync(caminho).mtimeMs > VALIDADE_MS) unlinkSync(caminho);
  }
  writeFileSync(marcador, new Date(agora).toISOString());
} catch (erro) {
  console.error(`Esteira: marcador de sessão não gravado (${erro.message}) — deixando passar.`);
}
process.exit(0);
