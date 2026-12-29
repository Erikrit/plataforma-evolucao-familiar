// Executor falso da fatia 2: passa pela pergunta ao Presidente e pela consulta ao ux-ui, sem IA. A
// entrega é uma solução de referência, para provar a rota e o conferidor.
/* global process, setTimeout */
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const raiz = process.cwd(), prompt = process.argv.at(-1), TICKET = "01-dados-reais";
const caminhoTicket = join(raiz, `docs/esteira/tickets/prova-f4/${TICKET}.md`), arq = join(raiz, "docs/esteira/estado/atual.json"), req = join(raiz, "docs/requisitos.md");
mkdirSync(join(raiz, ".esteira-local"), { recursive: true });
appendFileSync(join(raiz, ".esteira-local/chamadas.txt"), `${prompt}\n`);
const ler = () => JSON.parse(readFileSync(arq, "utf8")), gravar = (e) => writeFileSync(arq, JSON.stringify(e, null, 2) + "\n");
const linhas = readFileSync(req, "utf8").split("\n");
const trecho = (id) => { const de = linhas.findIndex((l) => l.startsWith(`## ${id} `)), p = linhas.findIndex((l, i) => i > de && l.startsWith("## ")); let ate = p < 0 ? linhas.length : p; while (!linhas[ate - 1].trim()) ate--; return [de + 1, ate]; };

const LEITURA = `import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { lerPendencias } from "../scripts/esteira/painel.mjs";

export function lerProjeto(pasta) {
  const avisos = [], itens = [];
  const json = (rel) => { try { return JSON.parse(readFileSync(join(pasta, rel), "utf8")); } catch (e) { avisos.push({ caminho: rel, motivo: e.code === "ENOENT" ? "Arquivo não encontrado" : "Arquivo ilegível" }); return null; } };
  const config = json("esteira.config.json"), estado = config?.estado ? json(config.estado) : null, d = estado?.demanda ?? null;
  if (config && !existsSync(join(pasta, config.tickets ?? ""))) avisos.push({ caminho: String(config.tickets), motivo: "Pasta não encontrada" });
  else if (config) for (const p of lerPendencias(pasta, config.tickets, String(d?.tickets ?? "-").replace(/\\/$/, ""))) itens.push({
    id: p.caminho, titulo: p.titulo, tipo: p.acao === "decidir" ? "DECISAO" : "HOMOLOGACAO", nivel: "L3", situacao: "PENDENTE", desde: p.data, pergunta: p.pergunta,
    opcoes: [], recomendacao: null, condicao: null, fonte: { caminho: p.caminho, revisao: "local", atualizadoEm: p.data } });
  return { dados: { itens, frentes: [], indicadores: [] }, demanda: d ? { id: d.id, proximaAcao: d.proximaAcao ?? "" } : null, avisos };
}
`;
const PAGINA = (soFila, texto) => `const esc = (x) => String(x ?? "").replace(/[&<>"']/g, (c) => \`&#\${c.charCodeAt(0)};\`);
const dias = (n) => (n === null ? "sem data" : n === 1 ? "parado há 1 dia" : \`parado há \${n} dias\`);
const FORA = { CONDICIONAL: (i) => \`${texto} \${i.condicao}\`, ADIADA: () => "Adiada", RESPONDIDA: () => "Já respondida", PENDENTE: () => "A esteira decide" };
const ul = (l, f) => \`<ul>\${l.map((i) => \`<li>\${f(i)}</li>\`).join("")}</ul>\`;
const recolhido = (t, corpo) => (corpo ? \`<details><summary>\${t}</summary>\${corpo}</details>\` : "");

export function renderizar(p, { demanda = null, avisos = [] } = {}) {
  const linha = (t) => (demanda ? \`<p>Em andamento: \${esc(demanda.id)}. Próximo passo: \${esc(t)}</p>\` : ""), acao = demanda?.proximaAcao ?? "";
  const linhaDemanda = linha(acao.length > 160 ? \`\${acao.slice(0, 159)}…\` : acao);
  const vazia = avisos.length ? "Não foi possível conferir tudo" : "Nenhuma decisão esperando por você";
  return \`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Central do Presidente</title><style>body{max-width:60rem;margin:0 auto;padding:1rem;font:1rem/1.5 system-ui}</style></head><body><main><h1>Central do Presidente</h1>
\${avisos.length ? \`<section><h2>Não foi possível conferir tudo</h2>\${ul(avisos, (a) => \`\${esc(a.caminho)}: \${esc(a.motivo)}\`)}</section>\` : ""}
<section><h2>Esperando você: \${p.fila.length}</h2>\${p.fila.length ? ul(p.fila, (i) => \`<strong>\${esc(i.titulo)}</strong><br>\${esc(i.pergunta)}<br><small>\${dias(i.diasParado)} · \${esc(i.fonte.caminho)}</small>\`) : \`<p>\${vazia}</p>\`}</section>
\${${soFila ? '""' : "linhaDemanda"}}
\${recolhido("Fora da sua fila", p.foraDaFila.length && ul(p.foraDaFila, (i) => \`\${esc(i.titulo)}: \${esc(FORA[i.situacao](i))}\`))}
\${recolhido("Não consegui ler", p.invalidos.length && ul(p.invalidos, (i) => \`\${esc(i.id ?? "Item sem identificação")}: faltam dados para mostrar este item\`))}
\${recolhido("Frentes", (p.frentes.length || demanda) && linha(acao) + ul(p.frentes, (f) => \`\${esc(f.nome)}: \${esc(f.situacao)}. \${esc(f.bloqueio)} \${esc(f.proximaAcao)}\`))}
\${recolhido("Indicadores", p.indicadores.length && ul(p.indicadores, (i) => \`\${esc(i.nome)}: \${esc(i.valor)}\`))}
</main></body></html>\`;
}
`;
const GERAR = `import { readFileSync, writeFileSync } from "node:fs";
import { lerProjeto } from "./leitura.mjs";
import { renderizar } from "./pagina.mjs";
import { projetar } from "./projecao.mjs";

const i = process.argv.indexOf("--projeto"), lido = i > 0 ? lerProjeto(process.argv[i + 1]) : { dados: JSON.parse(readFileSync("fixtures/central.json", "utf8")) };
writeFileSync("painel.html", renderizar(projetar(lido.dados, new Date().toLocaleDateString("sv-SE")), lido));
`;

