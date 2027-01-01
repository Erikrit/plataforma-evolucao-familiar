import test from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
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
  envelopeF2,
  respostaMock,
  ticketComFaixa,
} from "./helpers.ts";

const raizPkg = join(dirname(fileURLToPath(import.meta.url)), "..");

function tmpRaiz(): string {
  return mkdtempSync(join(tmpdir(), "pef-f3x-"));
}

function cenarioPosHitl(
  sol: string,
  resultado: "QUESTAO_L3" | "ACEITE_PENDENTE",
) {
  const envelope = envelopeF2({ solicitacaoId: sol, correlacaoId: `corr-${sol}` });
  return {
    versao: 1 as const,
    envelope,
    ticketTexto: ticketComFaixa(),
    gatilho: {
      tipo: "DUVIDA" as const,
      duvida: {
        temaId: "ordem dos testes",
        nivel: "L1" as const,
        area: "nenhuma" as const,
        natureza: "REGRA" as const,
        texto: "Qual opção seguir neste ponto?",
        opcoes: ["manter regra vigente", "ajustar detalhe local"],
        requisito: {
          id: "01-C1",
          caminho: "docs/esteira/evolucao-est-v3/CONTRATO.md",
          linhas: [1, 20] as [number, number],
        },
      },
    },
    roteiro: { DEV: respostaMock(envelope, resultado) },
  };
}

function cenarioL1(sol: string) {
  const envelope = envelopeF2({ solicitacaoId: sol, correlacaoId: `corr-${sol}` });
  return {
    versao: 1 as const,
    envelope,
    ticketTexto: ticketComFaixa(),
    gatilho: {
      tipo: "DUVIDA" as const,
      duvida: {
        temaId: "ordem dos testes",
        nivel: "L1" as const,
        area: "nenhuma" as const,
        natureza: "REGRA" as const,
        texto: "Qual opção seguir neste ponto?",
        opcoes: ["manter regra vigente", "ajustar detalhe local"],
        requisito: {
          id: "01-C1",
          caminho: "docs/esteira/evolucao-est-v3/CONTRATO.md",
          linhas: [1, 20] as [number, number],
        },
      },
    },
    roteiro: {
      DEV: respostaMock(envelope, "PROPOSTA_L1_L2", {
        decisao: "ordem dos testes registrada no ticket ficticio",
      }),
    },
  };
}

function cenarioL3Classificar(sol: string) {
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
        requisito: {
          id: "01-C1",
          caminho: "docs/esteira/evolucao-est-v3/CONTRATO.md",
          linhas: [1, 20] as [number, number],
        },
        impactoMaterial: true,
      },
    },
    roteiro: { DEV: respostaMock(envelope, "QUESTAO_L3") },
  };
}

function worker(acao: string, execucaoId: string, raiz: string, extraArgs: string[] = []) {
  return spawnSync(
    process.execPath,
    ["--import", "tsx", join(raizPkg, "test/workers/f3-execucao.ts"), acao, execucaoId, raiz, ...extraArgs],
    { encoding: "utf8", cwd: raizPkg },
  );
}

function lerControlador(raiz: string, id: string) {
  const db = new Database(join(raiz, id, "controlador.sqlite"), { readonly: true });
  const row = db.prepare("SELECT json FROM estado WHERE id = 1").get() as { json: string };
  const estado = JSON.parse(row.json) as {
    hitlPendente: {
      nonce: string;
      pergunta: string;
      revisao: string;
      ctId: string | null;
      opcoes: string[];
      consumido: boolean;
    } | null;
    orcamento: { sessoes: number };
    invocacoesMock: number;
  };
  const passos = db.prepare("SELECT chave, status FROM passos").all() as Array<{
    chave: string;
    status: string;
  }>;
  const meta = JSON.parse(
    (db.prepare("SELECT valor FROM meta WHERE chave = 'json'").get() as { valor: string }).valor,
  ) as { status: string; terminoEm: number | null };
  db.close();
  return { estado, passos, meta };
}

function temTombstone(raiz: string, id: string): boolean {
  const caminho = join(raiz, "tombstones.sqlite");
  if (!existsSync(caminho)) return false;
  const db = new Database(caminho, { readonly: true });
  const row = db.prepare("SELECT execucao_id FROM tombstone WHERE execucao_id = ?").get(id);
  db.close();
  return Boolean(row);
}

