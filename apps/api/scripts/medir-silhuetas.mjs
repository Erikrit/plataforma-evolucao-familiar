#!/usr/bin/env node
/**
 * Mede as silhuetas renderizadas da Memória de figuras (PILOTO-01, ticket 14c; GOV-JOG-19-13).
 *
 * A carta de sombra pinta a figura de preto, então o que importa é a máscara alfa do SVG Twemoji local. Para
 * cada figura de `SILHUETAS` (prisma/silhuetas-memoria.mjs) e cada figura do vocabulário revisado com SVG, mede a
 * IoU crua a 64 px (mesma caixa, como na carta) e a IoU da silhueta recortada e centrada (mesma forma em outra
 * posição ou escala); vale a maior. Figura a ≥ LIMIAR_SILHUETA que não está em `proximas` é falha: as duas sombras
 * se confundiriam e a curadoria precisa listá-la (ou tirar a figura das sombras). Sai com 1 se houver falha.
 *
 * atalho: usa o `sharp` que já vem instalado com o Next (dependência do @pef/web), sem declarar dependência nova
 * no @pef/api; por isso fica fora dos testes e roda à mão quando a curadoria, o Twemoji ou o filtro mudarem.
 *
 *   npm run silhuetas:medir -w @pef/api
 */
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { LIMIAR_SILHUETA, SILHUETAS, simboloEfetivo } from "../prisma/silhuetas-memoria.mjs";
import { VOCABULARIO_FIGURAS } from "./lib-regua-jogos.mjs";

const require = createRequire(fileURLToPath(new URL("../../web/package.json", import.meta.url)));
const sharp = require("sharp");
const PASTA = fileURLToPath(new URL("../../web/public/figuras/twemoji/", import.meta.url));
const LADO = 64;

/** Mesmo código de arquivo de `apps/web/src/lib/figuras-twemoji.ts`. */
const codigo = (s) => {
  const pontos = [...s].map((c) => c.codePointAt(0).toString(16));
  return (pontos.includes("200d") ? pontos : pontos.filter((p) => p !== "fe0f")).join("-");
};

async function mascara(png) {
  const { data } = await sharp(png).ensureAlpha().extractChannel(3).raw().toBuffer({ resolveWithObject: true });
  return Uint8Array.from(data, (v) => (v > 127 ? 1 : 0));
}

async function medir(svg) {
  const crua = await mascara(await sharp(svg, { density: 300 }).resize(LADO, LADO).png().toBuffer());
  const grande = await sharp(svg, { density: 300 }).resize(256, 256).png().toBuffer();
  const recorte = await sharp(grande).trim({ threshold: 1 }).toBuffer();
  const centrada = await sharp(recorte)
    .resize(LADO, LADO, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  return { crua, centrada: await mascara(centrada) };
}

const iou = (a, b) => {
  let inter = 0;
  let uniao = 0;
  for (let k = 0; k < a.length; k += 1) {
    inter += a[k] & b[k];
    uniao += a[k] | b[k];
  }
  return uniao ? inter / uniao : 0;
};

const mascaras = new Map();
for (const simbolo of Object.keys(VOCABULARIO_FIGURAS)) {
  const arquivo = `${PASTA}${codigo(simbolo)}.svg`;
  if (existsSync(arquivo)) mascaras.set(simboloEfetivo(simbolo), await medir(readFileSync(arquivo)));
}

const falhas = [];
for (const [efetivo, { simbolo, proximas }] of Object.entries(SILHUETAS)) {
  const propria = mascaras.get(efetivo);
  if (!propria) {
    falhas.push(`${simbolo}: sem SVG Twemoji local, silhueta não medida`);
    continue;
  }
  const perto = [];
  for (const [outro, m] of mascaras) {
    if (outro === efetivo) continue;
    const valor = Math.max(iou(propria.crua, m.crua), iou(propria.centrada, m.centrada));
    if (valor >= LIMIAR_SILHUETA) perto.push([outro, valor]);
  }
  const fora = perto.filter(([outro]) => !proximas.includes(outro));
  for (const [outro, valor] of fora) falhas.push(`${simbolo} ~ ${outro} (IoU ${valor.toFixed(3)}) fora de proximas`);
  console.log(`${simbolo} ${perto.map(([o, v]) => `${o}:${v.toFixed(2)}`).join(" ") || "—"}`);
}

console.log(`\n${Object.keys(SILHUETAS).length} silhuetas contra ${mascaras.size} figuras; limiar ${LIMIAR_SILHUETA}.`);
if (falhas.length) {
  console.error(`FAIL\n${falhas.join("\n")}`);
  process.exit(1);
}
console.log("PASS");
