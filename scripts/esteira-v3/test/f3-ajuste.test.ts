import test from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  readdirSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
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
import { LIMITE_ARMAZENAMENTO_BYTES, RETENCAO_MS } from "../src/persistencia/constantes.ts";
import { tamanhoDir } from "../src/persistencia/tamanho.ts";
import {
  ctEventoF2,
  envelopeF2,
  respostaMock,
  ticketComFaixa,
} from "./helpers.ts";

const raizPkg = join(dirname(fileURLToPath(import.meta.url)), "..");

function tmpRaiz(): string {
  return mkdtempSync(join(tmpdir(), "pef-f3a-"));
}

function cenarioL1(sol = "sol-f3a-l1") {
  const envelope = envelopeF2({ solicitacaoId: sol, correlacaoId: `corr-${sol}` });
  return {
    versao: 1 as const,
    envelope,
    ticketTexto: ticketComFaixa(),
    gatilho: { tipo: "DUVIDA" as const, duvida: {
      temaId: "ordem dos testes",
      nivel: "L1" as const,
      area: "nenhuma" as const,
      natureza: "REGRA" as const,
      texto: "Qual opção seguir neste ponto?",
      opcoes: ["manter regra vigente", "ajustar detalhe local"],
      requisito: { id: "01-C1", caminho: "docs/esteira/evolucao-est-v3/CONTRATO.md", linhas: [1, 20] as [number, number] },
    } },
    roteiro: {
      DEV: respostaMock(envelope, "PROPOSTA_L1_L2", {
        decisao: "ordem dos testes registrada no ticket ficticio",
      }),
    },
  };
}

function cenarioL3(sol = "sol-f3a-l3") {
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
      duvida: {
        temaId: "novo conceito",
        nivel: "L3" as const,
        area: "nenhuma" as const,
        natureza: "REGRA" as const,
        texto: "Qual opção seguir neste ponto?",
        opcoes: ["manter regra vigente", "ajustar detalhe local"],
        requisito: { id: "01-C1", caminho: "docs/esteira/evolucao-est-v3/CONTRATO.md", linhas: [1, 20] as [number, number] },
        impactoMaterial: true,
      },
    },
    roteiro: { DEV: respostaMock(envelope, "QUESTAO_L3") },
  };
}

function cenarioSemProgresso(sol: string) {
  const envelope = envelopeF2({
    solicitacaoId: sol,
    correlacaoId: `corr-${sol}`,
    classe: "TECNICA",
    destino: "DEV",
    origem: "DEV",
  });
  const falha = { checagem: "testes", status: "FAIL" as const, motivo: "mesmo sintoma" };
  return {
    versao: 1 as const,
    envelope,
    ticketTexto: ticketComFaixa(),
    gatilho: { tipo: "EVENTO" as const, evento: { tipo: "GATE", status: "FAIL" } },
    roteiro: { DEV: respostaMock(envelope, "IMPEDIMENTO_TECNICO") },
    falhas: [falha],
  };
}

function worker(acao: string, execucaoId: string, raiz: string, extraArgs: string[] = []) {
  return spawnSync(
    process.execPath,
    ["--import", "tsx", join(raizPkg, "test/workers/f3-execucao.ts"), acao, execucaoId, raiz, ...extraArgs],
    { encoding: "utf8", cwd: raizPkg },
  );
}

function lerHitl(raiz: string, id: string) {
  const db = new Database(join(raiz, id, "controlador.sqlite"), { readonly: true });
  const row = db.prepare("SELECT json FROM estado WHERE id = 1").get() as { json: string };
  const estado = JSON.parse(row.json) as {
    hitlPendente: {
      nonce: string;
      pergunta: string;
      revisao: string;
      ctId: string | null;
      opcoes: string[];
    } | null;
    orcamento: { sessoes: number };
    invocacoesMock: number;
  };
  db.close();
  return estado;
}

function decisaoDe(id: string, hitl: NonNullable<ReturnType<typeof lerHitl>["hitlPendente"]>) {
  return {
    execucaoId: id,
    threadId: id,
    revisao: hitl.revisao,
    nonce: hitl.nonce,
    ctId: hitl.ctId,
    acao: "APROVAR" as const,
    opcao: hitl.opcoes[0],
  };
}

