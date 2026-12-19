import test from "node:test";
import assert from "node:assert/strict";
import {
  criarGrafoComunicacao,
  executarComunicacao,
  executarDryRun,
  validarCenario,
} from "../src/index.ts";
import {
  ctEventoF2,
  ctF2,
  duvidaF2,
  envelopeF2,
  respostaMock,
  ticketComFaixa,
  ticketSemFaixa,
} from "./helpers.ts";

function cenarioBase(extra: Record<string, unknown> = {}) {
  const envelope = envelopeF2();
  return {
    versao: 1 as const,
    envelope,
    ticketTexto: ticketComFaixa(),
    gatilho: {
      tipo: "DUVIDA" as const,
      duvida: duvidaF2("ordem dos testes", "L1"),
    },
    roteiro: {
      DEV: respostaMock(envelope, "PROPOSTA_L1_L2", {
        decisao: "ordem dos testes registrada no ticket ficticio",
      }),
    },
    ...extra,
  };
}

test("F1 dry-run permanece FIM com executor falso após F2", async () => {
  const { carregarFixtureEnvelope } = await import("./helpers.ts");
  const r = await executarDryRun(carregarFixtureEnvelope());
  assert.equal(r.fase, "FIM");
  assert.equal(r.executor, "falso");
  assert.equal(r.motivoParada, null);
});

test("contrato F2: cenário fechado rejeita extra, papel e versão desconhecida", () => {
  const ok = cenarioBase();
  assert.equal(validarCenario(ok).ok, true);
  assert.equal(validarCenario({ ...ok, comando: "rm -rf /" }).ok, false);
  assert.equal(validarCenario({ ...ok, versao: 2 }).ok, false);
  assert.equal(
    validarCenario({
      ...ok,
      envelope: { ...ok.envelope, destino: "HACKER" },
    }).ok,
    false,
  );
});

test("L1/L2 dentro da faixa: resolve e registra sem CT", async () => {
  const r = await executarComunicacao(cenarioBase());
  assert.equal(r.motivoParada, null);
  assert.equal(r.fase, "FIM");
  assert.equal(r.executor, "falso");
  assert.equal(r.conclusaoReal, false);
  assert.equal(r.rota?.saida, "DECIDIR_NO_TICKET");
  assert.equal(r.rota?.abreCt, false);
  assert.ok(r.registroMock);
  assert.equal(r.orcamento.ct["01-esqueleto"] ?? 0, 0);
  assert.ok((r.orcamento.sessoes ?? 0) >= 1);
});

test("L1/L2 fora da faixa: CT curto ao Conselho e volta ao desenvolvimento", async () => {
  const envelope = envelopeF2({
    origem: "DEV",
    destino: "CONSELHO",
    classe: "GOVERNANCA",
    solicitacaoId: "sol-f2-ct-001",
    correlacaoId: "corr-f2-ct-001",
    ct: ctF2(),
  });
  const r = await executarComunicacao({
    versao: 1,
    envelope,
    ticketTexto: ticketComFaixa(),
    gatilho: {
      tipo: "DUVIDA",
      duvida: duvidaF2("dificuldade do nivel", "L2"),
    },
    roteiro: {
      CONSELHO: respostaMock(envelope, "PROPOSTA_L1_L2", {
        pareceres: ["especialista-jogos"],
        decisao: "manter curva vigente",
      }),
      DEV: respostaMock(envelope, "CANDIDATO_TECNICO", {
        resumo: "ajuste local após CT",
      }),
    },
    verificador: { status: "PASS_MOCK", independente: true },
  });
  assert.equal(r.rota?.saida, "CT_CURTO");
  assert.equal(r.rota?.abreCt, true);
  assert.equal(r.fase, "FIM");
  assert.equal(r.conclusaoReal, false);
  assert.equal(r.resultadoVerificacao, "PASS_MOCK");
  assert.ok((r.orcamento.ct["01-esqueleto"] ?? 0) >= 1);
  assert.ok(r.decisoes.some((d) => d.origem === "CONSELHO"));
  assert.ok(r.decisoes.some((d) => d.origem === "DEV"));
});

