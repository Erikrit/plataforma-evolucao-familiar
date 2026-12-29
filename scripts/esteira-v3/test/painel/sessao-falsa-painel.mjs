// Executor falso do ensaio EST-LAB-P01: age como o /implementar orquestrado, sem IA. A entrega é
// uma solução de referência; prova a rota da esteira, não a qualidade de um agente. ENSAIO_MODO escolhe o roteiro.
/* global process, setInterval, setTimeout */
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const raiz = process.cwd(), prompt = process.argv.at(-1), modo = process.env.ENSAIO_MODO ?? "presidente";
const TICKET = "01-central-fila", caminhoTicket = join(raiz, `docs/esteira/tickets/prova-f4/${TICKET}.md`), arq = join(raiz, "docs/esteira/estado/atual.json");
mkdirSync(join(raiz, ".esteira-local"), { recursive: true });
appendFileSync(join(raiz, ".esteira-local/chamadas.txt"), `${prompt}\n`);
const ler = () => JSON.parse(readFileSync(arq, "utf8")), gravar = (e) => writeFileSync(arq, JSON.stringify(e, null, 2) + "\n");
if (modo === "travar") { setInterval(() => {}, 1000); await new Promise(() => {}); }

const linhas = readFileSync(join(raiz, "docs/requisitos.md"), "utf8").split("\n");
const trecho = (id) => { const de = linhas.findIndex((l) => l.startsWith(`## ${id} `)), p = linhas.findIndex((l, i) => i > de && l.startsWith("## ")); let ate = p < 0 ? linhas.length : p; while (!linhas[ate - 1].trim()) ate--; return [de + 1, ate]; };
const DUVIDAS = {
  presidente: { temaId: "decisao condicional", texto: "Onde a Central mostra uma decisão condicional?", opcoes: ["Em lista separada, com a condição", "Na fila, marcada como condicional"], id: "CEN-03" },
  especialista: { temaId: "texto da pagina", texto: "Qual título usar na lista de itens fora da fila?", opcoes: ["Fora da sua fila", "Outros itens"], id: "CEN-06" },
  desenvolvimento: { temaId: "nomes internos", texto: "Qual nome dar à função que calcula os dias?", opcoes: ["dias", "idade"], id: "CEN-01" },
};

const PROJECAO = (separada) => `import { z } from "zod";

const data = z.iso.date(), fonte = z.object({ caminho: z.string(), revisao: z.string(), atualizadoEm: data.nullable() });
const Item = z.object({
  id: z.string().min(1), titulo: z.string(), tipo: z.enum(["DECISAO", "HOMOLOGACAO"]), nivel: z.enum(["L1", "L2", "L3"]),
  situacao: z.enum(["PENDENTE", "CONDICIONAL", "ADIADA", "BLOQUEADA", "RESPONDIDA"]), desde: data, pergunta: z.string(),
  opcoes: z.array(z.string()), recomendacao: z.string().nullable(), condicao: z.string().nullable(), fonte,
});
const dias = (de, ate) => Math.round((Date.parse(ate) - Date.parse(de)) / 864e5);
const atualidade = (f, hoje) => (!f?.atualizadoEm ? "NÃO DEMONSTRADA" : dias(f.atualizadoEm, hoje) <= 7 ? "ATUAL" : "DESATUALIZADA");
const MOTIVO = { CONDICIONAL: "Depende de uma condição", ADIADA: "Adiada", BLOQUEADA: "Bloqueada", RESPONDIDA: "Já respondida" };

export function projetar(dados, hoje) {
  const fila = [], foraDaFila = [], invalidos = [];
  for (const bruto of dados.itens) {
    const r = Item.safeParse(bruto);
    if (!r.success) { invalidos.push({ id: bruto?.id ?? null, motivo: r.error.issues.map((i) => \`\${i.path.join(".") || "item"}: \${i.message}\`).join("; ") }); continue; }
    const item = { ...r.data, atualidade: atualidade(r.data.fonte, hoje) }, seu = item.nivel === "L3" || item.tipo === "HOMOLOGACAO";
    const condicional = item.situacao === "CONDICIONAL";
    if (seu && (item.situacao === "PENDENTE"${separada ? "" : " || condicional"})) fila.push({ ...item, diasParado: dias(item.desde, hoje), ...(condicional ? { condicional: true } : {}) });
    else foraDaFila.push({ ...item, motivo: seu || item.situacao !== "PENDENTE" ? MOTIVO[item.situacao] : "A esteira decide" });
  }
  fila.sort((a, b) => a.desde.localeCompare(b.desde));
  return { fila, foraDaFila, invalidos, frentes: dados.frentes.map((f) => ({ ...f, atualidade: atualidade(f.fonte, hoje) })), indicadores: dados.indicadores.map((i) => ({ ...i, valor: i.valor ?? "NÃO COLETADO" })) };
}
`;
const PAGINA = `const esc = (x) => String(x ?? "").replace(/[&<>"']/g, (c) => \`&#\${c.charCodeAt(0)};\`);
const lista = (itens, f, vazio) => (itens.length ? \`<ul>\${itens.map((i) => \`<li>\${f(i)}</li>\`).join("")}</ul>\` : \`<p>\${vazio}</p>\`);
const selo = (t) => \`<small>\${esc(t)}</small>\`;

export function renderizar(p) {
  return \`<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Central do Presidente</title>
<style>body{margin:0 auto;max-width:60rem;padding:1rem;background:#f4f6f8;color:#182839;font:1rem/1.5 system-ui,sans-serif}section{background:#fff;border-radius:.75rem;padding:1rem;margin:1rem 0}h1,h2{color:#176b62}small{color:#8a540d}li{margin:.5rem 0;overflow-wrap:anywhere}.bloqueio{color:#a2393e}</style></head>
<body><main><h1>Central do Presidente</h1>
<section><h2>Esperando você: \${p.fila.length}</h2>\${lista(p.fila, (i) => \`<strong>\${esc(i.id)} \${esc(i.titulo)}</strong><br>\${esc(i.pergunta)}<br>\${selo(\`\${i.situacao} · \${i.diasParado} dias · fonte \${i.atualidade}\`)}\`, "Nenhuma decisão esperando por você")}</section>
<section><h2>Fora da sua fila</h2>\${lista(p.foraDaFila, (i) => \`\${esc(i.id)} \${esc(i.titulo)}: \${esc(i.motivo)}\${i.condicao ? \`. \${esc(i.condicao)}\` : ""} \${selo(\`fonte \${i.atualidade}\`)}\`, "Nenhum item.")}</section>
<section><h2>Dados inválidos</h2>\${lista(p.invalidos, (i) => \`\${esc(i.id ?? "sem id")}: \${esc(i.motivo)}\`, "Nenhum.")}</section>
<section><h2>Frentes</h2>\${lista(p.frentes, (f) => \`<strong>\${esc(f.nome)}</strong>: \${esc(f.situacao)}\${f.bloqueio ? \` <span class="bloqueio">Bloqueio: \${esc(f.bloqueio)}</span>\` : ""}<br>Próxima ação: \${esc(f.proximaAcao)} \${selo(\`fonte \${f.atualidade}\`)}\`, "Nenhuma.")}</section>
<section><h2>Indicadores</h2>\${lista(p.indicadores, (i) => \`\${esc(i.nome)}: \${esc(i.valor)}\`, "Nenhum.")}</section>
</main></body></html>\`;
}
`;
const GERAR = `import { readFileSync, writeFileSync } from "node:fs";
import { renderizar } from "./pagina.mjs";
import { projetar } from "./projecao.mjs";

const dados = JSON.parse(readFileSync(new URL("../fixtures/central.json", import.meta.url), "utf8"));
writeFileSync(new URL("../painel.html", import.meta.url), renderizar(projetar(dados, new Date().toLocaleDateString("sv-SE"))));
`;