test("F3-AJUSTE: crash HITL antes e depois do checkpoint de emissão preserva nonce e orçamento", async () => {
  const raiz = tmpRaiz();
  const idAntes = "exec-f3a-hitl-antes";
  const fixture = join(raiz, "l3.json");
  writeFileSync(fixture, JSON.stringify(cenarioL3("sol-f3a-hitl-antes")));
  const crashAntes = worker("iniciar", idAntes, raiz, [fixture, "hitl-emissao-antes-checkpoint"]);
  assert.equal(crashAntes.status, 9);
  const recAntes = await recuperarExecucaoOrfa(idAntes, { raizRuntime: raiz });
  assert.equal(recAntes.ok, true);
  const estadoAntes = lerHitl(raiz, idAntes);
  const nonceAntes = estadoAntes.hitlPendente?.nonce;
  const invocAntes = estadoAntes.invocacoesMock;
  assert.ok(nonceAntes);
  const retomadaAntes = await retomarExecucaoPersistente(idAntes, { raizRuntime: raiz });
  assert.equal(retomadaAntes.aguardandoHumano, true);
  assert.equal(retomadaAntes.hitl?.nonce, nonceAntes);
  assert.equal(retomadaAntes.orcamento.sessoes, estadoAntes.orcamento.sessoes);
  assert.equal(lerHitl(raiz, idAntes).invocacoesMock, invocAntes);

  const idDecisao = "exec-f3a-hitl-decisao";
  writeFileSync(fixture, JSON.stringify(cenarioL3("sol-f3a-hitl-decisao")));
  const crashDecisao = worker("iniciar", idDecisao, raiz, [fixture, "hitl-emissao-antes-checkpoint"]);
  assert.equal(crashDecisao.status, 9);
  const recDecisao = await recuperarExecucaoOrfa(idDecisao, { raizRuntime: raiz });
  assert.equal(recDecisao.ok, true);
  const estadoDecisao = lerHitl(raiz, idDecisao);
  assert.ok(estadoDecisao.hitlPendente);
  const nonceDecisao = estadoDecisao.hitlPendente.nonce;
  const fim = await retomarExecucaoPersistente(idDecisao, {
    raizRuntime: raiz,
    decisaoHumana: decisaoDe(idDecisao, estadoDecisao.hitlPendente),
  });
  assert.equal(fim.fase, "FIM");
  assert.equal(fim.hitl?.nonce, nonceDecisao);
  assert.equal(fim.orcamento.sessoes, estadoDecisao.orcamento.sessoes);

  const idDepois = "exec-f3a-hitl-depois";
  writeFileSync(fixture, JSON.stringify(cenarioL3("sol-f3a-hitl-depois")));
  const crashDepois = worker("iniciar", idDepois, raiz, [fixture, "hitl-emissao-depois-checkpoint"]);
  assert.equal(crashDepois.status, 9);
  const recDepois = await recuperarExecucaoOrfa(idDepois, { raizRuntime: raiz });
  assert.equal(recDepois.ok, true);
  const estadoDepois = lerHitl(raiz, idDepois);
  const nonceDepois = estadoDepois.hitlPendente?.nonce;
  const retomadaDepois = await retomarExecucaoPersistente(idDepois, { raizRuntime: raiz });
  assert.equal(retomadaDepois.aguardandoHumano, true);
  assert.equal(retomadaDepois.hitl?.nonce, nonceDepois);
  assert.equal(retomadaDepois.hitl?.pergunta, estadoDepois.hitlPendente?.pergunta);
});

