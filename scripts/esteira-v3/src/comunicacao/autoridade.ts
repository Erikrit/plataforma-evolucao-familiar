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

export function saldoCanonico(
  orcamento: {
    config: Record<string, unknown>;
    porTicket: Record<string, { pendentes: unknown[] }>;
    causas: Record<string, number>;
  },
  ticket: string,
): number {
  const teto = Number(orcamento.config.correcoes ?? 0);
  const pendentes = orcamento.porTicket[ticket]?.pendentes ?? [];
  if (pendentes.length === 0) return teto;
  const usadas = Math.max(
    0,
    ...pendentes.map((c) => orcamento.causas[String(c)] ?? 0),
  );
  return Math.max(0, teto - usadas);
}

/** Saldo apresentado nunca autoriza; se vier, confere com o saldo canônico real. */
export function saldoCompativel(
  env: EnvelopeSolicitacao,
  saldoReal: number,
): { ok: true } | { ok: false; motivo: string } {
  if (env.saldo === undefined) return { ok: true };
  if (env.saldo !== saldoReal) return { ok: false, motivo: "SALDO_DIVERGENTE" };
  return { ok: true };
}

export type CtMontadoCanonico = {
  pergunta: string;
  opcoes: string[];
  requisito: { id: string; caminho: string };
};

/** CT do envelope deve coincidir com o conteúdo emitido pelo controlador. */
export function ctConfereCanonico(
  ct: EnvelopeSolicitacao["ct"],
  montado: CtMontadoCanonico,
): { ok: true } | { ok: false; motivo: string } {
  if (!ct) return { ok: false, motivo: "CT_AUSENTE" };
  if (ct.problema !== montado.pergunta) return { ok: false, motivo: "CT_DIVERGENTE" };
  if (!montado.opcoes.includes(ct.proposta)) return { ok: false, motivo: "CT_DIVERGENTE" };
  const ref = ct.referencias.find(
    (r) => r.requisitoId === montado.requisito.id && r.caminho === montado.requisito.caminho,
  );
  if (!ref) return { ok: false, motivo: "CT_DIVERGENTE" };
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
