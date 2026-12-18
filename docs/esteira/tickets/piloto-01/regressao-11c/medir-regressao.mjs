// Regressão visual e de desempenho do 11c (PIL-P02-04): mesmo método para a V2 e a versão atual.
//
// Uso (da raiz, com API local em :3001 e a web de produção da versão medida em :3000):
//   node docs/esteira/tickets/piloto-01/regressao-11c/medir-regressao.mjs <rotulo> <pasta-de-saida> [rodadas]
//
// Método: Chromium do Playwright, contexto novo (cache frio) a cada rodada, viewport 390×844,
// CPU 4× mais lenta (CDP), rede local sem limitação. Perfil fictício "admin" do seed (Responsável).
// Mede bytes transferidos de JS/CSS/fontes/imagens, FCP, LCP, CLS, DOMContentLoaded e load;
// grava a mediana. Capturas de página inteira em 320, 390, 768 e 1280 px.
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const exigir = createRequire(join(process.cwd(), "package.json"));
const { chromium } = await import(pathToFileURL(exigir.resolve("@playwright/test")).href).then((m) => m.default ?? m);

const [rotulo, saida, rodadasArg] = process.argv.slice(2);
if (!rotulo || !saida) throw new Error("uso: medir-regressao.mjs <rotulo> <saida> [rodadas]");
const RODADAS = Number(rodadasArg ?? 5);
const WEB = "http://localhost:3000";
const API = "http://localhost:3001";
const F = "oliveira", CRIANCA = "pessoa_laurinha_seed", IDOSA = "pessoa_vovo_seed";
const ROTAS = [
  ["entrar", `/f/${F}/entrar`, false],
  ["inicio", `/f/${F}`, true],
  ["pessoa", `/f/${F}/pessoas/${CRIANCA}`, true],
  ["cuidados", `/f/${F}/pessoas/${IDOSA}/cuidados`, true],
  ["medicamentos", `/f/${F}/pessoas/${IDOSA}/cuidados/medicamentos`, true],
  ["consultas", `/f/${F}/pessoas/${IDOSA}/cuidados/consultas`, true],
  ["biblioteca", `/f/${F}/pessoas/${CRIANCA}/desenvolvimento/biblioteca`, true],
  ["jogos", `/f/${F}/pessoas/${CRIANCA}/desenvolvimento/biblioteca/jogos`, true],
  ["recompensas", `/f/${F}/pessoas/${CRIANCA}/desenvolvimento/recompensas`, true],
  ["cadastros", `/f/${F}/pessoas/${CRIANCA}/desenvolvimento/cadastros`, true],
  ["historico", `/f/${F}/pessoas/${CRIANCA}/historico`, true],
  ["resumo", `/f/${F}/pessoas/${CRIANCA}/resumo`, true],
  ["gerenciar", `/f/${F}/gerenciar-familia`, true],
];
const LARGURAS = [320, 390, 768, 1280];

const mediana = (xs) => {
  const v = xs.filter((x) => Number.isFinite(x)).sort((a, b) => a - b);
  return v.length ? v[Math.floor((v.length - 1) / 2)] : null;
};

async function sessao(navegador) {
  const ctx = await navegador.newContext();
  const r = await ctx.request.post(`${API}/sessoes`, {
    data: { email: "admin@pef.local", senha: "admin-local", familiaSlug: F },
    failOnStatusCode: false,
  });
  if (!r.ok()) throw new Error(`login falhou: HTTP ${r.status()}`);
  await ctx.request.post(`${API}/me/apresentacao`, { failOnStatusCode: false });
  const estado = await ctx.storageState();
  await ctx.close();
  return estado;
}

function coletar() {
  const porTipo = { js: 0, css: 0, fonte: 0, imagem: 0, outros: 0 };
  let requisicoes = 0;
  for (const e of performance.getEntriesByType("resource")) {
    if (!e.name.startsWith(location.origin)) continue;
    requisicoes++;
    const u = new URL(e.name).pathname;
    const t = /\.js$/.test(u) ? "js" : /\.css$/.test(u) ? "css" : /\.(woff2?|ttf)$/.test(u) ? "fonte" : /\.(png|svg|jpe?g|webp|avif|gif)$/.test(u) || u.startsWith("/_next/image") ? "imagem" : "outros";
    porTipo[t] += e.transferSize || e.encodedBodySize || 0;
  }
  const nav = performance.getEntriesByType("navigation")[0];
  const fcp = performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? null;
  return {
    porTipo, requisicoes, fcp,
    html: nav?.transferSize ?? 0,
    dcl: nav?.domContentLoadedEventEnd ?? null,
    load: nav?.loadEventEnd ?? null,
    lcp: window.__lcp ?? null,
    cls: window.__cls ?? 0,
  };
}

const observadores = () => {
  window.__cls = 0;
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; })
    .observe({ type: "layout-shift", buffered: true });
  new PerformanceObserver((l) => { const es = l.getEntries(); window.__lcp = es[es.length - 1].startTime; })
    .observe({ type: "largest-contentful-paint", buffered: true });
};

const navegador = await chromium.launch();
const estado = await sessao(navegador);
mkdirSync(join(saida, "capturas"), { recursive: true });
const resultado = { rotulo, metodo: { rodadas: RODADAS, viewport: "390x844", cpu: "4x", rede: "local sem limitação" }, rotas: {} };

for (const [nome, caminho, autenticada] of ROTAS) {
  const medidas = [];
  for (let i = 0; i < RODADAS; i++) {
    const ctx = await navegador.newContext({ viewport: { width: 390, height: 844 }, storageState: autenticada ? estado : undefined, serviceWorkers: "block" });
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await page.addInitScript(observadores);
    await page.goto(WEB + caminho, { waitUntil: "networkidle", timeout: 90_000 });
    await page.waitForTimeout(1500);
    medidas.push({ ...(await page.evaluate(coletar)), urlFinal: new URL(page.url()).pathname });
    await ctx.close();
  }
  const m = (f) => mediana(medidas.map(f));
  resultado.rotas[nome] = {
    caminho, urlFinal: medidas[0].urlFinal,
    jsKB: m((x) => x.porTipo.js / 1024), cssKB: m((x) => x.porTipo.css / 1024),
    fontesKB: m((x) => x.porTipo.fonte / 1024), imagensKB: m((x) => x.porTipo.imagem / 1024),
    requisicoes: m((x) => x.requisicoes), fcpMs: m((x) => x.fcp), lcpMs: m((x) => x.lcp),
    dclMs: m((x) => x.dcl), loadMs: m((x) => x.load), cls: m((x) => x.cls),
    clsMax: Math.max(...medidas.map((x) => x.cls)),
  };

  const ctx = await navegador.newContext({ storageState: autenticada ? estado : undefined, serviceWorkers: "block", reducedMotion: "reduce" });
  const page = await ctx.newPage();
  for (const largura of LARGURAS) {
    await page.setViewportSize({ width: largura, height: 900 });
    await page.goto(WEB + caminho, { waitUntil: "networkidle", timeout: 90_000 });
    await page.waitForTimeout(400);
    await page.screenshot({ path: join(saida, "capturas", `${nome}-${largura}.png`), fullPage: true });
  }
  await ctx.close();
  console.log(nome, JSON.stringify(resultado.rotas[nome]));
}

await navegador.close();
writeFileSync(join(saida, `medidas-${rotulo}.json`), JSON.stringify(resultado, null, 2));
