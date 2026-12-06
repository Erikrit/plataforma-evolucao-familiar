/**
 * Cronômetro da tentativa (V2-PALCO 05, fatia 1; DIF-01 a 10 em E5-F04 do Módulo 03).
 * A mesma regra em todos os motores: conta o tempo ativo a partir da primeira ação válida,
 * fica parado enquanto houver ao menos um motivo de suspensão (pausa, dica, instruções,
 * carregamento, segundo plano) e congela quando o objetivo é atingido. Funções puras: o
 * relógio entra como `agora` (ms), para a partida e os testes.
 */
export type MotivoSuspensao = "pausa" | "dica" | "instrucoes" | "carregando" | "segundo-plano";

export type Cronometro = Readonly<{
  limiteMs: number;
  iniciado: boolean;
  congelado: boolean;
  /** Tempo ativo dos trechos já fechados. */
  acumuladoMs: number;
  /** Início do trecho em curso; `null` quando parado. */
  rodandoDesde: number | null;
  motivos: readonly MotivoSuspensao[];
}>;

export function criarCronometro(limiteMs: number): Cronometro {
  return { limiteMs, iniciado: false, congelado: false, acumuladoMs: 0, rodandoDesde: null, motivos: [] };
}

function parar(c: Cronometro, agora: number): Cronometro {
  if (c.rodandoDesde == null) return c;
  return { ...c, acumuladoMs: c.acumuladoMs + Math.max(0, agora - c.rodandoDesde), rodandoDesde: null };
}

function rodarSePuder(c: Cronometro, agora: number): Cronometro {
  const pode = c.iniciado && !c.congelado && c.motivos.length === 0 && c.rodandoDesde == null;
  return pode ? { ...c, rodandoDesde: agora } : c;
}

/** Ação válida da criança: a primeira dá a largada; as seguintes não mudam nada. */
export function agir(c: Cronometro, agora: number): Cronometro {
  return c.iniciado ? c : rodarSePuder({ ...c, iniciado: true }, agora);
}

export function suspender(c: Cronometro, motivo: MotivoSuspensao, agora: number): Cronometro {
  if (c.motivos.includes(motivo)) return c;
  return { ...parar(c, agora), motivos: [...c.motivos, motivo] };
}

export function retomar(c: Cronometro, motivo: MotivoSuspensao, agora: number): Cronometro {
  if (!c.motivos.includes(motivo)) return c;
  return rodarSePuder({ ...c, motivos: c.motivos.filter((m) => m !== motivo) }, agora);
}

/** Objetivo atingido: o tempo fica parado até a confirmação, inclusive no reenvio. */
export function congelar(c: Cronometro, agora: number): Cronometro {
  return { ...parar(c, agora), congelado: true };
}

export function ativoMs(c: Cronometro, agora: number): number {
  return c.acumuladoMs + (c.rodandoDesde == null ? 0 : Math.max(0, agora - c.rodandoDesde));
}

export function restanteMs(c: Cronometro, agora: number): number {
  return Math.max(0, c.limiteMs - ativoMs(c, agora));
}

export function esgotou(c: Cronometro, agora: number): boolean {
  return !c.congelado && ativoMs(c, agora) >= c.limiteMs;
}

/** Segundos legíveis no indicador: arredonda para cima, para o zero só aparecer no fim. */
export function segundosRestantes(c: Cronometro, agora: number): number {
  return Math.ceil(restanteMs(c, agora) / 1000);
}
