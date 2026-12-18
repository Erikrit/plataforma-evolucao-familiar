// Junta as rodadas de medir-regressao.mjs: mediana das medianas, com a faixa (mín–máx) entre rodadas.
// Uso: node docs/esteira/tickets/piloto-01/regressao-11c/agregar.mjs "<v2.json,v2-r2.json,...>" "<atual.json,...>"
import { readFileSync } from "node:fs";

const [listaV2, listaAtual] = process.argv.slice(2).map((s) => s.split(",").map((c) => JSON.parse(readFileSync(c, "utf8")).rotas));
const mediana = (xs) => { const v = [...xs].sort((a, b) => a - b); return v[Math.floor((v.length - 1) / 2)]; };
const fmt = (x, casas) => (+x).toFixed(casas);
const celula = (rodadas, rota, campo, casas) => {
  const vs = rodadas.map((r) => r[rota][campo]).filter((x) => x != null);
  const m = mediana(vs), lo = Math.min(...vs), hi = Math.max(...vs);
  return lo === hi ? fmt(m, casas) : `${fmt(m, casas)} (${fmt(lo, casas)}–${fmt(hi, casas)})`;
};
const campos = [["jsKB", "JS kB", 1], ["cssKB", "CSS kB", 1], ["requisicoes", "Req.", 0], ["fcpMs", "FCP ms", 0], ["lcpMs", "LCP ms", 0], ["loadMs", "load ms", 0], ["cls", "CLS", 3]];
console.log(`| Rota | ${campos.map(([, n]) => n).join(" | ")} |`);
console.log(`|---|${campos.map(() => "---").join("|")}|`);
for (const rota of Object.keys(listaV2[0])) {
  console.log(`| ${rota} | ${campos.map(([c, , k]) => `${celula(listaV2, rota, c, k)} → ${celula(listaAtual, rota, c, k)}`).join(" | ")} |`);
}