test("F3-AJUSTE: adulteração de saldo, cursor e decisão parcial para sem novo efeito", async () => {
  const raiz = tmpRaiz();
  const id = "exec-f3a-adulterar";
  const inicio = await iniciarExecucaoPersistente(id, cenarioL1("sol-f3a-adulterar"), { raizRuntime: raiz });
  assert.equal(inicio.fase, "FIM");

  const idHitl = "exec-f3a-adulterar-hitl";
  await iniciarExecucaoPersistente(idHitl, cenarioL3("sol-f3a-adulterar-hitl"), { raizRuntime: raiz });
  const db = new Database(join(raiz, idHitl, "controlador.sqlite"));
  const row = db.prepare("SELECT json FROM estado WHERE id = 1").get() as { json: string };
  const estado = JSON.parse(row.json) as {
    orcamento: { sessoes: number; config: Record<string, unknown> };
    cursores: { DEV: number } | null;
    invocacoesMock: number;
  };
  const invocAntes = estado.invocacoesMock;
  estado.orcamento.sessoes = -3;
  db.prepare("UPDATE estado SET json = ? WHERE id = 1").run(JSON.stringify(estado));
  db.close();
  const saldo = await retomarExecucaoPersistente(idHitl, { raizRuntime: raiz });
  assert.equal(saldo.motivoParada, "ESTADO_CORRUPTO");
  assert.equal(lerHitl(raiz, idHitl).invocacoesMock, invocAntes);

  const idCfg = "exec-f3a-config";
  await iniciarExecucaoPersistente(idCfg, cenarioL3("sol-f3a-config"), { raizRuntime: raiz });
  const dbCfg = new Database(join(raiz, idCfg, "controlador.sqlite"));
  const rowCfg = dbCfg.prepare("SELECT json FROM estado WHERE id = 1").get() as { json: string };
  const estadoCfg = JSON.parse(rowCfg.json) as { orcamento: { config: Record<string, unknown> } };
  estadoCfg.orcamento.config.extra = 1;
  dbCfg.prepare("UPDATE estado SET json = ? WHERE id = 1").run(JSON.stringify(estadoCfg));
  dbCfg.close();
  const cfg = await retomarExecucaoPersistente(idCfg, { raizRuntime: raiz });
  assert.equal(cfg.motivoParada, "ESTADO_CORRUPTO");

  const idCur = "exec-f3a-cursor";
  await iniciarExecucaoPersistente(idCur, cenarioL3("sol-f3a-cursor"), { raizRuntime: raiz });
  const db2 = new Database(join(raiz, idCur, "controlador.sqlite"));
  const row2 = db2.prepare("SELECT json FROM estado WHERE id = 1").get() as { json: string };
  const estado2 = JSON.parse(row2.json) as {
    cursores: { DEV: number; CONSELHO: number; DIAGNOSTICO: number } | null;
  };
  estado2.cursores = { DEV: 99, CONSELHO: 0, DIAGNOSTICO: 0 };
  db2.prepare("UPDATE estado SET json = ? WHERE id = 1").run(JSON.stringify(estado2));
  db2.close();
  const cursor = await retomarExecucaoPersistente(idCur, { raizRuntime: raiz });
  assert.equal(cursor.motivoParada, "ESTADO_CORRUPTO");
});

test("F3-AJUSTE: crash após SEM_PROGRESSO preserva motivo, destino e contagem", async () => {
  const raiz = tmpRaiz();
  const controle = await iniciarExecucaoPersistente(
    "exec-f3a-sp-ctrl",
    cenarioSemProgresso("sol-f3a-sp-ctrl"),
    { raizRuntime: raiz },
  );
  assert.equal(controle.motivoParada, "SEM_PROGRESSO");
  assert.equal(controle.destinoParada, "OPERADOR");

  const id = "exec-f3a-sp-crash";
  const fixture = join(raiz, "sp.json");
  writeFileSync(fixture, JSON.stringify(cenarioSemProgresso("sol-f3a-sp-crash")));
  const crash = worker("iniciar", id, raiz, [fixture, "depois-efeito-2"]);
  assert.equal(crash.status, 9);
  const rec = await recuperarExecucaoOrfa(id, { raizRuntime: raiz });
  assert.equal(rec.ok, true);
  const retomada = await retomarExecucaoPersistente(id, { raizRuntime: raiz });
  assert.equal(retomada.motivoParada, "SEM_PROGRESSO");
  assert.equal(retomada.destinoParada, "OPERADOR");
  assert.equal(retomada.orcamento.sessoes, controle.orcamento.sessoes);
  assert.equal(retomada.invocacoesMock, controle.invocacoesMock);
});