test("L3: parada aguardando Presidente, sem retomar", async () => {
  const envelope = envelopeF2({ solicitacaoId: "sol-f2-l3-001", classe: "L3" });
  const r = await executarComunicacao({
    versao: 1,
    envelope,
    ticketTexto: ticketComFaixa(),
    gatilho: {
      tipo: "DUVIDA",
      duvida: duvidaF2("aceite no aparelho", "L3"),
    },
    roteiro: {},
  });
  assert.equal(r.fase, "PARADA");
  assert.equal(r.motivoParada, "DECISAO_HUMANA");
  assert.equal(r.destinoParada, "PRESIDENTE");
  assert.equal(r.conclusaoReal, false);
  assert.equal(r.orcamento.sessoes, 0);
});

test("falha técnica GATE FAIL volta ao desenvolvimento", async () => {
  const envelope = envelopeF2({
    solicitacaoId: "sol-f2-gate-fail",
    classe: "TECNICA",
  });
  const r = await executarComunicacao({
    versao: 1,
    envelope,
    ticketTexto: ticketComFaixa(),
    gatilho: { tipo: "EVENTO", evento: { tipo: "GATE", status: "FAIL" } },
    roteiro: {
      DEV: respostaMock(envelope, "CANDIDATO_TECNICO"),
    },
    verificador: { status: "PASS_MOCK", independente: true },
    falhas: [],
  });
  assert.ok(r.decisoes.some((d) => d.origem === "DEV"));
  assert.equal(r.fase, "FIM");
  assert.equal(r.conclusaoReal, false);
});

test("ambiente BLOCKED confirmado: diagnóstico e parada se indisponível", async () => {
  const envelope = envelopeF2({
    solicitacaoId: "sol-f2-amb-001",
    classe: "AMBIENTE",
  });
  const r = await executarComunicacao({
    versao: 1,
    envelope,
    ticketTexto: ticketComFaixa(),
    gatilho: {
      tipo: "EVENTO",
      evento: { tipo: "GATE", status: "BLOCKED", ambienteConfirmado: true },
    },
    roteiro: {
      DIAGNOSTICO: respostaMock(envelope, "IMPEDIMENTO_AMBIENTE", {
        resumo: "API local ainda indisponível",
      }),
    },
  });
  assert.equal(r.fase, "PARADA");
  assert.equal(r.motivoParada, "IMPEDIMENTO_AMBIENTE");
  assert.ok(r.decisoes.some((d) => d.origem === "DIAGNOSTICO"));
});

test("segurança: parada segura sem Conselho", async () => {
  const envelope = envelopeF2({
    solicitacaoId: "sol-f2-seg-001",
    classe: "SEGURANCA",
  });
  const r = await executarComunicacao({
    versao: 1,
    envelope,
    ticketTexto: ticketComFaixa(),
    gatilho: { tipo: "EVENTO", evento: { tipo: "SEGURANCA" } },
    roteiro: {},
  });
  assert.equal(r.fase, "PARADA");
  assert.equal(r.motivoParada, "SEGURANCA");
  assert.equal(r.decisoes.some((d) => d.origem === "CONSELHO"), false);
  assert.equal(r.orcamento.sessoes, 0);
});

test("verificador simulado independente: FAIL volta ao DEV na mesma causa", async () => {
  const envelope = envelopeF2({ solicitacaoId: "sol-f2-ver-fail" });
  const r = await executarComunicacao({
    versao: 1,
    envelope,
    ticketTexto: ticketComFaixa(),
    gatilho: { tipo: "EVENTO", evento: { tipo: "GATE", status: "PASS" } },
    roteiro: {
      DEV: respostaMock(envelope, "CANDIDATO_TECNICO"),
    },
    verificador: {
      status: "FAIL",
      independente: true,
      falhas: [{ checagem: "testes", status: "FAIL", motivo: "assert ficticio" }],
    },
    falhas: [{ checagem: "testes", status: "FAIL", motivo: "assert ficticio" }],
  });
  assert.equal(r.resultadoVerificacao, "FAIL_MOCK");
  assert.equal(r.conclusaoReal, false);
  assert.ok(r.decisoes.some((d) => d.origem === "VERIFICACAO" && d.acao === "DESENVOLVIMENTO"));
  assert.ok(r.decisoes.filter((d) => d.origem === "DEV").length >= 2);
  assert.equal(r.fase, "PARADA");
  assert.equal(r.motivoParada, "SEM_PROGRESSO");
  assert.equal(r.destinoParada, "OPERADOR");
});

