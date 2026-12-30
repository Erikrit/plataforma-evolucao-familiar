import test from "node:test";
import assert from "node:assert/strict";
import dns from "node:dns";
import http from "node:http";
import https from "node:https";
import net from "node:net";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { sanearAmbienteTelemetria, restaurarAmbiente } from "../src/ambiente/sanear.ts";
import { instalarEspiasEgress } from "../src/ambiente/espias-egress.ts";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");

test("sanear remove LANGSMITH_/LANGCHAIN_/LANGGRAPH_ do ambiente", () => {
  const prev = {
    LANGSMITH_TRACING: process.env.LANGSMITH_TRACING,
    LANGCHAIN_API_KEY: process.env.LANGCHAIN_API_KEY,
    LANGGRAPH_API_URL: process.env.LANGGRAPH_API_URL,
  };
  process.env.LANGSMITH_TRACING = "true";
  process.env.LANGCHAIN_API_KEY = "fake-not-real";
  process.env.LANGGRAPH_API_URL = "http://example.invalid";
  const { removidas, snapshot } = sanearAmbienteTelemetria();
  assert.ok(removidas.includes("LANGSMITH_TRACING"));
  assert.equal(process.env.LANGSMITH_TRACING, undefined);
  assert.equal(process.env.LANGCHAIN_API_KEY, undefined);
  assert.equal(snapshot.LANGSMITH_TRACING, undefined);
  assert.equal(JSON.stringify(snapshot).includes("fake-not-real"), false);
  restaurarAmbiente({ ...prev });
});

test("sanear cobre variáveis herdadas LANGSMITH_TRACING no processo filho", () => {
  const r = spawnSync(
    process.execPath,
    ["--import", "tsx", join(raiz, "test", "filho-sanear.ts")],
    {
      encoding: "utf8",
      cwd: raiz,
      env: { ...process.env, LANGSMITH_TRACING: "true", LANGSMITH_API_KEY: "fake-not-real" },
    },
  );
  assert.equal(r.status, 0, r.stderr + r.stdout);
  assert.match(r.stdout, /HERANCA_SANEADA/);
});

test("espiões bloqueiam egress externo; localhost é controle positivo; cenário dry-run hermético", async () => {
  process.env.LANGSMITH_TRACING = "true";
  process.env.LANGSMITH_API_KEY = "fake-not-real";
  process.env.LANGCHAIN_TRACING_V2 = "true";
  sanearAmbienteTelemetria();
  assert.equal(process.env.LANGSMITH_TRACING, undefined);

  const espias = instalarEspiasEgress({ permitirLocalhost: true, bloquearExterno: true });

  const server = http.createServer((_req, res) => {
    res.writeHead(200);
    res.end("ok");
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address();
  assert.ok(addr && typeof addr === "object");
  const port = addr.port;

  const local = await fetch(`http://127.0.0.1:${port}/`);
  assert.equal(local.status, 200);

  await assert.rejects(() => fetch("http://example.invalid/telemetria-f1"));
  assert.throws(() => http.request("http://example.invalid/telemetria-http"), /EGRESS_BLOQUEADO/);
  assert.throws(() => https.request("https://example.invalid/telemetria-https"), /EGRESS_BLOQUEADO/);
  assert.throws(() => net.connect({ host: "example.invalid", port: 80 }), /EGRESS_BLOQUEADO/);
  await assert.rejects(() => dns.promises.lookup("example.invalid"), /EGRESS_BLOQUEADO/);

  const { executarDryRun } = await import("../src/grafo/grafo.ts");
  const { carregarFixtureEnvelope } = await import("./helpers.ts");
  await executarDryRun(carregarFixtureEnvelope());

  await new Promise((r) => setTimeout(r, 3100));

  const externosOk = espias.registros.filter(
    (x) => !/^(https?:\/\/)?(127\.0\.0\.1|localhost|\[::1\])(:|\/|$)/i.test(x.alvo) && x.bloqueado !== true,
  );
  assert.deepEqual(externosOk, []);
  assert.ok(espias.registros.some((x) => /example\.invalid/i.test(x.alvo) && x.bloqueado === true));
  assert.ok(espias.cobertura.includes("fetch"));
  assert.ok(espias.cobertura.includes("http"));
  assert.ok(espias.cobertura.includes("https"));
  assert.ok(espias.cobertura.includes("net"));
  assert.ok(espias.cobertura.includes("dns"));
  for (const via of ["fetch", "http.request", "https.request", "net.connect", "dns.promises.lookup"]) {
    assert.ok(
      espias.registros.some((x) => x.via === via && x.bloqueado === true),
      `bloqueio observado em ${via}`,
    );
  }

  espias.restaurar();
  await new Promise<void>((resolve, reject) =>
    server.close((e) => (e ? reject(e) : resolve())),
  );
});
