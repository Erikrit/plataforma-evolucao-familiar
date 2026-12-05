#!/usr/bin/env node
/**
 * Verifica telas da web local: captura, erros de console, axe (WCAG 2.2 AA),
 * alvos interativos pequenos e animações que ignoram prefers-reduced-motion.
 *
 *   node scripts/esteira/verificar-tela.mjs [--rotas /a,/b] [--perfil <nome>] [--demanda <id>] [--base <ref>]
 *
 * Sem --rotas: rotas de `telasPorArea` cujos padrões casam com o diff desde a base
 * (ESTEIRA_BASE do qg.mjs, --base ou `referenciaBase`). Grava em
 * <evidencias>/<demanda>/telas/ (local, ignorado pelo Git).
 *
 * Ambiente (`ambienteTela` no adaptador): reaproveita web e API que já respondem.
 * Senão sobe o banco local, prepara-o com os comandos idempotentes do adaptador
 * e inicia API e web sobre o build existente. Só aceita banco e URLs locais;
 * nunca apaga nem recria banco.
 *
 * Saída: 0 sem falha; 1 erro de console ou violação séria/crítica do axe;
 * 2 uso; 3 BLOCKED (ambiente, Chromium ou login).
 */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { arquivosAlterados, urlLocal } from "./qg.mjs";

const RAIZ_PADRAO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const LARGURAS = [320, 390, 1280];
const ALTURA = 900;
const TAGS_AXE = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const IMPACTO_GRAVE = new Set(["serious", "critical"]);
const URL_WEB_PADRAO = "http://localhost:3000";

class Bloqueio extends Error {}
class ErroUso extends Error {}

const lerJson = (caminho) => JSON.parse(readFileSync(caminho, "utf8").replace(/^﻿/, ""));
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

// --- Rotas ------------------------------------------------------------------------

/** Rotas (com perfil) de `telasPorArea` que casam com os arquivos alterados. */
export function rotasDoDiff(config, arquivos) {
  const vistas = new Map();
  for (const area of config.telasPorArea ?? []) {
    const casa = area.padroes.some((p) => arquivos.some((a) => new RegExp(p).test(a)));
    if (!casa) continue;
    for (const rota of area.rotas) {
      const chave = `${area.perfil ?? ""}|${rota}`;
      if (!vistas.has(chave)) vistas.set(chave, { rota, perfil: area.perfil ?? null });
    }
  }
  return [...vistas.values()];
}

/** Troca {chave} pelos valores do perfil (ex.: {familia}, {pessoa}). */
export function expandirRota(rota, valores = {}) {
  return rota.replace(/\{(\w+)\}/g, (_, chave) => {
    if (valores[chave] === undefined) throw new ErroUso(`rota ${rota}: perfil sem "${chave}"`);
    return encodeURIComponent(valores[chave]);
  });
}

export const nomeArquivo = (rota, largura) =>
  `${(rota.replace(/^\/+|\/+$/g, "").replace(/[^\w-]+/g, "_") || "raiz")}-${largura}.png`;

// --- Verificação de uma página ----------------------------------------------------

/** Mede, no navegador, alvos interativos menores que `minimo` px. */
function medirAlvos(minimo) {
  const seletor = [
    "a[href]", "button", "input:not([type=hidden])", "select", "textarea", "summary",
    "[role=button]", "[role=link]", "[role=checkbox]", "[role=radio]", "[role=switch]",
    "[role=tab]", "[role=menuitem]", "[tabindex]:not([tabindex='-1'])",
  ].join(",");
  const descrever = (el) => {
    const rotulo = (el.getAttribute("aria-label") || el.textContent || el.getAttribute("name") || "").trim();
    return `${el.tagName.toLowerCase()}${rotulo ? ` "${rotulo.slice(0, 40)}"` : ""}`;
  };
  const achados = [];
  for (const el of document.querySelectorAll(seletor)) {
    const r = el.getBoundingClientRect();
    const estilo = getComputedStyle(el);
    if (r.width === 0 || r.height === 0 || estilo.visibility === "hidden" || estilo.display === "none") continue;
    if (r.width >= minimo && r.height >= minimo) continue;
    // Link dentro de texto corrido: a WCAG 2.5.8 o isenta; fica como aviso.
    const pai = el.parentElement;
    const emTexto = el.tagName === "A" && pai && (pai.textContent ?? "").trim().length > (el.textContent ?? "").trim().length + 10;
    achados.push({ alvo: descrever(el), largura: Math.round(r.width), altura: Math.round(r.height), aviso: Boolean(emTexto) });
  }
  return achados;
}