test("PASS_MOCK do verificador não promove conclusão real", async () => {
  const envelope = envelopeF2({ solicitacaoId: "sol-f2-pass-mock" });
  const r = await executarComunicacao({
    versao: 1,
    envelope,
    ticketTexto: ticketComFaixa(),
    gatilho: { tipo: "EVENTO", evento: { tipo: "GATE", status: "PASS" } },
    roteiro: {
      DEV: respostaMock(envelope, "CANDIDATO_TECNICO"),
    },
    verificador: { status: "PASS_MOCK", independente: true },
    falhas: [],
  });
  assert.equal(r.resultadoVerificacao, "PASS_MOCK");
  assert.equal(r.conclusaoReal, false);
  assert.notEqual(r.fase, "COMPLETED");
  assert.equal(r.fase, "FIM");
});

test("ticket sem faixa: esteira vigente, sem orquestração automática", async () => {
  const envelope = envelopeF2({ solicitacaoId: "sol-f2-sem-faixa" });
  const r = await executarComunicacao({
    versao: 1,
    envelope,
    ticketTexto: ticketSemFaixa(),
    gatilho: {
      tipo: "DUVIDA",
      duvida: duvidaF2("ordem dos testes", "L1"),
    },
    roteiro: {},
  });
  assert.equal(r.fase, "PARADA");
  assert.equal(r.motivoParada, "ESTEIRA_VIGENTE");
  assert.equal(r.orcamento.sessoes, 0);
});

test("negativo: replay do mesmo solicitacaoId é rejeitado", async () => {
  const g = await criarGrafoComunicacao();
  const c = cenarioBase();
  const a = await executarComunicacao(c, { grafo: g });
  assert.equal(a.fase, "FIM");
  const b = await executarComunicacao(c, { grafo: g });
  assert.equal(b.fase, "PARADA");
  assert.equal(b.motivoParada, "REPLAY_REJEITADO");
});

test("negativo: correlação e revisão adulteradas param", async () => {
  const envelope = envelopeF2({ solicitacaoId: "sol-f2-corr-001" });
  const ruim = respostaMock(envelope, "PROPOSTA_L1_L2", {
    correlacaoId: "corr-adulterada",
  });
  const r = await executarComunicacao({
    ...cenarioBase(),
    envelope,
    roteiro: { DEV: ruim },
  });
  assert.equal(r.fase, "PARADA");
  assert.equal(r.motivoParada, "CORRELACAO_DIVERGENTE");

  const envelope2 = envelopeF2({ solicitacaoId: "sol-f2-rev-001" });
  const semRev = respostaMock(envelope2, "PROPOSTA_L1_L2", {
    referencias: [{ caminho: "docs/esteira/evolucao-est-v3/CONTRATO.md" }],
  });
  const r2 = await executarComunicacao({
    ...cenarioBase(),
    envelope: envelope2,
    roteiro: { DEV: semRev },
  });
  assert.equal(r2.fase, "PARADA");
  assert.equal(r2.motivoParada, "REVISAO_AUSENTE");
});

test("negativo: resposta com PASS ou campo de autoridade extra é rejeitada", async () => {
  const envelope = envelopeF2({ solicitacaoId: "sol-f2-pass-agente" });
  const r = await executarComunicacao({
    ...cenarioBase(),
    envelope,
    roteiro: {
      DEV: { ...respostaMock(envelope, "PROPOSTA_L1_L2"), resultado: "PASS" },
    },
  });
  assert.equal(r.fase, "PARADA");
  assert.equal(r.motivoParada, "RESULTADO_AUTORITATIVO_PROIBIDO");

  const envelope2 = envelopeF2({ solicitacaoId: "sol-f2-auth-001" });
  const r2 = await executarComunicacao({
    ...cenarioBase(),
    envelope: envelope2,
    roteiro: {
      DEV: { ...respostaMock(envelope2, "PROPOSTA_L1_L2"), saldo: 99, origem: "DEV" },
    },
  });
  assert.equal(r2.fase, "PARADA");
  assert.equal(r2.motivoParada, "AUTORIDADE_ADULTERADA");
});

test("negativo: CT que altera critério em execução vai ao Presidente", async () => {
  const envelope = envelopeF2({ solicitacaoId: "sol-f2-ae-001", classe: "GOVERNANCA" });
  const ticketAntes = `# 03\n\n## Critérios\n\n- 03-C1 — acerta 3 estrelas\n`;
  const ticketDepois = `# 03\n\n## Critérios\n\n- 03-C1 — acerta 1 estrela\n`;
  const r = await executarComunicacao({
    versao: 1,
    envelope,
    ticketTexto: ticketComFaixa(),
    gatilho: {
      tipo: "EVENTO",
      evento: {
        tipo: "CT_PROPOSTA",
        ticket: "03",
        origem: { ticket: "03", tipo: "FALHA" },
        ticketAntes,
        ticketDepois,
      },
    },
    roteiro: {},
  });
  assert.equal(r.fase, "PARADA");
  assert.equal(r.motivoParada, "CRITERIO_EM_EXECUCAO");
  assert.equal(r.destinoParada, "PRESIDENTE");
});

