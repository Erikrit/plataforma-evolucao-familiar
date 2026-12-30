import { z } from "zod";
import { LIMITES_PROVISORIOS as L } from "./limites.ts";

const idSlug = z
  .string()
  .min(1)
  .max(L.idOuSlug)
  .regex(/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/);

const shaGit = z.string().regex(/^[a-f0-9]{40}$/);
const sha256 = z.string().regex(/^[a-f0-9]{64}$/);
const texto = z.string().max(L.textoLivre);
const caminhoRelativo = z
  .string()
  .min(1)
  .max(L.caminhoRelativo)
  .regex(/^(?!\/|\\|[A-Za-z]:)(?!.*\.\.(?:\/|\\|$))(?!.*\\\\)[A-Za-z0-9._\-/]+$/);

const referencia = z
  .object({
    caminho: caminhoRelativo,
    revisao: z.union([shaGit, sha256]).optional(),
    requisitoId: idSlug.optional(),
    linhas: z.string().max(64).optional(),
  })
  .strict();

const evidencia = z
  .object({
    caminho: caminhoRelativo,
    hash: sha256.optional(),
    revisao: shaGit.optional(),
    checagem: idSlug.optional(),
  })
  .strict();

const ctCurto = z
  .object({
    id: idSlug,
    problema: texto,
    proposta: texto,
    justificativa: texto,
    status: z.enum(["ABERTO", "RESPONDIDO", "ARQUIVADO"]),
    impactos: z.array(texto).max(L.lista),
    dependencias: z.array(texto).max(L.lista),
    referencias: z.array(referencia).max(L.lista),
    encaminhamento: texto,
  })
  .strict();

export const OrigemDestino = z.enum(["DEV", "CONSELHO", "VERIFICACAO"]);
export const Classe = z.enum([
  "TECNICA",
  "AMBIENTE",
  "GOVERNANCA",
  "L3",
  "ACEITE",
  "SEGURANCA",
  "OPERACIONAL",
]);

export const EnvelopeSolicitacao = z
  .object({
    versao: z.literal(1),
    execucaoId: idSlug,
    sessaoId: idSlug,
    solicitacaoId: idSlug,
    correlacaoId: idSlug,
    sequencia: z.number().int().positive(),
    demanda: idSlug,
    ticket: idSlug,
    branch: z.string().min(1).max(L.idOuSlug),
    head: shaGit,
    baseDemanda: shaGit,
    baseTicket: shaGit,
    fingerprint: z.string().regex(/^sha256:[a-f0-9]{64}$/),
    origem: OrigemDestino,
    destino: OrigemDestino,
    classe: Classe,
    ct: ctCurto.optional(),
    causaId: idSlug.optional(),
    tentativa: z.number().int().nonnegative().optional(),
    saldo: z.number().int().nonnegative().optional(),
    referencias: z.array(referencia).max(L.lista).default([]),
    evidencias: z.array(evidencia).max(L.lista).default([]),
    objetivo: texto,
    limites: texto,
  })
  .strict();

/** Resultados autoritativos proibidos como avanço (PASS/COMPLETED/AUTORIZADO). */
export const ResultadoRespostaProibido = z.enum(["PASS", "COMPLETED", "AUTORIZADO"]);

export const ResultadoResposta = z.enum([
  "PROPOSTA_L1_L2",
  "QUESTAO_L3",
  "IMPEDIMENTO_TECNICO",
  "IMPEDIMENTO_AMBIENTE",
  "IMPEDIMENTO_SEGURANCA",
  "IMPEDIMENTO_OPERACIONAL",
  "CANDIDATO_TECNICO",
  "ACEITE_PENDENTE",
]);

export const RespostaAgente = z
  .object({
    versao: z.literal(1),
    solicitacaoId: idSlug,
    correlacaoId: idSlug,
    sessaoId: idSlug,
    sequencia: z.number().int().positive(),
    resultado: ResultadoResposta,
    resumo: texto,
    criterios: z.array(texto).max(L.lista).default([]),
    causa: texto.optional(),
    referencias: z.array(referencia).max(L.lista).default([]),
    impactos: z.array(texto).max(L.lista).default([]),
    pareceres: z.array(texto).max(L.lista).default([]),
    decisao: texto.optional(),
    pendencias: z.array(texto).max(L.lista).default([]),
  })
  .strict();

export type EnvelopeSolicitacao = z.infer<typeof EnvelopeSolicitacao>;
export type RespostaAgente = z.infer<typeof RespostaAgente>;

export function bytesUtf8(valor: unknown): number {
  return Buffer.byteLength(JSON.stringify(valor), "utf8");
}

export function validarEnvelope(dado: unknown):
  | { ok: true; valor: EnvelopeSolicitacao }
  | { ok: false; motivo: string } {
  if (dado === null || dado === undefined) {
    return { ok: false, motivo: "ESTADO_AUSENTE" };
  }
  if (typeof dado === "string") {
    try {
      dado = JSON.parse(dado) as unknown;
    } catch {
      return { ok: false, motivo: "JSON_MALFORMADO" };
    }
  }
  if (typeof dado !== "object" || Array.isArray(dado)) {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  const obj = dado as Record<string, unknown>;
  if ("versao" in obj && obj.versao !== 1) {
    return { ok: false, motivo: "VERSAO_DESCONHECIDA" };
  }
  const tamanho = bytesUtf8(dado);
  if (tamanho > L.envelopeUtf8Bytes) {
    return { ok: false, motivo: "TAMANHO_EXCEDIDO" };
  }
  const r = EnvelopeSolicitacao.safeParse(dado);
  if (!r.success) {
    return { ok: false, motivo: "CONTRATO_INVALIDO:" + r.error.issues[0]?.code };
  }
  return { ok: true, valor: r.data };
}

export function validarResposta(dado: unknown):
  | { ok: true; valor: RespostaAgente }
  | { ok: false; motivo: string } {
  if (dado === null || dado === undefined) {
    return { ok: false, motivo: "ESTADO_AUSENTE" };
  }
  if (typeof dado === "string") {
    try {
      dado = JSON.parse(dado) as unknown;
    } catch {
      return { ok: false, motivo: "JSON_MALFORMADO" };
    }
  }
  if (typeof dado !== "object" || Array.isArray(dado)) {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  const obj = dado as Record<string, unknown>;
  if ("versao" in obj && obj.versao !== 1) {
    return { ok: false, motivo: "VERSAO_DESCONHECIDA" };
  }
  if (typeof obj.resultado === "string") {
    const proibido = ResultadoRespostaProibido.safeParse(obj.resultado);
    if (proibido.success) {
      return { ok: false, motivo: "RESULTADO_AUTORITATIVO_PROIBIDO" };
    }
  }
  const tamanho = bytesUtf8(dado);
  if (tamanho > L.respostaUtf8Bytes) {
    return { ok: false, motivo: "TAMANHO_EXCEDIDO" };
  }
  const r = RespostaAgente.safeParse(dado);
  if (!r.success) {
    return { ok: false, motivo: "CONTRATO_INVALIDO:" + r.error.issues[0]?.code };
  }
  return { ok: true, valor: r.data };
}
