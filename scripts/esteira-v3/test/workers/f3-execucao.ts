import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  iniciarExecucaoPersistente,
  limparExecucaoElegivel,
  recuperarExecucaoOrfa,
  retomarExecucaoPersistente,
} from "../../src/grafo/persistente.ts";
import { liberarReserva, reservarQuota } from "../../src/persistencia/quota.ts";
import type { FalhaInjetada } from "../../src/grafo/nos-comunicacao.ts";

const FALHAS = new Set<string>([
  "depois-reserva",
  "depois-efeito",
  "depois-efeito-2",
  "depois-ct",
  "depois-pos",
  "depois-verificacao",
  "hitl-emissao-antes-checkpoint",
  "hitl-emissao-depois-checkpoint",
  "hitl-consumo-antes-checkpoint",
  "limpeza-apos-tombstone",
  "limpeza-apos-checkpoint",
  "limpeza-apos-metadados",
]);

const [, , acao, execucaoId, raiz] = process.argv;
if (!acao || !execucaoId || !raiz) {
  console.error("ARGS");
  process.exit(2);
}

function falhaDe(v: string | undefined): FalhaInjetada {
  if (v && FALHAS.has(v)) return v as FalhaInjetada;
  return null;
}

if (acao === "reservar-segurar") {
  const barreira = process.argv[5];
  const pares = process.argv[6];
  if (!barreira || !pares) {
    console.error("BARREIRA");
    process.exit(2);
  }
  writeFileSync(join(raiz, `${execucaoId}.pronto-${process.pid}`), "1");
  const espera = new Int32Array(new SharedArrayBuffer(4));
  const fim = Date.now() + 8000;
  while (!existsSync(barreira) && Date.now() < fim) {
    Atomics.wait(espera, 0, 0, 15);
  }
  if (!existsSync(barreira)) {
    console.log(JSON.stringify({ ok: false, motivo: "BARREIRA_TIMEOUT" }));
    process.exit(1);
  }
  const r = reservarQuota(raiz, execucaoId);
  writeFileSync(join(raiz, `${execucaoId}.reserva-${process.pid}.json`), JSON.stringify(r));
  const esperaPares = Date.now() + 8000;
  const esperados = Number(pares);
  while (Date.now() < esperaPares) {
    const n = existsSync(raiz)
      ? readdirSync(raiz).filter((nome) => nome.includes(".reserva-") && nome.endsWith(".json")).length
      : 0;
    if (n >= esperados) break;
    Atomics.wait(espera, 0, 0, 15);
  }
  if (r.ok) liberarReserva(raiz, execucaoId, r.token);
  console.log(JSON.stringify(r));
  process.exit(0);
}

if (acao === "iniciar") {
  const fixture = process.argv[5];
  if (!fixture) {
    console.error("FIXTURE");
    process.exit(2);
  }
  const cenario = JSON.parse(readFileSync(fixture, "utf8"));
  const falha = falhaDe(process.argv[6]);
  try {
    const r = await iniciarExecucaoPersistente(execucaoId, cenario, {
      raizRuntime: raiz,
      ...(falha ? { falhaInjetada: falha } : {}),
    });
    console.log(JSON.stringify(r));
    process.exit(0);
  } catch {
    console.log(
      JSON.stringify({
        ok: false,
        execucaoId,
        fase: "PARADA",
        motivoParada: "FALHA_RUNTIME",
        aguardandoHumano: false,
      }),
    );
    process.exit(1);
  }
}

if (acao === "retomar") {
  const extra = process.argv[5];
  const falha = falhaDe(process.argv[6] ?? (extra && FALHAS.has(extra) ? extra : undefined));
  const decisao =
    extra && !FALHAS.has(extra) ? JSON.parse(readFileSync(extra, "utf8")) : undefined;
  const r = await retomarExecucaoPersistente(execucaoId, {
    raizRuntime: raiz,
    ...(decisao !== undefined ? { decisaoHumana: decisao } : {}),
    ...(falha ? { falhaInjetada: falha } : {}),
  });
  console.log(JSON.stringify(r));
  process.exit(0);
}

if (acao === "recuperar") {
  const barreira = process.argv[5];
  if (barreira) {
    writeFileSync(join(raiz, `${execucaoId}.pronto-${process.pid}`), "1");
    const espera = new Int32Array(new SharedArrayBuffer(4));
    const fim = Date.now() + 8000;
    while (!existsSync(barreira) && Date.now() < fim) {
      Atomics.wait(espera, 0, 0, 15);
    }
    if (!existsSync(barreira)) {
      console.log(JSON.stringify({ ok: false, motivo: "BARREIRA_TIMEOUT" }));
      process.exit(1);
    }
  }
  const r = await recuperarExecucaoOrfa(execucaoId, { raizRuntime: raiz });
  console.log(JSON.stringify(r));
  process.exit(r.ok ? 0 : 1);
}

if (acao === "limpar") {
  const agora = process.argv[5] ? Number(process.argv[5]) : Date.now();
  const falha = falhaDe(process.argv[6]);
  const r = await limparExecucaoElegivel(execucaoId, {
    raizRuntime: raiz,
    agora: () => agora,
    ...(falha ? { falhaInjetada: falha } : {}),
  });
  console.log(JSON.stringify(r));
  process.exit(r.ok ? 0 : 1);
}

process.exit(2);