test("orçamento compartilhado: troca de papel não renova limite", async () => {
  const envelope = envelopeF2({
    solicitacaoId: "sol-f2-orc-001",
    destino: "CONSELHO",
    classe: "GOVERNANCA",
    ct: ctF2(),
  });
  const r = await executarComunicacao({
    versao: 1,
    envelope,
    ticketTexto: ticketComFaixa(),
    gatilho: {
      tipo: "DUVIDA",
      duvida: duvidaF2("dificuldade do nivel", "L2"),
    },
    roteiro: {
      CONSELHO: respostaMock(envelope, "PROPOSTA_L1_L2"),
      DEV: respostaMock(envelope, "IMPEDIMENTO_TECNICO"),
    },
    limites: { sessoesTicket: 2 },
    falhas: [{ checagem: "testes", status: "FAIL", motivo: "ainda falha" }],
  });
  assert.equal(r.orcamento.sessoes, 2);
  const envelope2 = envelopeF2({
    solicitacaoId: "sol-f2-orc-002",
    correlacaoId: envelope.correlacaoId,
  });
  const g = await criarGrafoComunicacao();
  await executarComunicacao(
    {
      versao: 1,
      envelope,
      ticketTexto: ticketComFaixa(),
      gatilho: {
        tipo: "DUVIDA",
        duvida: duvidaF2("dificuldade do nivel", "L2"),
      },
      roteiro: {
        CONSELHO: respostaMock(envelope, "PROPOSTA_L1_L2"),
        DEV: respostaMock(envelope, "CANDIDATO_TECNICO"),
      },
      verificador: { status: "PASS_MOCK", independente: true },
      limites: { sessoesTicket: 2 },
      falhas: [],
    },
    { grafo: g },
  );
  const segundo = await executarComunicacao(
    {
      versao: 1,
      envelope: envelope2,
      ticketTexto: ticketComFaixa(),
      gatilho: { tipo: "EVENTO", evento: { tipo: "GATE", status: "FAIL" } },
      roteiro: { DEV: respostaMock(envelope2, "CANDIDATO_TECNICO") },
      limites: { sessoesTicket: 2 },
      falhas: [],
    },
    { grafo: g },
  );
  assert.equal(segundo.fase, "PARADA");
  assert.equal(segundo.motivoParada, "LIMITE_TICKET");
});

test("contabiliza sessão antes de invocar: teto impede o mock", async () => {
  const envelope = envelopeF2({ solicitacaoId: "sol-f2-antes-001" });
  const g = await criarGrafoComunicacao();
  g.deps.orcamento.sessoes = 6;
  g.deps.orcamento.tickets = ["01-esqueleto"];
  g.deps.orcamento.porTicket["01-esqueleto"] = {
    sessoes: 6,
    ct: 0,
    anterior: null,
    melhor: null,
    pendentes: [],
    verificador: null,
  };
  const r = await executarComunicacao(
    {
      ...cenarioBase(),
      envelope,
    },
    { grafo: g },
  );
  assert.equal(r.fase, "PARADA");
  assert.equal(r.motivoParada, "LIMITE_TICKET");
  assert.equal(g.deps.invocacoesMock, 0);
});

test("LIMITE_CAUSA: esgotar correções da mesma causa para", async () => {
  const g = await criarGrafoComunicacao();
  g.deps.orcamento.tickets = ["01-esqueleto"];
  g.deps.orcamento.porTicket["01-esqueleto"] = {
    sessoes: 3,
    ct: 0,
    anterior: ["x"],
    melhor: 1,
    pendentes: ["causa-limite"],
    verificador: null,
  };
  g.deps.orcamento.causas["causa-limite"] = 3;
  const envFim = envelopeF2({ solicitacaoId: "sol-f2-causa-limite", saldo: 0 });
  const fim = await executarComunicacao(
    {
      versao: 1,
      envelope: envFim,
      ticketTexto: ticketComFaixa(),
      gatilho: { tipo: "EVENTO", evento: { tipo: "GATE", status: "FAIL" } },
      roteiro: { DEV: respostaMock(envFim, "IMPEDIMENTO_TECNICO") },
      falhas: [{ checagem: "testes", status: "FAIL", motivo: "causa-estavel" }],
    },
    { grafo: g },
  );
  assert.equal(fim.fase, "PARADA");
  assert.equal(fim.motivoParada, "LIMITE_CAUSA");
  assert.equal(g.deps.invocacoesMock, 0);
});

