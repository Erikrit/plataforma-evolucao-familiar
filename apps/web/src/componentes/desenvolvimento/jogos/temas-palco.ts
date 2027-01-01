/**
 * Tema do palco por título (V2-PALCO; PAL-IM-01, PAL-07 e PAL-IM-ACE-02). O HUD, a dica,
 * os estados e a comemoração são um só componente; o tema muda só a aparência, por variáveis CSS.
 * Cores sólidas: o contraste AA é verificado em `scripts/temas-palco.test.mjs`. O cenário da Trilha
 * é a arte aprovada no V2-PALCO 04B, pintada pela cena; aqui só a cor de fundo enquanto carrega.
 */

export type TemaPalco = Readonly<{
  id: "estrelas" | "cristais" | "tracado" | "memoria" | "letra" | "labirinto" | "jardim" | "historias" | "palavra" | "menor" | "sudoku" | "padrao";
  /** Cenário atrás de tudo (valor de `background`); sem ele, fica o degradê da cor do jogo. */
  fundo?: string;
  superficie: string;
  texto: string;
  destaque: string;
  textoDestaque: string;
  borda: string;
  /** Cantos dos controles e painéis. */
  raio: string;
  estiloBorda: "solid" | "dashed";
  /** Sombra que dá volume ao controle (cor sólida, desenhada embaixo). */
  sombra: string;
}>;

/**
 * Trilha das Estrelas (V2-PALCO 04B): noite na clareira do protótipo aprovado. Painéis
 * azul-petróleo com borda dourada; controles de madeira (degradê em palco.module.css).
 */
const ESTRELAS: TemaPalco = {
  id: "estrelas",
  fundo: "#052e39",
  superficie: "#083938",
  texto: "#fffbda",
  destaque: "#ffdf95",
  textoDestaque: "#48240e",
  borda: "#ffe09a",
  raio: "24px",
  estiloBorda: "solid",
  sombra: "#713717",
};

/**
 * Jardim dos Cristais (V2-JOGOS-2D 03B): chrome de madeira como a Trilha;
 * o cenário webp e as gemas ficam na cena. Fundo #171421 enquanto carrega.
 */
const CRISTAIS: TemaPalco = {
  id: "cristais",
  fundo: "#171421",
  superficie: "#083938",
  texto: "#fffbda",
  destaque: "#ffdf95",
  textoDestaque: "#48240e",
  borda: "#ffdc8c",
  raio: "24px",
  estiloBorda: "solid",
  sombra: "#713717",
};

/**
 * Ligue os pontos (HOM-08F-05): mesma linguagem noturna da Trilha das Estrelas
 * (lua, estrelas, floresta); o quadro mantém contraste alto para pontos e traço.
 */
const TRACADO: TemaPalco = {
  id: "tracado",
  fundo: "#052e39",
  superficie: "#083938",
  texto: "#fffbda",
  destaque: "#ffdf95",
  textoDestaque: "#48240e",
  borda: "#ffdc8c",
  raio: "24px",
  estiloBorda: "solid",
  sombra: "#713717",
};

/** Mesa ao luar: a imagem vem do CSS da partida. O verde e o dourado vêm do protótipo aprovado. */
const MEMORIA: TemaPalco = {
  id: "memoria",
  fundo: "#2a1a12",
  superficie: "#13372f",
  texto: "#fff1ce",
  destaque: "#ffdc91",
  textoDestaque: "#482408",
  borda: "#e1b36a",
  raio: "16px",
  estiloBorda: "solid",
  sombra: "#613418",
};

/** Letra inicial: gráfica de tipos móveis; a imagem vem do CSS da partida. Azul e dourado do protótipo. */
const LETRA: TemaPalco = {
  id: "letra",
  fundo: "#061620",
  superficie: "#182e58",
  texto: "#fff0bb",
  destaque: "#f4cd75",
  textoDestaque: "#35200e",
  borda: "#f4cd75",
  raio: "14px",
  estiloBorda: "solid",
  sombra: "#62401a",
};

/**
 * Lote Labirinto (PALCO 05): jardim à noite com sebes; a imagem vem do CSS da partida. Controles de
 * madeira dourada e painéis verde-musgo do protótipo aprovado, iguais nos dois títulos do motor.
 */