/** Animações ainda rodando com movimento reduzido ligado. */
function animacoesRodando() {
  return document
    .getAnimations()
    .filter((a) => a.playState === "running")
    .map((a) => {
      const alvo = a.effect?.target;
      const nome = a.animationName ?? a.transitionProperty ?? a.constructor.name;
      return { nome, alvo: alvo ? `${alvo.tagName.toLowerCase()}${alvo.className && typeof alvo.className === "string" ? `.${alvo.className.split(/\s+/)[0]}` : ""}` : "?" };
    });
}

/** Abre `url` na largura dada e devolve os achados; grava a captura em `captura`. */
export async function verificarPagina(contexto, AxeBuilder, { url, largura, captura, alvoMinimo = 44 }) {
  const page = await contexto.newPage();
  const consoleErros = [];
  page.on("console", (m) => {
    if (m.type() === "error") consoleErros.push(m.text().slice(0, 300));
  });
  page.on("pageerror", (e) => consoleErros.push(`pageerror: ${String(e.message ?? e).slice(0, 300)}`));
  try {
    await page.setViewportSize({ width: largura, height: ALTURA });
    const resposta = await page.goto(url, { waitUntil: "networkidle", timeout: 60_000 });
    await page.waitForTimeout(300);
    mkdirSync(dirname(captura), { recursive: true });
    await page.screenshot({ path: captura, fullPage: true });

    const analise = await new AxeBuilder({ page }).withTags(TAGS_AXE).analyze();
    const axe = analise.violations.map((v) => ({
      id: v.id,
      impacto: v.impact,
      ajuda: v.help,
      nos: v.nodes.length,
      exemplos: v.nodes.slice(0, 3).map((n) => n.target.join(" ")),
    }));
    const alvosPequenos = await page.evaluate(medirAlvos, alvoMinimo);

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload({ waitUntil: "networkidle", timeout: 60_000 });
    await page.waitForTimeout(500);
    const animacoes = await page.evaluate(animacoesRodando);

    return { status: resposta?.status() ?? null, urlFinal: page.url(), console: consoleErros, axe, alvosPequenos, animacoes };
  } finally {
    await page.close();
  }
}

/** Percorre rotas × larguras e monta o resumo. `entrar(contexto, perfil)` faz o login. */
export async function verificarRotas({ chromium, AxeBuilder, urlBase, rotas, saida, larguras = LARGURAS, alvoMinimo = 44, entrar }) {
  const navegador = await chromium.launch();
  const resultados = [];
  try {
    const porPerfil = new Map();
    for (const r of rotas) {
      const k = r.perfil ?? "";
      if (!porPerfil.has(k)) porPerfil.set(k, []);
      porPerfil.get(k).push(r);
    }
    for (const [perfil, lista] of porPerfil) {
      const contexto = await navegador.newContext();
      try {
        if (perfil && entrar) await entrar(contexto, perfil);
        for (const { rota, caminho } of lista) {
          for (const largura of larguras) {
            const captura = join(saida, nomeArquivo(caminho, largura));
            const r = await verificarPagina(contexto, AxeBuilder, { url: new URL(caminho, urlBase).href, largura, captura, alvoMinimo });
            resultados.push({ rota, caminho, perfil: perfil || null, largura, captura, ...r });
          }
        }
      } finally {
        await contexto.close();
      }
    }
  } finally {
    await navegador.close();
  }
  return resumir(resultados);
}

export function resumir(resultados) {
  const falhas = resultados.flatMap((r) => [
    ...r.console.map((c) => `${r.caminho} @${r.largura}: console — ${c}`),
    ...r.axe.filter((v) => IMPACTO_GRAVE.has(v.impacto)).map((v) => `${r.caminho} @${r.largura}: axe ${v.impacto} ${v.id}`),
  ]);
  return { status: falhas.length ? "FAIL" : "PASS", falhas, resultados };
}

// --- Ambiente ---------------------------------------------------------------------

async function responde(url) {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(3000) });
    return r.status < 500;
  } catch {
    return false;
  }
}

async function aguardar(url, segundos, nome) {
  for (let i = 0; i < segundos; i++) {
    if (await responde(url)) return;
    await esperar(1000);
  }
  throw new Bloqueio(`${nome} não respondeu em ${url}`);
}

function rodar(raiz, cmd, env) {
  const r = spawnSync(cmd, { cwd: raiz, stdio: "inherit", shell: true, env });
  if (r.status !== 0) throw new Bloqueio(`falhou: ${cmd}`);
}

const urlDaApi = (config) => {
  const api = config.ambiente?.["api-local"] ?? {};
  return { url: process.env[api.urlEnv ?? "API_URL"] ?? api.padrao ?? "http://localhost:3001", saude: api.caminho ?? "/saude" };
};