test("sem progresso para; esgotar causa para", async () => {
  const falha = { checagem: "testes", status: "FAIL", motivo: "mesmo sintoma" };
  const g = await criarGrafoComunicacao();
  const env1 = envelopeF2({ solicitacaoId: "sol-f2-prog-1" });
  const primeiro = await executarComunicacao(
    {
      versao: 1,
      envelope: env1,
      ticketTexto: ticketComFaixa(),
      gatilho: { tipo: "EVENTO", evento: { tipo: "GATE", status: "FAIL" } },
      roteiro: { DEV: respostaMock(env1, "IMPEDIMENTO_TECNICO") },
      falhas: [falha],
    },
    { grafo: g },
  );
  assert.equal(primeiro.motivoParada, "SEM_PROGRESSO");
  const env2 = envelopeF2({ solicitacaoId: "sol-f2-prog-2", saldo: undefined });
  const r = await executarComunicacao(
    {
      versao: 1,
      envelope: env2,
      ticketTexto: ticketComFaixa(),
      gatilho: { tipo: "EVENTO", evento: { tipo: "GATE", status: "FAIL" } },
      roteiro: { DEV: respostaMock(env2, "IMPEDIMENTO_TECNICO") },
      falhas: [falha],
    },
    { grafo: g },
  );
  assert.equal(r.fase, "PARADA");
  assert.equal(r.motivoParada, "SEM_PROGRESSO");
});

test("dúvida malformada e requisito inválido param sem CT", async () => {
  const envelope = envelopeF2({ solicitacaoId: "sol-f2-aq-001" });
  const r = await executarComunicacao({
    versao: 1,
    envelope,
    ticketTexto: ticketComFaixa(),
    gatilho: {
      tipo: "DUVIDA",
      duvida: duvidaF2("ordem dos testes", "L1", { opcoes: ["só uma"] }),
    },
    roteiro: {},
  });
  assert.equal(r.fase, "PARADA");
  assert.ok(
    r.motivoParada === "DUVIDA_INVALIDA" || r.motivoParada === "DUVIDA_MALFORMADA",
  );
  assert.equal(r.orcamento.sessoes, 0);
});

test("evidência sem hash em candidato impede verificação conclusiva", async () => {
  const envelope = envelopeF2({
    solicitacaoId: "sol-f2-evid-001",
    evidencias: [{ caminho: "docs/esteira/evolucao-est-v3/CONTRATO.md" }],
  });
  const r = await executarComunicacao({
    versao: 1,
    envelope,
    ticketTexto: ticketComFaixa(),
    gatilho: { tipo: "EVENTO", evento: { tipo: "GATE", status: "PASS" } },
    roteiro: { DEV: respostaMock(envelope, "CANDIDATO_TECNICO") },
    verificador: { status: "PASS_MOCK", independente: true },
    falhas: [],
  });
  assert.equal(r.fase, "PARADA");
  assert.equal(r.motivoParada, "EVIDENCIA_SEM_HASH");
  assert.equal(r.conclusaoReal, false);
});

test("verificador não independente é recusado", async () => {
  const envelope = envelopeF2({ solicitacaoId: "sol-f2-dep-001" });
  const r = await executarComunicacao({
    versao: 1,
    envelope,
    ticketTexto: ticketComFaixa(),
    gatilho: { tipo: "EVENTO", evento: { tipo: "GATE", status: "PASS" } },
    roteiro: { DEV: respostaMock(envelope, "CANDIDATO_TECNICO") },
    verificador: { status: "PASS_MOCK", independente: false },
    falhas: [],
  });
  assert.equal(r.fase, "PARADA");
  assert.equal(r.motivoParada, "VERIFICADOR_NAO_INDEPENDENTE");
});

test("fail-closed: cenário ausente ou envelope corrompido", async () => {
  const a = await executarComunicacao(null);
  assert.equal(a.fase, "PARADA");
  assert.equal(a.motivoParada, "ESTADO_AUSENTE");
  const b = await executarComunicacao({ versao: 1 });
  assert.equal(b.fase, "PARADA");
  assert.ok(b.motivoParada);
});

