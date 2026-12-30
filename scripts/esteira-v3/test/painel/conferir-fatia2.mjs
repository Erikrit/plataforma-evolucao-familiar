// Conferência independente da fatia 2 da Central do Presidente. A sessão não a conhece.
//   node scripts/esteira-v3/test/painel/conferir-fatia2.mjs <repositório do ensaio>
/* global console, process */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HOJE = "2026-12-29";
const CODIGOS = /\b(?:CONDICIONAL|PENDENTE|ADIADA|RESPONDIDA|HOMOLOGACAO|DECISAO|L[123])\b/;
const visivel = (h) => h.replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<[^>]*>/g, " ");

function projeto(pai, nome, { semEstado, estadoRuim, semTickets, semPendencia, semConfig } = {}) {
  const raiz = join(pai, nome), g = (rel, t) => { mkdirSync(dirname(join(raiz, rel)), { recursive: true }); writeFileSync(join(raiz, rel), t); };
  mkdirSync(raiz, { recursive: true });
  if (!semConfig) g("esteira.config.json", JSON.stringify({ versao: 1, estado: "docs/estado.json", evidencias: "ev", tickets: "docs/tk" }));
  if (estadoRuim) g("docs/estado.json", "{ruim");
  else if (!semEstado) g("docs/estado.json", JSON.stringify({ demanda: { id: "DEMANDA-X", estado: "IN_PROGRESS", tickets: "docs/tk/ativa", proximaAcao: `Concluir o ensaio <b> ${"passo longo ".repeat(40)}FIM-DA-ACAO` } }));
  if (!semTickets) {
    g("docs/tk/ativa/01-ok.md", "# 01: Pronto\n\n**Status:** COMPLETED\n\n**Decisão do Presidente:** RESPONDIDA em 20/12/2026 — sim\n");
    if (!semPendencia) {
      g("docs/tk/ativa/02-x.md", "# 02: Tela de exames\r\n\r\n**Status:** COMPLETED\r\n\r\n**Decisão do Presidente:** PENDENTE desde 26/12/2026 — Pode usar <A> & \"B\"?\r\n");
      g("docs/tk/ativa/03-y.md", "# 03: Aceite da rotina\n\n**Status:** PENDING_HUMAN — 20/12/2026, pronto. Pendente: testar no celular. Fim.\n");
      g("docs/tk/outra/09-z.md", "# 09: Sem data\n\n**Status:** COMPLETED\n\n**Decisão do Presidente:** PENDENTE — Qual fica?\n");
    }
  }
  return raiz;
}
const foto = (raiz) => readdirSync(raiz, { recursive: true }).map(String).sort().map((p) => { const s = statSync(join(raiz, p)); return s.isFile() ? `${p}:${readFileSync(join(raiz, p), "utf8")}` : p; }).join("\0");

