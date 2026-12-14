/* global self, caches, fetch, URL */
/*
 * Cache do palco dos jogos (V2-PALCO, ticket 04; PAL-12).
 * Guarda só os arquivos estáticos versionados do build (`/_next/static/`: pedaços do palco, do
 * PixiJS, das cenas e estilos), para a segunda abertura de um jogo não baixar a arte de novo.
 * Página, API, POST e outros sites passam direto: nenhum dado da família entra no cache.
 * A versão vem do endereço (`/sw.js?v=<versão do build>`): ao publicar, o worker novo apaga os
 * caches do palco das versões anteriores.
 */
const PREFIXO = "pef-palco-";
const CACHE = PREFIXO + (new URL(self.location.href).searchParams.get("v") || "0");

function ehEstatico(endereco) {
  const url = new URL(endereco, self.location.origin);
  return url.origin === self.location.origin && url.pathname.startsWith("/_next/static/");
}

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    (async () => {
      for (const nome of await caches.keys()) {
        if (nome.startsWith(PREFIXO) && nome !== CACHE) await caches.delete(nome);
      }
      await self.clients.claim();
    })(),
  );
});

// Primeira abertura: a página manda o que já baixou antes de o worker assumir.
self.addEventListener("message", (evento) => {
  const dados = evento.data;
  if (!dados || dados.tipo !== "guardar" || !Array.isArray(dados.urls)) return;
  const urls = dados.urls.filter((url) => typeof url === "string" && ehEstatico(url));
  // Uma a uma: um arquivo que sumiu (404) não impede guardar os outros.
  evento.waitUntil(caches.open(CACHE).then((cache) => Promise.allSettled(urls.map((url) => cache.add(url)))));
});

self.addEventListener("fetch", (evento) => {
  const pedido = evento.request;
  if (pedido.method !== "GET" || !ehEstatico(pedido.url)) return;
  evento.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const guardado = await cache.match(pedido);
      if (guardado) return guardado;
      const resposta = await fetch(pedido);
      // Só resposta inteira: o cache recusa a parcial (206) e a página perderia o arquivo.
      if (resposta.status === 200) await cache.put(pedido, resposta.clone());
      return resposta;
    })(),
  );
});