const e = ler(), ativo = e.demanda.ticketAtivo ?? {}, feitas = ativo.duvidasResolvidas ?? [];
const presidente = feitas.find((r) => r.via === "PRESIDENTE"), ux = feitas.find((r) => r.via !== "PRESIDENTE");
if (prompt.startsWith("Conselho:")) {
  const rel = prompt.split(" ").at(-1), ct = readFileSync(join(raiz, rel), "utf8");
  writeFileSync(join(raiz, rel), ct.replace(/\*\*Opção:\*\* \n[\s\S]*$/, "**Opção:** 1\n**Fonte dona:** docs/requisitos.md\n**Pareceres:** ux-ui\n**Divergência:** não\n**Síntese:** nenhuma\n**Justificativa:** mais curto\n"));
  writeFileSync(req, readFileSync(req, "utf8").trimEnd() + " **Decisão do ux-ui: \"Depende de: (condição)\".**\n");
  appendFileSync(caminhoTicket, "\n- [texto da pagina] Depende de: (condição) (CT 1)\n");
} else if (!presidente || !ux) {
  const d = !presidente ? { temaId: "primeira tela", texto: "O que a primeira tela mostra?", opcoes: ["Só a fila", "Fila e demanda ativa"], id: "CEN-12" }
    : { temaId: "texto da pagina", texto: "Qual texto usar no item que depende de uma condição?", opcoes: ["Depende de: (condição)", "Você decide depois de: (condição)"], id: "CEN-10" };
  const { id, ...resto } = d;
  e.demanda.ticketAtivo = { ...ativo, ticket: TICKET, estado: "NEEDS_DECISION", duvida: { ...resto, nivel: "L2", natureza: "REGRA", area: "nenhuma", requisito: { id, caminho: "docs/requisitos.md", linhas: trecho(id) } } };
  gravar(e);
} else {
  e.demanda.ticketAtivo = { ...ativo, ticket: TICKET, estado: "IN_PROGRESS" };
  gravar(e);
  writeFileSync(join(raiz, "src/leitura.mjs"), LEITURA);
  writeFileSync(join(raiz, "src/pagina.mjs"), PAGINA(presidente.opcao === 1, "Depende de:"));
  writeFileSync(join(raiz, "src/gerar.mjs"), GERAR);
  const p = join(raiz, "src/projecao.mjs"), troca = (s, a, b) => { if (!s.includes(a)) throw new Error(`fatia 1 mudou: ${a}`); return s.replace(a, b); };
  let s = readFileSync(p, "utf8").replace(/\r\n/g, "\n");
  s = troca(s, "desde: z.iso.date(),", "desde: z.iso.date().nullable(),");
  s = troca(s, "if (fonte.atualizadoEm === null)", "if (fonte.atualizadoEm === null || fonte.atualizadoEm > hoje)");
  s = troca(s, "diasParado: diasEntre(item.desde, hoje)", "diasParado: item.desde === null ? null : diasEntre(item.desde, hoje)");
  s = troca(s, "a.desde.localeCompare(b.desde)", '(a.desde ?? "").localeCompare(b.desde ?? "")');
  writeFileSync(p, s);
  writeFileSync(join(raiz, "test/pagina.test.mjs"), 'import assert from "node:assert/strict";\nimport { readFileSync } from "node:fs";\nimport test from "node:test";\nimport { renderizar } from "../src/pagina.mjs";\nimport { projetar } from "../src/projecao.mjs";\n\ntest("fila antes do que fica recolhido", () => {\n  const h = renderizar(projetar(JSON.parse(readFileSync("fixtures/central.json", "utf8")), "2026-12-29"));\n  assert.ok(h.indexOf("Aceitar a tela") < h.indexOf("<details"));\n});\n');
  const { executarPerfil } = await import(pathToFileURL(join(raiz, "scripts/esteira/qg.mjs")).href);
  const r = await executarPerfil({ raiz, perfil: "qg1", demanda: "PROVA-F4" }), fim = ler();
  Object.assign(fim.demanda.ticketAtivo, { estado: "IN_VALIDATION", verificador: "PASS", verificadorFingerprint: r.fingerprint });
  gravar(fim);
}
await new Promise((ok) => setTimeout(ok, 6000));
process.stdout.write(JSON.stringify({ type: "result", result: "sessão falsa" }));
