import test from "node:test";
import assert from "node:assert/strict";
import {
  criarGrafoDryRun,
  executarDryRun,
  retomarDryRun,
  PortaIdempotenteMock,
  recusarExecutorReal,
  validarEnvelope,
} from "../src/index.ts";
import { ponteirosDe, validarEstadoRetomada } from "../src/grafo/estado.ts";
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
  const ausente = await executarDryRun(null);
  assert.equal(ausente.motivoParada, "ESTADO_AUSENTE");
  assert.equal(ausente.fase, "PARADA");
  const r2 = await executarDryRun({ versao: 9 } as never);
  assert.equal(r2.motivoParada, "VERSAO_DESCONHECIDA");
  assert.equal(validarEnvelope("{\"versao\":1,").ok, false);
  const corrupto = await executarDryRun("nao-objeto" as never);
  assert.equal(corrupto.fase, "PARADA");
  assert.ok(corrupto.motivoParada);
});

test("efeito mock uma vez: replay devolve o mesmo payload e contador 1", async () => {
  const porta = new PortaIdempotenteMock();
  const chave = PortaIdempotenteMock.chaveLogica("admissao", "sol-1");
  const a = await porta.executar(chave, async () => ({ ok: true, n: 7 }));
  const b = await porta.executar(chave, async () => ({ ok: true, n: 99 }));
  assert.equal(a.executou, true);
  assert.equal(b.executou, false);
  assert.deepEqual(a.resultado, { ok: true, n: 7 });
  assert.deepEqual(b.resultado, { ok: true, n: 7 });
  assert.equal(porta.contador, 1);
});

test("efeito mock: identidades distintas isoladas; mesma identidade estável", async () => {
  const porta = new PortaIdempotenteMock();
  const c1 = PortaIdempotenteMock.chaveLogica("dev-mock", "t1:obj-a");
  const c2 = PortaIdempotenteMock.chaveLogica("dev-mock", "t1:obj-b");
  await porta.executar(c1, () => "A");
  await porta.executar(c2, () => "B");
  await porta.executar(c1, () => "A2");
  assert.equal(porta.contador, 2);
  const r1 = await porta.executar(c1, () => "A3");
  const r2 = await porta.executar(c2, () => "B3");
  assert.equal(r1.resultado, "A");
  assert.equal(r2.resultado, "B");
});

test("grafo: retomada real no MemorySaver não reexecuta efeito lógico", async () => {
  const g = criarGrafoDryRun();
  const env = carregarFixtureEnvelope();
  const thread = "thread-idem-1";
  const r1 = await executarDryRun(env, { grafo: g, threadId: thread });
  assert.equal(r1.fase, "FIM");
  const contadorAposPrimeira = g.deps.porta.contador;
  assert.equal(contadorAposPrimeira, 2);
  const payloadDev = r1.resultadoDev;

  const rReplay = await executarDryRun(env, { grafo: g, threadId: thread });
  assert.equal(g.deps.porta.contador, contadorAposPrimeira);
  assert.deepEqual(rReplay.resultadoDev, payloadDev);

  const rRetoma = await retomarDryRun(g, thread);
  assert.equal(g.deps.porta.contador, contadorAposPrimeira);
  assert.equal(rRetoma.fase, "FIM");
  assert.deepEqual(rRetoma.resultadoDev, payloadDev);
});

test("grafo: threads distintos isolam identidades de efeito", async () => {
  const g = criarGrafoDryRun();
  const envA = { ...carregarFixtureEnvelope(), solicitacaoId: "sol-a", objetivo: "obj-a" };
  const envB = { ...carregarFixtureEnvelope(), solicitacaoId: "sol-b", objetivo: "obj-b" };
  await executarDryRun(envA, { grafo: g, threadId: "thread-a" });
  const depoisA = g.deps.porta.contador;
  assert.equal(depoisA, 2);
  await executarDryRun(envB, { grafo: g, threadId: "thread-b" });
  assert.equal(g.deps.porta.contador, 4);
  await executarDryRun(envA, { grafo: g, threadId: "thread-a" });
  assert.equal(g.deps.porta.contador, 4);
});

test("grafo: retomada parcial no MemorySaver continua sem duplicar efeito já feito", async () => {
  const g = criarGrafoDryRun({ interruptBefore: ["DEV"] });
  const env = carregarFixtureEnvelope();
  const thread = "thread-parcial-1";
  const parcial = await executarDryRun(env, { grafo: g, threadId: thread });
  assert.equal(parcial.fase, "DEV");
  assert.equal(parcial.fim, false);
  assert.equal(g.deps.porta.contador, 1);
  const chavesAposAdmissao = g.deps.porta.antesDepois().chaves;
  assert.deepEqual(chavesAposAdmissao, [
    PortaIdempotenteMock.chaveLogica("admissao", env.solicitacaoId),
  ]);

  const r = await retomarDryRun(g, thread);
  assert.equal(r.fase, "FIM");
  assert.equal(r.motivoParada, null);
  assert.equal(g.deps.porta.contador, 2);
  assert.ok(r.resultadoDev);
  const r2 = await retomarDryRun(g, thread);
  assert.equal(g.deps.porta.contador, 2);
  assert.equal(r2.fase, "FIM");
  assert.deepEqual(r2.resultadoDev, r.resultadoDev);
});

