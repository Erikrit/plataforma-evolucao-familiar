import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ambienteSemTelemetria, sanearAmbienteTelemetria } from "../src/ambiente/sanear.ts";
import { iniciarExecucaoPersistente, limparExecucaoElegivel } from "../src/index.ts";
import { QUOTA_GLOBAL_BYTES, RETENCAO_METADADOS_MS, RETENCAO_MS } from "../src/persistencia/constantes.ts";
import { envelopeF2, duvidaF2, respostaMock, ticketComFaixa } from "./helpers.ts";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");

function cenarioL1(sol = "sol-f4-l1") {
  const envelope = envelopeF2({ solicitacaoId: sol, correlacaoId: `corr-${sol}` });
  return {
    versao: 1 as const,
    envelope,
    ticketTexto: ticketComFaixa(),
    gatilho: { tipo: "DUVIDA" as const, duvida: duvidaF2("ordem dos testes", "L1") },
    roteiro: {
      DEV: respostaMock(envelope, "PROPOSTA_L1_L2", {
        decisao: "ordem dos testes registrada no ticket ficticio",
      }),
    },
  };
}

test("C5: prefixo Lang* ignora caixa e snapshot não guarda valor", () => {
  const origem = {
    PATH: "x",
    langsmith_tracing: "true",
    LANGCHAIN_API_KEY: "fake-not-real",
    LangGraph_Api_Url: "http://example.invalid",
  };
  const limpo = ambienteSemTelemetria(origem);
  assert.equal(limpo.langsmith_tracing, undefined);
  assert.equal(limpo.LANGCHAIN_API_KEY, undefined);
  assert.equal(limpo.LangGraph_Api_Url, undefined);
  const env = { ...origem };
  const { snapshot, removidas } = sanearAmbienteTelemetria(env);
  assert.ok(removidas.length >= 3);
  assert.equal(JSON.stringify(snapshot).includes("fake-not-real"), false);
  assert.equal(JSON.stringify(snapshot).includes("true"), false);
});

