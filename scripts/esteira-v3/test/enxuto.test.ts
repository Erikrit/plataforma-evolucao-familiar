// Prova enxuta (EST-F4-D06): pausa e retomada em processos separados, sobre repositório
// descartável do kit, com sessão falsa em processo real. O QG-1 e a leitura do resultado são reais.
import assert from "node:assert/strict";
import { execFile, execFileSync, spawn } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, test, type TestContext } from "node:test";
import { fileURLToPath } from "node:url";
import { lerLeituras, lerNumeros } from "../src/enxuto/medicao.ts";
import { montarPacote, TETO_PACOTE } from "../src/enxuto/pacote.ts";
import { carregarNucleo } from "../src/enxuto/nucleo.ts";
import { decidirNoRequisito } from "../src/enxuto/requisito.ts";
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
  gravacao?: { arquivo: string; linha: number; opcoes: { opcao: number; texto: string }[] };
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

test("queda no desenvolvimento depois da resposta: a mesma opção continua a execução, mesmo com código pela metade", async (t) => {
  const raiz = await repo(t), lock = join(raiz, ".esteira-local/orquestrador/lock"), pid = join(raiz, ".esteira-local/pid.txt");
  const { execucao } = (await comando(raiz, ["iniciar", TICKET])).saida;
  const p = spawn(process.execPath, [COMANDO, "responder", execucao!, "1"], { cwd: raiz, stdio: "ignore", windowsHide: true, env: { ...process.env, PROVA_MODO: "travar-parcial" } });
  const fechou = new Promise((ok) => p.once("exit", ok));
  for (let i = 0; i < 300 && !(existsSync(pid) && texto(raiz, ".esteira-local/pid.txt")); i++) await new Promise((ok) => setTimeout(ok, 100));
  p.kill("SIGKILL");
  await fechou;
  // No Windows a sessão filha cai junto com o pai; em outros sistemas ela sobrevive.
  try { process.kill(Number(texto(raiz, ".esteira-local/pid.txt")), "SIGKILL"); } catch (e) { assert.equal((e as NodeJS.ErrnoException).code, "ESRCH"); }
  assert.equal(chamadas(raiz).length, 2);

  // A trava fica e a recusa mostra de quem é; soltar é do humano.
  const presa = await comando(raiz, ["responder", execucao!, "1"]);
  assert.equal(presa.saida.motivo, "LOCK_OCUPADO");
  assert.equal((presa.saida as { trava?: { pid: number } }).trava?.pid, p.pid);
  rmSync(lock);

  const antes = foto(raiz);
  assert.equal((await comando(raiz, ["responder", execucao!, "2"])).saida.motivo, "RESPOSTA_DIVERGENTE");
  assert.equal(foto(raiz), antes);
  const r = await comando(raiz, ["responder", execucao!, "1"]);
  assert.deepEqual([r.exit, r.saida.acao, r.saida.motivo], [0, "FIM", "SUCESSO"], r.bruto);
  assert.equal(texto(raiz, "docs/requisitos.md").split("Decisão do Presidente (").length, 2);
  assert.equal(texto(raiz, CAMINHO_TICKET).split("- [tratamento sem nome] Devolver Olá!").length, 2);
  assert.equal(chamadas(raiz).length, 3);
  assert.equal((await comando(raiz, ["responder", execucao!, "1"])).saida.motivo, "SEM_PAUSA_ABERTA");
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

// ---------------------------------------------------------------- D07: a decisão chega ao requisito

const REQUISITOS = "docs/requisitos.md";
const OPCOES = ["Devolver Olá!", "Recusar com erro"];
const hoje = () => new Date().toLocaleDateString("pt-BR");
const frase = (execucao: string, opcao: number) =>
  ` **Decisão do Presidente (${hoje()}, tema "tratamento sem nome", execução ${execucao}): ${OPCOES[opcao - 1]}. Prevalece sobre o texto anterior deste requisito.**`;
/** O documento com a frase no fim da linha 12, a última do trecho citado, e nada mais. */
const comFrase = (doc: string, texto: string) => doc.split("\n").map((l, i) => (i !== 11 ? l : l.endsWith("\r") ? `${l.slice(0, -1)}${texto}\r` : l + texto)).join("\n");
const paraCrlf = (raiz: string, rel: string) => writeFileSync(join(raiz, rel), texto(raiz, rel).replace(/\r?\n/g, "\r\n"));
const semLfSolto = (doc: string) => !/(^|[^\r])\n/.test(doc);
const vezes = (doc: string, parte: string) => doc.split(parte).length - 1;
const fotoCompleta = (raiz: string) => `${foto(raiz)}\n---\n${existsSync(join(raiz, REQUISITOS)) ? texto(raiz, REQUISITOS) : "ausente"}`;
const temporarios = (raiz: string) => ["docs", "docs/esteira/estado", "docs/esteira/tickets/prova-f4"].flatMap((p) => readdirSync(join(raiz, p))).filter((f) => f.includes("tmp"));
const semLock = (raiz: string) => rmSync(join(raiz, ".esteira-local/orquestrador/lock"));

/** Responde e cai no ponto pedido; o lock fica, como numa queda real, e é retirado à mão. */
function derrubar(raiz: string, execucao: string, opcao: string, queda: string): Promise<void> {
  return new Promise((ok, falhar) => {
    const p = execFile(process.execPath, [COMANDO, "responder", execucao, opcao], { cwd: raiz, timeout: 100_000, windowsHide: true, env: { ...process.env, PROVA_QUEDA: queda } }, (_e, out, err) => {
      if (p.exitCode !== 9) return falhar(new Error(`a queda simulada não ocorreu (${p.exitCode}): ${out}${err}`));
      semLock(raiz);
      ok();
    });
  });
}

test("a pausa mostra o texto e o arquivo de cada opção; a resposta chega ao requisito e ao pacote seguinte", async (t) => {
  const raiz = await repo(t), original = texto(raiz, REQUISITOS);
  const { saida } = await comando(raiz, ["iniciar", TICKET]);
  const execucao = saida.execucao!;
  assert.equal(saida.gravacao?.arquivo, REQUISITOS);
  assert.equal(saida.gravacao.linha, 12);
  assert.deepEqual(saida.gravacao.opcoes, [1, 2].map((opcao) => ({ opcao, texto: frase(execucao, opcao).trim() })));
  assert.equal(texto(raiz, REQUISITOS), original, "a pausa não grava");

  const r = await comando(raiz, ["responder", execucao, "1"]);
  assert.equal(r.saida.motivo, "SUCESSO", r.bruto);
  assert.equal(texto(raiz, REQUISITOS), comFrase(original, frase(execucao, 1)));
  const pacote = texto(raiz, `.esteira-local/contexto/${TICKET}.md`);
  const trecho = pacote.slice(pacote.indexOf("### SAU-02"), pacote.indexOf("### DEC-01"));
  assert.ok(trecho.includes(frase(execucao, 1)), trecho);
  assert.match(trecho, /Prevalece sobre o texto anterior deste requisito\./);
  const estado = JSON.parse(texto(raiz, ESTADO)) as { demanda: { ticketAtivo: { duvidasResolvidas: { fonte: string }[] } } };
  assert.deepEqual(estado.demanda.ticketAtivo.duvidasResolvidas.map((d) => d.fonte), [REQUISITOS]);
  assert.deepEqual(temporarios(raiz), []);

  await comando(raiz, ["responder", execucao, "1"]);
  assert.equal(vezes(texto(raiz, REQUISITOS), "Decisão do Presidente"), 1);
});

for (const [nome, alvo] of [["do requisito", "requisitos.md"], ["do ticket", `${TICKET}.md`], ["do estado", "atual.json"]] as const) {
  test(`queda depois da gravação ${nome}: outra resposta é recusada; a mesma completa sem duplicar, em CRLF`, async (t) => {
    const raiz = await repo(t);
    const execucao = (await comando(raiz, ["iniciar", TICKET])).saida.execucao!;
    for (const rel of [REQUISITOS, CAMINHO_TICKET, ESTADO]) paraCrlf(raiz, rel);
    const original = texto(raiz, REQUISITOS);
    await derrubar(raiz, execucao, "1", `depois:${alvo}`);
    for (const rel of [REQUISITOS, CAMINHO_TICKET, ESTADO]) assert.ok(semLfSolto(texto(raiz, rel)), rel);
    // Ordem: requisito, ticket, estado.
    assert.equal(vezes(texto(raiz, REQUISITOS), frase(execucao, 1)), 1);
    assert.equal(texto(raiz, CAMINHO_TICKET).includes(execucao), alvo !== "requisitos.md");
    assert.equal(texto(raiz, ESTADO).includes(execucao), alvo === "atual.json");

    const antes = fotoCompleta(raiz);
    const outra = await comando(raiz, ["responder", execucao, "2"]);
    assert.deepEqual([outra.exit, outra.saida.motivo], [2, "RESPOSTA_DIVERGENTE"], outra.bruto);
    assert.equal(fotoCompleta(raiz), antes);

    const r = await comando(raiz, ["responder", execucao, "1"]);
    assert.equal(r.saida.motivo, "SUCESSO", r.bruto);
    assert.equal(texto(raiz, REQUISITOS), comFrase(original, frase(execucao, 1)));
    assert.equal(vezes(texto(raiz, CAMINHO_TICKET), `Devolver Olá! (Presidente, ${execucao})`), 1);
    assert.ok(semLfSolto(texto(raiz, CAMINHO_TICKET)));
    assert.equal(vezes(texto(raiz, ESTADO), execucao), 1);
    assert.equal(chamadas(raiz).length, 2);
  });
}

test("queda antes da primeira gravação: vale a resposta nova, não a que ficou no checkpoint", async (t) => {
  const raiz = await repo(t), original = texto(raiz, REQUISITOS);
  const execucao = (await comando(raiz, ["iniciar", TICKET])).saida.execucao!;
  await derrubar(raiz, execucao, "1", "antes:requisitos.md");
  assert.equal(texto(raiz, REQUISITOS), original);
  const r = await comando(raiz, ["responder", execucao, "2"]);
  assert.equal(r.saida.motivo, "SUCESSO", r.bruto);
  assert.equal(texto(raiz, REQUISITOS), comFrase(original, frase(execucao, 2)));
  assert.match(texto(raiz, CAMINHO_TICKET), /- \[tratamento sem nome\] Recusar com erro/);
  assert.doesNotMatch(texto(raiz, CAMINHO_TICKET), /- \[tratamento sem nome\] Devolver/);
  assert.deepEqual(temporarios(raiz), []);
});

// Trechos de 4 linhas com o ID na primeira; a decisão iria para a última.
const SEM_LUGAR: [string, string[]][] = [
  ["vazia", ["SAU-02 texto", "", "texto", ""]],
  ["título", ["SAU-02 texto", "", "texto", "## Título"]],
  ["bloco de código", ["SAU-02 texto", "```js", "x", "```"]],
  ["bloco de código", ["SAU-02 texto", "", "```js", "x"]],
  ["bloco de código", ["SAU-02 texto", "", "    x", "    y"]],
  ["tabela", ["SAU-02 texto", "| a | b |", "|---|---|", "| 1 | 2 |"]],
];
const semLugar = (nome: string) => new RegExp(`^LINHA_SEM_LUGAR: .*\\(${nome}\\)$`);

test("requisito onde a decisão não cabe: para antes da pausa, com o motivo", async (t) => {
  const raiz = await repo(t), estado = texto(raiz, ESTADO), caminho = "docs/casos.md";
  const parar = async (nome: string, requisito: object, motivo: RegExp) => {
    writeFileSync(join(raiz, ESTADO), estado);
    const ticket = texto(raiz, CAMINHO_TICKET);
    const r = await comando(raiz, ["iniciar", TICKET], { PROVA_REQUISITO: JSON.stringify(requisito) });
    assert.deepEqual([r.exit, r.saida.acao], [2, "PARAR"], `${nome}: ${r.bruto}`);
    assert.match(r.saida.motivo ?? "", motivo, nome);
    assert.equal(r.saida.pergunta, undefined);
    assert.equal(texto(raiz, CAMINHO_TICKET), ticket);
  };
  await parar("arquivo ausente", { id: "SAU-02", caminho: "docs/nao-existe.md", linhas: [1, 2] }, /^REQUISITO_ILEGIVEL: docs\/nao-existe\.md/);
  await parar("ID fora das linhas", { id: "SAU-02", caminho: REQUISITOS, linhas: [5, 7] }, /^TRECHO_AUSENTE: SAU-02/);
  for (const [nome, linhas] of SEM_LUGAR) {
    writeFileSync(join(raiz, caminho), [...linhas, "depois"].join("\n"));
    await parar(nome, { id: "SAU-02", caminho, linhas: [1, 4] }, semLugar(nome));
  }
});

test("requisito alterado durante a pausa: responder recusa sem gravar e a pausa continua aberta", async (t) => {
  const raiz = await repo(t), original = texto(raiz, REQUISITOS);
  const execucao = (await comando(raiz, ["iniciar", TICKET])).saida.execucao!;
  const linhas = original.split("\n");
  const recusar = async (motivo: RegExp) => {
    const antes = fotoCompleta(raiz);
    const r = await comando(raiz, ["responder", execucao, "1"]);
    assert.equal(r.exit, 2);
    assert.match(r.saida.motivo ?? "", motivo);
    assert.equal(fotoCompleta(raiz), antes);
    assert.equal(existsSync(join(raiz, ".esteira-local/orquestrador/lock")), false);
  };
  rmSync(join(raiz, REQUISITOS));
  await recusar(/^REQUISITO_ILEGIVEL/);
  writeFileSync(join(raiz, REQUISITOS), "\n\n\n\n\n" + original);
  await recusar(/^TRECHO_AUSENTE/);
  for (const [nome, trecho] of SEM_LUGAR) {
    writeFileSync(join(raiz, REQUISITOS), [...linhas.slice(0, 8), ...trecho, ""].join("\n"));
    await recusar(semLugar(nome));
  }
  writeFileSync(join(raiz, REQUISITOS), original);
  assert.equal((await comando(raiz, ["responder", execucao, "1"])).saida.motivo, "SUCESSO");
});

test("última linha do trecho: onde a decisão cabe e onde não cabe", (t) => {
  const raiz = mkdtempSync(join(tmpdir(), "f4-requisito-"));
  t.after(() => rmSync(raiz, { recursive: true, force: true }));
  const DECISAO = { temaId: "t", execucao: "e", decisao: "sim" };
  const conferir = (linhas: string[], ate: number, id = "R-1", caminho = "r.md") => {
    writeFileSync(join(raiz, caminho), linhas.join("\n"));
    const r = decidirNoRequisito(raiz, { id, caminho, linhas: [1, ate] }, DECISAO);
    return "motivo" in r ? r.motivo : "cabe";
  };
  for (const linhas of [["R-1 texto"], ["R-1", "- item"], ["- R-1", "    - item aninhado"], ["R-1", "```", "x", "```", "texto"], ["R-1 usa `a | b`"], ["R-1 em #1"]]) {
    assert.equal(conferir(linhas, linhas.length), "cabe", linhas.join("/"));
  }
  assert.match(conferir(["R-1", "", "    codigo()"], 3), /bloco de código/);
  assert.match(conferir(["R-1", "~~~", "```", "x"], 4), /bloco de código/);
  assert.match(conferir(["R-1", "", "Título", "---"], 3), /título/);
  assert.match(conferir(["R-1", "---"], 2), /título/);
  assert.match(conferir(["R-1", "", "a | b", "--- | ---", "1 | 2"], 5), /tabela/);
  assert.match(conferir(["R-1", "> ## Título"], 2), /título/);
  assert.match(conferir(["R-12 texto"], 1), /^TRECHO_AUSENTE/);
  assert.match(conferir(["R-1"], 2), /^TRECHO_AUSENTE/);
  assert.match(conferir(['{"id":"R-1"}'], 1, "R-1", "r.json"), /^REQUISITO_ILEGIVEL/);
  writeFileSync(join(raiz, "latin.md"), Buffer.from([0x52, 0x2d, 0x31, 0x20, 0xe1]));
  assert.match(JSON.stringify(decidirNoRequisito(raiz, { id: "R-1", caminho: "latin.md", linhas: [1, 1] }, DECISAO)), /REQUISITO_ILEGIVEL/);
});

// ---------------------------------------------------------------- D07: correções do verificador

test("citação da dúvida que o pacote não mostraria: para antes da pausa, sem gravar", async (t) => {
  const raiz = await repo(t), estado = texto(raiz, ESTADO);
  writeFileSync(join(raiz, REQUISITOS), texto(raiz, REQUISITOS) + "Linha 13, fora da citação do ticket.\n\nSAU-03 — não citado no ticket.\n");
  const iniciar = (requisito: object) => {
    writeFileSync(join(raiz, ESTADO), estado);
    return comando(raiz, ["iniciar", TICKET], { PROVA_REQUISITO: JSON.stringify(requisito) });
  };
  const antes = [texto(raiz, REQUISITOS), texto(raiz, CAMINHO_TICKET)];
  for (const requisito of [{ id: "SAU-02", caminho: REQUISITOS, linhas: [9, 13] }, { id: "SAU-03", caminho: REQUISITOS, linhas: [15, 15] }]) {
    const r = await iniciar(requisito);
    assert.deepEqual([r.exit, r.saida.acao], [2, "PARAR"], r.bruto);
    assert.match(r.saida.motivo ?? "", new RegExp(`^CITACAO_FORA_DO_TICKET: ${requisito.id}`));
    assert.deepEqual([texto(raiz, REQUISITOS), texto(raiz, CAMINHO_TICKET)], antes);
  }
  // Trecho menor, dentro do que o ticket cita: o pacote mostra, então a pausa segue.
  const r = await iniciar({ id: "SAU-02", caminho: REQUISITOS, linhas: [9, 11] });
  assert.equal(r.saida.acao, "PAUSADO", r.bruto);
});

test("requisito no próprio ticket: acima das decisões completa depois da queda; se as linhas se deslocariam, para antes da pausa", async (t) => {
  const raiz = await repo(t), estado = texto(raiz, ESTADO), original = texto(raiz, CAMINHO_TICKET);
  const iniciar = (id: string) => {
    const linha = texto(raiz, CAMINHO_TICKET).split("\n").findIndex((l) => l.startsWith(`- [ ] ${id}`)) + 1;
    assert.ok(linha > 0);
    writeFileSync(join(raiz, ESTADO), estado);
    return comando(raiz, ["iniciar", TICKET], { PROVA_REQUISITO: JSON.stringify({ id, caminho: CAMINHO_TICKET, linhas: [linha, linha] }) });
  };
  // Com seção depois das decisões, a linha nova da decisão deslocaria citações, acima ou abaixo dela.
  const comNotas = `${original}\n## Notas\n\n- [ ] REQ-9 — sem regra\n`;
  writeFileSync(join(raiz, CAMINHO_TICKET), comNotas);
  for (const id of ["REQ-9", "SAU-02"]) {
    const r = await iniciar(id);
    assert.deepEqual([r.exit, r.saida.acao], [2, "PARAR"], r.bruto);
    assert.match(r.saida.motivo ?? "", /^LINHA_SEM_LUGAR: .*deslocaria/);
    assert.equal(texto(raiz, CAMINHO_TICKET), comNotas);
  }

  writeFileSync(join(raiz, CAMINHO_TICKET), original);
  const p = await iniciar("SAU-02");
  assert.equal(p.saida.acao, "PAUSADO", p.bruto);
  const execucao = p.saida.execucao!;
  await derrubar(raiz, execucao, "1", "antes:atual.json");
  const r = await comando(raiz, ["responder", execucao, "1"]);
  assert.equal(r.saida.motivo, "SUCESSO", r.bruto);
  const depois = texto(raiz, CAMINHO_TICKET), corte = original.indexOf("## Decisões de implementação");
  assert.equal(depois.slice(0, depois.indexOf("## Decisões de implementação")),
    original.slice(0, corte).replace(/^- \[ \] SAU-02.*$/m, (l) => l + frase(execucao, 1)));
  assert.equal(vezes(depois, `Devolver Olá! (Presidente, ${execucao})`), 1);
});

test("cerca que não fecha o bloco de código: a linha seguinte continua sem lugar", (t) => {
  const raiz = mkdtempSync(join(tmpdir(), "f4-cerca-"));
  t.after(() => rmSync(raiz, { recursive: true, force: true }));
  const conferir = (linhas: string[]) => {
    writeFileSync(join(raiz, "r.md"), linhas.join("\n"));
    const r = decidirNoRequisito(raiz, { id: "R-1", caminho: "r.md", linhas: [1, linhas.length] }, { temaId: "t", execucao: "e", decisao: "sim" });
    return "motivo" in r ? r.motivo : "cabe";
  };
  for (const linhas of [
    ["R-1", "```", "    ```", "codigo"], ["R-1", "```", "\t```", "codigo"], ["R-1", "```", "> ```", "codigo"], ["R-1", "```", "- ```", "codigo"],
    // Sair da citação ou do item encerra o bloco: a cerca seguinte abre outro.
    ["R-1", "> ```", "", "```", "codigo"], ["R-1", "> ```", "", "> ```", "> codigo"], ["R-1", "- ```", "```", "codigo"],
  ]) assert.match(conferir(linhas), /bloco de código/, linhas.join("/"));
  for (const linhas of [
    ["R-1", "```", "    ```", "x", "```", "texto"], ["R-1", "```", "x", "  ```", "texto"], ["R-1", "````", "```", "````", "texto"],
    ["R-1", "> ```", "> x", "> ```", "> texto"], ["R-1", "- ```js", "  x", "  ```", "- texto"], ["R-1", "1. item", "   ```", "   x", "   ```", "2. texto"],
  ]) assert.equal(conferir(linhas), "cabe", linhas.join("/"));
});
});
