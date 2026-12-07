/**
 * Recura cenários das fases 1–5: menos trocas óbvias e percurso mais longo,
 * sem mudar a matriz CRI (meta/grade/tipos). Uso local; não é portão.
 */
import ts from "typescript";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const raizWeb = join(dirname(fileURLToPath(import.meta.url)), "..");
const fonte = readFileSync(
  join(raizWeb, "src/componentes/desenvolvimento/jogos/cristais/simulacao-cristais.ts"),
  "utf8",
);
const { outputText } = ts.transpileModule(fonte, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const sim = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
);

function contarTrocas(grade) {
  let n = 0;
  for (let l = 0; l < grade.length; l += 1) {
    for (let c = 0; c < grade.length; c += 1) {
      for (const [dl, dc] of [
        [0, 1],
        [1, 0],
      ]) {
        const l2 = l + dl;
        const c2 = c + dc;
        if (l2 >= grade.length || c2 >= grade.length) continue;
        if (sim.trocaGeraCombinacao(grade, [l, c], [l2, c2])) n += 1;
      }
    }
  }
  return n;
}

const tamanho = 5;
const tipos = 4;
const metas = [6, 9, 10, 11, 12];
const pool = [];
const vistos = new Set();

for (let seed = 1; seed < 25_000 && pool.length < 80; seed += 1) {
  const gerado = sim.gerarGrade(tamanho, tipos, seed);
  if (!gerado || sim.temCombinacao(gerado.celulas)) continue;
  const chave = JSON.stringify(gerado.celulas);
  if (vistos.has(chave)) continue;
  const trocas = contarTrocas(gerado.celulas);
  if (trocas < 1 || trocas > 3) continue;
  vistos.add(chave);
  pool.push({
    celulas: gerado.celulas,
    semente: gerado.semente,
    trocas,
    chave,
  });
}

for (const item of pool) {
  item.jogadasPorMeta = {};
  for (const meta of metas) {
    const perc = sim.percursoAteMeta({
      tamanho,
      tipos,
      meta,
      celulas: item.celulas,
      semente: item.semente,
    });
    item.jogadasPorMeta[meta] = perc ? perc.length : null;
  }
}

console.log("pool", pool.length);

const jsonPath = join(raizWeb, "scripts/_cristais-gerado.json");
const fases = JSON.parse(readFileSync(jsonPath, "utf8"));
const usados = new Set();
const minJogadas = [2, 2, 3, 3, 3];

for (let i = 0; i < 5; i += 1) {
  const meta = metas[i];
  const minJ = minJogadas[i];
  const ranqueados = pool
    .filter((item) => !usados.has(item.chave) && item.jogadasPorMeta[meta] != null)
    .map((item) => ({ ...item, jogadas: item.jogadasPorMeta[meta] }))
    .filter((item) => item.jogadas >= minJ)
    .sort((a, b) => b.jogadas - a.jogadas || a.trocas - b.trocas);

  let escolhidos = ranqueados.slice(0, 2);
  if (escolhidos.length < 2) {
    escolhidos = pool
      .filter((item) => !usados.has(item.chave) && item.jogadasPorMeta[meta] != null)
      .map((item) => ({ ...item, jogadas: item.jogadasPorMeta[meta] }))
      .sort((a, b) => b.jogadas - a.jogadas || a.trocas - b.trocas)
      .slice(0, 2);
  }
  if (escolhidos.length < 2) {
    console.error(`fase ${i + 1}: só ${escolhidos.length} cenários`);
    process.exit(1);
  }
  for (const c of escolhidos) usados.add(c.chave);
  fases[i].configuracao.cenarios = escolhidos.map(({ celulas, semente }) => ({
    celulas,
    semente,
  }));
  console.log(
    `fase ${i + 1}`,
    escolhidos.map((c) => ({ trocas: c.trocas, jogadas: c.jogadas, semente: c.semente })),
  );
}

writeFileSync(jsonPath, JSON.stringify(fases, null, 2));
console.log("ok");