function decisaoDe(
  id: string,
  hitl: NonNullable<ReturnType<typeof lerControlador>["estado"]["hitlPendente"]>,
  acao: "APROVAR" | "RECUSAR",
) {
  return {
    execucaoId: id,
    threadId: id,
    revisao: hitl.revisao,
    nonce: hitl.nonce,
    ctId: hitl.ctId,
    acao,
    ...(acao === "APROVAR" ? { opcao: hitl.opcoes[0] } : {}),
  };
}

test("F3-EXCECAO: controle DEV→POS HITL chega a AGUARDANDO_HUMANO com POS confirmado", async () => {
  const raiz = tmpRaiz();
  const id = "exec-f3x-pos-ctrl";
  const inicio = await iniciarExecucaoPersistente(id, cenarioPosHitl("sol-f3x-pos-ctrl", "QUESTAO_L3"), {
    raizRuntime: raiz,
  });
  assert.equal(inicio.aguardandoHumano, true);
  assert.equal(inicio.fase, "AGUARDANDO_HUMANO");
  assert.ok(inicio.hitl?.nonce);
  const lido = lerControlador(raiz, id);
  assert.equal(lido.estado.invocacoesMock, 1);
  assert.equal(lido.passos.some((p) => p.chave.startsWith("POS::") && p.status === "RESERVADO"), false);
  assert.equal(lido.passos.some((p) => p.chave.startsWith("POS::") && p.status === "CONFIRMADO"), true);
});

test("F3-EXCECAO: crash DEV→POS após emissão HITL reconcilia nonce, pergunta e orçamento", async () => {
  const raiz = tmpRaiz();
  const controle = await iniciarExecucaoPersistente(
    "exec-f3x-pos-ctrl-cmp",
    cenarioPosHitl("sol-f3x-pos-ctrl-cmp", "QUESTAO_L3"),
    { raizRuntime: raiz },
  );
  assert.equal(controle.aguardandoHumano, true);

  const id = "exec-f3x-pos-crash";
  const fixture = join(raiz, "pos-hitl.json");
  writeFileSync(fixture, JSON.stringify(cenarioPosHitl("sol-f3x-pos-crash", "QUESTAO_L3")));
  const crash = worker("iniciar", id, raiz, [fixture, "hitl-emissao-antes-checkpoint"]);
  assert.equal(crash.status, 9);
  const rec = await recuperarExecucaoOrfa(id, { raizRuntime: raiz });
  assert.equal(rec.ok, true);

  const antes = lerControlador(raiz, id);
  assert.ok(antes.estado.hitlPendente?.nonce);
  assert.equal(antes.passos.some((p) => p.chave.startsWith("POS::") && p.status === "RESERVADO"), true);
  const nonce = antes.estado.hitlPendente.nonce;
  const pergunta = antes.estado.hitlPendente.pergunta;
  const sessoes = antes.estado.orcamento.sessoes;
  const invoc = antes.estado.invocacoesMock;

  const retomada = await retomarExecucaoPersistente(id, { raizRuntime: raiz });
  assert.equal(retomada.motivoParada === "EFEITO_INDETERMINADO", false);
  assert.equal(retomada.aguardandoHumano, true);
  assert.equal(retomada.hitl?.nonce, nonce);
  assert.equal(retomada.hitl?.pergunta, pergunta);
  assert.deepEqual(retomada.hitl?.opcoes, antes.estado.hitlPendente.opcoes);
  assert.equal(retomada.orcamento.sessoes, sessoes);
  assert.equal(retomada.orcamento.sessoes, controle.orcamento.sessoes);
  assert.equal(lerControlador(raiz, id).estado.invocacoesMock, invoc);
  assert.equal(lerControlador(raiz, id).estado.invocacoesMock, controle.invocacoesMock);
  const depois = lerControlador(raiz, id);
  assert.equal(depois.passos.some((p) => p.status === "RESERVADO"), false);
  assert.equal(depois.passos.some((p) => p.chave.startsWith("POS::") && p.status === "CONFIRMADO"), true);
  assert.equal(depois.estado.hitlPendente?.nonce, nonce);
});

