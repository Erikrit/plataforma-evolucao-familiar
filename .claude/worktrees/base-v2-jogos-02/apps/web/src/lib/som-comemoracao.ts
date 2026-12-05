import type { TipoComemoracao } from "./comemoracao-jogo";

/**
 * Som das comemorações (JOG-V2-05): notas curtas sintetizadas no próprio aparelho
 * (Web Audio), sem arquivo de áudio nem dependência. Autoria própria; ver CREDITOS.md.
 * Nenhuma outra tela chama este módulo.
 */
let contexto: AudioContext | null = null;
let saidaAtual: GainNode | null = null;

/** Notas (Hz) e duração de cada uma, em segundos. Fase ≈ 0,7 s; trilha ≈ 1,6 s. */
const MELODIAS: Record<TipoComemoracao, { notas: number[]; passo: number; final: number }> = {
  fase: { notas: [523.25, 659.25, 783.99], passo: 0.12, final: 0.45 },
  trilha: { notas: [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5], passo: 0.13, final: 0.8 },
};

const VOLUME = 0.12;

/**
 * Chamar no toque que conclui a partida: o navegador só libera áudio a partir de
 * um gesto. Não emite som. Com `audioSession` "ambient", o aparelho no modo
 * silencioso também silencia a comemoração.
 */
export function prepararSomComemoracao() {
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
    // Sem áudio no aparelho: a comemoração segue só visual.
  }
}

export function tocarSomComemoracao(tipo: TipoComemoracao) {
  try {
    if (!contexto) prepararSomComemoracao();
    const ctx = contexto;
    if (!ctx) return;
    pararSomComemoracao();
    const { notas, passo, final } = MELODIAS[tipo];
    const inicio = ctx.currentTime + 0.05;
    const saida = ctx.createGain();
    saida.gain.value = VOLUME;
    saida.connect(ctx.destination);
    saidaAtual = saida;
    notas.forEach((frequencia, indice) => {
      const ultima = indice === notas.length - 1;
      const comeco = inicio + indice * passo;
      const duracao = ultima ? final : passo * 1.6;
      const oscilador = ctx.createOscillator();
      const envelope = ctx.createGain();
      oscilador.type = "triangle";
      oscilador.frequency.value = frequencia;
      envelope.gain.setValueAtTime(0, comeco);
      envelope.gain.linearRampToValueAtTime(1, comeco + 0.02);
      envelope.gain.exponentialRampToValueAtTime(0.001, comeco + duracao);
      oscilador.connect(envelope).connect(saida);
      oscilador.start(comeco);
      oscilador.stop(comeco + duracao + 0.05);
    });
  } catch {
    // Falha de áudio não interrompe a comemoração.
  }
}

/** Corta o som em andamento (botão de silenciar). */
export function pararSomComemoracao() {
  try {
    saidaAtual?.disconnect();
  } catch {
    // já desconectado
  }
  saidaAtual = null;
}