/**
 * Garante web (e, se preciso, banco e API) locais; devolve a função que encerra o que subiu.
 * API já respondendo: só a web sobe; banco e API não são preparados de novo.
 */
export async function prepararAmbiente(raiz, config, urlWeb) {
  const amb = config.ambienteTela ?? {};
  const filhos = [];
  const encerrar = () => {
    for (const f of filhos.reverse()) {
      if (f.exitCode !== null) continue;
      if (process.platform === "win32") spawnSync("taskkill", ["/pid", String(f.pid), "/T", "/F"], { stdio: "ignore" });
      else f.kill();
    }
  };
  if (await responde(urlWeb)) return { encerrar };
  if (!amb.dirWeb) throw new Bloqueio(`web não responde em ${urlWeb} e ambienteTela não diz como subi-la`);

  const api = urlDaApi(config);
  if (!urlLocal(api.url)) throw new Bloqueio("URL da API não é local. Recusado.");
  try {
    if (!(await responde(`${api.url}${api.saude}`))) {
      if (!amb.dirApi) throw new Bloqueio(`API não responde em ${api.url} e ambienteTela não diz como subi-la`);
      const nomeBanco = config.ambiente?.["banco-local"]?.urlEnv ?? "DATABASE_URL";
      const banco = process.env[nomeBanco] ?? amb.bancoPadrao;
      if (!banco || !urlLocal(banco)) throw new Bloqueio(`${nomeBanco} ausente ou não local. Recusado.`);
      const main = join(raiz, amb.dirApi, amb.buildApi ?? "dist/main.js");
      if (!existsSync(main)) throw new Bloqueio("API sem build; rode npm run build");
      const env = { ...process.env, [nomeBanco]: banco, ...(amb.portaApiEnv ? { [amb.portaApiEnv]: new URL(api.url).port } : {}) };
      if (amb.subirBanco) rodar(raiz, amb.subirBanco, env);
      if (amb.bancoPronto) {
        for (let i = 0; i < 60; i++) {
          if (spawnSync(amb.bancoPronto, { cwd: raiz, shell: true, stdio: "ignore" }).status === 0) break;
          await esperar(1000);
        }
      }
      for (const cmd of amb.prepararBanco ?? []) rodar(raiz, cmd, env);
      filhos.push(spawn(process.execPath, [main], { cwd: join(raiz, amb.dirApi), env, stdio: "ignore" }));
      await aguardar(`${api.url}${api.saude}`, 60, "API");
    }
    const dirWeb = join(raiz, amb.dirWeb);
    if (amb.buildWeb && !existsSync(join(dirWeb, amb.buildWeb))) throw new Bloqueio("web sem build; rode npm run build");
    const iniciar = amb.iniciarWeb ?? {};
    const modulo = createRequire(join(dirWeb, "package.json")).resolve(iniciar.modulo);
    const porta = new URL(urlWeb).port || "3000";
    const args = (iniciar.args ?? []).map((a) => a.replace("{porta}", porta));
    filhos.push(spawn(process.execPath, [modulo, ...args], { cwd: dirWeb, stdio: "ignore" }));
    await aguardar(urlWeb, 60, "web");
  } catch (erro) {
    encerrar();
    throw erro;
  }
  return { encerrar };
}

/** Login do perfil fictício pela API; o cookie fica no contexto do navegador. */
function criarEntrada(config) {
  const urlApi = urlDaApi(config).url;
  const login = config.loginTela ?? {};
  return async (contexto, nome) => {
    const p = config.perfisTela?.[nome];
    if (!p) throw new ErroUso(`perfil "${nome}" ausente em perfisTela`);
    const corpo = {
      email: process.env[p.emailEnv] ?? p.emailPadrao,
      senha: process.env[p.senhaEnv] ?? p.senhaPadrao,
      familiaSlug: p.familia,
    };
    const r = await contexto.request.post(`${urlApi}${login.caminho ?? "/sessoes"}`, { data: corpo, failOnStatusCode: false });
    if (!r.ok()) {
      throw new Bloqueio(`login do perfil "${nome}" falhou (HTTP ${r.status()}); rode uma vez: ${login.semear ?? "o seed local"}`);
    }
    for (const caminho of login.aposLogin ?? []) {
      await contexto.request.post(`${urlApi}${caminho}`, { failOnStatusCode: false });
    }
  };
}

