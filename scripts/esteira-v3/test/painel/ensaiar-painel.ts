// Fase A do EST-LAB-P01: ensaio completo com executor falso. Não chama IA, não usa a rede e não
// altera o projeto; cada cenário roda em repositório descartável próprio, apagado no fim.
//   node scripts/esteira-v3/test/painel/ensaiar-painel.ts
import assert from "node:assert/strict";
import { execFile, execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { conferir } from "./conferir-painel.mjs";
import { PASTA, prepararPainel, TICKET } from "./preparar-painel.ts";

const PROJETO = fileURLToPath(new URL("../../../../", import.meta.url)), COMANDO = fileURLToPath(new URL("./comando-falso.ts", import.meta.url));
type Saida = { acao: string; motivo?: string; execucao?: string; pergunta?: string; sessoes: { papel: string; status: string }[] };
const git = (cwd: string, ...a: string[]) => execFileSync("git", a, { cwd, encoding: "utf8", windowsHide: true }).trim();
const foto = () => `${git(PROJETO, "rev-parse", "HEAD")}\n${git(PROJETO, "remote", "-v")}\n${git(PROJETO, "status", "--porcelain", "-uall")}\n${git(PROJETO, "diff", "HEAD")}`;

function rodar(raiz: string, modo: string, ...args: string[]): Promise<Saida> {
  return new Promise((ok, falhar) => {
    execFile(process.execPath, [COMANDO, ...args], { cwd: raiz, encoding: "utf8", timeout: 180_000, windowsHide: true, env: { ...process.env, ENSAIO_MODO: modo } }, (_e, out, err) => {
      try { ok(JSON.parse(out) as Saida); } catch { falhar(new Error(`saída ilegível: ${err.slice(0, 300)}`)); }
    });
  });
}
const chamadas = (raiz: string) => (existsSync(join(raiz, ".esteira-local/chamadas.txt")) ? readFileSync(join(raiz, ".esteira-local/chamadas.txt"), "utf8").trim().split("\n") : []);
const fonte = (raiz: string) => ["docs/requisitos.md", `${PASTA}/${TICKET}.md`, "docs/esteira/estado/atual.json"].map((a) => readFileSync(join(raiz, a), "utf8")).join("\0");

const aprovarEntrega = async (raiz: string, exceto: string[] = []) => {
  const falhas = (await conferir(raiz)).casos.filter((c) => !c.ok && !exceto.includes(c.id));
  assert.deepEqual(falhas, []);
};
const CENARIOS: [string, string, (raiz: string) => Promise<void>][] = [
  ...([1, 2] as const).map((opcao): [string, string, (raiz: string) => Promise<void>] => ["CA04 CA05 CA14", `pausa, fecha o processo e retoma com a sua resposta ${opcao}; repetida ou inválida não tem efeito`, async (raiz) => {
    const p = await rodar(raiz, "presidente", "iniciar", TICKET);
    assert.equal(p.acao, "PAUSADO"); assert.match(p.pergunta ?? "", /condicional/); assert.equal(chamadas(raiz).length, 1);
    const antes = fonte(raiz);
    assert.equal((await rodar(raiz, "presidente", "responder", p.execucao!, "9")).motivo, "OPCAO_INVALIDA");
    assert.equal((await rodar(raiz, "presidente", "responder", "00000000-0000-4000-8000-000000000000", "1")).motivo, "EXECUCAO_DESCONHECIDA");
    assert.equal(fonte(raiz), antes); assert.equal(chamadas(raiz).length, 1);
    const f = await rodar(raiz, "presidente", "responder", p.execucao!, String(opcao));
    assert.equal(f.acao, "FIM", f.motivo); assert.deepEqual(f.sessoes.map((s) => s.status), ["DUVIDA", "SUCESSO"]);
    const fim = fonte(raiz);
    assert.equal((await rodar(raiz, "presidente", "responder", p.execucao!, String(opcao))).motivo, "SEM_PAUSA_ABERTA");
    assert.equal(fonte(raiz), fim); assert.equal(chamadas(raiz).length, 2);
    await aprovarEntrega(raiz);
  }]),
  ["CA06", "dúvida de texto vai ao ux-ui, sem chegar a você", async (raiz) => {
    const f = await rodar(raiz, "especialista", "iniciar", TICKET);
    assert.equal(f.acao, "FIM", f.motivo); assert.deepEqual(f.sessoes.map((s) => s.papel), ["DEV", "CONSELHO", "DEV"]);
    await aprovarEntrega(raiz, ["CA03"]);
  }],
  ["CA06", "dúvida de nome interno fica no desenvolvimento, sem especialista", async (raiz) => {
    const f = await rodar(raiz, "desenvolvimento", "iniciar", TICKET);
    assert.equal(f.acao, "FIM", f.motivo); assert.deepEqual(f.sessoes.map((s) => s.papel), ["DEV", "DEV"]);
  }],
  ["CA07", "teste quebrado: para, sem repetir sem fim", async (raiz) => {
    const f = await rodar(raiz, "falha-tecnica", "iniciar", TICKET);
    assert.equal(f.acao, "PARAR"); assert.equal(chamadas(raiz).length, 1);
  }],
  ["CA08", "verificador reprova: a esteira não declara sucesso", async (raiz) => {
    const f = await rodar(raiz, "verificador-reprova", "iniciar", TICKET);
    assert.equal(f.acao, "PARAR"); assert.ok(!f.sessoes.some((s) => s.status === "SUCESSO"));
  }],
];

const antes = foto(), casos: { ca: string; nome: string; ok: boolean; ms: number; erro?: string }[] = [];
for (const [ca, nome, f] of CENARIOS) {
  const pai = mkdtempSync(join(tmpdir(), "ensaio-painel-")), inicio = Date.now();
  let erro: string | undefined;
  try { await f((await prepararPainel(join(pai, "repo"))).raiz); } catch (e) { erro = String((e as Error).message).replace(/\s+/g, " ").slice(0, 400); }
  rmSync(pai, { recursive: true, force: true, maxRetries: 5 });
  casos.push({ ca, nome, ok: !erro, ms: Date.now() - inicio, ...(erro ? { erro } : {}) });
  console.log(`${erro ? "FALHA" : "OK   "} ${ca} — ${nome}${erro ? `\n      ${erro}` : ""}`);
}
const intacto = foto() === antes;
casos.push({ ca: "CA09", nome: "projeto intacto: mesmo commit, remoto e arquivos", ok: intacto, ms: 0 });
console.log(`${intacto ? "OK   " : "FALHA"} CA09 — projeto intacto: mesmo commit, remoto e arquivos`);
const passou = casos.every((c) => c.ok);
const relatorio = { ensaio: "EST-LAB-P01", fase: "A", executor: "FALSO", revisao: git(PROJETO, "rev-parse", "HEAD"), data: new Date().toISOString(), node: process.version, sistema: process.platform, resultado: passou ? "PASS" : "FAIL", tokens: "NÃO COLETADO (sem IA)", casos };
const saida = join(PROJETO, ".esteira-local", "ensaio-painel");
mkdirSync(saida, { recursive: true });
writeFileSync(join(saida, "relatorio.json"), JSON.stringify(relatorio, null, 2) + "\n");
console.log(`\nFase A: ${relatorio.resultado}. Relatório: ${join(saida, "relatorio.json")}`);
process.exitCode = passou ? 0 : 1;
