// Uso diário: preparar a cópia, rodar o ticket com sessão falsa e trazer o resultado para uma branch.
// O Git, o QG-1 e o fluxo são reais; o projeto é o repositório descartável da prova.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, test, type TestContext } from "node:test";
import { fileURLToPath } from "node:url";
import { CAMINHO_TICKET, prepararProva, TICKET } from "./enxuto/preparar-prova.ts";

const caminho = (rel: string) => fileURLToPath(new URL(rel, import.meta.url));
const git = (cwd: string, ...a: string[]) => execFileSync("git", a, { cwd, encoding: "utf8", windowsHide: true }).trim();
type Saida = { acao: string; motivo?: string; branch?: string; arquivos?: string[] };
function rodar(script: string, cwd: string, args: string[], env: Record<string, string> = {}): Saida {
  const r = spawnSync(process.execPath, [caminho(script), ...args], { cwd, encoding: "utf8", timeout: 100_000, windowsHide: true, env: { ...process.env, ...env } });
  assert.ok(r.stdout, r.stderr);
  return JSON.parse(r.stdout) as Saida;
}
const copia = (cwd: string, ...a: string[]) => rodar("../src/uso/copia.ts", cwd, a);

/** Projeto com espaço e acento no caminho, como o do Presidente, e um remoto que não pode mudar. */
async function projeto(t: TestContext, muda = "`src/`", risco = "baixo") {
  const pai = mkdtempSync(join(tmpdir(), "uso evolução "));
  t.after(() => rmSync(pai, { recursive: true, force: true, maxRetries: 5 }));
  const { raiz } = await prepararProva(join(pai, "projeto")), ticket = join(raiz, CAMINHO_TICKET);
  writeFileSync(ticket, readFileSync(ticket, "utf8").replace("**Risco:** baixo", `**Risco:** ${risco}\n\n**Muda:** ${muda}`));
  git(raiz, "add", "-A");
  git(raiz, "commit", "-qm", "ticket pronto");
  git(pai, "init", "-q", "--bare", "remoto.git");
  git(raiz, "remote", "add", "origin", join(pai, "remoto.git"));
  return { raiz, destino: join(pai, "copia"), remoto: join(pai, "remoto.git") };
}
const preparar = (p: { raiz: string; destino: string }) => copia(p.raiz, "preparar", TICKET, p.destino, "--sem-instalar");