const CONTROLES_JARDIM = {
  superficie: "#12372f",
  texto: "#fff1ce",
  destaque: "#ffe5a8",
  textoDestaque: "#44281b",
  borda: "#ffc884",
  raio: "14px",
  estiloBorda: "solid",
  sombra: "#683c21",
} as const;

/** Caminhos e labirintos: jardim lunar, a raposa procura o portão. */
const LABIRINTO: TemaPalco = { id: "labirinto", fundo: "#0a221f", ...CONTROLES_JARDIM };

/** Entrega no jardim: jardim postal, a raposa passa pelas entregas até a caixa postal. */
const JARDIM: TemaPalco = { id: "jardim", fundo: "#2b2a1c", ...CONTROLES_JARDIM };

/**
 * Lote Ordenação (PALCO 05): madeira dourada e painéis do protótipo; a imagem vem do CSS da partida.
 * Mesmos controles nos dois títulos; o enunciado e as peças diferem no módulo do tabuleiro.
 */
const CONTROLES_ORDENACAO = {
  superficie: "#251926",
  texto: "#fff2d0",
  destaque: "#ffe7ad",
  textoDestaque: "#43250e",
  borda: "#ffdc8b",
  raio: "12px",
  estiloBorda: "solid",
  sombra: "#664123",
} as const;

/** Histórias em cenas: cinema de papel. */
const HISTORIAS: TemaPalco = { id: "historias", fundo: "#171421", ...CONTROLES_ORDENACAO };

/** Forme a palavra: oficina de tipos. */
const PALAVRA: TemaPalco = { id: "palavra", fundo: "#171421", ...CONTROLES_ORDENACAO };

/** Do menor ao maior: pista das placas (mesmo motor de Ordenação; números em placas azuis). */
const MENOR: TemaPalco = { id: "menor", fundo: "#171421", ...CONTROLES_ORDENACAO };

/** Sudoku de figuras: oficina de azulejos; mesmos controles de madeira dourada do protótipo. */
const SUDOKU: TemaPalco = { id: "sudoku", fundo: "#171421", ...CONTROLES_ORDENACAO };

/** Demais títulos até o seu lote visual: controles claros flutuando, sem faixas. */
const PADRAO: TemaPalco = {
  id: "padrao",
  superficie: "#ffffff",
  texto: "#1d2550",
  destaque: "#3a4fe0",
  textoDestaque: "#ffffff",
  borda: "#6883af",
  raio: "14px",
  estiloBorda: "solid",
  sombra: "#c9d3ee",
};

const POR_JOGO: Record<string, TemaPalco> = {
  "trilha-estrelas": ESTRELAS,
  "jardim-cristais": CRISTAIS,
  "cobrinha-no-saida": CRISTAIS,
  "orquestra-bosque": CRISTAIS,
  "feira-quintal": CRISTAIS,
  "canais-jardim": CRISTAIS,
  "quebra-cabeca-clareira": CRISTAIS,
  "ligue-pontos": TRACADO,
  memoria: MEMORIA,
  "letra-inicial": LETRA,
  labirinto: LABIRINTO,
  "entrega-jardim": JARDIM,
  "historias-cenas": HISTORIAS,
  "forme-palavra": PALAVRA,
  "menor-maior": MENOR,
  "sudoku-figuras": SUDOKU,
};

export function temaDoJogo(jogoId: string): TemaPalco {
  return Object.hasOwn(POR_JOGO, jogoId) ? POR_JOGO[jogoId] : PADRAO;
}

/** Variáveis CSS que o palco aplica; o fundo ausente deixa o degradê da cor do jogo. */
export function variaveisDoTema(tema: TemaPalco): Record<string, string> {
  const vars: Record<string, string> = {
    "--tema-superficie": tema.superficie,
    "--tema-texto": tema.texto,
    "--tema-destaque": tema.destaque,
    "--tema-texto-destaque": tema.textoDestaque,
    "--tema-borda": tema.borda,
    "--tema-raio": tema.raio,
    "--tema-estilo-borda": tema.estiloBorda,
    "--tema-sombra": tema.sombra,
  };
  if (tema.fundo) vars["--tema-fundo"] = tema.fundo;
  return vars;
}
