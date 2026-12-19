#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { recusarExecutorReal } from "../efeitos/executor-falso.ts";
import {
  iniciarExecucaoPersistente,
  limparExecucaoElegivel,
  recuperarExecucaoOrfa,
  retomarExecucaoPersistente,
} from "../grafo/persistente.ts";

function uso(): never {
  console.error(
    "Uso: npm run persistente -- --iniciar|--retomar|--limpar|--recuperar-lock --execucao <id> [--fixture <arquivo.json>] [--decisao <arquivo.json>] [--raiz <dir>]",
  );
  process.exit(2);
}

function arg(args: string[], nome: string): string | undefined {
  const ix = args.indexOf(nome);
  if (ix < 0) return undefined;
  return args[ix + 1];
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  if (args.includes("--executor-real") || args.includes("--claude") || args.includes("--cursor")) {
    recusarExecutorReal(args.find((a) => a.startsWith("--")) ?? "desconhecido");
  }
  const execucaoId = arg(args, "--execucao");
  if (!execucaoId) uso();
  const raizRuntime = arg(args, "--raiz");
  const opcoes = raizRuntime ? { raizRuntime: resolve(raizRuntime) } : {};

  if (args.includes("--recuperar-lock")) {
    const r = await recuperarExecucaoOrfa(execucaoId, opcoes);
    console.log(JSON.stringify(r));
    process.exit(r.ok ? 0 : 1);
  }
  if (args.includes("--limpar")) {
    const r = await limparExecucaoElegivel(execucaoId, opcoes);
    console.log(JSON.stringify(r));
    process.exit(r.ok ? 0 : 1);
  }
  if (args.includes("--retomar")) {
    let decisaoHumana: unknown;
    const decPath = arg(args, "--decisao");
    if (decPath) {
      decisaoHumana = JSON.parse(readFileSync(resolve(decPath), "utf8"));
    }
    const r = await retomarExecucaoPersistente(execucaoId, {
      ...opcoes,
      ...(decisaoHumana !== undefined ? { decisaoHumana } : {}),
    });
    console.log(JSON.stringify(r, null, 2));
    process.exit(r.ok ? 0 : 1);
  }
  if (args.includes("--iniciar")) {
    const fixturePath = arg(args, "--fixture");
    if (!fixturePath) uso();
    const cenario = JSON.parse(readFileSync(resolve(fixturePath), "utf8"));
    const r = await iniciarExecucaoPersistente(execucaoId, cenario, opcoes);
    console.log(JSON.stringify(r, null, 2));
    process.exit(r.aguardandoHumano || r.ok ? 0 : 1);
  }
  uso();
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