test("resposta QUESTAO_L3 e ACEITE_PENDENTE param no Presidente", async () => {
  const envL3 = envelopeF2({ solicitacaoId: "sol-f2-resp-l3" });
  const l3 = await executarComunicacao({
    ...cenarioBase(),
    envelope: envL3,
    roteiro: { DEV: respostaMock(envL3, "QUESTAO_L3") },
  });
  assert.equal(l3.fase, "PARADA");
  assert.equal(l3.motivoParada, "DECISAO_HUMANA");
  assert.equal(l3.destinoParada, "PRESIDENTE");

  const envAc = envelopeF2({ solicitacaoId: "sol-f2-resp-aceite" });
  const aceite = await executarComunicacao({
    ...cenarioBase(),
    envelope: envAc,
    roteiro: { DEV: respostaMock(envAc, "ACEITE_PENDENTE") },
  });
  assert.equal(aceite.fase, "PARADA");
  assert.equal(aceite.motivoParada, "DECISAO_HUMANA");
  assert.equal(aceite.destinoParada, "PRESIDENTE");
});

test("resposta IMPEDIMENTO_SEGURANCA e OPERACIONAL param fechado", async () => {
  const envS = envelopeF2({ solicitacaoId: "sol-f2-resp-seg" });
  const seg = await executarComunicacao({
    ...cenarioBase(),
    envelope: envS,
    roteiro: { DEV: respostaMock(envS, "IMPEDIMENTO_SEGURANCA") },
  });
  assert.equal(seg.motivoParada, "SEGURANCA");

  const envO = envelopeF2({ solicitacaoId: "sol-f2-resp-op" });
  const op = await executarComunicacao({
    ...cenarioBase(),
    envelope: envO,
    roteiro: { DEV: respostaMock(envO, "IMPEDIMENTO_OPERACIONAL") },
  });
  assert.equal(op.motivoParada, "OPERACIONAL");
});

test("IMPEDIMENTO_AMBIENTE do agente sem confirmação do controlador não diagnostica", async () => {
  const envelope = envelopeF2({ solicitacaoId: "sol-f2-amb-agente" });
  const r = await executarComunicacao({
    ...cenarioBase(),
    envelope,
    roteiro: { DEV: respostaMock(envelope, "IMPEDIMENTO_AMBIENTE") },
  });
  assert.equal(r.fase, "PARADA");
  assert.equal(r.motivoParada, "BLOQUEIO_NAO_CLASSIFICADO");
  assert.equal(r.decisoes.some((d) => d.origem === "DIAGNOSTICO"), false);
});

test("verificador BLOCKED: parada inconclusiva", async () => {
  const envelope = envelopeF2({ solicitacaoId: "sol-f2-ver-block" });
  const r = await executarComunicacao({
    versao: 1,
    envelope,
    ticketTexto: ticketComFaixa(),
    gatilho: { tipo: "EVENTO", evento: { tipo: "GATE", status: "PASS" } },
    roteiro: { DEV: respostaMock(envelope, "CANDIDATO_TECNICO") },
    verificador: { status: "BLOCKED", independente: true },
    falhas: [],
  });
  assert.equal(r.fase, "PARADA");
  assert.equal(r.motivoParada, "VERIFICACAO_INCONCLUSIVA");
  assert.equal(r.resultadoVerificacao, "BLOCKED_MOCK");
  assert.equal(r.conclusaoReal, false);
});

test("CT_PROPOSTA que não altera critério abre CT curto", async () => {
  const envelope = envelopeF2({
    solicitacaoId: "sol-f2-ct-ok",
    destino: "CONSELHO",
    classe: "GOVERNANCA",
    ct: ctEventoF2(),
  });
  const ticket = `# 03\n\n## Critérios\n\n- 03-C1 — acerta 3 estrelas\n`;
  const r = await executarComunicacao({
    versao: 1,
    envelope,
    ticketTexto: ticketComFaixa(),
    gatilho: {
      tipo: "EVENTO",
      evento: {
        tipo: "CT_PROPOSTA",
        ticket: "01-esqueleto",
        origem: { ticket: "01-esqueleto", tipo: "DUVIDA" },
        ticketAntes: ticket,
        ticketDepois: ticket,
      },
    },
    roteiro: {
      CONSELHO: respostaMock(envelope, "PROPOSTA_L1_L2"),
      DEV: respostaMock(envelope, "PROPOSTA_L1_L2"),
    },
  });
  assert.equal(r.fase, "FIM");
  assert.ok(r.decisoes.some((d) => d.origem === "CONSELHO"));
  assert.equal(r.conclusaoReal, false);
});