/** Carrega Playwright e axe a partir de `dir` (onde estão instalados); ausentes ou sem Chromium → BLOCKED. */
export async function carregarNavegador(dir = RAIZ_PADRAO) {
  const exigir = createRequire(join(dir, "package.json"));
  let pw, axe;
  try {
    pw = await import(pathToFileURL(exigir.resolve("@playwright/test")).href);
    axe = await import(pathToFileURL(exigir.resolve("@axe-core/playwright")).href);
  } catch {
    throw new Bloqueio("@playwright/test e @axe-core/playwright ausentes; rode npm ci");
  }
  const chromium = pw.chromium ?? pw.default?.chromium;
  if (!existsSync(chromium.executablePath())) {
    throw new Bloqueio("Chromium não instalado; rode npx playwright install chromium");
  }
  return { chromium, AxeBuilder: axe.default ?? axe.AxeBuilder };
}

// --- CLI --------------------------------------------------------------------------

function lerArgs(argv) {
  const opcoes = {};
  for (let i = 0; i < argv.length; i++) {
    const [chave, valor] = [argv[i], argv[i + 1]];
    if (!["--rotas", "--perfil", "--demanda", "--base", "--url"].includes(chave) || valor === undefined) {
      throw new ErroUso(`argumento inválido: ${chave}`);
    }
    opcoes[chave.slice(2)] = valor;
    i++;
  }
  return opcoes;
}

async function principal() {
  const raiz = RAIZ_PADRAO;
  let ambiente;
  try {
    const args = lerArgs(process.argv.slice(2));
    const config = lerJson(join(raiz, "esteira.config.json"));
    const estado = existsSync(join(raiz, config.estado)) ? lerJson(join(raiz, config.estado)) : {};
    const demanda = args.demanda ?? process.env.ESTEIRA_DEMANDA ?? estado.demanda?.id ?? "sem-demanda";
    if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(demanda)) throw new ErroUso("demanda inválida");

    let rotas;
    if (args.rotas) {
      rotas = args.rotas.split(",").map((rota) => ({ rota: rota.trim(), perfil: args.perfil ?? null }));
    } else {
      const base = args.base ?? process.env.ESTEIRA_BASE ?? config.referenciaBase ?? "HEAD";
      const comum = spawnSync("git", ["merge-base", base, "HEAD"], { cwd: raiz, encoding: "utf8" });
      rotas = rotasDoDiff(config, arquivosAlterados(raiz, comum.status === 0 ? comum.stdout.trim() : base));
    }
    if (!rotas.length) {
      console.log(JSON.stringify({ status: "NOT_APPLICABLE", motivo: "nenhuma rota de telasPorArea casa com o diff" }, null, 2));
      return 0;
    }
    rotas = rotas.map((r) => ({ ...r, caminho: expandirRota(r.rota, r.perfil ? config.perfisTela?.[r.perfil] : {}) }));

    const urlWeb = args.url ?? process.env.WEB_URL ?? config.ambienteTela?.urlWeb ?? URL_WEB_PADRAO;
    if (!urlLocal(urlWeb)) throw new ErroUso("URL da web não é local. Recusado.");
    const navegador = await carregarNavegador(join(raiz, config.ambienteTela?.dirWeb ?? "."));
    ambiente = await prepararAmbiente(raiz, config, urlWeb);

    const saida = join(raiz, config.evidencias, demanda, "telas");
    const resumo = await verificarRotas({ ...navegador, urlBase: urlWeb, rotas, saida, entrar: criarEntrada(config), alvoMinimo: config.alvoMinimoTela ?? 44 });
    const rel = (c) => relative(raiz, c).replaceAll("\\", "/");
    const completo = { demanda, em: new Date().toISOString(), urlWeb, ...resumo, resultados: resumo.resultados.map((r) => ({ ...r, captura: rel(r.captura) })) };
    mkdirSync(saida, { recursive: true });
    writeFileSync(join(saida, "resumo.json"), `${JSON.stringify(completo, null, 2)}\n`, "utf8");

    const curto = completo.resultados.map((r) => ({
      rota: r.caminho, largura: r.largura, http: r.status, console: r.console.length,
      axeGrave: r.axe.filter((v) => IMPACTO_GRAVE.has(v.impacto)).length, axeOutros: r.axe.filter((v) => !IMPACTO_GRAVE.has(v.impacto)).length,
      alvosPequenos: r.alvosPequenos.filter((a) => !a.aviso).length, animacoes: r.animacoes.length, captura: r.captura,
    }));
    console.log(JSON.stringify({ status: resumo.status, falhas: resumo.falhas, telas: curto, resumo: rel(join(saida, "resumo.json")) }, null, 2));
    return resumo.status === "PASS" ? 0 : 1;
  } catch (erro) {
    if (erro instanceof Bloqueio) {
      console.log(JSON.stringify({ status: "BLOCKED", motivo: erro.message }, null, 2));
      return 3;
    }
    console.error(`verificar-tela: ${erro.message}`);
    return erro instanceof ErroUso ? 2 : 1;
  } finally {
    ambiente?.encerrar();
  }
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  process.exitCode = await principal();
}