test("F3-AJUSTE: limite de orçamento e contrato inválido não deixam reserva incerta nem limpeza falsa", async () => {
  const raiz = tmpRaiz();
  const agora0 = Date.now();
  const envelope = envelopeF2({ solicitacaoId: "sol-f3a-limite", correlacaoId: "corr-limite" });
  const limite = await iniciarExecucaoPersistente(
    "exec-f3a-limite",
    {
      versao: 1,
      envelope,
      ticketTexto: ticketComFaixa(),
      gatilho: { tipo: "EVENTO", evento: { tipo: "GATE", status: "FAIL" } },
      roteiro: { DEV: respostaMock(envelope, "IMPEDIMENTO_TECNICO") },
      falhas: [{ checagem: "testes", status: "FAIL", motivo: "limite ficticio" }],
      limites: { sessoesTicket: 1 },
    },
    { raizRuntime: raiz, agora: () => agora0 },
  );
  assert.equal(limite.motivoParada, "LIMITE_TICKET");
  const dbL = new Database(join(raiz, "exec-f3a-limite", "controlador.sqlite"), { readonly: true });
  const reservados = dbL.prepare("SELECT chave FROM passos WHERE status = 'RESERVADO'").all();
  const metaL = JSON.parse(
    (dbL.prepare("SELECT valor FROM meta WHERE chave = 'json'").get() as { valor: string }).valor,
  ) as { status: string };
  dbL.close();
  assert.equal(reservados.length, 0);
  assert.equal(metaL.status, "TERMINADA");

  const envelopeC = envelopeF2({ solicitacaoId: "sol-f3a-contrato", correlacaoId: "corr-contrato" });
  const contrato = await iniciarExecucaoPersistente(
    "exec-f3a-contrato",
    {
      ...cenarioL1("sol-f3a-contrato"),
      envelope: envelopeC,
      roteiro: { DEV: { resultado: "PROPOSTA_L1_L2" } },
    },
    { raizRuntime: raiz, agora: () => agora0 },
  );
  assert.ok(contrato.motivoParada);
  assert.notEqual(contrato.motivoParada, "EFEITO_INDETERMINADO");
  const dbC = new Database(join(raiz, "exec-f3a-contrato", "controlador.sqlite"), { readonly: true });
  const resC = dbC.prepare("SELECT chave FROM passos WHERE status = 'RESERVADO'").all();
  dbC.close();
  assert.equal(resC.length, 0);
});

test("F3-AJUSTE: dois recuperadores e escritor não removem geração nova; limpeza e início não ressuscitam id", async () => {
  const raiz = tmpRaiz();
  const id = "exec-f3a-lock-corrida";
  await iniciarExecucaoPersistente(id, cenarioL3("sol-f3a-lock-corrida"), { raizRuntime: raiz });
  writeFileSync(
    join(raiz, id, "lock"),
    JSON.stringify({
      execucaoId: id,
      pid: 999_999,
      host: hostname(),
      inicio: new Date().toISOString(),
      token: "geracao-orfa",
    }),
  );
  const go = join(raiz, "go-corrida");
  const correr = (acao: string) =>
    new Promise<{ status: number | null; stdout: string }>((resolve) => {
      const p = spawn(
        process.execPath,
        ["--import", "tsx", join(raizPkg, "test/workers/f3-execucao.ts"), acao, id, raiz, go],
        { cwd: raizPkg },
      );
      let stdout = "";
      p.stdout.on("data", (c) => {
        stdout += String(c);
      });
      p.on("close", (status) => resolve({ status, stdout }));
    });
  const pendentes = Promise.all([correr("recuperar"), correr("recuperar")]);
  const espera = new Int32Array(new SharedArrayBuffer(4));
  const limite = Date.now() + 8000;
  while (Date.now() < limite) {
    const prontos = existsSync(raiz)
      ? readdirSync(raiz).filter((n) => n.startsWith(`${id}.pronto-`))
      : [];
    if (prontos.length >= 2) break;
    Atomics.wait(espera, 0, 0, 20);
  }
  writeFileSync(go, "1");
  const [a, b] = await pendentes;
  assert.equal(JSON.parse(a.stdout).ok, true);
  assert.equal(JSON.parse(b.stdout).ok, true);
  const retomada = await retomarExecucaoPersistente(id, { raizRuntime: raiz });
  assert.equal(retomada.aguardandoHumano, true);
  writeFileSync(
    join(raiz, id, "lock"),
    JSON.stringify({
      execucaoId: id,
      pid: process.pid,
      host: hostname(),
      inicio: new Date().toISOString(),
      token: "geracao-nova",
    }),
  );
  const tarde = worker("recuperar", id, raiz);
  assert.equal(JSON.parse(tarde.stdout).ok, false);
  assert.equal(existsSync(join(raiz, id, "lock")), true);

  const idL = "exec-f3a-limpa-inicio";
  const agora0 = Date.now();
  await iniciarExecucaoPersistente(idL, cenarioL1("sol-f3a-limpa-inicio"), {
    raizRuntime: raiz,
    agora: () => agora0,
  });
  const limpa = worker("limpar", idL, raiz, [String(agora0 + RETENCAO_MS + 1), "limpeza-apos-tombstone"]);
  assert.equal(limpa.status, 9);
  const reabrir = await iniciarExecucaoPersistente(idL, cenarioL1("sol-f3a-limpa-inicio-2"), {
    raizRuntime: raiz,
  });
  assert.equal(reabrir.motivoParada, "EXECUCAO_EXPIRADA");
});

