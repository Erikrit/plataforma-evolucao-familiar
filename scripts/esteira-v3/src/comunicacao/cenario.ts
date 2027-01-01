import { z } from "zod";
import { LIMITES_PROVISORIOS as L } from "../contrato/limites.ts";
import {
  EnvelopeSolicitacao,
  validarEnvelope,
  type EnvelopeSolicitacao as Envelope,
} from "../contrato/esquemas.ts";

const falha = z
  .object({
    checagem: z.string().min(1).max(61),
    status: z.enum(["FAIL", "BLOCKED"]),
    motivo: z.string().min(1).max(500),
  })
  .strict();

const duvida = z
  .object({
    temaId: z.string().min(1).max(L.textoLivre),
    nivel: z.enum(["L1", "L2", "L3"]),
    area: z.enum(["saude", "crianca", "permissao", "nenhuma"]),
    natureza: z.enum(["TEXTO", "REGRA", "DADO", "PERMISSAO", "FLUXO"]),
    texto: z.string().min(1).max(500),
    opcoes: z.array(z.string().min(1).max(200)).min(1).max(6),
    requisito: z
      .object({
        id: z.string().min(1).max(41),
        caminho: z.string().min(1).max(200),
        linhas: z.tuple([z.number().int().positive(), z.number().int().positive()]),
      })
      .strict(),
    aceite: z.boolean().optional(),
    seguranca: z.boolean().optional(),
    impactoMaterial: z.boolean().optional(),
    tecnica: z.boolean().optional(),
    antes: z.string().max(500).optional(),
    depois: z.string().max(500).optional(),
    delta: z.string().max(64 * 1024).optional(),
  })
  .strict();

const evento = z
  .object({
    tipo: z.string().min(1).max(L.idOuSlug),
    status: z.string().max(L.idOuSlug).optional(),
    ambienteConfirmado: z.boolean().optional(),
    nivel: z.enum(["L1", "L2", "L3"]).optional(),
    fontesVerificadas: z.boolean().optional(),
    conflitoMaterial: z.boolean().optional(),
    ticket: z.string().max(L.idOuSlug).optional(),
    origem: z
      .object({
        ticket: z.string().max(L.idOuSlug),
        tipo: z.string().max(L.idOuSlug),
      })
      .strict()
      .optional(),
    ticketAntes: z.string().max(16_384).optional(),
    ticketDepois: z.string().max(16_384).optional(),
  })
  .strict();

export const CenarioComunicacao = z
  .object({
    versao: z.literal(1),
    envelope: EnvelopeSolicitacao,
    ticketTexto: z.string().min(1).max(16_384),
    gatilho: z.discriminatedUnion("tipo", [
      z.object({ tipo: z.literal("DUVIDA"), duvida }).strict(),
      z.object({ tipo: z.literal("EVENTO"), evento }).strict(),
    ]),
    roteiro: z
      .object({
        DEV: z.unknown().optional(),
        CONSELHO: z.unknown().optional(),
        DIAGNOSTICO: z.unknown().optional(),
      })
      .strict()
      .default({}),
    verificador: z
      .object({
        status: z.enum(["PASS_MOCK", "FAIL", "BLOCKED"]),
        independente: z.boolean(),
        falhas: z.array(falha).max(32).optional(),
      })
      .strict()
      .optional(),
    falhas: z.array(falha).max(32).optional(),
    limites: z.record(z.string(), z.number().int().positive()).optional(),
  })
  .strict();

export type CenarioComunicacao = z.infer<typeof CenarioComunicacao>;

export function validarCenario(
  dado: unknown,
): { ok: true; valor: CenarioComunicacao } | { ok: false; motivo: string } {
  if (dado === null || dado === undefined) {
    return { ok: false, motivo: "ESTADO_AUSENTE" };
  }
  if (typeof dado !== "object" || Array.isArray(dado)) {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  const obj = dado as Record<string, unknown>;
  if ("versao" in obj && obj.versao !== 1) {
    return { ok: false, motivo: "VERSAO_DESCONHECIDA" };
  }
  const env = validarEnvelope(obj.envelope);
  if (!env.ok) return env;
  const r = CenarioComunicacao.safeParse({ ...obj, envelope: env.valor });
  if (!r.success) {
    return { ok: false, motivo: "CONTRATO_INVALIDO:" + r.error.issues[0]?.code };
  }
  for (const papel of ["DEV", "CONSELHO", "DIAGNOSTICO"] as const) {
    const item = r.data.roteiro[papel];
    if (Array.isArray(item) && item.length > 16) {
      return { ok: false, motivo: "CONTRATO_INVALIDO:too_big" };
    }
  }
  return { ok: true, valor: r.data };
}

export type { Envelope };
