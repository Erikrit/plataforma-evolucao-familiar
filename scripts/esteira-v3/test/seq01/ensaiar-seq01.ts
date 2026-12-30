// Fase A do ensaio SEQ-01: a rota inteira com executor falso. Não chama IA, não usa a rede e não
// altera o projeto; cada cenário roda em repositório descartável próprio, apagado no fim.
//   node scripts/esteira-v3/test/seq01/ensaiar-seq01.ts [parte do nome do cenário]
import assert from "node:assert/strict";
import { execFile, execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { conferir, conferirL3 } from "./conferir-seq01.mjs";
import { PASTA, prepararSeq01, TICKETS, type Caso } from "./preparar-seq01.ts";

const PROJETO = fileURLToPath(new URL("../../../../", import.meta.url)), COMANDO = fileURLToPath(new URL("./comando-falso.ts", import.meta.url));
type Saida = { acao: string; motivo?: string; execucao?: string; pergunta?: string; sessoes: { papel: string; status: string; pacoteBytes: number }[] };
const git = (cwd: string, ...a: string[]) => execFileSync("git", a, { cwd, encoding: "utf8", windowsHide: true }).trim();
const foto = () => `${git(PROJETO, "rev-parse", "HEAD")}\n${git(PROJETO, "remote", "-v")}\n${git(PROJETO, "status", "--porcelain", "-uall")}\n${git(PROJETO, "diff", "HEAD")}`;
const rodar = (raiz: string, modo: string, ...args: string[]) => new Promise<Saida>((ok, falhar) => {
  execFile(process.execPath, [COMANDO, ...args], { cwd: raiz, encoding: "utf8", timeout: 180_000, windowsHide: true, env: { ...process.env, ENSAIO_MODO: modo } }, (_e, out, err) => {
    try { ok(JSON.parse(out) as Saida); } catch { falhar(new Error(`saída ilegível: ${err.slice(0, 300)}`)); }
  });
});
const chamadas = (raiz: string) => readFileSync(join(raiz, ".esteira-local/chamadas.txt"), "utf8").trim().split("\n");
const fonte = (raiz: string, ticket: string) => ["docs/requisitos.md", `${PASTA}/${ticket}.md`, "docs/esteira/estado/atual.json"].map((a) => readFileSync(join(raiz, a), "utf8")).join("\0");
const ruins = (casos: { ok: boolean; id: string; nome: string; erro?: string }[]) => casos.filter((c) => !c.ok).map((c) => `${c.id} ${c.nome}: ${c.erro}`);

const pacotes: Record<string, number> = {};
const defeito = (modo: string, id: string): [Caso, string, (raiz: string) => Promise<void>] => ["positivo", `defeito plantado "${modo}": o conferidor percebe em ${id}`, async (raiz) => {
  const f = await rodar(raiz, modo, "iniciar", TICKETS.positivo);
  assert.equal(f.acao, "FIM", f.motivo);
  const falhos = (await conferir(raiz)).casos.filter((c) => !c.ok).map((c) => c.id);
  assert.ok(falhos.some((x) => x.includes(id)), `não percebido: ${falhos.join(", ") || "nenhuma falha"}`);
}];
const CENARIOS: [Caso, string, (raiz: string) => Promise<void>][] = [
  ["positivo", "caso positivo: dúvida do rótulo vai ao ux-ui, volta e conclui sem o Presidente", async (raiz) => {
    const f = await rodar(raiz, "", "iniciar", TICKETS.positivo);
    assert.equal(f.acao, "FIM", f.motivo); assert.deepEqual(f.sessoes.map((s) => s.papel), ["DEV", "CONSELHO", "DEV"]);
    pacotes.positivo = Math.max(...f.sessoes.map((s) => s.pacoteBytes));
    assert.deepEqual(ruins((await conferir(raiz)).casos), []);
  }],
  ["l3", "caso L3: para no Presidente, recusa resposta inválida e retoma sem repetir", async (raiz) => {
    const t = TICKETS.l3, p = await rodar(raiz, "", "iniciar", t);
    assert.equal(p.acao, "PAUSADO", p.motivo); assert.match(p.pergunta ?? "", /Cuidados/); assert.equal(chamadas(raiz).length, 1);
    pacotes.l3 = p.sessoes[0]!.pacoteBytes;
    assert.deepEqual(ruins((await conferirL3(raiz)).casos), []);
    const antes = fonte(raiz, t);
    assert.equal((await rodar(raiz, "", "responder", p.execucao!, "9")).motivo, "OPCAO_INVALIDA");
    assert.equal(fonte(raiz, t), antes); assert.equal(chamadas(raiz).length, 1);
    const f = await rodar(raiz, "", "responder", p.execucao!, "1");
    assert.equal(f.acao, "FIM", f.motivo); assert.equal(f.execucao, p.execucao); assert.deepEqual(f.sessoes.map((s) => s.status), ["DUVIDA", "SUCESSO"]);
    const fim = fonte(raiz, t);
    assert.equal((await rodar(raiz, "", "responder", p.execucao!, "1")).motivo, "SEM_PAUSA_ABERTA");
    assert.equal(fonte(raiz, t), fim); assert.equal(chamadas(raiz).length, 2);
    assert.deepEqual(ruins((await conferirL3(raiz)).casos), []);
  }],
  ["positivo", "mesma dúvida de novo: para, sem ciclo", async (raiz) => {
    const f = await rodar(raiz, "repete-duvida", "iniciar", TICKETS.positivo);
    assert.deepEqual([f.acao, f.motivo], ["PARAR", "DUVIDA_REPETIDA"]); assert.equal(chamadas(raiz).length, 3);
  }],
  ["positivo", "teste quebrado: para, sem repetir", async (raiz) => {
    const f = await rodar(raiz, "teste-quebrado", "iniciar", TICKETS.positivo);
    assert.equal(f.acao, "PARAR"); assert.equal(chamadas(raiz).length, 3);
  }],
  ["positivo", "verificador reprova: não vira sucesso", async (raiz) => {
    const f = await rodar(raiz, "verificador-reprova", "iniciar", TICKETS.positivo);
    assert.equal(f.acao, "PARAR"); assert.notEqual(f.sessoes.at(-1)!.status, "SUCESSO");
  }],
  defeito("duplica", "SEQ-T03"), defeito("vaza", "SEQ-T05"), defeito("feito-vira-dominio", "SEQ-T01"),
  defeito("perde-estado", "SEQ-T04"), defeito("rotulo-errado", "SEQ-T02"), defeito("alvo-pequeno", "SEQ-T06"),
];

const filtro = process.argv[2] ?? "", antes = foto(), casos: { nome: string; ok: boolean; ms: number; erro?: string }[] = [];
for (const [caso, nome, f] of CENARIOS.filter(([, n]) => n.includes(filtro))) {
  const pai = mkdtempSync(join(tmpdir(), "ensaio-seq01-")), inicio = Date.now();
  let erro: string | undefined;
  try { await f((await prepararSeq01(join(pai, "repo"), caso)).raiz); } catch (e) { erro = String((e as Error).message).replace(/\s+/g, " ").slice(0, 700); }
  rmSync(pai, { recursive: true, force: true, maxRetries: 5 });
  casos.push({ nome, ok: !erro, ms: Date.now() - inicio, ...(erro ? { erro } : {}) });
  console.log(`${erro ? "FALHA" : "OK   "} ${nome}${erro ? `\n      ${erro}` : ""}`);
}
const intacto = foto() === antes;
casos.push({ nome: "projeto intacto: mesmo commit, remoto e arquivos", ok: intacto, ms: 0 });
console.log(`${intacto ? "OK   " : "FALHA"} projeto intacto: mesmo commit, remoto e arquivos`);
const passou = casos.every((c) => c.ok);
const relatorio = { ensaio: "SEQ-01", fase: "A", executor: "FALSO", parcial: !!filtro, revisao: git(PROJETO, "rev-parse", "HEAD"), data: new Date().toISOString(), node: process.version, sistema: process.platform, resultado: passou ? "PASS" : "FAIL", tokens: "NÃO COLETADO (sem IA)", pacotes, casos };
const saida = join(PROJETO, ".esteira-local", "ensaio-seq01");
mkdirSync(saida, { recursive: true });
writeFileSync(join(saida, "relatorio.json"), JSON.stringify(relatorio, null, 2) + "\n");
console.log(`\nFase A: ${relatorio.resultado}. Pacotes (bytes): ${JSON.stringify(pacotes)}. Relatório: ${join(saida, "relatorio.json")}`);
process.exitCode = passou ? 0 : 1;