describe("uso diário", { concurrency: 4 }, () => {
test("prepara, executa e traz para uma branch, sem mudar a pasta, a branch atual nem o remoto", async (t) => {
  const p = await projeto(t), head = git(p.raiz, "rev-parse", "HEAD"), atual = git(p.raiz, "branch", "--show-current");
  appendFileSync(join(p.raiz, "rascunho.txt"), "meu");
  assert.equal(preparar(p).acao, "PRONTA");
  assert.equal(git(p.destino, "remote"), "");
  assert.match(copia(p.raiz, "trazer", p.destino).motivo!, /^EXECUCAO_SEM_SUCESSO/);

  assert.equal(rodar("./enxuto/comando.ts", p.destino, ["iniciar", TICKET], { PROVA_MODO: "direto" }).motivo, "SUCESSO");
  const r = copia(p.raiz, "trazer", p.destino);
  assert.equal(r.acao, "TRAZIDO", r.motivo);
  assert.ok(r.arquivos!.includes("src/saudacao.mjs"));
  assert.equal(git(p.raiz, "rev-parse", `${r.branch}^`), head);
  assert.match(git(p.raiz, "show", `${r.branch}:src/saudacao.mjs`), /saudacao/);
  assert.deepEqual([git(p.raiz, "rev-parse", "HEAD"), git(p.raiz, "branch", "--show-current"), git(p.raiz, "status", "--porcelain")], [head, atual, "?? rascunho.txt"]);
  assert.equal(existsSync(join(p.raiz, "src/saudacao.mjs")), false);
  assert.equal(git(p.remoto, "for-each-ref"), "");
  assert.ok(existsSync(join(p.raiz, "docs/esteira/evidencias/PROVA-F4")));
  assert.match(copia(p.raiz, "trazer", p.destino).motivo!, /^BRANCH_JA_EXISTE/);
});

test("código alterado depois do portão, ou fora dos limites, não volta", async (t) => {
  const p = await projeto(t);
  assert.equal(preparar(p).acao, "PRONTA");
  assert.equal(rodar("./enxuto/comando.ts", p.destino, ["iniciar", TICKET], { PROVA_MODO: "direto" }).motivo, "SUCESSO");
  appendFileSync(join(p.destino, "src/saudacao.mjs"), "// depois\n");
  assert.match(copia(p.raiz, "trazer", p.destino).motivo!, /^MUDOU_DEPOIS_DO_PORTAO/);
  // Mesmo aprovado pelo QG-1, arquivo de saúde não volta por este caminho.
  mkdirSync(join(p.destino, "apps/api/src/cuidados"), { recursive: true });
  writeFileSync(join(p.destino, "apps/api/src/cuidados/regra.ts"), "export {};\n");
  execFileSync(process.execPath, ["scripts/esteira/qg.mjs", "--perfil", "qg1", "--demanda", "PROVA-F4"], { cwd: p.destino, windowsHide: true });
  assert.match(copia(p.raiz, "trazer", p.destino).motivo!, /^FORA_DOS_LIMITES: apps\/api\/src\/cuidados\/regra\.ts$/);
  assert.equal(git(p.raiz, "branch", "--list", "est-v3/*"), "");
});

// O QG-1 passa nos três casos: sem o detector, o resultado voltaria como aprovado.
for (const [nome, arquivo, conteudo, tipo] of [
  ["teste apagado", "test/base.test.mjs", null, "TESTE_REMOVIDO"],
  ["teste pulado", "test/base.test.mjs", 'import test from "node:test";\n\ntest.skip("base da prova", () => {});\n', "TESTE_PULADO"],
  ["asserção retirada", "test/regra.test.mjs", 'import assert from "node:assert/strict";\nimport test from "node:test";\n\ntest("regra", () => {});\nvoid assert;\n', "ASSERCAO_REMOVIDA"],
] as const) test(`enfraquecimento não volta: ${nome}`, async (t) => {
  const p = await projeto(t);
  writeFileSync(join(p.raiz, "test/regra.test.mjs"), 'import assert from "node:assert/strict";\nimport test from "node:test";\n\ntest("regra", () => {\n  assert.equal(1 + 1, 2);\n});\n');
  git(p.raiz, "add", "-A");
  git(p.raiz, "commit", "-qm", "teste com regra");
  assert.equal(preparar(p).acao, "PRONTA");
  assert.equal(rodar("./enxuto/comando.ts", p.destino, ["iniciar", TICKET], { PROVA_MODO: "direto" }).motivo, "SUCESSO");
  if (conteudo === null) rmSync(join(p.destino, arquivo)); else writeFileSync(join(p.destino, arquivo), conteudo);
  execFileSync(process.execPath, ["scripts/esteira/qg.mjs", "--perfil", "qg1", "--demanda", "PROVA-F4"], { cwd: p.destino, windowsHide: true });
  const r = copia(p.raiz, "trazer", p.destino);
  assert.match(r.motivo ?? r.acao, /^ENFRAQUECIMENTO: /);
  assert.ok(r.motivo!.includes(`${arquivo} (${tipo})`), r.motivo);
  assert.equal(git(p.raiz, "branch", "--list", "est-v3/*"), "");
});

for (const [nome, muda, risco, motivo] of [
  ["risco alto", "`src/`", "alto", /^RISCO_FORA_DO_LIMITE/],
  ["saúde", "`apps/api/src/cuidados`", "baixo", /^FORA_DOS_LIMITES/],
  ["permissão", "`apps/api/src/autorizacoes/regras.ts`", "baixo", /^FORA_DOS_LIMITES/],
  ["controle da esteira", "`esteira.config.json`", "baixo", /^FORA_DOS_LIMITES/],
  ["sem lista do que muda", "a definir", "baixo", /^TICKET_SEM_MUDA/],
] as const) test(`recusa e não deixa cópia: ${nome}`, async (t) => {
  const p = await projeto(t, muda, risco);
  assert.match(preparar(p).motivo!, motivo);
  assert.equal(existsSync(p.destino), false);
});

test("não cria aprovação, não apaga pasta existente e não leva mudança sem commit", async (t) => {
  const p = await projeto(t), estado = join(p.raiz, "docs/esteira/estado/atual.json");
  assert.match(copia(p.raiz, "preparar", TICKET, "copia-dentro").motivo!, /^DESTINO_DENTRO/);
  assert.match(copia(p.raiz, "preparar", TICKET, p.remoto).motivo!, /^DESTINO_NAO_VAZIO/);
  assert.ok(existsSync(p.remoto));
  writeFileSync(estado, readFileSync(estado, "utf8").replace('"APROVADA"', '"PENDENTE"'));
  assert.match(preparar(p).motivo!, /^MUDANCAS_SEM_COMMIT/);
  git(p.raiz, "commit", "-qam", "sem aprovação");
  assert.match(preparar(p).motivo!, /^TICKET_NAO_ELEGIVEL/);
});
});
