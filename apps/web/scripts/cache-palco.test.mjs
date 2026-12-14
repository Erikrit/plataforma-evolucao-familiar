/**
 * Cache do palco (V2-PALCO, ticket 04; PAL-12): o service worker guarda só os arquivos estáticos
 * versionados do build (`/_next/static/`), depois da primeira abertura, e apaga as versões antigas
 * ao publicar. Página, API e outros sites passam direto: nada da família fica no cache.
 * O `public/sw.js` roda aqui com `self`, `caches` e `fetch` falsos.
 * Rodar: npm run test -w @pef/web
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";

const FONTE = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
const ORIGEM = "https://pef.exemplo";

function carregar({ versao = "b1", cachesExistentes = [] } = {}) {
  const ouvintes = {};
  const armazenados = new Map(cachesExistentes.map((nome) => [nome, new Map()]));
  const buscados = [];
  const caches = {
    async open(nome) {
      if (!armazenados.has(nome)) armazenados.set(nome, new Map());
      const mapa = armazenados.get(nome);
      return {
        async match(pedido) {
          return mapa.get(typeof pedido === "string" ? pedido : pedido.url);
        },
        async put(pedido, resposta) {
          mapa.set(typeof pedido === "string" ? pedido : pedido.url, resposta);
        },
        async add(url) {
          if (url.includes("sumiu")) throw new Error("404");
          mapa.set(url, { ok: true, status: 200, url, clone() { return this; } });
        },
      };
    },
    async keys() {
      return [...armazenados.keys()];
    },
    async delete(nome) {
      return armazenados.delete(nome);
    },
  };
  const self = {
    // Como o WorkerLocation do navegador: href, origin e search, sem searchParams.
    location: { href: `${ORIGEM}/sw.js?v=${versao}`, origin: ORIGEM, search: `?v=${versao}`, pathname: "/sw.js" },
    addEventListener: (tipo, fn) => (ouvintes[tipo] = fn),
    skipWaiting: async () => {},
    clients: { claim: async () => {} },
  };
  const fetch = async (pedido) => {
    buscados.push(pedido.url ?? pedido);
    const url = pedido.url ?? pedido;
    const status = url.includes("parcial") ? 206 : 200;
    return { ok: true, status, url, clone() { return this; } };
  };
  vm.runInNewContext(FONTE, { self, caches, fetch, URL, console });
  return { ouvintes, armazenados, buscados };
}

/** Dispara um `fetch` e diz se o service worker respondeu (e com quê). */
async function pedir(sw, url, metodo = "GET") {
  let resposta = null;
  sw.ouvintes.fetch({ request: { url, method: metodo }, respondWith: (p) => (resposta = p) });
  return resposta ? await resposta : null;
}

test("arquivo estático do build: busca na primeira vez e serve do cache depois", async () => {
  const sw = carregar();
  const url = `${ORIGEM}/_next/static/chunks/pixi-abc123.js`;
  assert.ok(await pedir(sw, url));
  assert.equal(sw.buscados.length, 1);
  assert.ok(await pedir(sw, url));
  assert.equal(sw.buscados.length, 1, "segunda abertura sem rede");
  assert.ok(sw.armazenados.get("pef-palco-b1").has(url));
});

test("página, API, POST e outro site passam direto, sem cache", async () => {
  const sw = carregar();
  for (const url of [
    `${ORIGEM}/f/oliveira/pessoas/x/desenvolvimento/biblioteca/jogos/j/fases/1/jogar`,
    `${ORIGEM}/api/pessoas/x/jogos`,
    `${ORIGEM}/sw.js`,
    `https://outro.exemplo/_next/static/chunks/a.js`,
  ]) {
    assert.equal(await pedir(sw, url), null, url);
  }
  assert.equal(await pedir(sw, `${ORIGEM}/_next/static/chunks/a.js`, "POST"), null);
  assert.equal(sw.armazenados.size, 0);
});

test("a primeira abertura guarda o que a página já baixou, filtrando só os estáticos", async () => {
  const sw = carregar();
  let espera;
  sw.ouvintes.message({
    data: { tipo: "guardar", urls: [`${ORIGEM}/_next/static/chunks/sumiu.js`, `${ORIGEM}/_next/static/chunks/cena.js`, `${ORIGEM}/api/eu`, "https://outro.exemplo/_next/static/x.js"] },
    waitUntil: (p) => (espera = p),
  });
  await espera;
  assert.deepEqual([...sw.armazenados.get("pef-palco-b1").keys()], [`${ORIGEM}/_next/static/chunks/cena.js`]);
});

test("resposta parcial (206) passa adiante sem ir para o cache", async () => {
  const sw = carregar();
  const url = `${ORIGEM}/_next/static/media/parcial.mp3`;
  assert.equal((await pedir(sw, url)).status, 206);
  assert.ok(!sw.armazenados.get("pef-palco-b1").has(url));
});

test("ao publicar, a versão nova apaga os caches antigos do palco e preserva os de outros donos", async () => {
  const sw = carregar({ versao: "b2", cachesExistentes: ["pef-palco-b1", "pef-palco-b2", "outro-cache"] });
  let espera;
  sw.ouvintes.activate({ waitUntil: (p) => (espera = p) });
  await espera;
  assert.deepEqual([...sw.armazenados.keys()].sort(), ["outro-cache", "pef-palco-b2"]);
});