test("fail-closed na retomada: thread desconhecido, estado/ponteiros ausentes ou versão desconhecida", async () => {
  const g = criarGrafoDryRun();
  const antes = g.deps.porta.contador;
  const desconhecido = await retomarDryRun(g, "thread-inexistente");
  assert.equal(desconhecido.fase, "PARADA");
  assert.equal(desconhecido.motivoParada, "THREAD_DESCONHECIDO");
  assert.equal(g.deps.porta.contador, antes);

  assert.equal(validarEstadoRetomada(null).ok, false);
  const ausenteUndef = validarEstadoRetomada(undefined);
  assert.equal(ausenteUndef.ok, false);
  if (!ausenteUndef.ok) assert.equal(ausenteUndef.motivo, "ESTADO_AUSENTE");
  const ausenteVazio = validarEstadoRetomada({});
  assert.equal(ausenteVazio.ok, false);
  if (!ausenteVazio.ok) assert.equal(ausenteVazio.motivo, "ESTADO_AUSENTE");
  const versao = validarEstadoRetomada({
    envelope: { versao: 2 },
    ponteiros: { ticket: "x" },
    fase: "DEV",
  });
  assert.equal(versao.ok, false);
  if (!versao.ok) assert.equal(versao.motivo, "VERSAO_DESCONHECIDA");
  const ponteiros = validarEstadoRetomada({
    envelope: carregarFixtureEnvelope(),
    ponteiros: null,
    fase: "DEV",
  });
  assert.equal(ponteiros.ok, false);
  if (!ponteiros.ok) assert.equal(ponteiros.motivo, "PONTEIROS_AUSENTES");
  assert.equal(
    validarEstadoRetomada({
      envelope: "corrupto",
      ponteiros: { ticket: "x" },
      fase: "DEV",
    }).ok,
    false,
  );

  const g2 = criarGrafoDryRun();
  const env = carregarFixtureEnvelope();
  await g2.app.updateState(
    { configurable: { thread_id: "thread-estado-ruim" } },
    {
      envelope: { ...env, versao: 2 },
      ponteiros: ponteirosDe(env),
      fase: "DEV",
      motivoParada: null,
      admissoesMock: [],
      decisoes: [],
      executor: null,
      resultadoDev: null,
      resultadoVerificacao: null,
      fim: false,
    },
    "ADMISSAO",
  );
  const ruim = await retomarDryRun(g2, "thread-estado-ruim");
  assert.equal(ruim.fase, "PARADA");
  assert.equal(ruim.motivoParada, "VERSAO_DESCONHECIDA");
  assert.equal(g2.deps.porta.contador, 0);

  await g2.app.updateState(
    { configurable: { thread_id: "thread-ponteiro-ruim" } },
    {
      envelope: env,
      ponteiros: null,
      fase: "DEV",
      motivoParada: null,
      admissoesMock: [],
      decisoes: [],
      executor: null,
      resultadoDev: null,
      resultadoVerificacao: null,
      fim: false,
    },
    "ADMISSAO",
  );
  const semPonteiro = await retomarDryRun(g2, "thread-ponteiro-ruim");
  assert.equal(semPonteiro.fase, "PARADA");
  assert.equal(semPonteiro.motivoParada, "PONTEIROS_AUSENTES");
  assert.equal(g2.deps.porta.contador, 0);

  await g2.app.updateState(
    { configurable: { thread_id: "thread-estado-ausente" } },
    {
      envelope: null,
      ponteiros: ponteirosDe(env),
      fase: "DEV",
      motivoParada: null,
      admissoesMock: [],
      decisoes: [],
      executor: null,
      resultadoDev: null,
      resultadoVerificacao: null,
      fim: false,
    },
    "ADMISSAO",
  );
  const ausente = await retomarDryRun(g2, "thread-estado-ausente");
  assert.equal(ausente.fase, "PARADA");
  assert.equal(ausente.motivoParada, "ESTADO_AUSENTE");
  assert.equal(g2.deps.porta.contador, 0);

  await g2.app.updateState(
    { configurable: { thread_id: "thread-estado-corrupto" } },
    {
      envelope: "corrupto" as never,
      ponteiros: ponteirosDe(env),
      fase: "DEV",
      motivoParada: null,
      admissoesMock: [],
      decisoes: [],
      executor: null,
      resultadoDev: null,
      resultadoVerificacao: null,
      fim: false,
    },
    "ADMISSAO",
  );
  const corruptoRetoma = await retomarDryRun(g2, "thread-estado-corrupto");
  assert.equal(corruptoRetoma.fase, "PARADA");
  assert.equal(corruptoRetoma.motivoParada, "ESTADO_CORRUPTO");
  assert.equal(g2.deps.porta.contador, 0);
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