test("F3-AJUSTE: retenção recusa metadado inválido, link, quota e erro de medição", async () => {
  const raiz = tmpRaiz();
  const agora0 = Date.now();
  const idMeta = "exec-f3a-meta-invalida";
  await iniciarExecucaoPersistente(idMeta, cenarioL1("sol-f3a-meta"), {
    raizRuntime: raiz,
    agora: () => agora0,
  });
  const db = new Database(join(raiz, idMeta, "controlador.sqlite"));
  db.prepare("UPDATE meta SET valor = ? WHERE chave = 'json'").run(JSON.stringify({ status: "TERMINADA" }));
  db.close();
  const limpaMeta = await limparExecucaoElegivel(idMeta, {
    raizRuntime: raiz,
    agora: () => agora0 + RETENCAO_MS + 1,
  });
  assert.equal(limpaMeta.ok, false);
  assert.equal(existsSync(join(raiz, idMeta, "controlador.sqlite")), true);

  const idLink = "exec-f3a-link";
  await iniciarExecucaoPersistente(idLink, cenarioL1("sol-f3a-link"), {
    raizRuntime: raiz,
    agora: () => agora0,
  });
  const fora = mkdtempSync(join(tmpdir(), "pef-f3a-fora-"));
  writeFileSync(join(fora, "sentinela.txt"), "nao-apagar");
  try {
    symlinkSync(fora, join(raiz, idLink, "atalho"), "junction");
  } catch {
    symlinkSync(fora, join(raiz, idLink, "atalho"));
  }
  const medido = tamanhoDir(join(raiz, idLink));
  assert.equal(medido.ok, false);
  if (!medido.ok) assert.equal(medido.motivo, "CAMINHO_LINK");
  const limpaLink = await limparExecucaoElegivel(idLink, {
    raizRuntime: raiz,
    agora: () => agora0 + RETENCAO_MS + 1,
  });
  assert.equal(limpaLink.ok, false);
  assert.equal(existsSync(join(fora, "sentinela.txt")), true);

  const idQuota = "exec-f3a-quota";
  const raizQuota = tmpRaiz();
  await iniciarExecucaoPersistente(idQuota, cenarioL3("sol-f3a-quota"), { raizRuntime: raizQuota });
  writeFileSync(join(raizQuota, idQuota, "enchimento.bin"), Buffer.alloc(LIMITE_ARMAZENAMENTO_BYTES + 1));
  const quota = await retomarExecucaoPersistente(idQuota, { raizRuntime: raizQuota });
  assert.equal(quota.motivoParada, "LIMITE_ARMAZENAMENTO");

  const arquivo = join(raiz, "nao-e-dir.txt");
  writeFileSync(arquivo, "x");
  const medicao = tamanhoDir(arquivo);
  assert.equal(medicao.ok, false);
  if (!medicao.ok) assert.equal(medicao.motivo, "MEDICAO_ARMAZENAMENTO");

  const raizProibida = await iniciarExecucaoPersistente("exec-f3a-raiz", cenarioL1("sol-f3a-raiz"), {
    raizRuntime: raizPkg,
  });
  assert.equal(raizProibida.motivoParada, "RAIZ_NAO_PERMITIDA");

  const cli = spawnSync(
    process.execPath,
    ["--import", "tsx", join(raizPkg, "src/cli/persistente.ts"), "--retomar", "--execucao", "exec-x", "--raiz", raiz],
    { encoding: "utf8", cwd: raizPkg },
  );
  assert.equal(cli.status, 1);
  assert.match(`${cli.stdout}${cli.stderr}`, /ISOLAMENTO_INDISPONIVEL/);
});

function cenarioCt(sol: string) {
  const envelope = envelopeF2({
    origem: "DEV",
    destino: "CONSELHO",
    classe: "GOVERNANCA",
    solicitacaoId: sol,
    correlacaoId: `corr-${sol}`,
    ct: ctEventoF2(),
  });
  return {
    versao: 1 as const,
    envelope,
    ticketTexto: ticketComFaixa(),
    gatilho: {
      tipo: "EVENTO" as const,
      evento: { tipo: "GOVERNANCA", nivel: "L2", fontesVerificadas: true, conflitoMaterial: false },
    },
    roteiro: {
      CONSELHO: respostaMock(envelope, "PROPOSTA_L1_L2"),
      DEV: respostaMock(envelope, "PROPOSTA_L1_L2", { decisao: "ct ficticio registrado" }),
    },
  };
}

