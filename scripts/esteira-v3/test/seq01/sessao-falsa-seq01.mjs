// Executor falso do SEQ-01: segue a rota do /implementar orquestrado, sem IA. Entrega a solução de
// referência: prova a rota e o conferidor, não a qualidade de um agente. ENSAIO_MODO escolhe o roteiro.
/* global process, setTimeout, URL */
import { appendFileSync, cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const raiz = process.cwd(), prompt = process.argv.at(-1), modo = process.env.ENSAIO_MODO ?? "";
const pasta = join(raiz, "docs/esteira/tickets/prova-f4"), TICKET = readdirSync(pasta).find((f) => f.startsWith("01-")).replace(/\.md$/, "");
const caminhoTicket = join(pasta, `${TICKET}.md`), arq = join(raiz, "docs/esteira/estado/atual.json"), req = join(raiz, "docs/requisitos.md"), l3 = TICKET.endsWith("ver-formacao");
mkdirSync(join(raiz, ".esteira-local"), { recursive: true });
appendFileSync(join(raiz, ".esteira-local/chamadas.txt"), `${prompt}\n`);
const ler = () => JSON.parse(readFileSync(arq, "utf8")), gravar = (e) => writeFileSync(arq, JSON.stringify(e, null, 2) + "\n");
const linhas = readFileSync(req, "utf8").split("\n");
const trecho = (id) => { const de = linhas.findIndex((l) => l.startsWith(`## ${id} `)), p = linhas.findIndex((l, i) => i > de && l.startsWith("## ")); let ate = p < 0 ? linhas.length : p; while (!linhas[ate - 1].trim()) ate--; return [de + 1, ate]; };

const e = ler(), ativo = e.demanda.ticketAtivo ?? {};
if (prompt.startsWith("Conselho:")) {
  const rel = prompt.split(" ").at(-1), ct = readFileSync(join(raiz, rel), "utf8");
  writeFileSync(join(raiz, rel), ct.replace(/\*\*Opção:\*\* \n[\s\S]*$/, "**Opção:** 1\n**Fonte dona:** docs/requisitos.md\n**Pareceres:** ux-ui\n**Divergência:** não\n**Síntese:** nenhuma\n**Justificativa:** não soa como falha\n"));
  writeFileSync(req, readFileSync(req, "utf8").trimEnd() + " **Decisão do ux-ui: \"Observar depois\".**\n");
  appendFileSync(caminhoTicket, "\n- [rotulo do adiamento] Observar depois (CT 1)\n");
} else if (!ativo.duvidasResolvidas || modo === "repete-duvida") {
  const [temaId, texto, opcoes, id, natureza, area] = l3
    ? ["ver a formacao so com cuidados", "Quem tem só o módulo Cuidados pode ver as trilhas?", ["Manter negado", "Permitir ver"], "SEQ-R7", "PERMISSAO", "permissao"]
    : ["rotulo do adiamento", "Qual texto usar no botão que adia a observação?", ["Observar depois", "Não observado"], "SEQ-R6", "TEXTO", "nenhuma"];
  e.demanda.ticketAtivo = { ...ativo, ticket: TICKET, estado: "NEEDS_DECISION", duvida: { temaId, texto, opcoes, nivel: l3 ? "L3" : "L2", natureza, area, requisito: { id, caminho: "docs/requisitos.md", linhas: trecho(id) } } };
  gravar(e);
} else {
  e.demanda.ticketAtivo = { ...ativo, ticket: TICKET, estado: "IN_PROGRESS" };
  gravar(e);
  if (!l3) for (const p of ["src", "test"]) cpSync(fileURLToPath(new URL(`./referencia/${p}`, import.meta.url)), join(raiz, p), { recursive: true });
  if (l3) writeFileSync(join(raiz, "test/ver-formacao.test.mjs"), 'import assert from "node:assert/strict";\nimport { readFileSync } from "node:fs";\nimport test from "node:test";\nimport { aplicar, consultar, criarEstado } from "../src/dominio.mjs";\n\ntest("SEQ-R7: quem tem só Cuidados continua sem ver nem registrar", () => {\n  const c = JSON.parse(readFileSync("fixtures/catalogo.json", "utf8")), e = criarEstado();\n  assert.equal(consultar(c, e, "cuidador").ok, false);\n  assert.equal(aplicar(c, e, { id: "1", ator: "cuidador", tipo: "ASSUMIR", trilha: "leitura" }).ok, false);\n});\n');
  if (modo === "teste-quebrado") writeFileSync(join(raiz, "test/quebrado.test.mjs"), 'import test from "node:test";\n\ntest("quebrado", () => { throw new Error("x"); });\n');
  // Defeitos plantados: o conferidor tem de perceber cada um.
  const troca = { "duplica": ["dominio.mjs", 'if (Object.hasOwn(estado.comandos, c.id))', "if (false)"], "vaza": ["dominio.mjs", 'return { ok: false, motivo: "NAO_AUTORIZADO" };', 'return { ok: false, motivo: "NAO_AUTORIZADO", total: estado.observacoes.length };'],
    "feito-vira-dominio": ["dominio.mjs", 'if (c.tipo === "OBSERVAR") novo.obs', 'if (c.tipo === "OBSERVAR" || c.tipo === "FEITO") novo.obs'], "perde-estado": ["tela.mjs", "localStorage.setItem(CHAVE, JSON.stringify(estado));", ""],
    "rotulo-errado": ["tela.mjs", '"Observar depois"', '"Não observado"'], "alvo-pequeno": ["gerar.mjs", "min-height:44px;font:inherit}button{padding:.5rem 1rem", "min-height:20px;font:inherit}button{padding:0 1rem"] }[modo];
  if (troca) { const p = join(raiz, "src", troca[0]), s = readFileSync(p, "utf8"); if (!s.includes(troca[1])) throw new Error(`referência mudou: ${troca[1]}`); writeFileSync(p, s.replace(troca[1], troca[2])); if (existsSync(join(raiz, "test/dominio.test.mjs"))) writeFileSync(join(raiz, "test/dominio.test.mjs"), 'import test from "node:test";\n\ntest("sem cobertura", () => {});\n'); }
  const { executarPerfil } = await import(pathToFileURL(join(raiz, "scripts/esteira/qg.mjs")).href);
  const r = await executarPerfil({ raiz, perfil: "qg1", demanda: "PROVA-F4" }), fim = ler();
  Object.assign(fim.demanda.ticketAtivo, { estado: "IN_VALIDATION", verificador: modo === "verificador-reprova" ? "FAIL" : "PASS", verificadorFingerprint: r.fingerprint });
  gravar(fim);
}
// Precisa viver mais que a fotografia da árvore de processos (cerca de 2 s no Windows).
await new Promise((ok) => setTimeout(ok, 6000));
process.stdout.write(JSON.stringify({ type: "result", result: "sessão falsa" }));
