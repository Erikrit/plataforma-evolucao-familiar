#!/usr/bin/env node
import { lstatSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { recusarForaDaFronteira } from "../ambiente/fronteira.ts";
import { sanearAmbienteTelemetria } from "../ambiente/sanear.ts";
import { recusarExecutorReal } from "../efeitos/executor-falso.ts";
import { LIMITES_PROVISORIOS } from "../contrato/limites.ts";
import {
  iniciarExecucaoPersistente,
  limparExecucaoElegivel,
  recuperarExecucaoOrfa,
  retomarExecucaoPersistente,
} from "../grafo/persistente.ts";

const LIMITE_FIXTURE = 256 * 1024;
const LIMITE_DECISAO = LIMITES_PROVISORIOS.envelopeUtf8Bytes;

function uso(): never {
  console.error(
    "Uso: npm run persistente -- --iniciar|--retomar|--limpar|--recuperar-lock --execucao <id> [--fixture <arquivo.json>] [--decisao <arquivo.json>]",
  );
  process.exit(2);
}

function arg(args: string[], nome: string): string | undefined {
  const ix = args.indexOf(nome);
  if (ix < 0) return undefined;
  return args[ix + 1];
}

function lerJsonLimitado(caminho: string, limite: number): unknown {
  const st = lstatSync(caminho);
  if (st.isSymbolicLink() || !st.isFile() || st.size > limite) {
    throw new Error("ENTRADA_ACIMA_DO_LIMITE");
  }
  const bruto = readFileSync(caminho);
  if (bruto.byteLength > limite) {
    throw new Error("ENTRADA_ACIMA_DO_LIMITE");
  }
  return JSON.parse(bruto.toString("utf8"));
}

async function main(): Promise<void> {
  sanearAmbienteTelemetria();
  const args = process.argv.slice(2);
  if (args.includes("--executor-real") || args.includes("--claude") || args.includes("--cursor")) {
    recusarExecutorReal(args.find((a) => a.startsWith("--")) ?? "desconhecido");
  }
  recusarForaDaFronteira();
  if (args.includes("--raiz")) {
    console.log(JSON.stringify({ ok: false, motivo: "RAIZ_NAO_PERMITIDA" }));
    process.exit(1);
  }
  const execucaoId = arg(args, "--execucao");
  if (!execucaoId) uso();
  const fixturePath = arg(args, "--fixture");
  const decPath = arg(args, "--decisao");
  if (fixturePath) lerJsonLimitado(resolve(fixturePath), LIMITE_FIXTURE);
  if (decPath) lerJsonLimitado(resolve(decPath), LIMITE_DECISAO);

  if (args.includes("--recuperar-lock")) {
    const r = await recuperarExecucaoOrfa(execucaoId);
    console.log(JSON.stringify(r));
    process.exit(r.ok ? 0 : 1);
  }
  if (args.includes("--limpar")) {
    const r = await limparExecucaoElegivel(execucaoId);
    console.log(JSON.stringify(r));
    process.exit(r.ok ? 0 : 1);
  }
  if (args.includes("--retomar")) {
    let decisaoHumana: unknown;
    if (decPath) {
      decisaoHumana = lerJsonLimitado(resolve(decPath), LIMITE_DECISAO);
    }
    const r = await retomarExecucaoPersistente(execucaoId, {
      ...(decisaoHumana !== undefined ? { decisaoHumana } : {}),
    });
    console.log(JSON.stringify(r, null, 2));
    process.exit(r.ok ? 0 : 1);
  }
  if (args.includes("--iniciar")) {
    if (!fixturePath) uso();
    const cenario = lerJsonLimitado(resolve(fixturePath), LIMITE_FIXTURE);
    const r = await iniciarExecucaoPersistente(execucaoId, cenario);
    console.log(JSON.stringify(r, null, 2));
    process.exit(r.aguardandoHumano || r.ok ? 0 : 1);
  }
  uso();
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