test("F3-AJUSTE: CT persistente não reconta após crash e restart do mesmo passo", async () => {
  const raiz = tmpRaiz();
  const controle = await iniciarExecucaoPersistente("exec-f3a-ct-ctrl", cenarioCt("sol-f3a-ct-ctrl"), {
    raizRuntime: raiz,
  });
  assert.equal(controle.fase, "FIM");
  assert.equal(controle.orcamento.ct["01-esqueleto"], 1);

  const id = "exec-f3a-ct";
  const fixture = join(raiz, "ct.json");
  writeFileSync(fixture, JSON.stringify(cenarioCt("sol-f3a-ct")));
  const crash = worker("iniciar", id, raiz, [fixture, "depois-ct"]);
  assert.equal(crash.status, 9);
  const rec = await recuperarExecucaoOrfa(id, { raizRuntime: raiz });
  assert.equal(rec.ok, true);
  const dbAntes = new Database(join(raiz, id, "controlador.sqlite"), { readonly: true });
  const rowAntes = dbAntes.prepare("SELECT json FROM estado WHERE id = 1").get() as { json: string };
  const antes = JSON.parse(rowAntes.json) as {
    orcamento: { porTicket: Record<string, { ct: number }> };
    ctsRegistrados: string[];
  };
  dbAntes.close();
  assert.equal(antes.orcamento.porTicket["01-esqueleto"]?.ct, 1);
  assert.equal(antes.ctsRegistrados.length, 1);

  const retomada = await retomarExecucaoPersistente(id, { raizRuntime: raiz });
  assert.equal(retomada.fase, "FIM");
  assert.equal(retomada.orcamento.ct["01-esqueleto"], 1);
  const db = new Database(join(raiz, id, "controlador.sqlite"), { readonly: true });
  const row = db.prepare("SELECT json FROM estado WHERE id = 1").get() as { json: string };
  const estado = JSON.parse(row.json) as { orcamento: { porTicket: Record<string, { ct: number }> }; ctsRegistrados: string[] };
  db.close();
  assert.equal(estado.orcamento.porTicket["01-esqueleto"]?.ct, 1);
  assert.equal(estado.ctsRegistrados.length, 1);
});

test("F3-AJUSTE: crash após POS preserva reemissão e não invoca DEV extra", async () => {
  const raiz = tmpRaiz();
  const controle = await iniciarExecucaoPersistente(
    "exec-f3a-pos-ctrl",
    cenarioSemProgresso("sol-f3a-pos-ctrl"),
    { raizRuntime: raiz },
  );
  assert.equal(controle.motivoParada, "SEM_PROGRESSO");

  const id = "exec-f3a-pos-crash";
  const fixture = join(raiz, "pos.json");
  writeFileSync(fixture, JSON.stringify(cenarioSemProgresso("sol-f3a-pos-crash")));
  const crash = worker("iniciar", id, raiz, [fixture, "depois-pos"]);
  assert.equal(crash.status, 9);
  const rec = await recuperarExecucaoOrfa(id, { raizRuntime: raiz });
  assert.equal(rec.ok, true);
  const retomada = await retomarExecucaoPersistente(id, { raizRuntime: raiz });
  assert.equal(retomada.motivoParada, "SEM_PROGRESSO");
  assert.equal(retomada.destinoParada, "OPERADOR");
  assert.equal(retomada.orcamento.sessoes, controle.orcamento.sessoes);
  assert.equal(retomada.invocacoesMock, controle.invocacoesMock);
});