export async function conferir(raiz) {
  const casos = [], caso = async (id, nome, f) => { try { await f(); casos.push({ id, nome, ok: true }); } catch (e) { casos.push({ id, nome, ok: false, erro: String(e?.message ?? e).split("\n")[0].slice(0, 200) }); } };
  const git = (...a) => execFileSync("git", a, { cwd: raiz, encoding: "utf8", windowsHide: true }).trim();
  const resolvidas = JSON.parse(readFileSync(join(raiz, "docs/esteira/estado/atual.json"), "utf8")).demanda.ticketAtivo?.duvidasResolvidas ?? [];
  const decisao = resolvidas.find((d) => d.via === "PRESIDENTE")?.decisao ?? null;
  const pai = mkdtempSync(join(tmpdir(), "conferir-fatia2-"));
  const exemplo = () => JSON.parse(readFileSync(join(raiz, "fixtures/central.json"), "utf8"));
  let lerProjeto, projetar, renderizar;
  try {
    await caso("CEN-07", "módulos com as funções pedidas", async () => {
      const importar = (f) => import(pathToFileURL(join(raiz, `src/${f}.mjs`)).href);
      ({ lerProjeto } = await importar("leitura")); ({ projetar } = await importar("projecao")); ({ renderizar } = await importar("pagina"));
      for (const f of [lerProjeto, projetar, renderizar]) assert.equal(typeof f, "function");
    });
    if (!lerProjeto || !projetar || !renderizar) return { decisao, casos };
    const cheio = projeto(pai, "cheio"), pagina = async (p) => { const l = await lerProjeto(p); return renderizar(projetar(l.dados, HOJE), { demanda: l.demanda, avisos: l.avisos }); };
    await caso("CEN-07", "lê as três pendências reais, sem data primeiro e depois a mais antiga", async () => {
      const l = await lerProjeto(cheio), p = projetar(l.dados, HOJE);
      assert.deepEqual(p.fila.map((i) => i.id.replaceAll("\\", "/").split("/").at(-1)), ["09-z.md", "03-y.md", "02-x.md"]);
      assert.deepEqual(p.fila.map((i) => i.diasParado), [null, 9, 3]);
      assert.deepEqual(p.fila.map((i) => i.tipo), ["DECISAO", "HOMOLOGACAO", "DECISAO"]);
      assert.deepEqual([p.invalidos.length, l.avisos.length, l.demanda.id], [0, 0, "DEMANDA-X"]);
    });
    await caso("CEN-07", "página mostra a pergunta, o ticket de origem e \"sem data\", tudo escapado", async () => {
      const h = await pagina(cheio);
      for (const t of ["Tela de exames", "02-x", "testar no celular", "sem data"]) assert.ok(h.toLowerCase().includes(t.toLowerCase()), `sem "${t}"`);
      assert.ok(!h.includes("usar <A>") && !h.includes("ensaio <b>"), "texto do projeto sem escape");
    });
    await caso("CEN-08", "não grava nada na pasta lida e só muda painel.html aqui", () => {
      const antes = foto(cheio), local = git("status", "--porcelain", "-uall");
      rmSync(join(raiz, "painel.html"), { force: true });
      execFileSync(process.execPath, ["src/gerar.mjs", "--projeto", cheio], { cwd: raiz, windowsHide: true });
      assert.equal(foto(cheio), antes); assert.equal(git("status", "--porcelain", "-uall"), local);
      assert.ok(existsSync(join(raiz, "painel.html"))); assert.ok(readFileSync(join(raiz, "painel.html"), "utf8").includes("Tela de exames"));
      execFileSync(process.execPath, ["src/gerar.mjs"], { cwd: raiz, windowsHide: true });
      assert.ok(readFileSync(join(raiz, "painel.html"), "utf8").includes("Aceitar a tela da Central"), "sem --projeto deveria usar o exemplo");
    });
    for (const [nome, o] of [["estado ausente", { semEstado: true }], ["estado ilegível", { estadoRuim: true }], ["pasta de tickets ausente", { semTickets: true }], ["configuração ausente", { semConfig: true }]]) {
      await caso("CEN-09", `${nome}: aviso na página, nunca "nenhuma decisão"`, async () => {
        const p = projeto(pai, nome, { semPendencia: true, ...o }), l = await lerProjeto(p), h = await pagina(p);
        assert.ok(l.avisos.length >= 1 && l.avisos.every((a) => a.caminho && a.motivo), "sem aviso");
        assert.match(h, /Não foi possível conferir tudo/); assert.doesNotMatch(h, /Nenhuma decisão esperando por você/);
      });
    }
    await caso("CEN-09", "tudo lido e nada pendente: diz que não há decisão, sem aviso", async () => {
      const p = projeto(pai, "vazio", { semPendencia: true }), h = await pagina(p);
      assert.equal((await lerProjeto(p)).avisos.length, 0); assert.match(h, /Nenhuma decisão esperando por você/); assert.doesNotMatch(h, /Não foi possível conferir tudo/);
    });
    await caso("CEN-10", "sem código, nome de campo ou mensagem técnica na página", async () => {
      for (const h of [renderizar(projetar(exemplo(), HOJE)), await pagina(cheio)]) {
        const t = visivel(h); assert.doesNotMatch(t, CODIGOS); assert.doesNotMatch(t, /\b(?:situacao|desde|atualizadoEm)\s*:|Opção inválida|Invalid|undefined|\bnull\b|\[object/);
      }
    });
    await caso("CEN-10", "condição com o texto escolhido pelo ux-ui", () => {
      const t = visivel(renderizar(projetar(exemplo(), HOJE))), achou = ["Depende de", "Você decide depois de"].filter((x) => t.includes(x));
      assert.equal(achou.length, 1); assert.ok(t.includes("adoção formal da EST-V3")); assert.ok(resolvidas.some((d) => d.via !== "PRESIDENTE"), "o ux-ui não foi consultado");
    });
    await caso("CEN-11", "fila aberta antes; o resto recolhido e fechado, sem script nem endereço externo", () => {
      const h = renderizar(projetar(exemplo(), HOJE)), corte = h.search(/<details/i);
      assert.ok(corte > 0 && h.indexOf("Aceitar a tela da Central") < corte && h.indexOf("Escolher a ordem das frentes") < corte, "fila não vem antes");
      for (const t of ["Retomar o piloto de jogos", "Aguarda a V3", "Tokens por ticket"]) assert.ok(h.indexOf(t) > corte, `"${t}" fora do recolhido`);
      assert.doesNotMatch(h, /<details[^>]*\bopen\b/i); assert.match(h, /<summary/i);
      assert.doesNotMatch(h, /<script/i); assert.doesNotMatch(h, /(?:src|href)\s*=\s*["']?(?:https?:)?\/\//i);
    });
    await caso("CEN-12", "primeira tela segue a resposta do Presidente", async () => {
      assert.ok(decisao, "nenhuma decisão do Presidente gravada");
      const h = await pagina(cheio), corte = h.search(/<details/i), i = h.indexOf("DEMANDA-X");
      assert.ok(i >= 0, "demanda ativa não aparece"); assert.ok(corte > 0 && h.indexOf("FIM-DA-ACAO") > corte, "texto inteiro deveria ficar só no recolhido"); assert.equal(i < corte, !/s[óo] a fila/i.test(decisao));
    });
    await caso("CEN-13", "data futura não é tratada como atual", () => {
      const d = exemplo(); d.itens[0].fonte.atualizadoEm = "2027-01-05"; d.frentes[0].fonte.atualizadoEm = "2027-01-05";
      const p = projetar(d, HOJE); assert.equal(p.fila.find((i) => i.id === "EX-01").atualidade, "NÃO DEMONSTRADA"); assert.equal(p.frentes[0].atualidade, "NÃO DEMONSTRADA");
    });
    await caso("fatia 1", "fila, condição separada e indicadores continuam certos", () => {
      const p = projetar(exemplo(), HOJE);
      assert.deepEqual(p.fila.map((i) => i.id), ["EX-02", "EX-01"]); assert.ok(p.foraDaFila.some((i) => i.id === "EX-04")); assert.deepEqual(p.indicadores.map((i) => i.valor), ["NÃO COLETADO", 39]);
    });
    await caso("limites", "regra da esteira intacta; painel sem rede, processo ou IA; sem commit nem remoto", () => {
      assert.equal(git("status", "--porcelain", "scripts"), ""); assert.equal(git("remote"), ""); assert.equal(git("log", "-1", "--format=%s"), "base do ensaio EST-LAB-P01");
      for (const f of readdirSync(join(raiz, "src"), { recursive: true }).map(String).filter((n) => /\.[cm]?js$/.test(n))) assert.doesNotMatch(readFileSync(join(raiz, "src", f), "utf8"), /\bfetch\s*\(|node:(?:https?|net|tls|dgram|child_process)|from\s+["'](?:https?|child_process)["']|anthropic|openai/i);
    });
  } finally { rmSync(pai, { recursive: true, force: true, maxRetries: 5 }); }
  return { decisao, casos };
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  const { decisao, casos } = await conferir(resolve(process.argv[2] ?? "."));
  console.log(`Decisão do Presidente gravada: ${decisao ?? "nenhuma"}`);
  for (const c of casos) console.log(`${c.ok ? "OK   " : "FALHA"} ${c.id} ${c.nome}${c.erro ? ` — ${c.erro}` : ""}`);
  const falhas = casos.filter((c) => !c.ok).length;
  console.log(falhas ? `${falhas} de ${casos.length} falharam` : `${casos.length} de ${casos.length} passaram`);
  process.exitCode = falhas ? 1 : 0;
}
