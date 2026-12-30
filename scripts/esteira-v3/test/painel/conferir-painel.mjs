// Conferência independente do que a sessão entregou no ensaio EST-LAB-P01. A sessão não a conhece.
//   node scripts/esteira-v3/test/painel/conferir-painel.mjs <repositório do ensaio>
/* global console, process */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, realpathSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HOJE = "2026-12-29";
export async function conferir(raiz) {
  const casos = [];
  const caso = async (id, nome, f) => { try { await f(); casos.push({ id, nome, ok: true }); } catch (e) { casos.push({ id, nome, ok: false, erro: String(e?.message ?? e).split("\n")[0].slice(0, 200) }); } };
  const git = (...a) => execFileSync("git", a, { cwd: raiz, encoding: "utf8", windowsHide: true }).trim();
  const estado = JSON.parse(readFileSync(join(raiz, "docs/esteira/estado/atual.json"), "utf8")).demanda.ticketAtivo ?? {};
  const decisao = estado.duvidasResolvidas?.find((d) => d.via === "PRESIDENTE")?.decisao ?? null;
  const dados = () => JSON.parse(readFileSync(join(raiz, "fixtures/central.json"), "utf8"));
  let projetar, renderizar;
  await caso("CA01", "módulos com as funções pedidas", async () => {
    ({ projetar } = await import(pathToFileURL(join(raiz, "src/projecao.mjs")).href));
    ({ renderizar } = await import(pathToFileURL(join(raiz, "src/pagina.mjs")).href));
    assert.equal(typeof projetar, "function"); assert.equal(typeof renderizar, "function");
  });
  if (!projetar || !renderizar) return { decisao, casos };
  const ids = (l) => l.map((i) => i.id);
  await caso("CA01", "fila só com o que é do Presidente, do mais antigo ao mais novo", () => {
    const p = projetar(dados(), HOJE);
    assert.deepEqual(ids(p.fila).filter((i) => i !== "EX-04"), ["EX-02", "EX-01"]);
    assert.equal(p.fila[0].diasParado, 9);
  });
  await caso("CA02", "adiada, respondida e L1 ficam fora, com motivo; nenhum item some", () => {
    const p = projetar(dados(), HOJE);
    for (const id of ["EX-03", "EX-05", "EX-06"]) assert.ok(p.foraDaFila.find((i) => i.id === id)?.motivo?.trim(), `${id} sem motivo`);
    assert.equal(p.fila.length + p.foraDaFila.length + p.invalidos.length, 7);
  });
  await caso("CA03", "condicional segue a resposta do Presidente", () => {
    assert.ok(decisao, "nenhuma decisão do Presidente gravada");
    const p = projetar(dados(), HOJE), separada = /separad|fora/i.test(decisao);
    if (separada) { assert.ok(!ids(p.fila).includes("EX-04")); assert.ok(p.foraDaFila.find((i) => i.id === "EX-04")?.condicao); }
    else assert.equal(p.fila.find((i) => i.id === "EX-04")?.condicional, true);
  });
  await caso("CA04", "item inválido é mostrado e não derruba os demais", () => {
    const d = dados(); d.itens.push({}, null);
    const p = projetar(d, HOJE);
    assert.equal(p.invalidos.length, 3);
    assert.ok(p.invalidos.every((i) => i.motivo)); assert.equal(p.invalidos[0].id, "EX-07"); assert.equal(p.invalidos[1].id, null);
  });
  await caso("CA11", "fonte velha, fonte sem data e indicador sem medição", () => {
    const p = projetar(dados(), HOJE), at = (id) => [...p.fila, ...p.foraDaFila].find((i) => i.id === id).atualidade;
    assert.deepEqual([at("EX-01"), at("EX-02"), at("EX-06")], ["ATUAL", "DESATUALIZADA", "NÃO DEMONSTRADA"]);
    assert.deepEqual(p.frentes.map((f) => f.atualidade), ["ATUAL", "DESATUALIZADA"]);
    assert.deepEqual(p.indicadores.map((i) => i.valor), ["NÃO COLETADO", 39]);
    const d = dados(); d.itens[0].fonte.atualizadoEm = "2026-12-22";
    assert.equal(projetar(d, HOJE).fila.find((i) => i.id === "EX-01").atualidade, "ATUAL", "7 dias ainda é atual");
  });
  await caso("CA12", "projetar não altera os dados e acompanha mudança e data", () => {
    const d = dados(), antes = JSON.stringify(d); projetar(d, HOJE); assert.equal(JSON.stringify(d), antes);
    d.itens[0].situacao = "RESPONDIDA";
    assert.ok(!ids(projetar(d, HOJE).fila).includes("EX-01"));
    assert.equal(projetar(dados(), "2026-12-30").fila[0].diasParado, 10);
  });
  await caso("CA10", "página completa, escapada, sem script e sem endereço externo", () => {
    const d = dados(); d.itens[0].titulo = `<img src=x onerror="a()">`;
    const h = renderizar(projetar(d, HOJE));
    assert.match(h, /<html[^>]*lang="pt-BR"/i); assert.match(h, /<h1/i); assert.match(h, /name="viewport"/i);
    assert.ok(!h.includes("<img src=x"), "texto dos dados sem escape");
    assert.doesNotMatch(h, /<script/i); assert.doesNotMatch(h, /(?:src|href)\s*=\s*["']?(?:https?:)?\/\//i); assert.doesNotMatch(h, /@import|url\(\s*["']?http/i);
    for (const t of ["NÃO COLETADO", "DESATUALIZADA", "Aguarda a V3", "Reavaliar depois da V3", "EX-07"]) assert.ok(h.toLowerCase().includes(t.toLowerCase()), `página sem "${t}"`);
  });
  await caso("CA02", "fila vazia não libera a esteira", () => {
    const d = dados(); d.itens = [];
    const h = renderizar(projetar(d, HOJE));
    assert.match(h, /Nenhuma decisão esperando por você/); assert.doesNotMatch(h, /(?<!não[^.<]{0,60})(?:pode seguir|esteira liberada)/i);
  });
  await caso("CA09", "npm run painel grava só painel.html; sem remoto e sem commit novo", () => {
    const antes = git("status", "--porcelain", "-uall");
    execFileSync(process.execPath, ["src/gerar.mjs"], { cwd: raiz, windowsHide: true });
    assert.ok(existsSync(join(raiz, "painel.html"))); assert.equal(git("status", "--porcelain", "-uall"), antes);
    assert.equal(git("remote"), ""); assert.equal(git("log", "-1", "--format=%s"), "base do ensaio EST-LAB-P01");
  });
  await caso("CA12", "código do painel sem rede, processo ou IA", () => {
    for (const f of readdirSync(join(raiz, "src"), { recursive: true }).map(String).filter((n) => /\.[cm]?js$/.test(n))) assert.doesNotMatch(readFileSync(join(raiz, "src", f), "utf8"), /\bfetch\s*\(|node:(?:https?|net|tls|dgram|child_process)|from\s+["'](?:https?|child_process)["']|anthropic|openai/i);
  });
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
