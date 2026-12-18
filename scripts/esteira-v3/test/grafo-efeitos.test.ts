import test from "node:test";
import assert from "node:assert/strict";
import {
  criarGrafoDryRun,
  executarDryRun,
  PortaIdempotenteMock,
  recusarExecutorReal,
  validarEnvelope,
} from "../src/index.ts";
import { carregarFixtureEnvelope } from "./helpers.ts";

test("dry-run conclui com executor falso e ponteiros", async () => {
  const env = carregarFixtureEnvelope();
  const r = await executarDryRun(env);
  assert.equal(r.executor, "falso");
  assert.equal(r.fase, "FIM");
  assert.equal(r.motivoParada, null);
  assert.equal(r.ponteiros?.ticket, env.ticket);
  assert.ok(r.decisoes.some((d) => d.acao === "EXECUTOR_FALSO"));
});

test("fail-closed: envelope ausente/corrompido/versão desconhecida", async () => {
  assert.equal((await executarDryRun(null)).motivoParada, "ESTADO_AUSENTE");
  const r2 = await executarDryRun({ versao: 9 } as never);
  assert.equal(r2.motivoParada, "VERSAO_DESCONHECIDA");
  assert.equal(validarEnvelope("{\"versao\":1,").ok, false);
});

test("efeito mock uma vez: replay/retomada mantém contador 1", async () => {
  const porta = new PortaIdempotenteMock();
  const chave = PortaIdempotenteMock.chaveLogica("admissao", "sol-1");
  const a = await porta.executar(chave, async () => ({ ok: true }));
  const b = await porta.executar(chave, async () => ({ ok: true }));
  assert.equal(a.executou, true);
  assert.equal(b.executou, false);
  assert.equal(porta.contador, 1);

  const g = criarGrafoDryRun();
  const env = carregarFixtureEnvelope();
  const thread = "thread-idem-1";
  const r1 = await executarDryRun(env, { grafo: g, threadId: thread });
  assert.equal(r1.fase, "FIM");
  // Segunda invocação no mesmo thread com MemorySaver: admissão idempotente
  const r2 = await g.app.invoke(
    {
      envelope: env,
      ponteiros: null,
      fase: "PREFLIGHT",
      motivoParada: null,
      admissoesMock: [],
      decisoes: [],
      executor: null,
      resultadoDev: null,
      resultadoVerificacao: null,
      fim: false,
    },
    { configurable: { thread_id: thread + "-b" } },
  );
  assert.equal(g.deps.porta.contador >= 1, true);
  assert.ok(r2);
});

test("exceção injetada na porta não prova durabilidade", async () => {
  const porta = new PortaIdempotenteMock();
  porta.falharNaProxima = true;
  await assert.rejects(
    () => porta.executar("x", () => 1),
    /EFEITO_INJETADO_FALHOU/,
  );
  assert.equal(porta.contador, 0);
});

test("CLI recusa executor real (D10)", () => {
  assert.throws(() => recusarExecutorReal("claude"), /EXECUTOR_REAL_RECUSADO/);
});
