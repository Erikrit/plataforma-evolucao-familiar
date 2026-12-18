import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { obterPonte } from "../src/ponte/index.ts";
import { ticketComFaixa } from "./helpers.ts";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const inventario = JSON.parse(
  readFileSync(join(raiz, "fixtures", "inventario-paridade.json"), "utf8"),
) as Record<string, string>;

const falha = (checagem: string, motivo: string, status = "FAIL") => ({
  checagem,
  status,
  motivo,
});
const sessao = (ticket: string, falhas: unknown[], extra: Record<string, unknown> = {}) => ({
  tipo: "SESSAO",
  ticket,
  papel: "DEV",
  ms: 60_000,
  evidencia: { falhas },
  ...extra,
});
const A = falha("testes", "assert em trilha.test.ts:12");
const B = falha("lint", "regra no-unused-vars em trilha.ts");
const C = falha("build", "tsc TS2322 em trilha.ts:40");

const ticketDoc = (criterio: number) =>
  `# 03 — Trilha\n\n**Status:** IN_PROGRESS\n\n## Critérios\n\n- 03-C1 — acerta ${criterio} estrelas\n\n## Portões\n\n**QG-1:** pendente\n`;

test("inventário classifica A–I e AL–AQ sem excluir aplicáveis", () => {
  const idsAA_AK3 = [
    "AA", "AB", "AC", "AD", "AE", "AF", "AG", "AH", "AH2", "AH3", "AH4", "AH5", "AH6",
    "AI", "AI2", "AJ", "AK", "AK2", "AK3",
  ];
  for (const id of idsAA_AK3) {
    assert.ok(inventario[id]?.startsWith("aplicavel"), `${id} deve ser aplicável`);
  }
  for (const id of ["G", "H", "I", "J", "L", "M", "N", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z"]) {
    assert.equal(inventario[id], "nao_aplicavel_F1");
  }
});

test("AA — esperado independente: SEM_PROGRESSO no rodízio", async () => {
  const { antiLoop } = await obterPonte();
  const voltas = [[A, B], [B, C], [C, A]];
  const eventos = Array.from({ length: 8 }, (_, i) =>
    sessao("03", voltas[i % 3]!, { rotulo: "causa-nova-" + i }),
  );
  const r = antiLoop.simularBloco(eventos);
  assert.equal(r.acao, "PARAR");
  assert.equal(r.motivo, "SEM_PROGRESSO");
});

test("AB — LIMITE_CAUSA com assinatura estável", async () => {
  const { antiLoop } = await obterPonte();
  const c = (hora: string, id: string) =>
    falha("build", `tsc TS2322 em src/a.ts:10 às 2026-12-14T${hora}Z req ${id}`);
  const d = (n: number) => falha("testes", "caso " + n);
  const ids = ["3f2a9c1e-0b4d-4c2a-9e1f-1a2b3c4d5e6f", "9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d", "deadbeefcafe1234", "0123456789abcdef"];
  assert.equal(
    antiLoop.assinaturaFalhas([c("10:00:00", ids[0]!)]),
    antiLoop.assinaturaFalhas([c("11:30:59", ids[1]!)]),
  );
  const r = antiLoop.simularBloco([
    sessao("03", [c("10:00:00", ids[0]!), d(1), d(2), d(3)], { rotulo: "tipagem" }),
    sessao("03", [c("10:20:00", ids[1]!), d(1), d(2)], { rotulo: "importacao" }),
    sessao("03", [c("10:40:00", ids[2]!), d(1)], { rotulo: "configuracao" }),
    sessao("03", [c("11:00:00", ids[3]!)], { rotulo: "ambiente" }),
    sessao("03", [], { rotulo: "outra-coisa" }),
  ]);
  assert.equal(r.acao, "PARAR");
  assert.equal(r.motivo, "LIMITE_CAUSA");
  assert.equal(r.sessoes, 4);
});

test("AC — LIMITE_BLOCO em 16 sessões", async () => {
  const { antiLoop } = await obterPonte();
  const novas = (t: string, s: number, n: number) =>
    Array.from({ length: n }, (_, j) => falha("testes", `caso ${t}-${s}-${j}`));
  const ticketCheio = (t: string) =>
    Array.from({ length: 6 }, (_, s) => sessao(t, novas(t, s, 5 - s)));
  const r = antiLoop.simularBloco([
    ...ticketCheio("01"),
    ...ticketCheio("02"),
    ...ticketCheio("03"),
  ]);
  assert.equal(r.motivo, "LIMITE_BLOCO");
  assert.equal(r.sessoes, 16);
});

test("AD — VERIFICADOR FAIL → DESENVOLVIMENTO (paridade com roteamento)", async () => {
  const { roteamento } = await obterPonte();
  assert.equal(
    roteamento.rotearEvento({ tipo: "VERIFICADOR", status: "FAIL" }).acao,
    "DESENVOLVIMENTO",
  );
});

test("AE — CT que afrouxa critério → PRESIDENTE", async () => {
  const { roteamento } = await obterPonte();
  const r = roteamento.rotearEvento({
    tipo: "CT_PROPOSTA",
    ticket: "03",
    origem: { ticket: "03", tipo: "FALHA" },
    ticketAntes: ticketDoc(3),
    ticketDepois: ticketDoc(1),
  });
  assert.equal(r.acao, "PARAR");
  assert.equal(r.motivo, "CRITERIO_EM_EXECUCAO");
});

test("AF — ACEITES_ACUMULADOS no 3º", async () => {
  const { antiLoop } = await obterPonte();
  const aceite = (t: string) => ({ tipo: "ACEITE_TRANSFERIDO", ticket: t });
  const r = antiLoop.simularBloco([
    sessao("01", []),
    aceite("01"),
    sessao("02", []),
    aceite("02"),
    sessao("03", []),
    aceite("03"),
  ]);
  assert.equal(r.motivo, "ACEITES_ACUMULADOS");
});

test("AG — enfraquecimento detectado pela ponte", async () => {
  const { antiLoop } = await obterPonte();
  const d =
    'diff --git a/src/trilha.test.ts b/src/trilha.test.ts\n--- a/src/trilha.test.ts\n+++ b/src/trilha.test.ts\n@@ -1,3 +1,3 @@\n test("a", () => {\n-  assert.equal(pontos, 3);\n });\n';
  const achados = antiLoop.detectarEnfraquecimento(d) as unknown[];
  assert.ok(achados.length > 0);
  const r = antiLoop.simularBloco([
    sessao("03", [A]),
    { tipo: "DELTA", ticket: "03", diff: d },
  ]);
  assert.equal(r.motivo, "ENFRAQUECIMENTO");
});

const duvida = (
  temaId: string,
  nivel: string,
  extra: Record<string, unknown> = {},
) => ({
  temaId,
  nivel,
  area: "nenhuma",
  natureza: "REGRA",
  texto: "Qual opção seguir neste ponto?",
  ...extra,
});

test("AH — dúvida na faixa → decisão no ticket", async () => {
  const { roteamento } = await obterPonte();
  const r = roteamento.classificarDuvida({
    ticket: ticketComFaixa(),
    duvida: duvida("ordem dos testes", "L1"),
  });
  assert.equal(r.saida, "DECIDIR_NO_TICKET");
  assert.equal(r.abreCt, false);
});

test("AH2–AH6 / AI / AI2 / AJ — ponte classificarDuvida cobre matriz", async () => {
  const { roteamento } = await obterPonte();
  const ah2 = roteamento.classificarDuvida({
    ticket: ticketComFaixa(),
    duvida: duvida("ordem dos testes", "L3"),
  });
  assert.equal(ah2.destino, "PRESIDENTE");

  const ah3 = roteamento.classificarDuvida({
    ticket: ticketComFaixa(),
    duvida: duvida("ordem dos testes", "L1", {
      natureza: "DADO",
      texto: "gravar a dose do remédio no log",
    }),
  });
  assert.equal(ah3.motivo, "TEXTO_SENSIVEL");
  assert.equal(ah3.destino, "PRESIDENTE");

  const aj = roteamento.classificarDuvida({
    ticket: "# sem faixa\n",
    duvida: duvida("ordem dos testes", "L1"),
  });
  assert.equal(aj.saida, "ESTEIRA_VIGENTE");
  assert.equal(aj.orquestracao, false);
});

test("AH4 — grafia só de TEXTO decide no ticket", async () => {
  const { roteamento } = await obterPonte();
  const r = roteamento.classificarDuvida({
    ticket: ticketComFaixa(),
    duvida: duvida("texto de log", "L1", {
      natureza: "TEXTO",
      texto: "corrigir plural de medicamentos",
      antes: "Lista de medicamento",
      depois: "Lista de medicamentos",
    }),
  });
  assert.equal(r.saida, "DECIDIR_NO_TICKET");
  assert.equal(r.abreCt, false);
});

test("AH5 — TEXTO que muda sentido vai a CT curto, não ao Presidente", async () => {
  const { roteamento } = await obterPonte();
  const r = roteamento.classificarDuvida({
    ticket: ticketComFaixa(),
    duvida: duvida("texto de log", "L2", {
      area: "saude",
      natureza: "TEXTO",
      texto: "ajustar a orientação de dose nos Cuidados",
      antes: "Tome 1 comprimido após o almoço.",
      depois: "Tome 2 comprimidos após o almoço.",
    }),
  });
  assert.equal(r.saida, "CT_CURTO");
  assert.equal(r.dono, "ux-ui");
  assert.notEqual(r.destino, "PRESIDENTE");
});

test("AH6 — TEXTO com delta de lógica é reclassificado", async () => {
  const { roteamento } = await obterPonte();
  const delta =
    "diff --git a/web/src/app/cuidados/dose.ts b/web/src/app/cuidados/dose.ts\n--- a/web/src/app/cuidados/dose.ts\n+++ b/web/src/app/cuidados/dose.ts\n@@ -1,3 +1,3 @@\n-  if (doses > 1) avisar('Dose alta');\n+  if (doses > 2) avisar('Dose alta');\n";
  const r = roteamento.classificarDuvida({
    ticket: ticketComFaixa(),
    duvida: duvida("texto de log", "L1", {
      texto: "ajustar a mensagem de dose",
      natureza: "TEXTO",
      antes: "Dose alta",
      depois: "Doses altas",
      delta,
    }),
  });
  assert.equal(r.reclassificada, true);
  assert.equal(r.naturezaDeclarada, "TEXTO");
  assert.equal(r.destino, "PRESIDENTE");
});

test("AI — dúvida L1/L2 fora da faixa gera CT curto", async () => {
  const { roteamento } = await obterPonte();
  const r = roteamento.classificarDuvida({
    ticket: ticketComFaixa(),
    duvida: duvida("dificuldade do nivel", "L2"),
  });
  assert.equal(r.saida, "CT_CURTO");
  assert.equal(r.dono, "especialista-jogos");
});

test("AI2 — tema outro L1 vai a CT curto com diretor-produto", async () => {
  const { roteamento } = await obterPonte();
  const r = roteamento.classificarDuvida({
    ticket: ticketComFaixa(),
    duvida: duvida("outro", "L1", { texto: "cor do botão de pausa" }),
  });
  assert.equal(r.saida, "CT_CURTO");
  assert.equal(r.dono, "diretor-produto");
  assert.equal(r.decideMerito, false);
});

test("ponte expõe só operações/dados puros de falha-herdada", async () => {
  const ponte = await obterPonte();
  assert.deepEqual(Object.keys(ponte.falhaHerdada).sort(), ["elegivelHerdada"]);
  assert.equal(typeof ponte.falhaHerdada.elegivelHerdada, "function");
  assert.equal("checarNaBase" in ponte.falhaHerdada, false);
  assert.equal("gravarProposta" in ponte.falhaHerdada, false);
  assert.equal("avaliarFalhaHerdada" in ponte.falhaHerdada, false);
});

test("AK/AK2/AK3 — elegivelHerdada puro (sem checarNaBase)", async () => {
  const { falhaHerdada } = await obterPonte();
  const ok = falhaHerdada.elegivelHerdada({
    verificador: {
      status: "NEEDS_DECISION",
      motivos: [{ tipo: "CHECAGEM", checagem: "verificar-tela" }],
    },
    falhas: [{ checagem: "verificar-tela", status: "FAIL", motivo: "sem browser" }],
    criticos: ["authz"],
  });
  assert.equal(ok.ok, true);

  const ak2 = falhaHerdada.elegivelHerdada({
    verificador: { status: "PASS", motivos: [] },
    falhas: [],
    criticos: [],
  });
  assert.equal(ak2.ok, false);
  assert.equal(ak2.motivo, "NAO_E_NEEDS_DECISION");

  const ak3 = falhaHerdada.elegivelHerdada({
    verificador: {
      status: "NEEDS_DECISION",
      motivos: [{ tipo: "CHECAGEM", checagem: "authz" }],
    },
    falhas: [{ checagem: "authz", status: "FAIL", motivo: "x" }],
    criticos: ["authz"],
  });
  assert.equal(ak3.ok, false);
  assert.equal(ak3.motivo, "CHECAGEM_CRITICA");
});

test("A/B/C — roteamento canônico", async () => {
  const { roteamento } = await obterPonte();
  assert.equal(
    roteamento.rotearEvento({
      tipo: "GOVERNANCA",
      nivel: "L2",
      fontesVerificadas: true,
      conflitoMaterial: false,
    }).acao,
    "CONSELHO",
  );
  assert.equal(roteamento.rotearEvento({ tipo: "L3" }).acao, "PARAR");
  assert.equal(
    roteamento.rotearEvento({ tipo: "GATE", status: "BLOCKED", ambienteConfirmado: true })
      .acao,
    "DIAGNOSTICO_LOCAL",
  );
});

test("AN/AO/AQ — dúvida L3 e malformada", async () => {
  const { roteamento, faixa } = await obterPonte();
  const an = roteamento.classificarDuvida({
    ticket: ticketComFaixa(),
    duvida: duvida("aceite no aparelho", "L3"),
  });
  assert.equal(an.destino ?? an.saida, "PRESIDENTE");

  const fora = faixa.decisoesForaDaFaixa({
    antes: ticketComFaixa(),
    depois:
      ticketComFaixa() +
      "\n## Decisões de implementação\n\n- [tema-proibido] decidi sozinho\n",
    autorizados: [],
  });
  assert.ok(fora);

  assert.equal(
    roteamento.duvidaBemFormada({
      temaId: "x",
      nivel: "L1",
      area: "nenhuma",
      natureza: "REGRA",
      texto: "oi",
      opcoes: ["só uma"],
      requisito: { id: "01-C1", caminho: "docs/x.md", linhas: [1, 2] },
    }),
    false,
  );
});

test("F — sem progresso via simularBloco", async () => {
  const { antiLoop } = await obterPonte();
  const r = antiLoop.simularBloco([
    sessao("03", [A, B]),
    sessao("03", [A, B]),
    sessao("03", [A, B]),
  ]);
  assert.equal(r.acao, "PARAR");
  assert.equal(r.motivo, "SEM_PROGRESSO");
});