const e = ler();
if (prompt.startsWith("Conselho:")) {
  const rel = prompt.split(" ").at(-1), ct = readFileSync(join(raiz, rel), "utf8");
  writeFileSync(join(raiz, rel), ct.replace(/\*\*Opção:\*\* \n[\s\S]*$/, "**Opção:** 1\n**Fonte dona:** docs/decisoes.md\n**Pareceres:** ux-ui\n**Divergência:** não\n**Síntese:** nenhuma\n**Justificativa:** ok\n"));
  appendFileSync(join(raiz, "docs/decisoes.md"), "\nDEC-04 — título \"Fora da sua fila\".\n");
  appendFileSync(caminhoTicket, "\n- [texto da pagina] Fora da sua fila (CT 1)\n");
} else {
  const anterior = e.demanda.ticketAtivo ?? {}, decidir = prompt.includes("--decidir-duvida"), d = DUVIDAS[modo];
  if (d && !anterior.duvidasResolvidas && !decidir) {
    const { id, ...resto } = d;
    e.demanda.ticketAtivo = { ticket: TICKET, estado: "NEEDS_DECISION", duvida: { ...resto, nivel: "L2", natureza: "REGRA", area: "nenhuma", requisito: { id, caminho: "docs/requisitos.md", linhas: trecho(id) } } };
    gravar(e);
  } else {
    if (decidir) appendFileSync(caminhoTicket, "\n- [nomes internos] função dias\n");
    delete anterior.duvida;
    e.demanda.ticketAtivo = { ...anterior, ticket: TICKET, estado: "IN_PROGRESS" };
    gravar(e);
    const naFila = anterior.duvidasResolvidas?.some((r) => r.via === "PRESIDENTE" && r.opcao === 2);
    mkdirSync(join(raiz, "src"), { recursive: true });
    writeFileSync(join(raiz, "src/projecao.mjs"), PROJECAO(!naFila));
    writeFileSync(join(raiz, "src/pagina.mjs"), PAGINA);
    writeFileSync(join(raiz, "src/gerar.mjs"), GERAR);
    writeFileSync(join(raiz, "test/central.test.mjs"), `import assert from "node:assert/strict";\nimport { readFileSync } from "node:fs";\nimport test from "node:test";\nimport { projetar } from "../src/projecao.mjs";\n\ntest("fila do mais antigo ao mais novo", () => {\n  const p = projetar(JSON.parse(readFileSync("fixtures/central.json", "utf8")), "2026-12-29");\n  assert.equal(p.fila[0].id, "${modo === "falha-tecnica" ? "EX-99" : "EX-02"}");\n});\n`);
    const { executarPerfil } = await import(pathToFileURL(join(raiz, "scripts/esteira/qg.mjs")).href);
    const r = await executarPerfil({ raiz, perfil: "qg1", demanda: "PROVA-F4" }), fim = ler();
    Object.assign(fim.demanda.ticketAtivo, { estado: "IN_VALIDATION", verificador: modo === "verificador-reprova" ? "FAIL" : "PASS", verificadorFingerprint: r.fingerprint });
    gravar(fim);
  }
}
// Precisa viver mais que a fotografia da árvore de processos (cerca de 2 s no Windows).
await new Promise((ok) => setTimeout(ok, 6000));
process.stdout.write(JSON.stringify({ type: "result", result: "sessão falsa" }));
