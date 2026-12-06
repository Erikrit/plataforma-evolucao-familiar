/**
 * Tempo obrigatório e avaliação visual por fase (V2-PALCO 05, fatia 1).
 * DIF-01 a 10 e EST-01 a 05: ESPECIFICACAO.md do Módulo 03, seção 13 (E5-F04).
 * Regras puras: o serviço decide com elas o limite da tentativa e a avaliação.
 */

/** A cada par de expirações consecutivas, +20% do tempo-base, até +60%. */
export function acrescimoPercentual(expiracoes: number): number {
  return Math.min(3, Math.floor(Math.max(0, expiracoes) / 2)) * 20;
}

/** Prazo da tentativa: tempo-base original ampliado pelo acréscimo. */
export function limiteDaTentativaMs(tempoBaseSegundos: number, expiracoes: number): number {
  return tempoBaseSegundos * 1000 * (100 + acrescimoPercentual(expiracoes)) / 100;
}

/**
 * Estrelas da tentativa (1 a 3), ou `null` quando o tempo ativo passou do limite da tentativa
 * (expirada não gera avaliação). Limiares sobre o tempo-base original; com dica, no máximo uma.
 */
export function avaliarTentativa(entrada: {
  tempoBaseSegundos: number;
  limiteMs: number;
  tempoAtivoMs: number;
  usouDica: boolean;
}): 1 | 2 | 3 | null {
  const { tempoBaseSegundos, limiteMs, tempoAtivoMs, usouDica } = entrada;
  if (tempoAtivoMs > limiteMs) return null;
  if (usouDica) return 1;
  const baseMs = tempoBaseSegundos * 1000;
  if (tempoAtivoMs * 2 <= baseMs) return 3;
  if (tempoAtivoMs * 4 <= baseMs * 3) return 2;
  return 1;
}
