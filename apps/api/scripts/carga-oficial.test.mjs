/**
 * DEV-CAT-M1-CONTEUDO, ticket 14 — custo: desativação de jogo fora do catálogo.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { desativarJogosAusentesDoCatalogo } from "../prisma/carga-oficial.mjs";

test("após a carga, jogo ausente do catálogo é desativado (não apagado)", async () => {
  const chamadas = [];
  const tx = {
    jogoDigital: {
      updateMany: async (args) => {
        chamadas.push(args);
        return { count: 2 };
      },
      deleteMany: async () => {
        throw new Error("não deve apagar jogo");
      },
    },
  };

  const resultado = await desativarJogosAusentesDoCatalogo(tx, [
    { id: "memoria" },
    { id: "labirinto" },
  ]);

  assert.equal(resultado.count, 2);
  assert.equal(chamadas.length, 1);
  assert.deepEqual(chamadas[0], {
    where: { id: { notIn: ["memoria", "labirinto"] }, ativo: true },
    data: { ativo: false },
  });
});

test("catálogo vazio não desativa em massa", async () => {
  await assert.rejects(
    () => desativarJogosAusentesDoCatalogo({ jogoDigital: { updateMany: async () => ({ count: 0 }) } }, []),
    /catálogo de jogos vazio/,
  );
});

// PILOTO-01, ticket 14p (GOV-JOG-19-14): os 14 jogos removidos do catálogo ficam fora do `notIn`,
// então a carga os desativa no banco só com `updateMany ativo:false`, sem apagar linhas.
const REMOVIDOS_14P = [
  "ache-escondido", "ache-intruso", "adivinha-pista", "animais-habitat", "barquinho-rio",
  "caminho-cores", "conte-toque", "encontre-diferencas", "palavra-figura", "pares-sombras",
  "qual-tem-mais", "robo-setas", "separar-lixo", "sequencia",
];

test("com o catálogo oficial, os 14 removidos no 14p são desativados sem apagar", async () => {
  const { CATALOGO_JOGOS_E5 } = await import("../prisma/catalogos-oficiais.mjs");
  const chamadas = [];
  const proibido = (nome) => async () => {
    throw new Error(`não deve chamar ${nome}`);
  };
  const tx = {
    jogoDigital: {
      updateMany: async (args) => {
        chamadas.push(args);
        return { count: REMOVIDOS_14P.length };
      },
      deleteMany: proibido("deleteMany"),
      delete: proibido("delete"),
    },
  };

  await desativarJogosAusentesDoCatalogo(tx);

  assert.equal(chamadas.length, 1);
  const { where, data } = chamadas[0];
  assert.deepEqual(data, { ativo: false });
  assert.equal(where.ativo, true);
  assert.deepEqual(where.id.notIn, CATALOGO_JOGOS_E5.map((jogo) => jogo.id));
  assert.equal(where.id.notIn.length, 16);
  for (const id of REMOVIDOS_14P) assert.ok(!where.id.notIn.includes(id), `${id} fora do catálogo`);
  assert.ok(CATALOGO_JOGOS_E5.every((jogo) => jogo.ativo !== false), "catálogo só com jogos ativos");
});