test("CT no envelope em rota que não cruza esteiras para", async () => {
  const envelope = envelopeF2({
    solicitacaoId: "sol-f2-ct-inesperado",
    ct: ctF2(),
  });
  const r = await executarComunicacao({
    ...cenarioBase(),
    envelope,
    roteiro: { DEV: respostaMock(envelope, "PROPOSTA_L1_L2") },
  });
  assert.equal(r.fase, "PARADA");
  assert.equal(r.motivoParada, "CT_INESPERADO");
  assert.equal(r.orcamento.sessoes, 0);
});

test("cruzar para Conselho sem CT no envelope para", async () => {
  const envelope = envelopeF2({
    solicitacaoId: "sol-f2-sem-ct",
    destino: "CONSELHO",
    classe: "GOVERNANCA",
  });
  const r = await executarComunicacao({
    versao: 1,
    envelope,
    ticketTexto: ticketComFaixa(),
    gatilho: {
      tipo: "DUVIDA",
      duvida: duvidaF2("dificuldade do nivel", "L2"),
    },
    roteiro: {},
  });
  assert.equal(r.fase, "PARADA");
  assert.equal(r.motivoParada, "CT_AUSENTE");
  assert.equal(r.orcamento.sessoes, 0);
});

test("papel ou classe divergente da rota param", async () => {
  const envelope = envelopeF2({
    solicitacaoId: "sol-f2-papel",
    destino: "CONSELHO",
    classe: "GOVERNANCA",
    ct: ctF2(),
  });
  const r = await executarComunicacao({
    versao: 1,
    envelope,
    ticketTexto: ticketComFaixa(),
    gatilho: {
      tipo: "DUVIDA",
      duvida: duvidaF2("ordem dos testes", "L1"),
    },
    roteiro: { DEV: respostaMock(envelope, "PROPOSTA_L1_L2") },
  });
  assert.equal(r.motivoParada, "PAPEL_DIVERGENTE");

  const envelopeClasse = envelopeF2({
    solicitacaoId: "sol-f2-classe",
    classe: "GOVERNANCA",
  });
  const rClasse = await executarComunicacao({
    versao: 1,
    envelope: envelopeClasse,
    ticketTexto: ticketComFaixa(),
    gatilho: { tipo: "EVENTO", evento: { tipo: "GATE", status: "FAIL" } },
    roteiro: { DEV: respostaMock(envelopeClasse, "CANDIDATO_TECNICO") },
    verificador: { status: "PASS_MOCK", independente: true },
  });
  assert.equal(rClasse.motivoParada, "CLASSE_DIVERGENTE");

  const envelopeOrigem = envelopeF2({
    solicitacaoId: "sol-f2-origem",
    origem: "CONSELHO",
  });
  const rOrigem = await executarComunicacao({
    ...cenarioBase(),
    envelope: envelopeOrigem,
    roteiro: { DEV: respostaMock(envelopeOrigem, "PROPOSTA_L1_L2") },
  });
  assert.equal(rOrigem.motivoParada, "ORIGEM_DIVERGENTE");
});

test("saldo apresentado divergente do canônico real é rejeitado", async () => {
  const envelope = envelopeF2({ solicitacaoId: "sol-f2-saldo", saldo: 99 });
  const r = await executarComunicacao({
    ...cenarioBase(),
    envelope,
  });
  assert.equal(r.fase, "PARADA");
  assert.equal(r.motivoParada, "SALDO_DIVERGENTE");

  const envelope2 = envelopeF2({ solicitacaoId: "sol-f2-saldo-2", saldo: 2 });
  const r2 = await executarComunicacao({
    ...cenarioBase(),
    envelope: envelope2,
  });
  assert.equal(r2.fase, "PARADA");
  assert.equal(r2.motivoParada, "SALDO_DIVERGENTE");
});

