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
  "canais-jardim": "Canais",
  "quebra-cabeca-clareira": "Quebra-cabeça",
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

/** Jogo concluído = todas as fases do nível atual; regra do ✓ do catálogo (08D) e do mapa ao abrir. */
export function jogoComTodasFasesConcluidas(
  fases: readonly { estado: string }[],
) {
  return fases.length > 0 && fases.every((fase) => fase.estado === "concluida");
}

/** PALCO 08D (decisão de Produto, 09/12/2026): filtro Situação por jogo, coerente com o ✓. */
export function jogoCorrespondeASituacao(
  fases: readonly { estado: string }[],
  situacao: "todas" | "concluidas" | "pendentes",
) {
  if (situacao === "todas") return true;
  return jogoComTodasFasesConcluidas(fases) === (situacao === "concluidas");
}

/**
 * Figura Twemoji sobre a capa do catálogo (protótipo aprovado do 08D).
 * `null`: a capa já é ilustrada com o tema do jogo (Ligue os pontos).
 */
export const MOTIVOS_CAPA_JOGOS: Record<string, string | null> = {
  "trilha-estrelas": "⭐",
  "jardim-cristais": "💎",
  "cobrinha-no-saida": "🐍",
  "orquestra-bosque": "🎵",
  "feira-quintal": "🍎",
  "canais-jardim": "💧",
  "quebra-cabeca-clareira": "🧩",
  memoria: "🦋",
  labirinto: "🧭",
  "historias-cenas": "📖",
  "entrega-jardim": "🦊",
  "sudoku-figuras": "🧩",
  "forme-palavra": "🔤",
  "menor-maior": "🔢",
  "letra-inicial": "🔠",
  "ligue-pontos": null,
};

/** Duas linhas da grade de duas colunas no celular: o que aparece sem rolar. */
export const CAPAS_ACIMA_DA_DOBRA = 4;

export function carregamentoDaCapa(indice: number): "eager" | "lazy" {
  return indice < CAPAS_ACIMA_DA_DOBRA ? "eager" : "lazy";
}
