/**
 * Contrato único dos tabuleiros de jogo (DEV-CAT-M1, ticket 08).
 * A partida não conhece a mecânica: monta o tabuleiro com o conteúdo
 * recebido do servidor, pede a dica sob demanda e recebe o aviso de conclusão.
 */

/** Calcula a dica no estado atual da partida; `null` quando não há dica útil. */
export type ObterDica = () => string | null;

export type ContratoTabuleiro = Readonly<{
  /** Chamado uma vez quando o objetivo da fase é alcançado. */
  aoConcluir: () => void;
  /**
   * Registra o cálculo da dica. A partida chama o cálculo a cada pedido,
   * para que a dica acompanhe o estado atual do tabuleiro.
   */
  registrarObterDica: (obter: ObterDica | null) => void;
  /**
   * Abre a escolha de fase, quando liberada (trilha inteira concluída). Só os jogos com pausa
   * própria a usam (Trilha das Estrelas, V2-PALCO 04B, DEC-06); nos demais fica no HUD.
   */
  aoEscolherFase?: () => void;
  /**
   * Ação válida da criança (V2-PALCO 05, DIF): a primeira dá a largada no tempo da tentativa.
   * Chamar a cada ação válida; a partida ignora as seguintes.
   */
  aoAgir?: () => void;
  /** Pausa própria do jogo aberta ou fechada (Trilha): o tempo fica parado enquanto aberta. */
  aoMudarPausa?: (pausada: boolean) => void;
  /** Recomeçar pelo próprio jogo: nova tentativa, sem contar como expiração. */
  aoReiniciar?: () => void;
}>;
