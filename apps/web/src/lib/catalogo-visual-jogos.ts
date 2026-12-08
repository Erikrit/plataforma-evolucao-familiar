/**
 * Nomes curtos na superfície antes da partida (grade, Continuar, destaque).
 * Todo jogo novo com nome longo entra aqui (primeiro nome ou abreviação) para
 * evitar quebra de linha; o nome completo permanece para leitores de tela (E5-F01 / UX-05).
 */
export const NOMES_CURTOS_JOGOS: Record<string, string> = {
  memoria: "Memória",
  sequencia: "Sequência",
  labirinto: "Labirintos",
  "pares-sombras": "Sombras",
  "ache-intruso": "Intruso",
  "palavra-figura": "Palavra",
  "historias-cenas": "Histórias",
  "entrega-jardim": "Entrega",
  "sudoku-figuras": "Sudoku",
  "forme-palavra": "Palavras",
  "menor-maior": "Números",
  "robo-setas": "Robô",
  "letra-inicial": "Letras",
  "adivinha-pista": "Pistas",
  "barquinho-rio": "Barquinho",
  "caminho-cores": "Cores",
  "conte-toque": "Conte",
  "qual-tem-mais": "Mais?",
  "separar-lixo": "Lixo",
  "animais-habitat": "Habitat",
  "encontre-diferencas": "Diferenças",
  "ache-escondido": "Escondido",
  "ligue-pontos": "Pontos",
  "trilha-estrelas": "Estrelas",
  "jardim-cristais": "Jardim",
  "cobrinha-no-saida": "Cobrinha",
  "orquestra-bosque": "Orquestra",
  "feira-quintal": "Feira",
};

export function nomeCurtoJogo(id: string, nomeCompleto: string) {
  return NOMES_CURTOS_JOGOS[id] ?? nomeCompleto;
}

export function primeiraFasePendente(
  fases: readonly { numero: number; estado: string }[],
) {
  return (
    fases.find((fase) => fase.estado !== "concluida")?.numero ??
    fases[0]?.numero ??
    null
  );
}

export function jogoComTodasFasesConcluidas(
  fases: readonly { estado: string }[],
) {
  return fases.length > 0 && fases.every((fase) => fase.estado === "concluida");
}
