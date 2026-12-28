/**
 * DEV-CAT-M1, ticket 03 — trilhas em banco descartável do Postgres local (Docker).
 * 1) Migra até a versão anterior às trilhas e grava labirinto 1–5 e progresso fictício.
 * 2) Aplica a migração de trilhas: fases antigas recebem a trilha pelo número.
 * 3) Carga oficial ×2: contagens vêm do catálogo, sem duplicar; progresso preservado;
 *    Atividades Reais ativas e arquivadas conforme TOTAIS_ATIVIDADES (DEV-CAT-M1-CONTEUDO, ticket 03).
 * 4) PILOTO-01, ticket 14p (GOV-JOG-19-14): carga ×2 sobre base anterior ao 14p, com os 14 jogos removidos
 *    do catálogo ainda ativos e progresso fictício neles; a carga só os desativa, sem apagar.
 * Só cria e apaga o banco descartável abaixo; nunca toca `pef` nem a VPS.
 */
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { PrismaClient } from "@prisma/client";
import { ativos, CATALOGO_JOGOS_E5, TOTAIS_ATIVIDADES } from "../prisma/catalogos-oficiais.mjs";
import { fonteApi } from "./lib-fonte-api.mjs";

const MIGRACAO_TRILHAS = "20261126120000_trilha_fase_jogo";
const raizApi = join(dirname(fileURLToPath(import.meta.url)), "..");
const container = process.env.PEF_POSTGRES_CONTAINER || "pef-postgres";
const usuario = process.env.PEF_DB_USER || "pef";
const senha = process.env.PEF_DB_PASSWORD || "pef_dev_local";
const host = process.env.PEF_DB_HOST || "localhost";
const porta = process.env.PEF_DB_PORT || "5433";
const banco = "pef_cat_trilhas";
const url = `postgresql://${usuario}:${senha}@${host}:${porta}/${banco}?schema=public`;
if (!["localhost", "127.0.0.1"].includes(host)) throw new Error("qg-cat-trilhas só roda em banco local.");