test("F3-EXCECAO: após crash POS HITL, aprovação, recusa e replay seguem o controle", async () => {
  const raiz = tmpRaiz();
  const fixture = join(raiz, "pos-decisao.json");

  const idAprovar = "exec-f3x-pos-aprovar";
  writeFileSync(fixture, JSON.stringify(cenarioPosHitl("sol-f3x-pos-aprovar", "QUESTAO_L3")));
  assert.equal(worker("iniciar", idAprovar, raiz, [fixture, "hitl-emissao-antes-checkpoint"]).status, 9);
  assert.equal((await recuperarExecucaoOrfa(idAprovar, { raizRuntime: raiz })).ok, true);
  const hitlAprovar = lerControlador(raiz, idAprovar).estado.hitlPendente;
  assert.ok(hitlAprovar);
  const sessoesAprovar = lerControlador(raiz, idAprovar).estado.orcamento.sessoes;
  const fim = await retomarExecucaoPersistente(idAprovar, {
    raizRuntime: raiz,
    decisaoHumana: decisaoDe(idAprovar, hitlAprovar, "APROVAR"),
  });
  assert.equal(fim.fase, "FIM");
  assert.equal(fim.hitl?.nonce, hitlAprovar.nonce);
  assert.equal(fim.orcamento.sessoes, sessoesAprovar);
  const replay = await retomarExecucaoPersistente(idAprovar, {
    raizRuntime: raiz,
    decisaoHumana: decisaoDe(idAprovar, hitlAprovar, "APROVAR"),
  });
  assert.equal(replay.motivoParada, "EXECUCAO_TERMINADA");
  assert.equal(lerControlador(raiz, idAprovar).estado.orcamento.sessoes, sessoesAprovar);

  const idRecusar = "exec-f3x-pos-recusar";
  writeFileSync(fixture, JSON.stringify(cenarioPosHitl("sol-f3x-pos-recusar", "QUESTAO_L3")));
  assert.equal(worker("iniciar", idRecusar, raiz, [fixture, "hitl-emissao-antes-checkpoint"]).status, 9);
  assert.equal((await recuperarExecucaoOrfa(idRecusar, { raizRuntime: raiz })).ok, true);
  const hitlRecusar = lerControlador(raiz, idRecusar).estado.hitlPendente;
  assert.ok(hitlRecusar);
  const recusa = await retomarExecucaoPersistente(idRecusar, {
    raizRuntime: raiz,
    decisaoHumana: decisaoDe(idRecusar, hitlRecusar, "RECUSAR"),
  });
  assert.equal(recusa.motivoParada, "RECUSA_HUMANA");
  assert.equal(recusa.hitl?.nonce, hitlRecusar.nonce);
});

test("F3-EXCECAO: ACEITE_PENDENTE no POS após crash de emissão preserva HITL", async () => {
  const raiz = tmpRaiz();
  const controle = await iniciarExecucaoPersistente(
    "exec-f3x-aceite-ctrl",
    cenarioPosHitl("sol-f3x-aceite-ctrl", "ACEITE_PENDENTE"),
    { raizRuntime: raiz },
  );
  assert.equal(controle.aguardandoHumano, true);

  const id = "exec-f3x-aceite-crash";
  const fixture = join(raiz, "aceite.json");
  writeFileSync(fixture, JSON.stringify(cenarioPosHitl("sol-f3x-aceite-crash", "ACEITE_PENDENTE")));
  assert.equal(worker("iniciar", id, raiz, [fixture, "hitl-emissao-antes-checkpoint"]).status, 9);
  assert.equal((await recuperarExecucaoOrfa(id, { raizRuntime: raiz })).ok, true);
  const antes = lerControlador(raiz, id);
  assert.ok(antes.estado.hitlPendente?.nonce);
  const retomada = await retomarExecucaoPersistente(id, { raizRuntime: raiz });
  assert.equal(retomada.aguardandoHumano, true);
  assert.equal(retomada.hitl?.nonce, antes.estado.hitlPendente.nonce);
  assert.equal(retomada.orcamento.sessoes, antes.estado.orcamento.sessoes);
  assert.equal(lerControlador(raiz, id).estado.invocacoesMock, antes.estado.invocacoesMock);
  assert.equal(retomada.orcamento.sessoes, controle.orcamento.sessoes);
});

