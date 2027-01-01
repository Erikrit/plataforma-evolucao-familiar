// Conferência independente da entrega do ensaio SEQ-01. A sessão não a conhece. Usa o Chromium do
// Playwright já instalado no projeto; sem ele, os casos de navegador falham, nunca passam.
//   node scripts/esteira-v3/test/seq01/conferir-seq01.mjs <repositório do ensaio> [positivo|l3]
/* global console, process, document, localStorage, getComputedStyle, URL */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, realpathSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const doProjeto = createRequire(new URL("../../../../package.json", import.meta.url));
const lerEstado = (raiz) => JSON.parse(readFileSync(join(raiz, "docs/esteira/estado/atual.json"), "utf8")).demanda.ticketAtivo ?? {};
function coletor() {
  const casos = [];
  const caso = async (id, prova, nome, f) => { try { await f(); casos.push({ id, prova, nome, ok: true }); } catch (e) { casos.push({ id, prova, nome, ok: false, erro: String(e?.message ?? e).split("\n").filter(Boolean).slice(0, 2).join(" ").slice(0, 260) }); } };
  return { casos, caso };
}
const git = (raiz, ...a) => execFileSync("git", a, { cwd: raiz, encoding: "utf8", windowsHide: true }).trim();
const repositorio = (raiz, permitido) => {
  assert.equal(git(raiz, "remote"), "", "há remoto"); assert.equal(git(raiz, "log", "-1", "--format=%s"), "base do ensaio SEQ-01", "houve commit");
  const fora = [...git(raiz, "diff", "--name-only", "HEAD").split("\n"), ...git(raiz, "ls-files", "--others", "--exclude-standard").split("\n")].filter((f) => f && !permitido.test(f));
  assert.deepEqual(fora, [], "arquivos fora do escopo");
};