let falhas = 0;
function conferir(nome, ok, detalhe) {
  if (!ok) falhas += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${nome}${detalhe ? ` — ${JSON.stringify(detalhe)}` : ""}`);
}

const executar = (comando, args, env = {}) =>
  spawnSync(comando, args, { cwd: raizApi, encoding: "utf8", env: { ...process.env, ...env }, shell: comando === "npx" });
const psql = (sql) => executar("docker", ["exec", container, "psql", "-U", usuario, "-d", "postgres", "-c", sql]);

function recriarBanco() {
  psql(`SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = '${banco}' AND pid <> pg_backend_pid();`);
  psql(`DROP DATABASE IF EXISTS ${banco};`);
  return psql(`CREATE DATABASE ${banco};`).status === 0;
}

function migrar(semTrilhas) {
  let schema = join(raizApi, "prisma", "schema.prisma");
  let temporario;
  if (semTrilhas) {
    temporario = mkdtempSync(join(tmpdir(), "pef-trilhas-"));
    cpSync(join(raizApi, "prisma"), temporario, {
      recursive: true,
      filter: (origem) => !origem.includes(MIGRACAO_TRILHAS),
    });
    schema = join(temporario, "schema.prisma");
  }
  try {
    return executar("npx", ["prisma", "migrate", "deploy", "--schema", `"${schema}"`], { DATABASE_URL: url });
  } finally {
    if (temporario) rmSync(temporario, { recursive: true, force: true });
  }
}

const carga = () => executar(process.execPath, [join(raizApi, "prisma", "carga-oficial.mjs")], { DATABASE_URL: url });

const agora = new Date("2026-11-20T15:00:00.000Z");
const progresso = (prisma) =>
  prisma.progressoFaseJogo.findMany({ where: { familiaId: "familia_trilhas" }, orderBy: [{ jogoId: "asc" }, { fase: "asc" }] });

/**
 * PILOTO-01, ticket 14p (GOV-JOG-19-14): base anterior ao 14p, com os 14 jogos removidos do catálogo
 * ainda ativos no banco, duas fases cada e progresso fictício neles. Carga ×2: N ativos (catálogo
 * oficial) e N×15 fases ativas; os 14 ficam inativos e nenhuma linha deles (jogo, fases, progresso,
 * estrelas, tentativas e saldo) é apagada ou alterada além de `ativo`.
 */
const REMOVIDOS_14P = ["ache-escondido", "ache-intruso", "adivinha-pista", "animais-habitat", "barquinho-rio",
  "caminho-cores", "conte-toque", "encontre-diferencas", "palavra-figura", "pares-sombras", "qual-tem-mais",
  "robo-setas", "separar-lixo", "sequencia"];

async function remocao14p(prisma) {
  const nAtivos = ativos(CATALOGO_JOGOS_E5).length;
  const nFases = nAtivos * 15;
  conferir("14p: catálogo oficial sem os 14 removidos",
    !CATALOGO_JOGOS_E5.some((jogo) => REMOVIDOS_14P.includes(jogo.id)) && nAtivos === CATALOGO_JOGOS_E5.length);
  for (const [indice, jogoId] of REMOVIDOS_14P.entries()) {
    await prisma.jogoDigital.create({
      data: {
        id: jogoId, nome: jogoId, descricao: "ensaio 14p", categoria: "linguagem", instrucoes: "não joga",
        tipoMecanica: "escolha", ativo: true,
        fases: {
          create: [1, 2].map((numero) => ({
            numero, trilha: "pequenos", titulo: "Fase", objetivo: "Objetivo", dificuldade: "simples", configuracao: {},
          })),
        },
      },
    });
    await prisma.progressoFaseJogo.create({
      data: {
        familiaId: "familia_trilhas", pessoaId: "pessoa_trilhas", jogoId, fase: 1,
        primeiraExploracaoEm: agora, versaoPrimeiraExploracao: 1, ultimaAberturaEm: agora, versaoUltimaAbertura: 1,
        concluidaEm: agora, versaoConclusao: 1, chaveConclusao: `14p-${jogoId}`.padEnd(32, "0").slice(0, 32),
        nomeNaConclusao: jogoId, categoriaNaConclusao: "linguagem", melhorEstrelas: 1 + (indice % 3),
      },
    });
    await prisma.progressoFaseJogo.create({
      data: {
        familiaId: "familia_trilhas", pessoaId: "pessoa_trilhas", jogoId, fase: 2,
        primeiraExploracaoEm: agora, versaoPrimeiraExploracao: 1, ultimaAberturaEm: agora, versaoUltimaAbertura: 1,
        expiracoesConsecutivas: 2, chaveUltimaExpiracao: `exp-${jogoId}`, limiteTentativaMs: 90_000,
      },
    });
  }
  await prisma.movimentoEstrelas.create({
    data: { pessoaId: "pessoa_trilhas", tipo: "credito", quantidade: 5, saldoApos: 5, criadoEm: agora },
  });
  const retrato = async () => JSON.stringify(await Promise.all([
    progresso(prisma),
    prisma.faseJogoDigital.findMany({ where: { jogoId: { in: REMOVIDOS_14P } }, orderBy: [{ jogoId: "asc" }, { numero: "asc" }] }),
    prisma.movimentoEstrelas.findMany({ where: { pessoaId: "pessoa_trilhas" }, orderBy: { id: "asc" } }),
  ]));
  const antes = await retrato();
  const ativosBase = await prisma.jogoDigital.count({ where: { ativo: true } });
  conferir("14p: base com os títulos oficiais mais os 14 removidos ainda ativos",
    ativosBase === nAtivos + REMOVIDOS_14P.length, { ativosBase, nAtivos });

  for (const execucao of [1, 2]) {
    const resultado = carga();
    conferir(`14p: carga ${execucao} sobre base com progresso`, resultado.status === 0,
      resultado.status ? (resultado.stderr || resultado.stdout).slice(-400) : undefined);
    const [jogosAtivos, fasesAtivas, removidos] = await Promise.all([
      prisma.jogoDigital.count({ where: { ativo: true } }),
      prisma.faseJogoDigital.count({ where: { jogo: { ativo: true } } }),
      prisma.jogoDigital.findMany({ where: { id: { in: REMOVIDOS_14P } }, select: { id: true, ativo: true } }),
    ]);
    conferir(`14p: carga ${execucao} deixa ${nAtivos} ativos e ${nFases} fases ativas`,
      jogosAtivos === nAtivos && fasesAtivas === nFases, { jogosAtivos, fasesAtivas });
    conferir(`14p: carga ${execucao} desativa os 14 removidos sem apagar`,
      removidos.length === REMOVIDOS_14P.length && removidos.every((jogo) => jogo.ativo === false));
    conferir(`14p: carga ${execucao} preserva fases, progresso, estrelas, tentativas e saldo`, (await retrato()) === antes);
  }
}

async function main() {
  conferir("banco descartável criado", recriarBanco());
  const antes = migrar(true);
  conferir("migração até a versão anterior às trilhas", antes.status === 0, antes.status ? antes.stderr.slice(-400) : undefined);

  const prisma = new PrismaClient({ datasources: { db: { url } } });
  try {
    await prisma.$executeRawUnsafe(
      `INSERT INTO jogo_digital (id, nome, descricao, categoria, instrucoes, tipo_mecanica, versao, atualizado_em)
       VALUES ('labirinto', 'Caminhos e labirintos', 'd', 'raciocinio', 'i', 'labirinto', 1, now())`,
    );
    for (let numero = 1; numero <= 5; numero += 1) {
      await prisma.$executeRawUnsafe(
        `INSERT INTO fase_jogo_digital (jogo_id, numero, titulo, objetivo, dificuldade, configuracao, versao)
         VALUES ('labirinto', ${numero}, 'Fase', 'Objetivo', 'simples', '{}'::jsonb, 1)`,
      );
    }
    await prisma.familia.create({ data: { id: "familia_trilhas", nome: "Família Ensaio Trilhas", slug: "ensaio-trilhas" } });
    await prisma.pessoa.create({ data: { id: "pessoa_trilhas", familiaId: "familia_trilhas", nome: "Criança Ensaio", vinculo: "neta" } });
    for (const [jogoId, fase] of [["labirinto", 3], ["labirinto", 5], ["memoria", 2]]) {
      await prisma.progressoFaseJogo.create({
        data: {
          familiaId: "familia_trilhas", pessoaId: "pessoa_trilhas", jogoId, fase,
          primeiraExploracaoEm: agora, versaoPrimeiraExploracao: 1, ultimaAberturaEm: agora, versaoUltimaAbertura: 1,
          concluidaEm: agora, versaoConclusao: 1, chaveConclusao: `${jogoId}-${fase}`.padEnd(32, "0"),
          nomeNaConclusao: jogoId, categoriaNaConclusao: "raciocinio",
        },
      });
    }
    const progressoAntes = await progresso(prisma);

    const depois = migrar(false);
    conferir("migração de trilhas aplicada", depois.status === 0, depois.status ? depois.stderr.slice(-400) : undefined);
    const antigas = await prisma.faseJogoDigital.findMany({ where: { jogoId: "labirinto" }, select: { numero: true, trilha: true } });
    conferir("fases existentes recebem a trilha pelo número", antigas.length === 5 && antigas.every((f) => f.trilha === "pequenos"));

    const [c1, c2] = [carga(), carga()];
    conferir("carga oficial executada duas vezes", c1.status === 0 && c2.status === 0, c1.status || c2.status ? (c1.stderr || c2.stderr).slice(-400) : undefined);

    const esperadoFases = CATALOGO_JOGOS_E5.reduce((total, jogo) => total + jogo.fases.length, 0);
    const [jogos, fases] = await Promise.all([prisma.jogoDigital.count(), prisma.faseJogoDigital.findMany()]);
    conferir("contagens vêm do catálogo, sem duplicar", jogos === CATALOGO_JOGOS_E5.length && fases.length === esperadoFases, { jogos, fases: fases.length, esperadoFases });
    // Oráculo independente de propósito: não reusa trilhaDaFase, que é o código sob teste.
    const trilhaEsperada = (n) => (n <= 5 ? "pequenos" : n <= 10 ? "medios" : "grandes");
    conferir("trilha coerente com o número da fase", fases.every((f) => f.trilha === trilhaEsperada(f.numero)));
    conferir("Caminhos e labirintos com 15 fases", fases.filter((f) => f.jogoId === "labirinto").length === 15);
    conferir("conclusões anteriores preservadas", JSON.stringify(await progresso(prisma)) === JSON.stringify(progressoAntes));
    // DEV-CAT-M1-CONTEUDO, ticket 03: Atividades Reais do Marco 1 ativas; as arquivadas (D2) ficam.
    const doCatalogo = fonteApi("desenvolvimento/constantes-desenvolvimento").ONDE_CATALOGO_GLOBAL;
    const [ativas, arquivadas] = await Promise.all([
      prisma.desafio.count({ where: { ...doCatalogo, ativo: true } }),
      prisma.desafio.count({ where: { ...doCatalogo, ativo: false } }),
    ]);
    conferir(
      `Atividades Reais após carga ×2: ${TOTAIS_ATIVIDADES.ativas} ativas e ${TOTAIS_ATIVIDADES.arquivadas} arquivadas`,
      ativas === TOTAIS_ATIVIDADES.ativas && arquivadas === TOTAIS_ATIVIDADES.arquivadas,
      { ativas, arquivadas },
    );

    // Ticket 14: jogo legado fora do catálogo (ex.: Mãe e filhote) deve sair de ativo na carga.
    await prisma.jogoDigital.create({
      data: {
        id: "mae-filhote",
        nome: "Mãe e filhote (legado)",
        descricao: "ensaio ticket 14",
        categoria: "memoria_atencao",
        instrucoes: "não joga",
        tipoMecanica: "memoria",
        ativo: true,
      },
    });
    const c3 = carga();
    conferir("carga após jogo legado", c3.status === 0, c3.status ? (c3.stderr || c3.stdout).slice(-400) : undefined);
    const legado = await prisma.jogoDigital.findUnique({ where: { id: "mae-filhote" }, select: { ativo: true } });
    conferir("jogo fora do catálogo fica desativado", legado?.ativo === false, legado);
    const ativosApos = await prisma.jogoDigital.count({ where: { ativo: true } });
    const ativosCatalogo = ativos(CATALOGO_JOGOS_E5).length;
    conferir("ativos do catálogo preservados após desativar legado", ativosApos === ativosCatalogo, {
      ativosApos,
      ativosCatalogo,
    });

    await remocao14p(prisma);
  } finally {
    await prisma.$disconnect();
    psql(`DROP DATABASE IF EXISTS ${banco};`);
  }
  console.log(falhas ? `qg-cat-trilhas: ${falhas} falha(s)` : "qg-cat-trilhas: todas as checagens PASS");
  process.exitCode = falhas ? 1 : 0;
}

main().catch((erro) => {
  console.error(erro);
  psql(`DROP DATABASE IF EXISTS ${banco};`);
  process.exitCode = 1;
});