test("F3-AJUSTE: crash após VERIFICACAO FAIL não reaplica evidência nem troca a parada", async () => {
  const raiz = tmpRaiz();
  const envelopeCtrl = envelopeF2({ solicitacaoId: "sol-f3a-ver-ctrl", correlacaoId: "corr-f3a-ver-ctrl" });
  const cenarioVer = (envelope: ReturnType<typeof envelopeF2>) => ({
    versao: 1 as const,
    envelope,
    ticketTexto: ticketComFaixa(),
    gatilho: { tipo: "EVENTO" as const, evento: { tipo: "GATE", status: "PASS" } },
    roteiro: {
      DEV: [
        respostaMock(envelope, "CANDIDATO_TECNICO"),
        respostaMock(envelope, "CANDIDATO_TECNICO"),
      ],
    },
    verificador: {
      status: "FAIL" as const,
      independente: true,
      falhas: [{ checagem: "testes", status: "FAIL" as const, motivo: "assert ficticio" }],
    },
    falhas: [{ checagem: "testes", status: "FAIL" as const, motivo: "assert ficticio" }],
  });
  const controle = await iniciarExecucaoPersistente("exec-f3a-ver-ctrl", cenarioVer(envelopeCtrl), {
    raizRuntime: raiz,
  });
  assert.equal(controle.motivoParada, "SEM_PROGRESSO");

  const envelope = envelopeF2({ solicitacaoId: "sol-f3a-ver-crash", correlacaoId: "corr-f3a-ver-crash" });
  const id = "exec-f3a-ver-crash";
  const fixture = join(raiz, "ver.json");
  writeFileSync(fixture, JSON.stringify(cenarioVer(envelope)));
  const crash = worker("iniciar", id, raiz, [fixture, "depois-verificacao"]);
  assert.equal(crash.status, 9);
  const rec = await recuperarExecucaoOrfa(id, { raizRuntime: raiz });
  assert.equal(rec.ok, true);
  const retomada = await retomarExecucaoPersistente(id, { raizRuntime: raiz });
  assert.equal(retomada.motivoParada, controle.motivoParada);
  assert.equal(retomada.destinoParada, controle.destinoParada);
  assert.equal(retomada.orcamento.sessoes, controle.orcamento.sessoes);
  assert.equal(retomada.invocacoesMock, controle.invocacoesMock);
});

test("F3-AJUSTE: causas zeradas com pendentes e meta sem incidente falham fechado; limpeza concorrente não apaga fora", async () => {
  const raiz = tmpRaiz();
  const agora0 = Date.now();
  const idCausa = "exec-f3a-causa";
  const fixtureCausa = join(raiz, "causa.json");
  writeFileSync(fixtureCausa, JSON.stringify(cenarioSemProgresso("sol-f3a-causa")));
  const crashCausa = worker("iniciar", idCausa, raiz, [fixtureCausa, "depois-efeito-2"]);
  assert.equal(crashCausa.status, 9);
  const recCausa = await recuperarExecucaoOrfa(idCausa, { raizRuntime: raiz });
  assert.equal(recCausa.ok, true);
  const db = new Database(join(raiz, idCausa, "controlador.sqlite"));
  const row = db.prepare("SELECT json FROM estado WHERE id = 1").get() as { json: string };
  const estado = JSON.parse(row.json) as {
    invocacoesMock: number;
    orcamento: {
      sessoes: number;
      causas: Record<string, number>;
      porTicket: Record<string, { sessoes: number; pendentes: string[] }>;
    };
  };
  const invocCausa = estado.invocacoesMock;
  assert.ok(estado.orcamento.sessoes >= 2);
  assert.ok(Object.values(estado.orcamento.porTicket).some((t) => t.pendentes.length > 0));
  estado.orcamento.causas = {};
  db.prepare("UPDATE estado SET json = ? WHERE id = 1").run(JSON.stringify(estado));
  db.close();
  const causa = await retomarExecucaoPersistente(idCausa, { raizRuntime: raiz });
  assert.equal(causa.motivoParada, "ESTADO_CORRUPTO");
  assert.equal(lerHitl(raiz, idCausa).invocacoesMock, invocCausa);

  const idMeta = "exec-f3a-meta-incidente";
  await iniciarExecucaoPersistente(idMeta, cenarioL1("sol-f3a-meta-incidente"), {
    raizRuntime: raiz,
    agora: () => agora0,
  });
  const dbM = new Database(join(raiz, idMeta, "controlador.sqlite"));
  const meta = JSON.parse(
    (dbM.prepare("SELECT valor FROM meta WHERE chave = 'json'").get() as { valor: string }).valor,
  ) as Record<string, unknown>;
  delete meta.referenciaIncidente;
  dbM.prepare("UPDATE meta SET valor = ? WHERE chave = 'json'").run(JSON.stringify(meta));
  dbM.close();
  const limpaMeta = await limparExecucaoElegivel(idMeta, {
    raizRuntime: raiz,
    agora: () => agora0 + RETENCAO_MS + 1,
  });
  assert.equal(limpaMeta.ok, false);
  assert.equal(existsSync(join(raiz, idMeta, "controlador.sqlite")), true);

  const idL = "exec-f3a-limpa-corrida";
  await iniciarExecucaoPersistente(idL, cenarioL1("sol-f3a-limpa-corrida"), {
    raizRuntime: raiz,
    agora: () => agora0,
  });
  const correrLimpa = () =>
    new Promise<{ status: number | null; stdout: string }>((resolve) => {
      const p = spawn(
        process.execPath,
        [
          "--import",
          "tsx",
          join(raizPkg, "test/workers/f3-execucao.ts"),
          "limpar",
          idL,
          raiz,
          String(agora0 + RETENCAO_MS + 1),
        ],
        { cwd: raizPkg },
      );
      let stdout = "";
      p.stdout.on("data", (c) => {
        stdout += String(c);
      });
      p.on("close", (status) => resolve({ status, stdout }));
    });
  const [a, b] = await Promise.all([correrLimpa(), correrLimpa()]);
  const okCount = [a, b].filter((x) => {
    try {
      return JSON.parse(x.stdout).ok === true;
    } catch {
      return false;
    }
  }).length;
  assert.equal(okCount, 1);
  const reabrir = await iniciarExecucaoPersistente(idL, cenarioL1("sol-f3a-limpa-corrida-2"), {
    raizRuntime: raiz,
  });
  assert.equal(reabrir.motivoParada, "EXECUCAO_EXPIRADA");
});

