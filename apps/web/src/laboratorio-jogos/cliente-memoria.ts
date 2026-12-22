import type {
  ConclusaoPartida,
  InicioPartida,
  NivelJogo,
  TempoPartida,
} from "@/lib/api";
import type { ClientePartida } from "@/componentes/desenvolvimento/jogos/partida-jogo";

/** Espelho de `avaliarTentativa` (regras-tempo.ts): mesmos limiares, sem persistência. */
function avaliarEstrelasLab(
  tempo: InicioPartida["tempo"],
  tempoAtivoMs: number | undefined,
  usouDica: boolean | undefined,
): 1 | 2 | 3 | null {
  if (tempo == null || tempoAtivoMs == null) return usouDica ? 1 : 3;
  if (tempoAtivoMs > tempo.limiteMs) return null;
  if (usouDica) return 1;
  const baseMs = tempo.baseSegundos * 1000;
  if (tempoAtivoMs * 2 <= baseMs) return 3;
  if (tempoAtivoMs * 4 <= baseMs * 3) return 2;
  return 1;
}

function tempoComExpiracoes(tempo: InicioPartida["tempo"], expiracoes: number) {
  if (tempo == null) return tempo;
  const acrescimo = Math.min(3, Math.floor(Math.max(0, expiracoes) / 2)) * 20;
  return {
    ...tempo,
    limiteMs: (tempo.baseSegundos * 1000 * (100 + acrescimo)) / 100,
    acrescimoPercentual: acrescimo,
    expiracoesConsecutivas: expiracoes,
  };
}

/** Adapter em memória: devolve a amostra já montada; conclusão e expiração locais. */
export function criarClienteMemoria(inicio: InicioPartida): ClientePartida {
  let expiracoes = 0;
  return {
    async iniciar(_pessoaId, _jogoId, _fase, signal, _nivel) {
      if (signal.aborted) throw new DOMException("Aborted", "AbortError");
      return { ...inicio, tempo: tempoComExpiracoes(inicio.tempo, expiracoes) };
    },
    async concluir(_pessoaId, _jogoId, _fase, confirmacao, signal) {
      if (signal.aborted) throw new DOMException("Aborted", "AbortError");
      const nivel = (confirmacao.nivel ?? inicio.nivel ?? "facil") as NivelJogo;
      const tempoAtual = tempoComExpiracoes(inicio.tempo, expiracoes);
      const estrelas = avaliarEstrelasLab(tempoAtual, confirmacao.tempoAtivoMs, confirmacao.usouDica);
      expiracoes = 0;
      const resultado: ConclusaoPartida = {
        concluidaEm: new Date().toISOString(),
        versaoConclusao: confirmacao.versao,
        primeiraDescoberta: true,
        estrelas,
        melhorEstrelas: estrelas,
        nivel,
        niveisLiberados: ["facil", "medio", "dificil", "expert"],
        proximoNivel: null,
      };
      return resultado;
    },
    async expirar(_pessoaId, _jogoId, _fase, _chave, signal, _nivel) {
      if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
      const base = inicio.tempo?.baseSegundos ?? 60;
      expiracoes += 1;
      const acrescimo = Math.min(3, Math.floor(expiracoes / 2)) * 20;
      const tempo: TempoPartida = {
        baseSegundos: base,
        limiteMs: (base * 1000 * (100 + acrescimo)) / 100,
        acrescimoPercentual: acrescimo,
        expiracoesConsecutivas: expiracoes,
      };
      return tempo;
    },
  };
}
