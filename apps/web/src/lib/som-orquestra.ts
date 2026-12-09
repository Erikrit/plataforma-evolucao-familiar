import { lerSomLigado } from "./comemoracao-jogo";

/**
 * Tons curtos da Orquestra do Bosque (exceção JOG-V2-05 / Ritmo e áudio).
 * Web Audio no aparelho, sem arquivo; mesma preferência `pef.jogos.som` das comemorações.
 * Autoria própria; ver CREDITOS.md.
 */
/** Escala dó–lá (HOM-08E-05): S dó, O ré, C mi, R fá, T sol, E lá. */
export const TONS_ORQUESTRA = {
  S: 261.63,
  O: 293.66,
  C: 329.63,
  R: 349.23,
  T: 392.0,
  E: 440.0,
} as const;

export type CodigoTomOrquestra = keyof typeof TONS_ORQUESTRA;

const VOLUME = 0.11;
const DURACAO_S = 0.22;

let contexto: AudioContext | null = null;
let saidaAtual: GainNode | null = null;

type Armazenamento = Pick<Storage, "getItem" | "setItem">;

function armazenamentoPadrao(): Armazenamento | null {
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function frequenciaDoMusico(codigo: string): number | null {
  if (codigo in TONS_ORQUESTRA) return TONS_ORQUESTRA[codigo as CodigoTomOrquestra];
  return null;
}

/** Mesma chave das comemorações: silenciar lá também silencia a partida. */
export function deveTocarTomOrquestra(armazenamento?: Armazenamento | null): boolean {
  return lerSomLigado(armazenamento === undefined ? armazenamentoPadrao() : armazenamento);
}

/** Liberar áudio no gesto (mostrar sequência / toque). Não emite som. */
export function prepararSomOrquestra() {
  try {
    const sessao = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
    if (sessao) sessao.type = "ambient";
    const Construtor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Construtor) return;
    contexto ??= new Construtor();
    if (contexto.state === "suspended") void contexto.resume().catch(() => undefined);
  } catch {
    // Sem áudio: a partida segue só com o realce visual.
  }
}

export function tocarTomMusico(
  codigo: string,
  opcoes?: { armazenamento?: Armazenamento | null },
) {
  try {
    if (!deveTocarTomOrquestra(opcoes?.armazenamento)) return;
    const frequencia = frequenciaDoMusico(codigo);
    if (frequencia == null) return;
    if (typeof window === "undefined") return;
    if (!contexto) prepararSomOrquestra();
    const ctx = contexto;
    if (!ctx) return;
    pararTonsOrquestra();
    const inicio = ctx.currentTime + 0.01;
    const saida = ctx.createGain();
    saida.gain.value = VOLUME;
    saida.connect(ctx.destination);
    saidaAtual = saida;
    const oscilador = ctx.createOscillator();
    const envelope = ctx.createGain();
    oscilador.type = "triangle";
    oscilador.frequency.value = frequencia;
    envelope.gain.setValueAtTime(0, inicio);
    envelope.gain.linearRampToValueAtTime(1, inicio + 0.015);
    envelope.gain.exponentialRampToValueAtTime(0.001, inicio + DURACAO_S);
    oscilador.connect(envelope).connect(saida);
    oscilador.start(inicio);
    oscilador.stop(inicio + DURACAO_S + 0.04);
  } catch {
    // Falha de áudio não altera a jogabilidade.
  }
}

/** Cancela tom em andamento (pausa, saída, aba oculta, reinício). */
export function pararTonsOrquestra() {
  try {
    saidaAtual?.disconnect();
  } catch {
    // já desconectado
  }
  saidaAtual = null;
}