test("CT divergente do conteúdo canônico não chega ao Conselho", async () => {
  const envelope = envelopeF2({
    solicitacaoId: "sol-f2-ct-div",
    destino: "CONSELHO",
    classe: "GOVERNANCA",
    ct: { ...ctF2(), problema: "texto adulterado" },
  });
  const r = await executarComunicacao({
    versao: 1,
    envelope,
    ticketTexto: ticketComFaixa(),
    gatilho: {
      tipo: "DUVIDA",
      duvida: duvidaF2("dificuldade do nivel", "L2"),
    },
    roteiro: {
      CONSELHO: respostaMock(envelope, "PROPOSTA_L1_L2"),
    },
  });
  assert.equal(r.fase, "PARADA");
  assert.equal(r.motivoParada, "CT_DIVERGENTE");
  assert.equal(r.orcamento.sessoes, 0);
  assert.equal(r.decisoes.some((d) => d.origem === "CONSELHO"), false);
});

test("IMPEDIMENTO_TECNICO volta ao desenvolvimento até o limite", async () => {
  const envelope = envelopeF2({ solicitacaoId: "sol-f2-imp-tec" });
  const r = await executarComunicacao({
    versao: 1,
    envelope,
    ticketTexto: ticketComFaixa(),
    gatilho: { tipo: "EVENTO", evento: { tipo: "GATE", status: "FAIL" } },
    roteiro: { DEV: respostaMock(envelope, "IMPEDIMENTO_TECNICO") },
    falhas: [{ checagem: "testes", status: "FAIL", motivo: "ainda falha" }],
  });
  assert.equal(r.fase, "PARADA");
  assert.equal(r.motivoParada, "SEM_PROGRESSO");
  assert.ok(r.decisoes.filter((d) => d.origem === "DEV").length >= 2);
  assert.ok(r.decisoes.some((d) => d.origem === "POS" && d.acao === "DESENVOLVIMENTO"));
});

test("replay da resposta do agente é rejeitado mesmo com nova sessão FAIL→DEV", async () => {
  const envelope = envelopeF2({ solicitacaoId: "sol-f2-replay-resp" });
  const primeira = respostaMock(envelope, "CANDIDATO_TECNICO");
  const r = await executarComunicacao({
    versao: 1,
    envelope,
    ticketTexto: ticketComFaixa(),
    gatilho: { tipo: "EVENTO", evento: { tipo: "GATE", status: "PASS" } },
    roteiro: {
      DEV: [primeira, { ...primeira, solicitacaoId: "sol-antiga-replay" }],
    },
    verificador: {
      status: "FAIL",
      independente: true,
      falhas: [{ checagem: "testes", status: "FAIL", motivo: "assert ficticio" }],
    },
    falhas: [{ checagem: "testes", status: "FAIL", motivo: "assert ficticio" }],
  });
  assert.equal(r.fase, "PARADA");
  assert.equal(r.motivoParada, "SOLICITACAO_DIVERGENTE");
});

test("GATE BLOCKED sem confirmação do controlador para fechado", async () => {
  const envelope = envelopeF2({
    solicitacaoId: "sol-f2-amb-sem-conf",
    classe: "AMBIENTE",
  });
  const r = await executarComunicacao({
    versao: 1,
    envelope,
    ticketTexto: ticketComFaixa(),
    gatilho: { tipo: "EVENTO", evento: { tipo: "GATE", status: "BLOCKED" } },
    roteiro: {
      DIAGNOSTICO: respostaMock(envelope, "IMPEDIMENTO_AMBIENTE"),
    },
  });
  assert.equal(r.fase, "PARADA");
  assert.equal(r.motivoParada, "BLOQUEIO_NAO_CLASSIFICADO");
  assert.equal(r.orcamento.sessoes, 0);
  assert.equal(r.decisoes.some((d) => d.origem === "DIAGNOSTICO"), false);
});

test("evento GOVERNANCA L2 vai ao Conselho", async () => {
  const envelope = envelopeF2({
    solicitacaoId: "sol-f2-gov-l2",
    destino: "CONSELHO",
    classe: "GOVERNANCA",
    ct: ctEventoF2(),
  });
  const r = await executarComunicacao({
    versao: 1,
    envelope,
    ticketTexto: ticketComFaixa(),
    gatilho: {
      tipo: "EVENTO",
      evento: {
        tipo: "GOVERNANCA",
        nivel: "L2",
        fontesVerificadas: true,
        conflitoMaterial: false,
      },
    },
    roteiro: {
      CONSELHO: respostaMock(envelope, "PROPOSTA_L1_L2"),
      DEV: respostaMock(envelope, "PROPOSTA_L1_L2"),
    },
  });
  assert.equal(r.fase, "FIM");
  assert.ok(r.decisoes.some((d) => d.acao === "CONSELHO"));
  assert.equal(r.conclusaoReal, false);
});