test("C5: rede determinística local; fetch externo não depende de example.com", async () => {
  const server = createServer((_req, res) => {
    res.writeHead(200);
    res.end("ok");
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address();
  assert.ok(addr && typeof addr === "object");
  const local = await fetch(`http://127.0.0.1:${addr.port}/`);
  assert.equal(local.status, 200);
  await new Promise<void>((resolve, reject) => server.close((e) => (e ? reject(e) : resolve())));
});

test("C5: EST_V3_ISOLADO não escolhe /work; host continua no diretório local dedicado", async () => {
  const { raizRuntimePadrao } = await import("../src/persistencia/caminhos.ts");
  const anterior = process.env.EST_V3_ISOLADO;
  try {
    delete process.env.EST_V3_ISOLADO;
    assert.equal(raizRuntimePadrao().includes("est-v3"), true);
    process.env.EST_V3_ISOLADO = "1";
    assert.equal(raizRuntimePadrao().includes("est-v3"), true);
    assert.notEqual(raizRuntimePadrao(), "/work");
  } finally {
    if (anterior === undefined) delete process.env.EST_V3_ISOLADO;
    else process.env.EST_V3_ISOLADO = anterior;
  }
});

test("C5: launcher recusa executor real e falha fechado sem isolamento quando pedido no host sem docker interno", () => {
  const r = spawnSync(
    process.execPath,
    ["--import", "tsx", join(raiz, "src/cli/launcher-hermetico.ts"), "dry-run", "--", "--executor-real"],
    { encoding: "utf8", cwd: raiz },
  );
  assert.notEqual(r.status, 0);
  assert.match(r.stderr + r.stdout, /EXECUTOR_REAL_RECUSADO/);
});

test("C5: EST_V3_ISOLADO no host não dispensa o contentor", () => {
  const docker = spawnSync("docker", ["version", "--format", "{{.Server.Version}}"], { encoding: "utf8" });
  const r = spawnSync(
    process.execPath,
    ["--import", "tsx", join(raiz, "src/cli/launcher-hermetico.ts"), "dry-run"],
    {
      encoding: "utf8",
      cwd: raiz,
      env: { ...process.env, EST_V3_ISOLADO: "1" },
    },
  );
  if (docker.status !== 0) {
    assert.notEqual(r.status, 0);
    assert.match(r.stderr + r.stdout, /ISOLAMENTO_INDISPONIVEL/);
    return;
  }
  assert.equal(r.status, 0, r.stderr + r.stdout);
  assert.match(r.stdout, /"fase": "FIM"/);
  assert.match(r.stdout, /"executor": "falso"/);
});

test("D03: metadados redigidos após 7 dias; 90 dias expurga; quota global fail-closed", async () => {
  const raizRt = mkdtempSync(join(tmpdir(), "pef-f4-ret-"));
  const agora0 = Date.now();
  const id = "exec-f4-ret";
  const fim = await iniciarExecucaoPersistente(id, cenarioL1("sol-f4-ret"), {
    raizRuntime: raizRt,
    agora: () => agora0,
  });
  assert.equal(fim.fase, "FIM");
  const tarde = await limparExecucaoElegivel(id, {
    raizRuntime: raizRt,
    agora: () => agora0 + RETENCAO_MS + 1,
  });
  assert.equal(tarde.ok, true);
  const metaPath = join(raizRt, id, "metadados.json");
  assert.equal(existsSync(metaPath), true);
  const meta = JSON.parse(readFileSync(metaPath, "utf8")) as Record<string, unknown>;
  assert.equal(meta.execucaoId, id);
  assert.equal("ticketTexto" in meta, false);
  assert.equal(JSON.stringify(meta).includes("ticket ficticio") || JSON.stringify(meta).includes("Faixa delegada"), false);
  const ainda = await limparExecucaoElegivel(id, {
    raizRuntime: raizRt,
    agora: () => agora0 + RETENCAO_MS + 1,
  });
  assert.equal(ainda.ok, false);
  if (!ainda.ok) assert.equal(ainda.motivo, "RETENCAO_VIGENTE");
  const noventa = await limparExecucaoElegivel(id, {
    raizRuntime: raizRt,
    agora: () => agora0 + RETENCAO_METADADOS_MS + 1,
  });
  assert.equal(noventa.ok, true);
  assert.equal(existsSync(join(raizRt, id)), false);

  const raizQuota = mkdtempSync(join(tmpdir(), "pef-f4-quota-"));
  writeFileSync(join(raizQuota, "enchimento.bin"), Buffer.alloc(QUOTA_GLOBAL_BYTES + 1));
  const bloqueada = await iniciarExecucaoPersistente("exec-f4-quota", cenarioL1("sol-f4-quota"), {
    raizRuntime: raizQuota,
  });
  assert.equal(bloqueada.motivoParada, "QUOTA_GLOBAL");
  assert.equal(existsSync(join(raizQuota, "enchimento.bin")), true);
});

test("D03: retomada com quota global cheia falha fechado sem apagar estado", async () => {
  const { retomarExecucaoPersistente } = await import("../src/index.ts");
  const raizRt = mkdtempSync(join(tmpdir(), "pef-f4-quota-ret-"));
  const id = "exec-f4-quota-ret";
  const fim = await iniciarExecucaoPersistente(id, cenarioL1("sol-f4-quota-ret"), { raizRuntime: raizRt });
  assert.equal(fim.fase, "FIM");
  writeFileSync(join(raizRt, "enchimento.bin"), Buffer.alloc(QUOTA_GLOBAL_BYTES + 1));
  const retomada = await retomarExecucaoPersistente(id, { raizRuntime: raizRt });
  assert.equal(retomada.motivoParada, "QUOTA_GLOBAL");
  assert.equal(existsSync(join(raizRt, id, "controlador.sqlite")), true);
  assert.equal(existsSync(join(raizRt, "enchimento.bin")), true);
});
