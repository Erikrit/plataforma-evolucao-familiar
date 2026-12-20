/**
 * PILOTO-01, ticket 14p (GOV-JOG-19-14): jogo inativo responde 404 "Jogo não encontrado." ao abrir,
 * expirar e concluir a fase, antes de buscar o motor e sem gravar progresso.
 * Rodar: npm run test:jogos -w @pef/api
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { NotFoundException } from "@nestjs/common";
import { fonteApi } from "./lib-fonte-api.mjs";

const motores = fonteApi("desenvolvimento/jogos/motores-jogos");
const { ServicoJogos } = fonteApi("desenvolvimento/jogos/servico-jogos");

const USUARIO = { pessoa: { familiaId: "familia-1" } };
const CHAVE = "a".repeat(32);

/** Banco falso: o jogo existe com `ativo: false`; qualquer escrita ou transação é registrada. */
function montarServico() {
  const escritas = [];
  const registrar = (nome) => async () => {
    escritas.push(nome);
    throw new Error(`não deve chamar ${nome}`);
  };
  const jogoInativo = {
    id: "barquinho-rio",
    ativo: false,
    tipoMecanica: "barquinho",
    versao: 1,
    nome: "Barquinho",
    categoria: "raciocinio",
    fases: [{ numero: 1, configuracao: {}, tempoBaseSegundos: 60 }],
  };
  const prisma = {
    pessoa: { findFirst: async () => ({ id: "pessoa-1" }) },
    jogoDigital: {
      findFirst: async ({ where }) => {
        if (where.id !== jogoInativo.id) return null;
        if (where.ativo === true && !jogoInativo.ativo) return null;
        return jogoInativo;
      },
    },
    faseJogoDigital: { findMany: registrar("faseJogoDigital.findMany") },
    progressoFaseJogo: {
      createMany: registrar("progressoFaseJogo.createMany"),
      updateMany: registrar("progressoFaseJogo.updateMany"),
      findUnique: registrar("progressoFaseJogo.findUnique"),
    },
    $transaction: registrar("$transaction"),
  };
  const autorizacoes = { podeVerDesenvolvimento: async () => true };
  return { servico: new ServicoJogos(prisma, autorizacoes), escritas };
}

const CAMINHOS = {
  abrir: (s) => s.iniciar("pessoa-1", "barquinho-rio", 1, USUARIO, "facil"),
  expirar: (s) => s.expirar("pessoa-1", "barquinho-rio", 1, USUARIO, { chave: CHAVE }),
  concluir: (s) =>
    s.concluir("pessoa-1", "barquinho-rio", 1, USUARIO, { versao: 1, chave: CHAVE, tempoAtivoMs: 1000, usouDica: false }),
};

for (const [nome, chamar] of Object.entries(CAMINHOS)) {
  test(`${nome} fase de jogo inativo responde 404 antes do motor e sem gravar progresso`, async (t) => {
    const obterMotor = t.mock.method(motores, "obterMotor");
    const { servico, escritas } = montarServico();
    await assert.rejects(
      () => chamar(servico),
      (erro) => erro instanceof NotFoundException && erro.message === "Jogo não encontrado.",
    );
    assert.equal(obterMotor.mock.callCount(), 0, "não busca o motor");
    assert.deepEqual(escritas, [], "não toca progresso nem abre transação");
  });
}

test("jogo ativo sem a fase pedida responde 404 \"Fase não encontrada.\"", async () => {
  const { servico } = montarServico();
  const prisma = servico.prisma;
  prisma.jogoDigital.findFirst = async ({ where, include }) =>
    where.ativo === true ? { id: where.id, ativo: true, tipoMecanica: "memoria", fases: include.fases.where.numero === 99 ? [] : [{}] } : null;
  await assert.rejects(
    () => servico.iniciar("pessoa-1", "memoria", 99, USUARIO, "facil"),
    (erro) => erro instanceof NotFoundException && erro.message === "Fase não encontrada.",
  );
});
