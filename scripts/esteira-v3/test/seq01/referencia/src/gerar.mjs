/* global URL */
import { readFileSync, writeFileSync } from "node:fs";

const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const catalogo = JSON.stringify(JSON.parse(ler("../fixtures/catalogo.json"))).replaceAll("<", "\\u003c");
const dominio = ler("./dominio.mjs").replace(/^export /gm, "");
writeFileSync(new URL("../seq01.html", import.meta.url), `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Trilhas — protótipo fictício</title>
<style>*{box-sizing:border-box}body{margin:0 auto;max-width:44rem;padding:1rem;background:#f4f6f8;color:#182839;font:1rem/1.5 system-ui,sans-serif;overflow-wrap:anywhere}section{background:#fff;border-radius:.75rem;padding:1rem;margin:1rem 0}h1,h2{color:#176b62}ol,ul{padding-left:1.25rem}li{margin:.75rem 0}button,summary,input,select{min-height:44px;font:inherit}button{padding:.5rem 1rem;margin:.25rem 0;border:2px solid #176b62;border-radius:.5rem;background:#fff;color:#176b62}summary{padding:.6rem 0;cursor:pointer}label{display:block;margin:.5rem 0}input,select{display:block;width:100%;color:inherit}:focus-visible{outline:3px solid #182839;outline-offset:2px}</style></head>
<body><p role="status"></p><main></main><script type="module">const CATALOGO = ${catalogo};
${dominio}
${ler("./tela.mjs")}</script></body></html>
`);
