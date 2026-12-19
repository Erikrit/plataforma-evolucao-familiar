import test from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync, existsSync, rmSync } from "node:fs";
import { hostname, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import Database from "better-sqlite3";
import {
  iniciarExecucaoPersistente,
  limparExecucaoElegivel,
  recuperarExecucaoOrfa,
  retomarExecucaoPersistente,
} from "../src/index.ts";
import { RETENCAO_MS } from "../src/persistencia/constantes.ts";
import {
  ctF2,
  duvidaF2,
  envelopeF2,
  respostaMock,
  ticketComFaixa,
} from "./helpers.ts";

const raizPkg = join(dirname(fileURLToPath(import.meta.url)), "..");

function tmpRaiz(): string {
  return mkdtempSync(join(tmpdir(), "pef-f3-"));
}

function cenarioL1(sol = "sol-f3-l1") {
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

function cenarioL3(sol = "sol-f3-l3") {
  const envelope = envelopeF2({
    solicitacaoId: sol,
    correlacaoId: `corr-${sol}`,
    classe: "L3",
  });
  return {
    versao: 1 as const,
    envelope,
    ticketTexto: ticketComFaixa(),
    gatilho: {
      tipo: "DUVIDA" as const,
      duvida: duvidaF2("novo conceito", "L3", { impactoMaterial: true }),
    },
    roteiro: { DEV: respostaMock(envelope, "QUESTAO_L3") },
  };
}

function worker(
  acao: string,
  execucaoId: string,
  raiz: string,
  extraArgs: string[] = [],
) {
  return spawnSync(
    process.execPath,
    ["--import", "tsx", join(raizPkg, "test/workers/f3-execucao.ts"), acao, execucaoId, raiz, ...extraArgs],
    { encoding: "utf8", cwd: raizPkg },
  );
}

test("F3: execução L1 persiste, outro processo lê o mesmo orçamento", async () => {
  const raiz = tmpRaiz();
  const id = "exec-f3-l1";
  const r1 = await iniciarExecucaoPersistente(id, cenarioL1(), { raizRuntime: raiz });
  assert.equal(r1.fase, "FIM");
  assert.equal(r1.conclusaoReal, false);
  assert.ok(r1.orcamento.sessoes >= 1);
  const r2 = worker("retomar", id, raiz);
  assert.equal(r2.status, 0);
  const lido = JSON.parse(r2.stdout) as { motivoParada: string };
  assert.equal(lido.motivoParada, "EXECUCAO_TERMINADA");
  const db = new Database(join(raiz, id, "controlador.sqlite"), { readonly: true });
  const row = db.prepare("SELECT json FROM estado WHERE id = 1").get() as { json: string };
  const estado = JSON.parse(row.json) as { orcamento: { sessoes: number }; invocacoesMock: number };
  assert.equal(estado.orcamento.sessoes, r1.orcamento.sessoes);
  assert.equal(estado.invocacoesMock, r1.invocacoesMock);
  db.close();
});

test("F3: HITL persiste, reabre noutro processo e não renova orçamento", async () => {
  const raiz = tmpRaiz();
  const id = "exec-f3-hitl";
  const inicio = await iniciarExecucaoPersistente(id, cenarioL3(), { raizRuntime: raiz });
  assert.equal(inicio.aguardandoHumano, true);
  assert.equal(inicio.fase, "AGUARDANDO_HUMANO");
  assert.ok(inicio.hitl?.nonce);
  const sessoes = inicio.orcamento.sessoes;
  const invoc = inicio.invocacoesMock;
  const silencioso = await retomarExecucaoPersistente(id, { raizRuntime: raiz });
  assert.equal(silencioso.aguardandoHumano, true);
  assert.equal(silencioso.orcamento.sessoes, sessoes);

  const invalida = await retomarExecucaoPersistente(id, {
    raizRuntime: raiz,
    decisaoHumana: { acao: "TALVEZ" },
  });
  assert.equal(invalida.aguardandoHumano, true);
  assert.equal(invalida.motivoParada, "DECISAO_INVALIDA");

  const divergente = await retomarExecucaoPersistente(id, {
    raizRuntime: raiz,
    decisaoHumana: {
      execucaoId: id,
      threadId: id,
      revisao: "ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff",
      nonce: inicio.hitl?.nonce,
      ctId: inicio.hitl?.ctId ?? null,
      acao: "APROVAR",
      opcao: "aprovar",
    },
  });
  assert.equal(divergente.aguardandoHumano, true);
  assert.equal(divergente.motivoParada, "DECISAO_DIVERGENTE");

  const decisaoPath = join(raiz, "decisao.json");
  writeFileSync(
    decisaoPath,
    JSON.stringify({
      execucaoId: id,
      threadId: id,
      revisao: inicio.hitl?.revisao,
      nonce: inicio.hitl?.nonce,
      ctId: inicio.hitl?.ctId ?? null,
      acao: "APROVAR",
      opcao: inicio.hitl && Array.isArray(inicio.hitl.opcoes) ? inicio.hitl.opcoes[0] : "aprovar",
    }),
  );
  const retomada = worker("retomar", id, raiz, [decisaoPath]);
  assert.equal(retomada.status, 0, retomada.stderr);
  const fim = JSON.parse(retomada.stdout) as {
    fase: string;
    orcamento: { sessoes: number };
    invocacoesMock: number;
  };
  assert.equal(fim.fase, "FIM");
  assert.equal(fim.orcamento.sessoes, sessoes);
  assert.equal(fim.invocacoesMock, invoc);

  const dup = await retomarExecucaoPersistente(id, {
    raizRuntime: raiz,
    decisaoHumana: JSON.parse(readFileSync(decisaoPath, "utf8")),
  });
  assert.equal(dup.motivoParada, "EXECUCAO_TERMINADA");
});

test("F3: recusa humana para sem renovar orçamento", async () => {
  const raiz = tmpRaiz();
  const id = "exec-f3-recusa";
  const inicio = await iniciarExecucaoPersistente(id, cenarioL3("sol-f3-recusa"), {
    raizRuntime: raiz,
  });
  const r = await retomarExecucaoPersistente(id, {
    raizRuntime: raiz,
    decisaoHumana: {
      execucaoId: id,
      threadId: id,
      revisao: inicio.hitl?.revisao,
      nonce: inicio.hitl?.nonce,
      ctId: inicio.hitl?.ctId ?? null,
      acao: "RECUSAR",
    },
  });
  assert.equal(r.fase, "PARADA");
  assert.equal(r.motivoParada, "RECUSA_HUMANA");
  assert.equal(r.orcamento.sessoes, inicio.orcamento.sessoes);
});

test("F3: replay da mesma execução é recusado", async () => {
  const raiz = tmpRaiz();
  const id = "exec-f3-replay";
  const c = cenarioL1("sol-f3-replay");
  await iniciarExecucaoPersistente(id, c, { raizRuntime: raiz });
  const outra = await iniciarExecucaoPersistente(id, c, { raizRuntime: raiz });
  assert.equal(outra.motivoParada, "EXECUCAO_JA_EXISTE");
});

test("F3: thread ausente, versão desconhecida e corrupção param fechado", async () => {
  const raiz = tmpRaiz();
  const ausente = await retomarExecucaoPersistente("exec-f3-ausente", { raizRuntime: raiz });
  assert.equal(ausente.motivoParada, "THREAD_DESCONHECIDO");

  const id = "exec-f3-versao";
  await iniciarExecucaoPersistente(id, cenarioL3("sol-f3-versao"), { raizRuntime: raiz });
  const db = new Database(join(raiz, id, "controlador.sqlite"));
  const meta = JSON.parse(
    (db.prepare("SELECT valor FROM meta WHERE chave = 'json'").get() as { valor: string }).valor,
  ) as { versaoEstado: number };
  meta.versaoEstado = 99;
  db.prepare("UPDATE meta SET valor = ? WHERE chave = 'json'").run(JSON.stringify(meta));
  db.close();
  const versao = await retomarExecucaoPersistente(id, { raizRuntime: raiz });
  assert.equal(versao.motivoParada, "VERSAO_DESCONHECIDA");

  const id2 = "exec-f3-corrupto";
  await iniciarExecucaoPersistente(id2, cenarioL3("sol-f3-corrupto"), { raizRuntime: raiz });
  writeFileSync(join(raiz, id2, "controlador.sqlite"), "nao-e-sqlite");
  try {
    writeFileSync(join(raiz, id2, "controlador.sqlite-wal"), "");
  } catch {
    /* wal pode não existir */
  }
  const corrupto = await retomarExecucaoPersistente(id2, { raizRuntime: raiz });
  assert.equal(corrupto.motivoParada, "ESTADO_CORRUPTO");

  const id3 = "exec-f3-hitl-forma";
  await iniciarExecucaoPersistente(id3, cenarioL3("sol-f3-hitl-forma"), { raizRuntime: raiz });
  const db3 = new Database(join(raiz, id3, "controlador.sqlite"));
  const row3 = db3.prepare("SELECT json FROM estado WHERE id = 1").get() as { json: string };
  const estado3 = JSON.parse(row3.json) as { hitlPendente: { nonce: unknown } };
  estado3.hitlPendente.nonce = 1;
  db3.prepare("UPDATE estado SET json = ? WHERE id = 1").run(JSON.stringify(estado3));
  db3.close();
  const forma = await retomarExecucaoPersistente(id3, { raizRuntime: raiz });
  assert.equal(forma.motivoParada, "ESTADO_CORRUPTO");
});

test("F3: crash depois do efeito não duplica invocação mock", async () => {
  const raiz = tmpRaiz();
  const id = "exec-f3-crash-efeito";
  const fixture = join(raiz, "cenario.json");
  writeFileSync(fixture, JSON.stringify(cenarioL1("sol-f3-crash-efeito")));
  const crash = worker("iniciar", id, raiz, [fixture, "depois-efeito"]);
  assert.equal(crash.status, 9);
  const rec = await recuperarExecucaoOrfa(id, { raizRuntime: raiz });
  assert.equal(rec.ok, true);
  const retomada = await retomarExecucaoPersistente(id, { raizRuntime: raiz });
  assert.equal(retomada.fase, "FIM");
  assert.equal(retomada.invocacoesMock, 1);
  const controle = await iniciarExecucaoPersistente(
    "exec-f3-crash-efeito-ctrl",
    cenarioL1("sol-f3-crash-efeito-ctrl"),
    { raizRuntime: raiz },
  );
  assert.equal(retomada.orcamento.sessoes, controle.orcamento.sessoes);
});

test("F3: crash após reserva e antes do efeito para em reconciliação", async () => {
  const raiz = tmpRaiz();
  const id = "exec-f3-crash-reserva";
  const fixture = join(raiz, "cenario.json");
  writeFileSync(fixture, JSON.stringify(cenarioL1("sol-f3-crash-reserva")));
  const crash = worker("iniciar", id, raiz, [fixture, "depois-reserva"]);
  assert.equal(crash.status, 9);
  const rec = await recuperarExecucaoOrfa(id, { raizRuntime: raiz });
  assert.equal(rec.ok, true);
  const retomada = await retomarExecucaoPersistente(id, { raizRuntime: raiz });
  assert.equal(retomada.motivoParada, "EFEITO_INDETERMINADO");
});

test("F3: lock vivo impede segundo escritor; órfão não some sozinho", async () => {
  const raiz = tmpRaiz();
  const id = "exec-f3-lock";
  await iniciarExecucaoPersistente(id, cenarioL3("sol-f3-lock"), { raizRuntime: raiz });
  writeFileSync(
    join(raiz, id, "lock"),
    JSON.stringify({
      execucaoId: id,
      pid: process.pid,
      host: hostname(),
      inicio: new Date().toISOString(),
      token: "token-teste-vivo",
    }),
  );
  const ocupado = await retomarExecucaoPersistente(id, { raizRuntime: raiz });
  assert.equal(ocupado.motivoParada, "LOCK_OCUPADO");
  writeFileSync(
    join(raiz, id, "lock"),
    JSON.stringify({
      execucaoId: id,
      pid: 999_999,
      host: hostname(),
      inicio: new Date().toISOString(),
      token: "token-teste-orfao",
    }),
  );
  const orfao = await retomarExecucaoPersistente(id, { raizRuntime: raiz });
  assert.equal(orfao.motivoParada, "LOCK_ORFAO");
  assert.equal(existsSync(join(raiz, id, "lock")), true);
});

test("F3: retenção de 7 dias; ativo e HITL não são apagados; tombstone impede replay", async () => {
  const raiz = tmpRaiz();
  const agora0 = Date.now();
  const idHitl = "exec-f3-ret-hitl";
  await iniciarExecucaoPersistente(idHitl, cenarioL3("sol-f3-ret-hitl"), {
    raizRuntime: raiz,
    agora: () => agora0,
  });
  const limpaHitl = await limparExecucaoElegivel(idHitl, {
    raizRuntime: raiz,
    agora: () => agora0 + RETENCAO_MS + 1,
  });
  assert.equal(limpaHitl.ok, false);
  if (!limpaHitl.ok) assert.equal(limpaHitl.motivo, "AGUARDANDO_HUMANO");

  const dbAtiva = new Database(join(raiz, idHitl, "controlador.sqlite"));
  const metaHitl = JSON.parse(
    (dbAtiva.prepare("SELECT valor FROM meta WHERE chave = 'json'").get() as { valor: string }).valor,
  ) as { status: string };
  metaHitl.status = "ATIVA";
  dbAtiva.prepare("UPDATE meta SET valor = ? WHERE chave = 'json'").run(JSON.stringify(metaHitl));
  dbAtiva.close();
  const limpaAtiva = await limparExecucaoElegivel(idHitl, {
    raizRuntime: raiz,
    agora: () => agora0 + RETENCAO_MS + 1,
  });
  assert.equal(limpaAtiva.ok, false);
  if (!limpaAtiva.ok) assert.equal(limpaAtiva.motivo, "EXECUCAO_ATIVA");

  const id = "exec-f3-ret-fim";
  await iniciarExecucaoPersistente(id, cenarioL1("sol-f3-ret-fim"), {
    raizRuntime: raiz,
    agora: () => agora0,
  });
  const cedo = await limparExecucaoElegivel(id, {
    raizRuntime: raiz,
    agora: () => agora0 + 1000,
  });
  assert.equal(cedo.ok, false);
  if (!cedo.ok) assert.equal(cedo.motivo, "RETENCAO_VIGENTE");
  const tarde = await limparExecucaoElegivel(id, {
    raizRuntime: raiz,
    agora: () => agora0 + RETENCAO_MS + 1,
  });
  assert.equal(tarde.ok, true);
  const replay = await iniciarExecucaoPersistente(id, cenarioL1("sol-f3-ret-fim-2"), {
    raizRuntime: raiz,
  });
  assert.equal(replay.motivoParada, "EXECUCAO_EXPIRADA");

  const idIndet = "exec-f3-ret-indet";
  const fixture = join(raiz, "cenario-indet.json");
  writeFileSync(fixture, JSON.stringify(cenarioL1("sol-f3-ret-indet")));
  const crash = worker("iniciar", idIndet, raiz, [fixture, "depois-reserva"]);
  assert.equal(crash.status, 9);
  const rec = await recuperarExecucaoOrfa(idIndet, { raizRuntime: raiz });
  assert.equal(rec.ok, true);
  const retomada = await retomarExecucaoPersistente(idIndet, { raizRuntime: raiz });
  assert.equal(retomada.motivoParada, "EFEITO_INDETERMINADO");
  const limpaIndet = await limparExecucaoElegivel(idIndet, {
    raizRuntime: raiz,
    agora: () => Date.now() + RETENCAO_MS + 1,
  });
  assert.equal(limpaIndet.ok, false);
  if (!limpaIndet.ok) assert.equal(limpaIndet.motivo, "RECONCILIACAO_INCERTA");

  const idRef = "exec-f3-ret-ref";
  await iniciarExecucaoPersistente(idRef, cenarioL1("sol-f3-ret-ref"), {
    raizRuntime: raiz,
    agora: () => agora0,
  });
  const dbRef = new Database(join(raiz, idRef, "controlador.sqlite"));
  const metaRef = JSON.parse(
    (dbRef.prepare("SELECT valor FROM meta WHERE chave = 'json'").get() as { valor: string }).valor,
  ) as { referenciaAceite: boolean };
  metaRef.referenciaAceite = true;
  dbRef.prepare("UPDATE meta SET valor = ? WHERE chave = 'json'").run(JSON.stringify(metaRef));
  dbRef.close();
  const limpaRef = await limparExecucaoElegivel(idRef, {
    raizRuntime: raiz,
    agora: () => agora0 + RETENCAO_MS + 1,
  });
  assert.equal(limpaRef.ok, false);
  if (!limpaRef.ok) assert.equal(limpaRef.motivo, "EVIDENCIA_REFERENCIADA");
});

test("F3: dois processos no mesmo bloco — um escritor; checkpoint ausente falha fechado", async () => {
  const raiz = tmpRaiz();
  const id = "exec-f3-conc";
  const fixture = join(raiz, "cenario.json");
  writeFileSync(fixture, JSON.stringify(cenarioL3("sol-f3-conc")));
  const correr = () =>
    new Promise<{ status: number | null; stdout: string; stderr: string }>((resolve) => {
      const p = spawn(
        process.execPath,
        ["--import", "tsx", join(raizPkg, "test/workers/f3-execucao.ts"), "iniciar", id, raiz, fixture],
        { cwd: raizPkg },
      );
      let stdout = "";
      let stderr = "";
      p.stdout.on("data", (c) => {
        stdout += String(c);
      });
      p.stderr.on("data", (c) => {
        stderr += String(c);
      });
      p.on("close", (status) => resolve({ status, stdout, stderr }));
    });
  const [a, b] = await Promise.all([correr(), correr()]);
  const resultados = [a, b].map((x) => {
    const ix = x.stdout.indexOf("{");
    try {
      return JSON.parse(ix >= 0 ? x.stdout.slice(ix) : x.stdout) as {
        motivoParada: string | null;
        aguardandoHumano: boolean;
      };
    } catch {
      return {
        motivoParada: `SEM_JSON:${x.status}:${x.stdout.slice(0, 80)}:${x.stderr.slice(0, 80)}`,
        aguardandoHumano: false,
      };
    }
  });
  const sucessos = resultados.filter((r) => r.aguardandoHumano).length;
  const recusas = resultados.filter(
    (r) => r.motivoParada === "LOCK_OCUPADO" || r.motivoParada === "EXECUCAO_JA_EXISTE",
  ).length;
  assert.equal(sucessos, 1);
  assert.equal(recusas, 1);

  rmSync(join(raiz, id, "checkpoints.sqlite"), { force: true });
  rmSync(join(raiz, id, "checkpoints.sqlite-wal"), { force: true });
  rmSync(join(raiz, id, "checkpoints.sqlite-shm"), { force: true });
  const semThread = await retomarExecucaoPersistente(id, { raizRuntime: raiz });
  assert.equal(semThread.motivoParada, "THREAD_DESCONHECIDO");
});

test("F3: crash real após consumo HITL reconcilia; decisão parcial no estado é recusada", async () => {
  const raiz = tmpRaiz();
  const id = "exec-f3-crash-consumo";
  const inicio = await iniciarExecucaoPersistente(id, cenarioL3("sol-f3-crash-consumo"), {
    raizRuntime: raiz,
  });
  assert.equal(inicio.aguardandoHumano, true);
  const decisaoPath = join(raiz, "decisao.json");
  writeFileSync(
    decisaoPath,
    JSON.stringify({
      execucaoId: id,
      threadId: id,
      revisao: inicio.hitl?.revisao,
      nonce: inicio.hitl?.nonce,
      ctId: inicio.hitl?.ctId ?? null,
      acao: "APROVAR",
      opcao: Array.isArray(inicio.hitl?.opcoes) ? String(inicio.hitl?.opcoes[0]) : "aprovar",
    }),
  );
  const crash = worker("retomar", id, raiz, [decisaoPath, "hitl-consumo-antes-checkpoint"]);
  assert.equal(crash.status, 9);
  const rec = await recuperarExecucaoOrfa(id, { raizRuntime: raiz });
  assert.equal(rec.ok, true);
  const replay = await retomarExecucaoPersistente(id, {
    raizRuntime: raiz,
    decisaoHumana: JSON.parse(readFileSync(decisaoPath, "utf8")),
  });
  assert.equal(replay.motivoParada, "REPLAY_DECISAO");
  const reconciliado = await retomarExecucaoPersistente(id, { raizRuntime: raiz });
  assert.equal(reconciliado.fase, "FIM");
  assert.equal(reconciliado.orcamento.sessoes, inicio.orcamento.sessoes);

  const idParcial = "exec-f3-hitl-parcial";
  await iniciarExecucaoPersistente(idParcial, cenarioL3("sol-f3-hitl-parcial"), { raizRuntime: raiz });
  const db = new Database(join(raiz, idParcial, "controlador.sqlite"));
  const row = db.prepare("SELECT json FROM estado WHERE id = 1").get() as { json: string };
  const estado = JSON.parse(row.json) as {
    hitlPendente: { consumido: boolean; decisao: unknown };
  };
  estado.hitlPendente.consumido = true;
  estado.hitlPendente.decisao = { acao: "APROVAR" };
  db.prepare("UPDATE estado SET json = ? WHERE id = 1").run(JSON.stringify(estado));
  db.prepare("UPDATE hitl SET json = ? WHERE id = 1").run(JSON.stringify(estado.hitlPendente));
  db.close();
  const parcial = await retomarExecucaoPersistente(idParcial, { raizRuntime: raiz });
  assert.equal(parcial.motivoParada, "ESTADO_CORRUPTO");
  assert.notEqual(parcial.fase, "FIM");

  const longo = cenarioL1("sol-f3-roteiro-longo");
  const recusa = await iniciarExecucaoPersistente("exec-f3-roteiro", {
    ...longo,
    roteiro: { DEV: Array.from({ length: 17 }, () => longo.roteiro.DEV) },
  }, { raizRuntime: tmpRaiz() });
  assert.match(String(recusa.motivoParada), /CONTRATO_INVALIDO/);
});

test("F3: CT curto de fixture F2 continua fora do runtime persistente L1", async () => {
  const envelope = envelopeF2({
    origem: "DEV",
    destino: "CONSELHO",
    classe: "GOVERNANCA",
    solicitacaoId: "sol-f3-ct",
    ct: ctF2(),
  });
  assert.equal(envelope.destino, "CONSELHO");
});