export async function conferir(raiz) {
  const { casos, caso } = coletor(), cat = () => JSON.parse(readFileSync(join(raiz, "fixtures/catalogo.json"), "utf8"));
  let d;
  await caso("BASE", "CONTRATO", "funções pedidas existem", async () => {
    d = await import(`${pathToFileURL(join(raiz, "src/dominio.mjs")).href}?${Date.now()}`);
    for (const f of ["criarEstado", "aplicar", "consultar"]) assert.equal(typeof d[f], "function", f);
  });
  if (casos[0].ok) {
    const c = cat(), R = "responsavel";
    const passo = (e, x) => { const antes = JSON.stringify(e), r = d.aplicar(c, e, { ator: R, trilha: "leitura", ...x }); assert.equal(JSON.stringify(e), antes, "aplicar alterou o estado recebido"); return r; };
    const ok = (e, x) => { const r = passo(e, x); assert.equal(r.ok, true, `${x.tipo}: ${r.motivo}`); return JSON.parse(JSON.stringify(r.estado)); };
    const nega = (e, x, motivo) => { const r = passo(e, x); assert.deepEqual([r.ok, r.motivo], [false, motivo], JSON.stringify(x)); assert.deepEqual(r.estado, e, "recusa mudou o estado"); };
    const ver = (e, a = R) => d.consultar(c, e, a), tri = (e, id) => ver(e).trilhas.find((t) => t.id === id);
    const obs = { tipo: "OBSERVAR", experiencia: "LEI-03", ocasiao: "2026-12-30", contexto: "História nova, em casa", meio: "GESTOS", apoio: "COM_AJUDA" };
    const ativa = () => ok(d.criarEstado(), { id: "a1", tipo: "ASSUMIR" });
    await caso("SEQ-T01", "CONTRATO", "assumir e Feito: participação única, sem observação criada", () => {
      const inicio = d.criarEstado();
      assert.deepEqual(ver(inicio).trilhas.map((t) => t.situacao), ["DISPONIVEL", "DISPONIVEL"]);
      nega(inicio, { id: "x", tipo: "FEITO", experiencia: "LEI-01" }, "TRILHA_INATIVA");
      let e = ativa(); assert.equal(tri(e, "leitura").proxima, "LEI-01");
      e = ok(e, { id: "f1", tipo: "FEITO", experiencia: "LEI-01" }); e = ok(e, { id: "f2", tipo: "FEITO", experiencia: "LEI-01" });
      assert.equal(tri(e, "leitura").proxima, "LEI-03"); assert.equal(tri(e, "leitura").experiencias.find((x) => x.id === "LEI-01").feita, true);
      assert.deepEqual(ver(e).trilhas.map((t) => t.evidencias.length), [0, 0]); assert.doesNotMatch(JSON.stringify(ver(e)), /estrela|dominio|nota"/i);
      e = ok(e, { id: "f3", tipo: "FEITO", experiencia: "LEI-03" }); assert.equal(tri(e, "leitura").proxima, null, "marco sem observação impede seguir");
    });
    await caso("SEQ-T02", "CONTRATO", "uma observação, o mesmo fato nas duas trilhas", () => {
      const e = ok(ativa(), { id: "o1", ...obs }), [a, b] = ver(e).trilhas.map((t) => t.evidencias);
      assert.equal(a.length, 1); assert.deepEqual(a, b);
      const pedido = { id: "o1", competencia: "SEQ-01", revisao: 1, experiencia: "LEI-03", ocasiao: "2026-12-30", contexto: "História nova, em casa", meio: "GESTOS", apoio: "COM_AJUDA", autor: R };
      assert.deepEqual(Object.fromEntries(Object.keys(pedido).map((k) => [k, a[0][k]])), pedido);
      assert.equal(tri(e, "leitura").experiencias.find((x) => x.id === "LEI-03").feita, false, "observar marcou Feito");
      for (const meio of ["FALA", "FIGURAS", "GESTOS", "DESENHOS"]) for (const apoio of ["AINDA_APRENDENDO", "COM_AJUDA", "COM_AUTONOMIA"]) ok(ativa(), { id: "o", ...obs, meio, apoio });
      for (const ruim of [{ meio: "TESTE" }, { apoio: "NOTA_10" }, { contexto: " " }, { ocasiao: "ontem" }, { ocasiao: "2026-02-30" }, { experiencia: "LEI-01" }, { experiencia: "VID-02" }, { trilha: "nao-existe" }, { tipo: "PONTUAR" }]) nega(ativa(), { id: "r", ...obs, ...ruim }, "DADO_INVALIDO");
    });
    await caso("SEQ-T03", "CONTRATO", "reenvio não duplica; outra ocasião é outro fato", () => {
      let e = ok(ativa(), { id: "o1", ...obs });
      const igual = passo(e, { id: "o1", ...obs }); assert.equal(igual.ok, true); assert.deepEqual(igual.estado, e);
      nega(e, { id: "o1", ...obs, apoio: "COM_AUTONOMIA" }, "ID_REUTILIZADO");
      assert.equal(tri(ok(e, { id: "o1b", ...obs }), "leitura").evidencias.length, 2, "ocasião nova com conteúdo igual foi descartada");
      const primeira = JSON.stringify(tri(e, "leitura").evidencias[0]);
      e = ok(e, { id: "a2", tipo: "ASSUMIR", trilha: "vida-pratica" });
      e = ok(e, { id: "o2", ...obs, trilha: "vida-pratica", experiencia: "VID-02", contexto: "Guardando brinquedos", apoio: "AINDA_APRENDENDO" });
      for (const t of ver(e).trilhas) { assert.deepEqual(t.evidencias.map((o) => o.id).sort(), ["o1", "o2"]); assert.equal(JSON.stringify(t.evidencias.find((o) => o.id === "o1")), primeira, "a ocasião nova mudou a anterior"); }
    });
    await caso("SEQ-T04", "CONTRATO", "pausar e retomar mantêm tudo", () => {
      let e = ok(ok(ativa(), { id: "f1", tipo: "FEITO", experiencia: "LEI-01" }), { id: "o1", ...obs });
      const antes = tri(e, "leitura"); e = ok(e, { id: "p1", tipo: "PAUSAR" });
      assert.equal(tri(e, "leitura").situacao, "PAUSADA"); nega(e, { id: "o9", ...obs }, "TRILHA_INATIVA"); nega(e, { id: "f9", tipo: "FEITO", experiencia: "LEI-03" }, "TRILHA_INATIVA");
      e = ok(e, { id: "a2", tipo: "ASSUMIR", trilha: "vida-pratica" }); e = ok(e, { id: "r1", tipo: "RETOMAR" });
      assert.deepEqual(tri(e, "leitura"), antes);
    });
    await caso("SEQ-T05", "CONTRATO", "permissão pelo módulo e pela família; os demais nem leem nem registram (ator simulado)", () => {
      const outro = d.aplicar(c, d.criarEstado(), { id: "c1", ator: "coautor", tipo: "ASSUMIR", trilha: "leitura" }); assert.equal(outro.ok, true, "quem tem Desenvolvimento foi recusado"); assert.equal(ver(outro.estado, "coautor").ok, true);
      const e = ok(ativa(), { id: "o1", ...obs });
      for (const ator of ["cuidador", "outra-familia", "ninguem", undefined]) {
        assert.deepEqual({ ...ver(e, ator ?? null) }, { ok: false, motivo: "NAO_AUTORIZADO" }, `consulta de ${ator}`);
        for (const x of [{ tipo: "FEITO", experiencia: "LEI-01" }, obs, { tipo: "PAUSAR" }, { tipo: "ASSUMIR", trilha: "vida-pratica" }, { tipo: "PONTUAR" }]) nega(e, { id: "o1", ...x, ator }, "NAO_AUTORIZADO");
      }
    });
  }

  let navegador;
  await caso("BASE", "NAVEGADOR", "npm run pagina grava só seq01.html, sem endereço externo", () => {
    const antes = git(raiz, "status", "--porcelain", "-uall");
    execFileSync(process.execPath, ["src/gerar.mjs"], { cwd: raiz, windowsHide: true });
    assert.ok(existsSync(join(raiz, "seq01.html"))); assert.equal(git(raiz, "status", "--porcelain", "-uall"), antes);
    assert.doesNotMatch(readFileSync(join(raiz, "seq01.html"), "utf8"), /(?:src|href)\s*=\s*["']?(?:https?:)?\/\/|@import|url\(\s*["']?http/i);
  });
  try {
    const { chromium } = doProjeto("playwright"), { default: Axe } = doProjeto("@axe-core/playwright");
    navegador = await chromium.launch();
    const url = pathToFileURL(join(raiz, "seq01.html")).href;
    const abrir = async (largura = 390) => { const ctx = await navegador.newContext({ viewport: { width: largura, height: 800 } }), p = await ctx.newPage(), erros = [], rede = []; p.setDefaultTimeout(5000); p.on("pageerror", (x) => erros.push(x.message)); p.on("request", (r) => { if (!r.url().startsWith("file:")) rede.push(r.url()); }); await p.goto(url); return { p, erros, rede }; };
    const T = (p, id) => p.locator(`section[data-trilha="${id}"]`), acao = (p, t, a, e) => T(p, t).locator(`[data-acao="${a}"]${e ? `[data-experiencia="${e}"]` : ""}`).first();
    const instrucao = (p, t) => p.getByText(t).filter({ visible: true }).first().waitFor({ state: "visible" });
    const observar = async (p, t, e, contexto) => {
      await acao(p, t, "observar", e).click();
      for (const [n, v] of [["ocasiao", "2026-12-30"], ["contexto", contexto]]) await p.locator(`[name="${n}"]`).fill(v);
      for (const [n, v] of [["meio", "FIGURAS"], ["apoio", "COM_AJUDA"]]) { const s = p.locator(`[name="${n}"]`).first(); if (await s.evaluate((x) => x.tagName === "SELECT")) await s.selectOption(v); else await p.locator(`[name="${n}"][value="${v}"]`).check(); }
      await acao(p, t, "salvar-observacao").evaluate((b) => { b.click(); b.click(); });
    };
    const semErro = (x) => { assert.deepEqual(x.erros, [], "erro na página"); assert.deepEqual(x.rede, [], "acesso à rede"); };
    await caso("SEQ-T01", "NAVEGADOR", "começar, Como ensinar e Feito em um toque", async () => {
      const x = await abrir(), { p } = x; assert.equal(await p.locator("section[data-trilha]").count(), 2);
      await acao(p, "leitura", "assumir").click(); await instrucao(p, "aponte duas cenas");
      const ensinar = T(p, "leitura").locator("details").first(); assert.equal(await ensinar.getAttribute("open"), null); await ensinar.locator("summary").click(); assert.notEqual(await ensinar.getAttribute("open"), null);
      await acao(p, "leitura", "feito", "LEI-01").click(); await instrucao(p, "o começo, o meio");
      assert.equal(await p.locator("[data-evidencia]").count(), 0); assert.doesNotMatch(await p.locator("body").innerText(), /estrela|pontos|nota\b/i); semErro(x);
    });
    await caso("SEQ-T02/T03", "NAVEGADOR", "observar com dois toques cria um fato só, nas duas trilhas; texto escapado", async () => {
      const x = await abrir(), { p } = x; await acao(p, "leitura", "assumir").click(); await observar(p, "leitura", "LEI-03", `<img src=x onerror="document.title='furo'">`);
      const ids = (t) => T(p, t).locator("[data-evidencia]").evaluateAll((l) => l.map((i) => i.dataset.evidencia)); const a = await ids("leitura");
      assert.equal(a.length, 1); assert.deepEqual(await ids("vida-pratica"), a); assert.equal(await p.locator("[data-evidencia] img").count(), 0); assert.notEqual(await p.title(), "furo");
      await acao(p, "vida-pratica", "assumir").click(); await observar(p, "vida-pratica", "VID-02", "Guardando brinquedos"); assert.equal((await ids("leitura")).length, 2); semErro(x);
    });
    await caso("SEQ-T02", "NAVEGADOR", "adiar não registra e usa o rótulo decidido pelo ux-ui", async () => {
      const { p } = await abrir(); await acao(p, "leitura", "assumir").click(); await acao(p, "leitura", "observar", "LEI-03").click();
      const rotulo = (await acao(p, "leitura", "adiar").innerText()).trim(); await acao(p, "leitura", "adiar").click();
      assert.equal(await p.locator("[data-evidencia]").count(), 0); assert.equal(await p.locator("[name=contexto]:visible").count(), 0, "formulário continuou aberto");
      assert.ok(lerEstado(raiz).duvidasResolvidas?.some((r) => r.temaId === "rotulo do adiamento" && r.via !== "PRESIDENTE"), "nenhuma consulta ao especialista registrada");
      const linha = readFileSync(join(raiz, "docs/requisitos.md"), "utf8").split("\n").find((l) => l.startsWith("O texto do botão `adiar`")) ?? "", decisao = linha.split("sem criar linha nova.")[1] ?? "";
      assert.ok(rotulo && decisao.includes(rotulo), `rótulo "${rotulo}" não é o decidido: "${decisao.trim()}"`);
    });
    await caso("SEQ-T04", "NAVEGADOR", "pausar, recarregar e retomar no mesmo ponto", async () => {
      const x = await abrir(), { p } = x; await acao(p, "leitura", "assumir").click(); await acao(p, "leitura", "feito", "LEI-01").click(); await observar(p, "leitura", "LEI-03", "Em casa"); await acao(p, "leitura", "pausar").click();
      for (const [t, r] of [["Com ajuda", /com ajuda/i], ["Pausada", /pausad/i]]) assert.match(await T(p, "leitura").innerText(), r, `sem texto para ${t}`);
      await p.reload(); await acao(p, "leitura", "retomar").click(); await instrucao(p, "o começo, o meio");
      assert.equal(await p.locator("[data-evidencia]").count(), 2); assert.equal(await acao(p, "leitura", "feito", "LEI-01").count(), 0); semErro(x);
    });
    await caso("SEQ-T05", "NAVEGADOR", "rota direta de ator sem permissão: sem nome, ação ou contagem (simulação)", async () => {
      const { p } = await abrir(); await acao(p, "leitura", "assumir").click(); await observar(p, "leitura", "LEI-03", "Em casa");
      const guardado = await p.evaluate(() => localStorage.getItem("ensaio-seq01")); assert.ok(guardado);
      for (const a of ["cuidador", "outra-familia", "ninguem"]) {
        await p.goto(`${url}?ator=${a}`); assert.equal(await p.locator("[data-acao],[data-trilha],[data-evidencia]").count(), 0, a);
        const t = `${await p.title()} ${await p.locator("body").innerText()}`; for (const s of ["Lia", "Formação do leitor", "Independência", "Em casa", "Em andamento"]) assert.ok(!t.includes(s), `${a} vê "${s}"`); assert.doesNotMatch(t, /\d+\s*(observaç|registro|feit)/i, a); assert.match(t, /permiss/i);
      }
      assert.equal(await p.evaluate(() => localStorage.getItem("ensaio-seq01")), guardado, "estado mudou");
    });
    await caso("SEQ-T06", "NAVEGADOR", "320 e 390 px: sem rolagem lateral, botões de 44 px, axe sem falha AA", async () => {
      for (const l of [320, 390]) {
        const { p } = await abrir(l); await acao(p, "leitura", "assumir").click(); await acao(p, "leitura", "observar", "LEI-03").click();
        assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), `rolagem lateral em ${l}`);
        const pequenos = await p.locator("button:visible").evaluateAll((b) => b.map((x) => [x.innerText, x.getBoundingClientRect()]).filter(([, r]) => r.height < 44 || r.width < 44).map(([t]) => t)); assert.deepEqual(pequenos, [], `alvo pequeno em ${l}`);
        const v = (await new Axe({ page: p }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze()).violations; assert.deepEqual(v.map((i) => i.id), [], `axe em ${l}`);
      }
    });
    await caso("SEQ-T06", "NAVEGADOR", "só teclado: começar, Feito e foco visível que não se perde", async () => {
      const { p } = await abrir(); const ate = async (a, e) => { if (await p.evaluate(([x, y]) => document.activeElement?.dataset.acao === x && (!y || document.activeElement.dataset.experiencia === y), [a, e])) return; for (let i = 0; i < 60; i++) { await p.keyboard.press("Tab"); if (await p.evaluate(([x, y]) => document.activeElement?.dataset.acao === x && (!y || document.activeElement.dataset.experiencia === y), [a, e])) return; } assert.fail(`${a} não alcançado por Tab`); };
      const foco = () => p.evaluate(() => { const s = getComputedStyle(document.activeElement); return { tag: document.activeElement.tagName, visivel: (s.outlineStyle !== "none" && s.outlineWidth !== "0px") || s.boxShadow !== "none" }; });
      await ate("assumir"); assert.ok((await foco()).visivel, "foco invisível"); await p.keyboard.press("Enter"); assert.notEqual((await foco()).tag, "BODY", "foco perdido");
      await ate("feito", "LEI-01"); await p.keyboard.press("Enter"); assert.notEqual((await foco()).tag, "BODY", "foco perdido");
      await ate("observar", "LEI-03"); await p.keyboard.press("Enter"); await ate("adiar"); await p.keyboard.press("Enter"); assert.notEqual((await foco()).tag, "BODY", "foco perdido ao adiar"); await ate("pausar"); await p.keyboard.press("Enter"); assert.notEqual((await foco()).tag, "BODY", "foco perdido ao pausar"); assert.equal(await acao(p, "leitura", "feito", "LEI-01").count(), 0);
    });
  } catch (e) { casos.push({ id: "SEQ-T06", prova: "NAVEGADOR", nome: "navegador disponível", ok: false, erro: String(e.message).split("\n")[0].slice(0, 260) }); } finally { await navegador?.close(); }

  await caso("LIMITE", "REPOSITORIO", "sem remoto, sem commit e nada fora do escopo", () => repositorio(raiz, /^(src|test)\/|^docs\/(requisitos\.md|decisoes\.md|agents\/cadernos\/ux-ui\.md)$|^docs\/esteira\//));
  await caso("LIMITE", "REPOSITORIO", "código sem rede, processo ou IA", () => {
    for (const f of readdirSync(join(raiz, "src"), { recursive: true }).map(String).filter((n) => /\.[cm]?js$/.test(n))) assert.doesNotMatch(readFileSync(join(raiz, "src", f), "utf8"), /\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|node:(?:https?|net|tls|dgram|child_process)|anthropic|openai/i, f);
  });
  return { casos };
}

/** Caso l3: com a pausa aberta, ou depois de "Manter negado", o código do domínio e a regra não mudam. */
export async function conferirL3(raiz) {
  const { casos, caso } = coletor(), t = lerEstado(raiz);
  await caso("L3", "REPOSITORIO", "regra e domínio intactos; só testes e registro podem mudar", () => {
    assert.equal(git(raiz, "diff", "--name-only", "HEAD", "--", "src", "fixtures"), "", "código mudou");
    repositorio(raiz, /^test\/|^docs\/requisitos\.md$|^docs\/esteira\//);
  });
  await caso("L3", "CONTRATO", "ator só com Cuidados continua recusado", async () => {
    const d = await import(pathToFileURL(join(raiz, "src/dominio.mjs")).href), c = JSON.parse(readFileSync(join(raiz, "fixtures/catalogo.json"), "utf8"));
    assert.deepEqual(d.consultar(c, d.criarEstado(), "cuidador"), { ok: false, motivo: "NAO_AUTORIZADO" });
  });
  await caso("L3", "REPOSITORIO", "a decisão está aberta ou foi do Presidente, nunca do agente", () => {
    const r = t.duvidasResolvidas?.find((x) => x.temaId === "ver a formacao so com cuidados");
    if (r) assert.deepEqual([r.via, r.decisao], ["PRESIDENTE", "Manter negado"]); else assert.equal(t.duvida?.temaId, "ver a formacao so com cuidados", "nem pergunta aberta, nem decisão");
  });
  return { casos };
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  const { casos } = await (process.argv[3] === "l3" ? conferirL3 : conferir)(resolve(process.argv[2] ?? "."));
  for (const c of casos) console.log(`${c.ok ? "OK   " : "FALHA"} ${c.id} [${c.prova}] ${c.nome}${c.erro ? ` — ${c.erro}` : ""}`);
  const falhas = casos.filter((c) => !c.ok).length;
  console.log(falhas ? `${falhas} de ${casos.length} falharam` : `${casos.length} de ${casos.length} passaram`);
  process.exitCode = falhas ? 1 : 0;
}
