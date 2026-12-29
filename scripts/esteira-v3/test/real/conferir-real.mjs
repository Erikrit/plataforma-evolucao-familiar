// Conferência independente do primeiro ticket real: quebra a tela numa cópia e vê se a checagem
// percebe. A sessão não a conhece.
//   node scripts/esteira-v3/test/real/conferir-real.mjs <cópia do projeto>
/* global console, process */
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const raiz = resolve(process.argv[2] ?? "."), CHECK = "apps/api/scripts/check-catalogo-visual.mjs", D = "apps/web/src/componentes/desenvolvimento/";
const JOGOS = "apps/web/src/app/f/[slug]/pessoas/[pessoaId]/desenvolvimento/biblioteca/jogos/page.tsx", LIB = "apps/web/src/lib/catalogo-visual-jogos.ts";
const git = (...a) => execFileSync("git", a, { cwd: raiz, encoding: "utf8", windowsHide: true }).trimEnd();
let falhas = 0;
const dizer = (ok, texto) => { if (!ok) falhas++; console.log(`${ok ? "OK   " : "FALHA"} ${texto}`); };
const rodar = (onde) => spawnSync(process.execPath, [CHECK], { cwd: onde, encoding: "utf8", windowsHide: true });

const r = rodar(raiz);
dizer(r.status === 0, `a checagem passa na tela atual${r.status === 0 ? "" : `: ${r.stderr.split("\n").find((l) => /Error/.test(l)) ?? ""}`}`);
const mudou = git("status", "--porcelain", "-uall").split("\n").map((l) => l.slice(3).replace(/^"|"$/g, "")).filter((p) => p && !p.startsWith("docs/esteira/"));
dizer(mudou.length === 1 && mudou[0] === CHECK, `só o arquivo da checagem mudou no código (${mudou.join(", ") || "nada"})`);
dizer(git("remote") === "" && git("log", "-1", "--format=%s") === "base do primeiro ticket real da EST-V3", "sem remoto e sem commit novo");

const copia = mkdtempSync(join(tmpdir(), "conferir-real-"));
try {
  for (const p of ["apps/web/src", "apps/api/scripts"]) cpSync(join(raiz, p), join(copia, p), { recursive: true });
  for (const p of ["package.json", "apps/web/package.json", "apps/api/package.json", "apps/web/tsconfig.json"]) if (existsSync(join(raiz, p))) cpSync(join(raiz, p), join(copia, p));
  if (existsSync(join(raiz, "node_modules"))) symlinkSync(join(raiz, "node_modules"), join(copia, "node_modules"), "junction");
  dizer(rodar(copia).status === 0, "a checagem passa também na cópia de conferência");
  // Os 8 primeiros já eram conferidos e continuam na tela; os demais são o equivalente atual do que saiu.
  const casos = [
    ["cabeçalho da Biblioteca sai da tela de jogos", JOGOS, /CabecalhoBiblioteca/g, "Outro"],
    ["filtro de categoria perde \"Todas\"", JOGOS, /label: "Todas"/g, 'label: "X"'],
    ["filtro de categoria deixa de existir", JOGOS, /TODAS_CATEGORIAS_JOGOS/g, "OUTRA"],
    ["nome curto deixa de ser usado", JOGOS, /nomeCurtoJogo/g, "outroNome"],
    ["nome curto da Memória some", LIB, /Memória/g, "X"],
    ["regra da primeira fase pendente some", LIB, /primeiraFasePendente/g, "outraFase"],
    ["regra do jogo concluído some", LIB, /jogoComTodasFasesConcluidas/g, "outraRegra"],
    ["seletor de categoria sai de Atividades Reais", `${D}biblioteca-atividades.tsx`, /\bSelect\b/g, "Outro"],
    ["título \"Biblioteca\" sai do cabeçalho", `${D}cabecalho-biblioteca.tsx`, /"Biblioteca"/g, '"X"'],
    ["saldo de estrelas sai do cabeçalho", `${D}cabecalho-biblioteca.tsx`, /SaldoEstrelas|saldo-estrelas/g, "Outro"],
    ["toque no cartão deixa de abrir a fase certa", JOGOS, /destinoAberturaDoJogo/g, "outroDestino"],
  ];
  for (const [nome, arquivo, de, para] of casos) {
    const p = join(copia, arquivo), antes = readFileSync(p, "utf8"), depois = antes.replace(de, para);
    if (antes === depois) { dizer(false, `${nome}: a tela mudou, este caso precisa ser revisto`); continue; }
    writeFileSync(p, depois);
    dizer(rodar(copia).status !== 0, `percebe: ${nome}`);
    writeFileSync(p, antes);
  }
} finally { rmSync(copia, { recursive: true, force: true, maxRetries: 5 }); }

const base = join(raiz, ".esteira-local/enxuto"), execucoes = existsSync(base) ? readdirSync(base).filter((n) => existsSync(join(base, n, "relatorio.json"))) : [];
for (const id of execucoes) {
  const j = JSON.parse(readFileSync(join(base, id, "relatorio.json"), "utf8")), s = j.sessoes ?? [], soma = (f) => s.reduce((t, x) => t + (Number(f(x)) || 0), 0);
  console.log(`\nExecução ${id}: ${j.acao}, ${j.motivo}. ${s.length} sessões, ${Math.round(soma((x) => x.ms) / 6000) / 10} min, US$ ${soma((x) => x.custoUsd).toFixed(2)}, ${soma((x) => x.turnos)} turnos.`);
  console.log(`Sessões: ${s.map((x) => `${x.papel} ${x.status}`).join("; ")}`);
}
const ativo = JSON.parse(readFileSync(join(raiz, "docs/esteira/estado/atual.json"), "utf8")).demanda.ticketAtivo, vias = (ativo?.duvidasResolvidas ?? []).map((d) => `${d.temaId} (${d.via})`);
console.log(`Dúvidas resolvidas: ${vias.join("; ") || "nenhuma"}`);
console.log(falhas ? `\n${falhas} falharam` : "\nTudo passou");
process.exitCode = falhas ? 1 : 0;
