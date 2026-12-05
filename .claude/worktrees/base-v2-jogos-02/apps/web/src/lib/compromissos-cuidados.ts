import type { TomSelo } from "@/lib/relato-dose";

/**
 * Ticket 16 (C1, C2, C4): leitura da lista de Consultas e exames.
 * Só apresentação: nenhum status muda aqui; quem confirma é a pessoa (CUI-F05).
 */
type ConsultaBase = { dataHora: string; status: string };
type ExameBase = { data: string | null; criadoEm?: string };

export type ItemCompromisso<C, E> =
  | { kind: "consulta"; quando: number; consulta: C }
  | { kind: "exame"; quando: number; exame: E };

const tempo = (iso?: string | null) => (iso ? new Date(iso).getTime() || 0 : 0);

/** Consulta ainda "agendada" cuja data já passou: pede confirmação. */
export function passouDaData(consulta: ConsultaBase, agora: Date): boolean {
  return consulta.status === "agendada" && tempo(consulta.dataHora) < agora.getTime();
}

export function seloStatusConsulta(
  consulta: ConsultaBase,
  agora: Date,
): { tom: TomSelo; rotulo: string } {
  if (consulta.status === "realizada") return { tom: "sucesso", rotulo: "Realizada" };
  if (consulta.status === "cancelada") return { tom: "atencao", rotulo: "Cancelada" };
  if (passouDaData(consulta, agora)) {
    return { tom: "atencao", rotulo: "Passou da data — confirme" };
  }
  return { tom: "neutro", rotulo: "Agendada" };
}

/** Exame no mesmo formato do cartão da consulta, sem campo novo (ticket 06 trata do arquivo). */
export function seloExame(
  exame: { anexoId?: string | null },
  podeVerAnexos: boolean,
): { tom: TomSelo; rotulo: string } {
  if (!podeVerAnexos) return { tom: "neutro", rotulo: "Registrado" };
  return exame.anexoId
    ? { tom: "sucesso", rotulo: "Com documento" }
    : { tom: "neutro", rotulo: "Sem documento" };
}

/**
 * Próximas: consultas de agora em diante, da mais próxima para a mais distante.
 * Anteriores e exames: o resto, da mais recente para a mais antiga.
 */
export function dividirCompromissos<C extends ConsultaBase, E extends ExameBase>(
  consultas: C[],
  exames: E[],
  agora: Date,
) {
  const limite = agora.getTime();
  const proximas: { kind: "consulta"; quando: number; consulta: C }[] = [];
  const anteriores: ItemCompromisso<C, E>[] = [];
  for (const consulta of consultas) {
    const item = { kind: "consulta" as const, quando: tempo(consulta.dataHora), consulta };
    (item.quando >= limite ? proximas : anteriores).push(item);
  }
  for (const exame of exames) {
    anteriores.push({ kind: "exame", quando: tempo(exame.data) || tempo(exame.criadoEm), exame });
  }
  proximas.sort((a, b) => a.quando - b.quando);
  anteriores.sort((a, b) => b.quando - a.quando);
  return { proximas, anteriores };
}
