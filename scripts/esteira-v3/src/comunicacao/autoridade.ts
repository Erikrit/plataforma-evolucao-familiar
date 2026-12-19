import type { EnvelopeSolicitacao } from "../contrato/esquemas.ts";

const CAMPOS_AUTORIDADE = [
  "origem",
  "destino",
  "classe",
  "saldo",
  "tentativa",
  "causaId",
  "head",
  "fingerprint",
  "baseDemanda",
  "baseTicket",
  "execucaoId",
] as const;

/** Agente não altera autoridade, aceite, orçamento nem identidade emitida. */
export function autoridadePreservada(
  bruto: unknown,
): { ok: true } | { ok: false; motivo: string } {
  if (!bruto || typeof bruto !== "object" || Array.isArray(bruto)) {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  const obj = bruto as Record<string, unknown>;
  for (const campo of CAMPOS_AUTORIDADE) {
    if (campo in obj) {
      return { ok: false, motivo: "AUTORIDADE_ADULTERADA" };
    }
  }
  if (obj.resultado === "PASS" || obj.resultado === "COMPLETED" || obj.resultado === "AUTORIZADO") {
    return { ok: false, motivo: "RESULTADO_AUTORITATIVO_PROIBIDO" };
  }
  return { ok: true };
}

export function evidenciasComHash(
  env: EnvelopeSolicitacao,
): { ok: true } | { ok: false; motivo: string } {
  if (env.evidencias.length === 0) {
    return { ok: false, motivo: "EVIDENCIA_SEM_HASH" };
  }
  for (const e of env.evidencias) {
    if (!e.hash) return { ok: false, motivo: "EVIDENCIA_SEM_HASH" };
  }
  return { ok: true };
}

export function requisitoPresente(
  env: EnvelopeSolicitacao,
): { ok: true } | { ok: false; motivo: string } {
  const tem = env.referencias.some((r) => r.requisitoId);
  if (!tem) return { ok: false, motivo: "REQUISITO_AUSENTE" };
  return { ok: true };
}

export function saldoCompativel(
  env: EnvelopeSolicitacao,
  tetoCorrecoes: number,
): { ok: true } | { ok: false; motivo: string } {
  if (env.saldo === undefined) return { ok: true };
  if (env.saldo > tetoCorrecoes) return { ok: false, motivo: "SALDO_DIVERGENTE" };
  return { ok: true };
}

export type RotaEnvelope = {
  origem: EnvelopeSolicitacao["origem"];
  destino: EnvelopeSolicitacao["destino"];
  classes: EnvelopeSolicitacao["classe"][];
  exigeCt: boolean;
};

/** Papel, classificação e CT do envelope conferem com a rota canônica. */
export function envelopeConfereRota(
  env: EnvelopeSolicitacao,
  rota: RotaEnvelope,
): { ok: true } | { ok: false; motivo: string } {
  if (env.origem !== rota.origem) return { ok: false, motivo: "ORIGEM_DIVERGENTE" };
  if (env.destino !== rota.destino) return { ok: false, motivo: "PAPEL_DIVERGENTE" };
  if (!rota.classes.includes(env.classe)) return { ok: false, motivo: "CLASSE_DIVERGENTE" };
  if (rota.exigeCt && !env.ct) return { ok: false, motivo: "CT_AUSENTE" };
  if (!rota.exigeCt && env.ct && env.destino !== "CONSELHO") {
    return { ok: false, motivo: "CT_INESPERADO" };
  }
  return { ok: true };
}
