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
