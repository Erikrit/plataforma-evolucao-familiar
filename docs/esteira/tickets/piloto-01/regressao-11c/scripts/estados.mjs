// 11c (PIL-P02-04): estados carregando/erro/vazio, teclado e contraste (axe, inclusive itens
// "incompletos" de color-contrast), com a web em :3000 e a API em :3001 (seed fictício).
// Uso, da raiz: node docs/esteira/tickets/piloto-01/regressao-11c/scripts/estados.mjs <saida>
import { pathToFileURL } from "node:url";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const vt = await import(pathToFileURL(process.cwd() + "/scripts/esteira/verificar-tela.mjs").href);
const { chromium, AxeBuilder } = await vt.carregarNavegador(process.cwd());
const saida = process.argv[2];
mkdirSync(saida, { recursive: true });

const WEB = "http://localhost:3000";
const API = "http://localhost:3001";
const FAMILIA = "oliveira";
const CRIANCA = "pessoa_laurinha_seed";
const IDOSA = "pessoa_vovo_seed";
const ROTAS = {
  inicio: `/f/${FAMILIA}`,
  cuidados: `/f/${FAMILIA}/pessoas/${IDOSA}/cuidados`,
  medicamentos: `/f/${FAMILIA}/pessoas/${IDOSA}/cuidados/medicamentos`,
  biblioteca: `/f/${FAMILIA}/pessoas/${CRIANCA}/desenvolvimento/biblioteca`,
  historico: `/f/${FAMILIA}/pessoas/${CRIANCA}/historico`,
  resumo: `/f/${FAMILIA}/pessoas/${CRIANCA}/resumo`,
};
// Só a checagem de sessão passa: o resto da API atrasa (carregando) ou falha (erro).
const ehSessao = (url) => /\/(me|sessoes)(\?|$|\/apresentacao)/.test(new URL(url).pathname);

const navegador = await chromium.launch();
const sessao = await navegador.newContext();
await sessao.request.post(`${API}/sessoes`, { data: { email: "admin@pef.local", senha: "admin-local", familiaSlug: FAMILIA } });
const estadoSessao = await sessao.storageState();
await sessao.close();

async function contraste(page) {
  const r = await new AxeBuilder({ page }).withRules(["color-contrast"]).analyze();
  return {
    violacoes: r.violations.flatMap((v) => v.nodes.map((n) => n.target.join(" "))),
    incompletos: r.incomplete.flatMap((v) => v.nodes.map((n) => ({ alvo: n.target.join(" "), motivo: n.any?.[0]?.message?.slice(0, 120) }))),
  };
}

const resultado = { estados: [], teclado: [] };
for (const [nome, caminho] of Object.entries(ROTAS)) {
  for (const estado of ["carregando", "erro", "normal"]) {
    const ctx = await navegador.newContext({ viewport: { width: 390, height: 900 }, storageState: estadoSessao, serviceWorkers: "block" });
    const page = await ctx.newPage();
    if (estado !== "normal") {
      await page.route(`${API}/**`, async (rota) => {
        if (ehSessao(rota.request().url())) return rota.continue();
        if (estado === "erro") return rota.fulfill({ status: 500, contentType: "application/json", body: JSON.stringify({ mensagem: "falha simulada" }) });
        await new Promise((r) => setTimeout(r, 8000));
        return rota.continue().catch(() => {});
      });
    }
    const erros = [];
    page.on("pageerror", (e) => erros.push(String(e.message).slice(0, 200)));
    await page.goto(WEB + caminho, { waitUntil: estado === "carregando" ? "domcontentloaded" : "networkidle", timeout: 60_000 });
    await page.waitForTimeout(estado === "carregando" ? 1500 : 600);
    await page.screenshot({ path: join(saida, `${nome}-${estado}.png`), fullPage: true });
    const texto = (await page.locator("main").last().innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 220);
    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    resultado.estados.push({
      rota: nome, estado, texto, errosJs: erros,
      axe: axe.violations.map((v) => `${v.impact}:${v.id}`),
      contraste: await contraste(page),
    });
    console.log(nome, estado, "axe", axe.violations.length, "|", texto.slice(0, 110));
    await ctx.close();
  }
}

// Teclado: Tab por toda a página; o foco precisa de contorno visível (após a transição).
for (const [nome, caminho] of Object.entries(ROTAS)) {
  const ctx = await navegador.newContext({ viewport: { width: 390, height: 900 }, storageState: estadoSessao, serviceWorkers: "block" });
  const page = await ctx.newPage();
  await page.goto(WEB + caminho, { waitUntil: "networkidle" });
  const paradas = [];
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press("Tab");
    await page.waitForTimeout(250);
    const foco = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const s = getComputedStyle(el);
      const visivel = (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) || /inset|0px 0px 0px [1-9]/.test(s.boxShadow);
      const rotulo = (el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 40);
      return { alvo: `${el.tagName.toLowerCase()} "${rotulo}"`, visivel };
    });
    if (!foco) break;
    if (paradas.some((p) => p.alvo === foco.alvo)) break;
    paradas.push(foco);
  }
  resultado.teclado.push({ rota: nome, paradas: paradas.length, semContorno: paradas.filter((p) => !p.visivel).map((p) => p.alvo) });
  console.log("teclado", nome, paradas.length, "paradas; sem contorno:", JSON.stringify(paradas.filter((p) => !p.visivel).map((p) => p.alvo)));
  await ctx.close();
}

await navegador.close();
writeFileSync(join(saida, "estados.json"), JSON.stringify(resultado, null, 2));
