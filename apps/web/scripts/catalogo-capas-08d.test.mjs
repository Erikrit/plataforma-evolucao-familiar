/**
 * Catálogo de Jogos Digitais com capas (V2-PALCO 08D): cobertura de capas e nomes no catálogo
 * ativo, filtro de situação por jogo, indicação de conclusão e carregamento pela posição na grade.
 * Rodar: npm run test -w @pef/web
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";
import { ativos, CATALOGO_JOGOS_E5 } from "../../api/prisma/catalogos-oficiais.mjs";

async function importarTs(caminho) {
  const fonte = readFileSync(new URL(caminho, import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(fonte, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  });
  return import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);
}

const {
  jogoComTodasFasesConcluidas,
  jogoCorrespondeASituacao,
  carregamentoDaCapa,
  MOTIVOS_CAPA_JOGOS,
  CAPAS_ACIMA_DA_DOBRA,
} = await importarTs("../src/lib/catalogo-visual-jogos.ts");
const { caminhoFigura } = await importarTs("../src/lib/figuras-twemoji.ts");

const JOGOS_ATIVOS = ativos(CATALOGO_JOGOS_E5);
const PASTA_CAPAS = new URL("../src/componentes/desenvolvimento/jogos/arte/capas/", import.meta.url);
const COMPONENTE_CAPA = readFileSync(
  new URL("../src/componentes/desenvolvimento/jogos/capa-jogo.tsx", import.meta.url),
  "utf8",
);

function dimensoesWebp(arquivo) {
  const b = readFileSync(arquivo);
  assert.equal(b.toString("ascii", 0, 4), "RIFF");
  const tipo = b.toString("ascii", 12, 16);
  if (tipo === "VP8 ") return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (tipo === "VP8L") {
    const v = b.readUInt32LE(21);
    return [(v & 0x3fff) + 1, ((v >> 14) & 0x3fff) + 1];
  }
  return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
}

const fase = (estado) => ({ numero: 1, estado });

test("todo jogo ativo do catálogo oficial tem capa 600×400 leve e importada pelo componente", () => {
  assert.equal(JOGOS_ATIVOS.length, 14);
  for (const jogo of JOGOS_ATIVOS) {
    const arquivo = new URL(`${jogo.id}.webp`, PASTA_CAPAS);
    assert.ok(existsSync(arquivo), `capa ausente: ${jogo.id}`);
    assert.deepEqual(dimensoesWebp(arquivo), [600, 400], `dimensão da capa ${jogo.id}`);
    assert.ok(statSync(arquivo).size <= 40 * 1024, `capa pesada: ${jogo.id}`);
    assert.match(COMPONENTE_CAPA, new RegExp(`arte/capas/${jogo.id}\\.webp`), `import da capa ${jogo.id}`);
  }
});

test("Ligue os pontos tem capa própria, diferente da arte da Trilha", () => {
  const pontos = readFileSync(new URL("ligue-pontos.webp", PASTA_CAPAS));
  const trilha = readFileSync(new URL("trilha-estrelas.webp", PASTA_CAPAS));
  assert.notDeepEqual(pontos, trilha);
});

test("motivo da capa: figura local para cada jogo ativo, exceto a capa ilustrada do Ligue os pontos", () => {
  for (const jogo of JOGOS_ATIVOS) {
    assert.ok(Object.hasOwn(MOTIVOS_CAPA_JOGOS, jogo.id), `motivo não definido: ${jogo.id}`);
    const motivo = MOTIVOS_CAPA_JOGOS[jogo.id];
    if (jogo.id === "ligue-pontos") {
      assert.equal(motivo, null);
      continue;
    }
    assert.ok(caminhoFigura(motivo), `figura Twemoji local ausente para ${jogo.id}: ${motivo}`);
  }
});

test("jogo concluído: todas as fases do nível atual concluídas", () => {
  assert.equal(jogoComTodasFasesConcluidas([fase("concluida"), fase("concluida")]), true);
  assert.equal(jogoComTodasFasesConcluidas([fase("concluida"), fase("experimentada")]), false);
  assert.equal(jogoComTodasFasesConcluidas([]), false);
});

test("filtro de situação por jogo, coerente com a indicação de conclusão", () => {
  const concluido = [fase("concluida"), fase("concluida")];
  const parcial = [fase("concluida"), fase("nao_explorada")];
  assert.equal(jogoCorrespondeASituacao(concluido, "todas"), true);
  assert.equal(jogoCorrespondeASituacao(parcial, "todas"), true);
  assert.equal(jogoCorrespondeASituacao(concluido, "concluidas"), true);
  assert.equal(jogoCorrespondeASituacao(parcial, "concluidas"), false);
  assert.equal(jogoCorrespondeASituacao(concluido, "pendentes"), false);
  assert.equal(jogoCorrespondeASituacao(parcial, "pendentes"), true);
  assert.equal(jogoCorrespondeASituacao([], "pendentes"), true);
});

test("capas da primeira dobra carregam já; as demais, sob demanda", () => {
  assert.ok(CAPAS_ACIMA_DA_DOBRA >= 2);
  assert.equal(carregamentoDaCapa(0), "eager");
  assert.equal(carregamentoDaCapa(CAPAS_ACIMA_DA_DOBRA - 1), "eager");
  assert.equal(carregamentoDaCapa(CAPAS_ACIMA_DA_DOBRA), "lazy");
});
