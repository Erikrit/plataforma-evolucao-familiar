/** Mensagem estável de CUI-V2-02 — horários repetidos na programação. */
export const MSG_HORARIOS_REPETIDOS = "Dois remédios na mesma hora";

export type HorarioRepetido = {
  horario: string;
  /** Índices 1-based das doses que compartilham o horário. */
  doses: number[];
};

export function normalizarUmHorario(valor?: string | null): string | null {
  if (!valor) return null;
  const limpo = String(valor).trim();
  return /^\d{2}:\d{2}$/.test(limpo) ? limpo : null;
}

/** Lista horários que aparecem em mais de uma dose (ordem de primeira ocorrência). */
export function detectarHorariosRepetidos(
  horarios?: string[],
): HorarioRepetido[] {
  if (!Array.isArray(horarios)) return [];
  const porHorario = new Map<string, number[]>();
  horarios.forEach((bruto, indice) => {
    const limpo = normalizarUmHorario(bruto);
    if (!limpo) return;
    const doses = porHorario.get(limpo) ?? [];
    doses.push(indice + 1);
    porHorario.set(limpo, doses);
  });
  const repetidos: HorarioRepetido[] = [];
  for (const [horario, doses] of porHorario) {
    if (doses.length > 1) repetidos.push({ horario, doses });
  }
  return repetidos;
}

/**
 * Normaliza horários únicos na ordem de entrada.
 * Recusa repetidos com a mensagem de CUI-V2-02 antes de qualquer deduplicação.
 */
export function normalizarHorariosProgramacao(horarios?: string[]): string[] {
  if (!Array.isArray(horarios)) return [];
  if (detectarHorariosRepetidos(horarios).length > 0) {
    throw new Error(MSG_HORARIOS_REPETIDOS);
  }
  const vistos = new Set<string>();
  const limpos: string[] = [];
  for (const h of horarios) {
    const limpo = normalizarUmHorario(h);
    if (!limpo || vistos.has(limpo)) continue;
    vistos.add(limpo);
    limpos.push(limpo);
  }
  return limpos;
}
