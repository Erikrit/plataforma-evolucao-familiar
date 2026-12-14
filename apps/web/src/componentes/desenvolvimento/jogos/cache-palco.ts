/**
 * Registro do cache do palco (V2-PALCO, ticket 04; PAL-12): na abertura de uma partida, registra o
 * `public/sw.js` da versão do build e pede que guarde o que a página já baixou. Só no build de
 * produção (no `next dev` os pedaços não têm versão no nome). Sem service worker, o jogo segue
 * pela rede: falhar aqui nunca atrapalha a partida.
 */
const VERSAO = process.env.NEXT_PUBLIC_VERSAO_APP ?? "0";
/** Segundo pedido de guarda, para pegar o PixiJS e a cena que chegam depois da abertura. */
const SEGUNDA_GUARDA_MS = 5000;

function guardarJaBaixados(registro: ServiceWorkerRegistration) {
  const urls = performance.getEntriesByType("resource").map((entrada) => entrada.name);
  registro.active?.postMessage({ tipo: "guardar", urls });
}

export function guardarPalcoNoAparelho() {
  if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
  navigator.serviceWorker
    .register(`/sw.js?v=${encodeURIComponent(VERSAO)}`, { scope: "/" })
    .then(() => navigator.serviceWorker.ready)
    .then((registro) => {
      guardarJaBaixados(registro);
      window.setTimeout(() => guardarJaBaixados(registro), SEGUNDA_GUARDA_MS);
    })
    .catch(() => undefined);
}
