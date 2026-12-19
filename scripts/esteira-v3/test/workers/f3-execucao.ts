import { readFileSync } from "node:fs";
import {
  iniciarExecucaoPersistente,
  recuperarExecucaoOrfa,
  retomarExecucaoPersistente,
} from "../../src/grafo/persistente.ts";

const [, , acao, execucaoId, raiz] = process.argv;
if (!acao || !execucaoId || !raiz) {
  console.error("ARGS");
  process.exit(2);
}

if (acao === "iniciar") {
  const fixture = process.argv[5];
  if (!fixture) {
    console.error("FIXTURE");
    process.exit(2);
  }
  const cenario = JSON.parse(readFileSync(fixture, "utf8"));
  const falha = process.argv[6];
  try {
    const r = await iniciarExecucaoPersistente(execucaoId, cenario, {
      raizRuntime: raiz,
      ...(falha === "depois-reserva" || falha === "depois-efeito"
        ? { falhaInjetada: falha }
        : {}),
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
  const decisao = extra ? JSON.parse(readFileSync(extra, "utf8")) : undefined;
  const r = await retomarExecucaoPersistente(execucaoId, {
    raizRuntime: raiz,
    ...(decisao !== undefined ? { decisaoHumana: decisao } : {}),
  });
  console.log(JSON.stringify(r));
  process.exit(0);
}

if (acao === "recuperar") {
  const r = await recuperarExecucaoOrfa(execucaoId, { raizRuntime: raiz });
  console.log(JSON.stringify(r));
  process.exit(r.ok ? 0 : 1);
}

process.exit(2);
