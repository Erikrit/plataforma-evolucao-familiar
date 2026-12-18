import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { sanearAmbienteTelemetria, restaurarAmbiente } from "../src/ambiente/sanear.ts";
import { instalarEspiasEgress } from "../src/ambiente/espias-egress.ts";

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
  restaurarAmbiente({ ...snapshot, ...prev });
});

test("espiões: 0 egress externo durante dry-run com espera >3s + servidor local", async () => {
  sanearAmbienteTelemetria();
  const espias = instalarEspiasEgress({ permitirLocalhost: true });

  const server = http.createServer((_req, res) => {
    res.writeHead(200);
    res.end("ok");
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address();
  assert.ok(addr && typeof addr === "object");
  const port = addr.port;

  // Controle positivo local
  const local = await fetch(`http://127.0.0.1:${port}/`);
  assert.equal(local.status, 200);

  const { executarDryRun } = await import("../src/grafo/grafo.ts");
  const { carregarFixtureEnvelope } = await import("./helpers.ts");
  await executarDryRun(carregarFixtureEnvelope());

  await new Promise((r) => setTimeout(r, 3100));

  const externos = espias.registros.filter(
    (x) => !/127\.0\.0\.1|localhost|::1/i.test(x.alvo),
  );
  assert.deepEqual(externos, []);

  espias.restaurar();
  await new Promise<void>((resolve, reject) =>
    server.close((e) => (e ? reject(e) : resolve())),
  );
});
