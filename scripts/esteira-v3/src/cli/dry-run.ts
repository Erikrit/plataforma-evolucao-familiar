#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { recusarForaDaFronteira } from "../ambiente/fronteira.ts";
import { sanearAmbienteTelemetria } from "../ambiente/sanear.ts";
import { recusarExecutorReal } from "../efeitos/executor-falso.ts";
import { executarDryRun } from "../grafo/grafo.ts";
import { validarEnvelope } from "../contrato/esquemas.ts";

function uso(): never {
  console.error("Uso: npm run dry-run -- [--fixture <arquivo.json>]");
  console.error("Recusa ligar executor real. Somente mock/dry-run (F1).");
  process.exit(2);
}

async function main(): Promise<void> {
  sanearAmbienteTelemetria();

  const args = process.argv.slice(2);
  if (args.includes("--executor-real") || args.includes("--claude") || args.includes("--cursor")) {
    try {
      recusarExecutorReal(args.find((a) => a.startsWith("--")) ?? "desconhecido");
    } catch (e) {
      console.error(String(e instanceof Error ? e.message : e));
      process.exit(1);
    }
  }
  recusarForaDaFronteira();

  let fixturePath = fileURLToPath(
    new URL("../../fixtures/envelope-ok.json", import.meta.url),
  );
  const ix = args.indexOf("--fixture");
  if (ix >= 0) {
    const p = args[ix + 1];
    if (!p) uso();
    fixturePath = resolve(p);
  }

  let bruto: unknown;
  try {
    bruto = JSON.parse(readFileSync(fixturePath, "utf8"));
  } catch {
    console.error("FIXTURE_INVALIDA");
    process.exit(1);
  }

  const v = validarEnvelope(bruto);
  if (!v.ok) {
    console.error(JSON.stringify({ ok: false, motivo: v.motivo }));
    process.exit(1);
  }

  const r = await executarDryRun(v.valor);
  console.log(
    JSON.stringify(
      {
        ok: !r.motivoParada,
        fase: r.fase,
        executor: r.executor,
        motivoParada: r.motivoParada,
        decisoes: r.decisoes,
        ponteiros: r.ponteiros,
      },
      null,
      2,
    ),
  );
  process.exit(r.motivoParada ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