test("F3-EXCECAO: POS RESERVADO sem HITL correlacionado continua EFEITO_INDETERMINADO", async () => {
  const raiz = tmpRaiz();
  const id = "exec-f3x-pos-divergente";
  const fixture = join(raiz, "div.json");
  writeFileSync(fixture, JSON.stringify(cenarioPosHitl("sol-f3x-pos-divergente", "QUESTAO_L3")));
  assert.equal(worker("iniciar", id, raiz, [fixture, "hitl-emissao-antes-checkpoint"]).status, 9);
  assert.equal((await recuperarExecucaoOrfa(id, { raizRuntime: raiz })).ok, true);
  const db = new Database(join(raiz, id, "controlador.sqlite"));
  db.prepare("DELETE FROM hitl").run();
  const row = db.prepare("SELECT json FROM estado WHERE id = 1").get() as { json: string };
  const estado = JSON.parse(row.json) as { hitlPendente: unknown; invocacoesMock: number };
  const invoc = estado.invocacoesMock;
  estado.hitlPendente = null;
  db.prepare("UPDATE estado SET json = ? WHERE id = 1").run(JSON.stringify(estado));
  db.close();
  const retomada = await retomarExecucaoPersistente(id, { raizRuntime: raiz });
  assert.equal(retomada.ok, false);
  assert.notEqual(retomada.aguardandoHumano, true);
  assert.ok(
    retomada.motivoParada === "EFEITO_INDETERMINADO" || retomada.motivoParada === "ESTADO_CORRUPTO",
  );
  assert.equal(lerControlador(raiz, id).estado.invocacoesMock, invoc);
});

test("F3-EXCECAO: reserva DEV genérica após crash continua indeterminada", async () => {
  const raiz = tmpRaiz();
  const id = "exec-f3x-dev-reserva";
  const fixture = join(raiz, "dev.json");
  writeFileSync(fixture, JSON.stringify(cenarioL1("sol-f3x-dev-reserva")));
  assert.equal(worker("iniciar", id, raiz, [fixture, "depois-reserva"]).status, 9);
  assert.equal((await recuperarExecucaoOrfa(id, { raizRuntime: raiz })).ok, true);
  const retomada = await retomarExecucaoPersistente(id, { raizRuntime: raiz });
  assert.equal(retomada.motivoParada, "EFEITO_INDETERMINADO");
});

test("F3-EXCECAO: limpeza recusa meta TERMINADA forjada com HITL pendente e permite retomar", async () => {
  const raiz = tmpRaiz();
  const agora0 = Date.now();
  const id = "exec-f3x-limpa-hitl";
  await iniciarExecucaoPersistente(id, cenarioL3Classificar("sol-f3x-limpa-hitl"), {
    raizRuntime: raiz,
    agora: () => agora0,
  });
  const db = new Database(join(raiz, id, "controlador.sqlite"));
  const meta = JSON.parse(
    (db.prepare("SELECT valor FROM meta WHERE chave = 'json'").get() as { valor: string }).valor,
  ) as Record<string, unknown>;
  const metaOriginal = { ...meta };
  meta.status = "TERMINADA";
  meta.terminoEm = agora0 - RETENCAO_MS - 1;
  db.prepare("UPDATE meta SET valor = ? WHERE chave = 'json'").run(JSON.stringify(meta));
  db.close();

  const limpa = await limparExecucaoElegivel(id, {
    raizRuntime: raiz,
    agora: () => agora0 + RETENCAO_MS + 1,
  });
  assert.equal(limpa.ok, false);
  assert.equal(existsSync(join(raiz, id, "controlador.sqlite")), true);
  assert.equal(temTombstone(raiz, id), false);

  const db2 = new Database(join(raiz, id, "controlador.sqlite"));
  db2.prepare("UPDATE meta SET valor = ? WHERE chave = 'json'").run(JSON.stringify(metaOriginal));
  db2.close();
  const retomada = await retomarExecucaoPersistente(id, { raizRuntime: raiz });
  assert.equal(retomada.aguardandoHumano, true);
  assert.ok(retomada.hitl?.nonce);
});

