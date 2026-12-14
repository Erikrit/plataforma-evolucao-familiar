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

const VOLUME = 0.14;
const TIMBRES: Record<CodigoTomOrquestra, { harmonicos: number[]; duracao: number }> = {
  S: { harmonicos: [1, .25, .1], duracao: .52 },
  O: { harmonicos: [1, .38, .16, .09], duracao: .44 },
  C: { harmonicos: [1, .56, .36, .18], duracao: .34 },
  R: { harmonicos: [1, .45, .29, .19, .11], duracao: .43 },
  T: { harmonicos: [1, .12, .028], duracao: .40 },
  E: { harmonicos: [1, .39, .23, .18], duracao: .40 },
};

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
export async function prepararSomOrquestra(): Promise<boolean> {
  try {
    const sessao = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
    try {
      if (sessao) sessao.type = "ambient";
    } catch {
      // Suporte parcial à Audio Session não impede o uso de Web Audio.
    }
    const Construtor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Construtor) return false;
    contexto ??= new Construtor();
    if (contexto.state !== "running") {
      await Promise.race([
        contexto.resume(),
        new Promise<void>((resolve) => window.setTimeout(resolve, 500)),
      ]);
    }
    return contexto.state === "running";
  } catch {
    return false;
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
    if (!ctx || ctx.state !== "running") return;
    pararTonsOrquestra();
    const inicio = ctx.currentTime + 0.01;
    const saida = ctx.createGain();
    saida.gain.value = VOLUME;
    saida.connect(ctx.destination);
    saidaAtual = saida;
    const { harmonicos, duracao } = TIMBRES[codigo as CodigoTomOrquestra];
    harmonicos.forEach((peso, indice) => {
      const voz = ctx.createOscillator();
      const envelope = ctx.createGain();
      voz.frequency.value = frequencia * (indice + 1);
      envelope.gain.setValueAtTime(.0001, inicio);
      envelope.gain.exponentialRampToValueAtTime(peso, inicio + .025);
      envelope.gain.exponentialRampToValueAtTime(.0001, inicio + duracao);
      voz.connect(envelope).connect(saida);
      voz.start(inicio);
      voz.stop(inicio + duracao + .01);
    });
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
