// Prova enxuta (EST-F4-D06): pausa e retomada em processos separados, sobre repositório
// descartável do kit, com sessão falsa em processo real. O QG-1 e a leitura do resultado são reais.
import assert from "node:assert/strict";
import { execFile, execFileSync } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, test, type TestContext } from "node:test";
import { fileURLToPath } from "node:url";
import { lerLeituras, lerNumeros } from "../src/enxuto/medicao.ts";
import { montarPacote, TETO_PACOTE } from "../src/enxuto/pacote.ts";
import { carregarNucleo } from "../src/enxuto/nucleo.ts";
import { CAMINHO_TICKET, prepararProva, TICKET } from "./enxuto/preparar-prova.ts";

const COMANDO = fileURLToPath(new URL("./enxuto/comando.ts", import.meta.url));
const ESTADO = "docs/esteira/estado/atual.json";
const nucleo = await carregarNucleo();

async function repo(t: TestContext): Promise<string> {
  const pai = mkdtempSync(join(tmpdir(), "f4-enxuta-"));
  t.after(() => rmSync(pai, { recursive: true, force: true, maxRetries: 5 }));
  return (await prepararProva(join(pai, "repo"))).raiz;
}
type Saida = {
  acao: string; motivo?: string; execucao?: string; pergunta?: string;
  sessoes: { papel: string; status: string; pacoteBytes: number; tokens: unknown; turnos: unknown; custoUsd: unknown; ms: number; foraDoPacote: unknown }[];
};
function comando(raiz: string, args: string[], env: Record<string, string> = {}): Promise<{ exit: number; saida: Saida; bruto: string }> {
  return new Promise((ok, falhar) => {
    const p = execFile(process.execPath, [COMANDO, ...args], { cwd: raiz, encoding: "utf8", timeout: 100_000, windowsHide: true, env: { ...process.env, ...env } }, (_e, out, err) => {
      if (p.signalCode !== null || p.exitCode === null) return falhar(new Error(`o processo tem de terminar sozinho: ${err}`));
      ok({ exit: p.exitCode, saida: JSON.parse(out) as Saida, bruto: out + err });
    });
  });
}
const texto = (raiz: string, rel: string) => readFileSync(join(raiz, rel), "utf8");
const chamadas = (raiz: string) => (existsSync(join(raiz, ".esteira-local/chamadas.txt")) ? texto(raiz, ".esteira-local/chamadas.txt").trim().split("\n") : []);
const foto = (raiz: string) => [texto(raiz, ESTADO), texto(raiz, CAMINHO_TICKET), chamadas(raiz).length].join("\n---\n");
const trocar = (raiz: string, rel: string, de: string | RegExp, por: string) => {
  const antes = texto(raiz, rel), depois = antes.replace(de, por);
  assert.notEqual(antes, depois);
  writeFileSync(join(raiz, rel), depois);
};