test("F3-EXCECAO: limpeza recusa checkpoint ausente, corrompido ou não terminal", async () => {
  const raiz = tmpRaiz();
  const agora0 = Date.now();

  const idAusente = "exec-f3x-ckpt-ausente";
  await iniciarExecucaoPersistente(idAusente, cenarioL1("sol-f3x-ckpt-ausente"), {
    raizRuntime: raiz,
    agora: () => agora0,
  });
  rmSync(join(raiz, idAusente, "checkpoints.sqlite"), { force: true });
  rmSync(join(raiz, idAusente, "checkpoints.sqlite-wal"), { force: true });
  rmSync(join(raiz, idAusente, "checkpoints.sqlite-shm"), { force: true });
  const ausente = await limparExecucaoElegivel(idAusente, {
    raizRuntime: raiz,
    agora: () => agora0 + RETENCAO_MS + 1,
  });
  assert.equal(ausente.ok, false);
  assert.equal(existsSync(join(raiz, idAusente, "controlador.sqlite")), true);
  assert.equal(temTombstone(raiz, idAusente), false);

  const idCorrupto = "exec-f3x-ckpt-corrupto";
  await iniciarExecucaoPersistente(idCorrupto, cenarioL1("sol-f3x-ckpt-corrupto"), {
    raizRuntime: raiz,
    agora: () => agora0,
  });
  writeFileSync(join(raiz, idCorrupto, "checkpoints.sqlite"), "nao-e-sqlite");
  const corrupto = await limparExecucaoElegivel(idCorrupto, {
    raizRuntime: raiz,
    agora: () => agora0 + RETENCAO_MS + 1,
  });
  assert.equal(corrupto.ok, false);
  assert.equal(existsSync(join(raiz, idCorrupto, "controlador.sqlite")), true);
  assert.equal(temTombstone(raiz, idCorrupto), false);

  const idNaoTerm = "exec-f3x-ckpt-nao-term";
  await iniciarExecucaoPersistente(idNaoTerm, cenarioPosHitl("sol-f3x-ckpt-nao-term", "QUESTAO_L3"), {
    raizRuntime: raiz,
    agora: () => agora0,
  });
  const db = new Database(join(raiz, idNaoTerm, "controlador.sqlite"));
  const meta = JSON.parse(
    (db.prepare("SELECT valor FROM meta WHERE chave = 'json'").get() as { valor: string }).valor,
  ) as Record<string, unknown>;
  meta.status = "TERMINADA";
  meta.terminoEm = agora0 - RETENCAO_MS - 1;
  db.prepare("UPDATE meta SET valor = ? WHERE chave = 'json'").run(JSON.stringify(meta));
  db.close();
  const naoTerm = await limparExecucaoElegivel(idNaoTerm, {
    raizRuntime: raiz,
    agora: () => agora0 + RETENCAO_MS + 1,
  });
  assert.equal(naoTerm.ok, false);
  assert.equal(existsSync(join(raiz, idNaoTerm, "controlador.sqlite")), true);
  assert.equal(temTombstone(raiz, idNaoTerm), false);
});

test("F3-EXCECAO: terminal genuíno após retenção continua limpável; concorrência preservada", async () => {
  const raiz = tmpRaiz();
  const agora0 = Date.now();
  const id = "exec-f3x-limpa-ok";
  const fim = await iniciarExecucaoPersistente(id, cenarioL1("sol-f3x-limpa-ok"), {
    raizRuntime: raiz,
    agora: () => agora0,
  });
  assert.equal(fim.fase, "FIM");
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
  const replay = await iniciarExecucaoPersistente(id, cenarioL1("sol-f3x-limpa-ok-2"), {
    raizRuntime: raiz,
  });
  assert.equal(replay.motivoParada, "EXECUCAO_EXPIRADA");

  const idHitlFim = "exec-f3x-limpa-hitl-fim";
  const inicioHitl = await iniciarExecucaoPersistente(
    idHitlFim,
    cenarioPosHitl("sol-f3x-limpa-hitl-fim", "QUESTAO_L3"),
    { raizRuntime: raiz, agora: () => agora0 },
  );
  assert.ok(inicioHitl.hitl);
  const aprovado = await retomarExecucaoPersistente(idHitlFim, {
    raizRuntime: raiz,
    agora: () => agora0,
    decisaoHumana: {
      execucaoId: idHitlFim,
      threadId: idHitlFim,
      revisao: String(inicioHitl.hitl?.revisao),
      nonce: String(inicioHitl.hitl?.nonce),
      ctId: (inicioHitl.hitl?.ctId as string | null) ?? null,
      acao: "APROVAR",
      opcao: Array.isArray(inicioHitl.hitl?.opcoes) ? String(inicioHitl.hitl?.opcoes[0]) : "manter regra vigente",
    },
  });
  assert.equal(aprovado.fase, "FIM");
  const limpaHitlFim = await limparExecucaoElegivel(idHitlFim, {
    raizRuntime: raiz,
    agora: () => agora0 + RETENCAO_MS + 1,
  });
  assert.equal(limpaHitlFim.ok, true);

  const idCorrida = "exec-f3x-limpa-corrida";
  await iniciarExecucaoPersistente(idCorrida, cenarioL1("sol-f3x-limpa-corrida"), {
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
          idCorrida,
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
});