test("F3-AJUSTE: meta TERMINADA sem checkpoint fim e CLI acima de D13 falham fechado", async () => {
  const raiz = tmpRaiz();
  const idHitl = "exec-f3a-meta-fim";
  await iniciarExecucaoPersistente(idHitl, cenarioL3("sol-f3a-meta-fim"), { raizRuntime: raiz });
  const db = new Database(join(raiz, idHitl, "controlador.sqlite"));
  const meta = JSON.parse(
    (db.prepare("SELECT valor FROM meta WHERE chave = 'json'").get() as { valor: string }).valor,
  ) as { status: string; terminoEm: number | null };
  meta.status = "TERMINADA";
  meta.terminoEm = Date.now();
  db.prepare("UPDATE meta SET valor = ? WHERE chave = 'json'").run(JSON.stringify(meta));
  db.close();
  const cruzado = await retomarExecucaoPersistente(idHitl, { raizRuntime: raiz });
  assert.equal(cruzado.motivoParada, "ESTADO_CORRUPTO");
  assert.ok(lerHitl(raiz, idHitl).hitlPendente?.nonce);

  const idFim = "exec-f3a-retoma-fim";
  const fim = await iniciarExecucaoPersistente(idFim, cenarioL1("sol-f3a-retoma-fim"), { raizRuntime: raiz });
  assert.equal(fim.fase, "FIM");
  const deNovo = await retomarExecucaoPersistente(idFim, { raizRuntime: raiz });
  assert.equal(deNovo.motivoParada, "EXECUCAO_TERMINADA");

  const grandeDecisao = join(raiz, "decisao-grande.json");
  writeFileSync(grandeDecisao, `${"x".repeat(64 * 1024 + 1)}`);
  const cliDecisao = spawnSync(
    process.execPath,
    [
      "--import",
      "tsx",
      join(raizPkg, "src/cli/persistente.ts"),
      "--retomar",
      "--execucao",
      "exec-f3a-d13",
      "--decisao",
      grandeDecisao,
    ],
    { encoding: "utf8", cwd: raizPkg },
  );
  assert.equal(cliDecisao.status, 1);
  assert.match(`${cliDecisao.stdout}${cliDecisao.stderr}`, /ISOLAMENTO_INDISPONIVEL/);

  const grandeFixture = join(raiz, "fixture-grande.json");
  writeFileSync(grandeFixture, `${"y".repeat(256 * 1024 + 1)}`);
  const cliFixture = spawnSync(
    process.execPath,
    [
      "--import",
      "tsx",
      join(raizPkg, "src/cli/persistente.ts"),
      "--iniciar",
      "--execucao",
      "exec-f3a-d13-fix",
      "--fixture",
      grandeFixture,
    ],
    { encoding: "utf8", cwd: raizPkg },
  );
  assert.equal(cliFixture.status, 1);
  assert.match(`${cliFixture.stdout}${cliFixture.stderr}`, /ISOLAMENTO_INDISPONIVEL/);
});