// Cada teste usa repositório e processos próprios; 4 por vez para não saturar a máquina.
describe("prova enxuta", { concurrency: 4 }, () => {
test("pausa termina o processo; responder em outro processo retoma sem repetir a sessão; resposta repetida não tem efeito", async (t) => {
  const raiz = await repo(t);
  const p = await comando(raiz, ["iniciar", TICKET]);
  assert.deepEqual([p.exit, p.saida.acao], [0, "PAUSADO"], p.bruto);
  assert.match(p.saida.pergunta ?? "", /1\. Devolver Olá!/);
  assert.equal(chamadas(raiz).length, 1);
  assert.equal(existsSync(join(raiz, ".esteira-local/orquestrador/lock")), false);
  const execucao = p.saida.execucao!;

  // Fora das opções, ou execução desconhecida: nenhum efeito, e a pausa continua válida.
  const antes = foto(raiz);
  for (const [args, motivo] of [
    [["responder", execucao, "3"], "OPCAO_INVALIDA"], [["responder", execucao, "1abc"], "OPCAO_INVALIDA"],
    [["responder", "00000000-0000-4000-8000-000000000000", "1"], "EXECUCAO_DESCONHECIDA"],
  ] as const) {
    const r = await comando(raiz, [...args]);
    assert.deepEqual([r.exit, r.saida.motivo], [2, motivo]);
  }
  assert.equal(foto(raiz), antes);

  const r = await comando(raiz, ["responder", execucao, "1"]);
  assert.deepEqual([r.exit, r.saida.acao, r.saida.motivo], [0, "FIM", "SUCESSO"], r.bruto);
  assert.deepEqual(chamadas(raiz), Array(2).fill(`/implementar ${TICKET} --orquestrado`));
  assert.equal(texto(raiz, CAMINHO_TICKET).split("- [tratamento sem nome] Devolver Olá!").length, 2);
  assert.match(texto(raiz, `.esteira-local/contexto/${TICKET}.md`), /Devolver Olá!.*Presidente/);
  assert.equal(r.saida.sessoes.length, 2);
  for (const s of r.saida.sessoes) {
    assert.equal(s.papel, "DEV");
    assert.ok(s.pacoteBytes > 0 && s.pacoteBytes <= TETO_PACOTE && s.ms > 0);
    assert.deepEqual([s.tokens, s.turnos, s.custoUsd], [{ entrada: 10, saida: 20, cacheLeitura: 300, cacheCriacao: 40 }, 7, 0.25]);
    assert.equal(s.foraDoPacote, "não observável");
  }
  assert.doesNotMatch(r.bruto, /TEXTO-SECRETO/);

  const fim = foto(raiz), relatorio = texto(raiz, `.esteira-local/enxuto/${execucao}/relatorio.json`);
  assert.equal((JSON.parse(relatorio) as Saida).motivo, "SUCESSO");
  const de_novo = await comando(raiz, ["responder", execucao, "1"]);
  assert.deepEqual([de_novo.exit, de_novo.saida.motivo], [2, "SEM_PAUSA_ABERTA"]);
  assert.equal(foto(raiz), fim);
  assert.equal(texto(raiz, `.esteira-local/enxuto/${execucao}/relatorio.json`), relatorio);
});

test("especialista entra só no tema dele, em sessão de Conselho, e o ticket segue sem o Presidente", async (t) => {
  const raiz = await repo(t);
  const r = await comando(raiz, ["iniciar", TICKET], { PROVA_MODO: "especialista" });
  assert.deepEqual([r.saida.acao, r.saida.motivo], ["FIM", "SUCESSO"], r.bruto);
  assert.deepEqual(r.saida.sessoes.map((s) => s.papel), ["DEV", "CONSELHO", "DEV"]);
  assert.match(texto(raiz, `.esteira-local/ct/${TICKET}-ct1.md`), /\*\*Pareceres:\*\* ux-ui\n/);
});

test("tema do desenvolvimento volta ao desenvolvimento, sem especialista", async (t) => {
  const raiz = await repo(t);
  const r = await comando(raiz, ["iniciar", TICKET], { PROVA_MODO: "desenvolvimento" });
  assert.deepEqual([r.saida.acao, r.saida.motivo], ["FIM", "SUCESSO"], r.bruto);
  assert.deepEqual(chamadas(raiz).map((c) => c.split(" ").slice(2).join(" ")), ["--orquestrado", "--orquestrado --decidir-duvida"]);
});

test("sem CLI, com remoto, sem estado ou com lock alheio: para sem abrir sessão", async (t) => {
  const raiz = await repo(t);
  const parar = async (motivo: string, env = {}) => {
    const r = await comando(raiz, ["iniciar", TICKET], env);
    assert.deepEqual([r.exit, r.saida.motivo], [2, motivo], r.bruto);
  };
  await parar("CLI_AUSENTE", { PROVA_SEM_CLI: "1" });
  execFileSync("git", ["remote", "add", "origin", "https://exemplo.invalid/x.git"], { cwd: raiz });
  await parar("REMOTO_PRESENTE");
  execFileSync("git", ["remote", "remove", "origin"], { cwd: raiz });
  mkdirSync(join(raiz, ".esteira-local/orquestrador"), { recursive: true });
  writeFileSync(join(raiz, ".esteira-local/orquestrador/lock"), JSON.stringify({ execucaoId: "outra" }));
  await parar("LOCK_OCUPADO");
  assert.ok(existsSync(join(raiz, ".esteira-local/orquestrador/lock")));
  writeFileSync(join(raiz, ESTADO), "{ruim");
  await parar("CONFIG_INDISPONIVEL");
  assert.equal(chamadas(raiz).length, 0);
});

test("responder sem adaptador, sem estado válido ou com dúvida trocada: para sem efeito", async (t) => {
  const raiz = await repo(t);
  const { execucao } = (await comando(raiz, ["iniciar", TICKET])).saida;
  const original = texto(raiz, ESTADO);
  const parar = async (motivo: string, env = {}) => {
    const antes = foto(raiz);
    assert.equal((await comando(raiz, ["responder", execucao!, "1"], env)).saida.motivo, motivo);
    assert.equal(foto(raiz), antes);
  };
  await parar("CLI_AUSENTE", { PROVA_SEM_CLI: "1" });
  trocar(raiz, ESTADO, "Recusar com erro", "Outra coisa");
  await parar("DUVIDA_DIVERGENTE");
  writeFileSync(join(raiz, ESTADO), "{ruim");
  await parar("CONFIG_INDISPONIVEL");
  writeFileSync(join(raiz, ESTADO), original);
  assert.equal((await comando(raiz, ["responder", execucao!, "2"])).saida.motivo, "SUCESSO");
});

test("sessão que passa do prazo é encerrada com a árvore e para sem repetir", async (t) => {
  const raiz = await repo(t);
  trocar(raiz, "esteira.config.json", '"DEV": 1800000', '"DEV": 1500');
  const r = await comando(raiz, ["iniciar", TICKET], { PROVA_MODO: "travar" });
  assert.deepEqual([r.exit, r.saida.acao, r.saida.motivo], [2, "PARAR", "TIMEOUT"], r.bruto);
  assert.equal(chamadas(raiz).length, 1);
  assert.equal(r.saida.sessoes[0]?.tokens, "não medido");
});

test("repositório descartável: validador da esteira aprova, QG-1 passa e não há remoto", async (t) => {
  const raiz = await repo(t);
  const rodar = (cmd: string, args: string[]) => execFileSync(cmd, args, { cwd: raiz, encoding: "utf8", windowsHide: true });
  rodar(process.execPath, ["scripts/esteira/validar-esteira.mjs"]);
  assert.match(rodar(process.execPath, ["scripts/esteira/qg.mjs", "--perfil", "qg1", "--demanda", "PROVA-F4"]), /PASS/);
  assert.equal(rodar("git", ["remote"]).trim(), "");
});

test("pacote traz ticket, trechos por linha, ficha e decisões", async (t) => {
  const raiz = await repo(t);
  const p = montarPacote(nucleo, { raiz, ticket: TICKET, papel: "DEV" });
  assert.ok(p.ok, JSON.stringify(p));
  const doc = texto(raiz, p.caminho);
  assert.equal(Buffer.byteLength(doc), p.bytes);
  for (const trecho of ["Papel: DEV", "devolve exatamente `Olá, Ana!`", "DEC-01 — Código em JavaScript", "# Ficha do projeto", "## Critérios"]) assert.ok(doc.includes(trecho), trecho);
  assert.ok(!doc.includes("Projeto fictício. Nenhum dado real."), "só o trecho citado, não o documento inteiro");
});

test("pacote acima do teto, trecho ausente ou ticket sem ponteiro: para com o motivo e não grava", async (t) => {
  const raiz = await repo(t);
  const original = texto(raiz, CAMINHO_TICKET);
  const falha = (motivo: RegExp) => {
    const p = montarPacote(nucleo, { raiz, ticket: TICKET, papel: "DEV" });
    assert.ok(!p.ok);
    assert.match(p.motivo, motivo);
    assert.equal(existsSync(join(raiz, `.esteira-local/contexto/${TICKET}.md`)), false);
    writeFileSync(join(raiz, CAMINHO_TICKET), original);
  };
  trocar(raiz, CAMINHO_TICKET, "linhas 5–7", "linhas 5–700");
  falha(/^TRECHO_AUSENTE: SAU-01/);
  trocar(raiz, CAMINHO_TICKET, "linhas 5–7", "linhas 9–12");
  falha(/^TRECHO_AUSENTE: SAU-01/);
  trocar(raiz, CAMINHO_TICKET, "docs/requisitos.md, linhas 5–7", "../fora.md, linhas 1–2");
  falha(/^CITACAO_INVALIDA/);
  trocar(raiz, CAMINHO_TICKET, "## Requisitos", "## Outra");
  falha(/^SEM_REQUISITOS/);
  trocar(raiz, CAMINHO_TICKET, ".esteira-local/contexto/", "outro/");
  falha(/^TICKET_SEM_PONTEIRO/);
  appendFileSync(join(raiz, CAMINHO_TICKET), "x".repeat(TETO_PACOTE));
  falha(/^PACOTE_ACIMA_DO_TETO: \d+ bytes/);
});

test("consumo: só números; formato desconhecido vira não medido", () => {
  const n = lerNumeros(JSON.stringify({ type: "result", result: "texto", num_turns: 3, total_cost_usd: 1, usage: { input_tokens: 1 },
    modelUsage: { a: { inputTokens: 5, outputTokens: 6, cacheReadInputTokens: 7, cacheCreationInputTokens: 8 }, b: { inputTokens: 1, outputTokens: 1, cacheReadInputTokens: 1, cacheCreationInputTokens: 1 } } }));
  assert.deepEqual(n, { tokens: { entrada: 6, saida: 7, cacheLeitura: 8, cacheCriacao: 9 }, custoUsd: 1, turnos: 3 });
  const vazio = { tokens: "não medido", custoUsd: "não medido", turnos: "não medido" };
  assert.deepEqual(lerNumeros("não é json"), vazio);
  assert.deepEqual(lerNumeros('{"num_turns":"x"}'), vazio);
});

test("leituras fora do pacote saem da transcrição, com subagentes; sem transcrição, não observável", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "f4-transcricao-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const raiz = join(dir, "repo"), id = "11111111-1111-4111-8111-111111111111", pacote = ".esteira-local/contexto/x.md";
  const uso = (name: string, input: object) => JSON.stringify({ message: { content: [{ type: "tool_use", name, input }] } }) + "\n";
  mkdirSync(join(dir, "projetos/p", id, "subagents"), { recursive: true });
  writeFileSync(join(dir, `projetos/p/${id}.jsonl`), uso("Read", { file_path: join(raiz, pacote) }) + uso("Read", { file_path: join(raiz, "docs/a.md") }) + uso("Agent", { subagent_type: "verificador" }) + "lixo\n");
  writeFileSync(join(dir, "projetos/p", id, "subagents/agent-1.jsonl"), uso("Read", { file_path: join(raiz, "docs/b.md") }) + uso("Read", { file_path: join(raiz, "docs/a.md") }));
  assert.deepEqual(lerLeituras({ raiz, sessaoId: id, pacote, projetos: join(dir, "projetos") }), { foraDoPacote: ["docs/a.md", "docs/b.md"], agentes: ["verificador"] });
  assert.deepEqual(lerLeituras({ raiz, sessaoId: id, pacote, projetos: join(dir, "nada") }), { foraDoPacote: "não observável", agentes: "não observável" });
});
});
