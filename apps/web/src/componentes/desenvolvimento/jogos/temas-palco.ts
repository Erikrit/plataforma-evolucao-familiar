/**
 * Tema do palco por motor (V2-PALCO, ticket 01B; PAL-IM-01, PAL-07 e PAL-IM-ACE-02). O HUD, a dica,
 * os estados e a comemoração são um só componente; o tema muda só a aparência, por variáveis CSS.
 * Cores sólidas: o contraste AA é verificado em `scripts/temas-palco.test.mjs`. Arte em código
 * (PAL-09): degradês e padrões CSS, sem imagem.
 */

export type TemaPalco = Readonly<{
  id: "estrelas" | "tracado" | "padrao";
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

/** Trilha das Estrelas: noite na floresta; controles de cristal sob a lua. */
const ESTRELAS: TemaPalco = {
  id: "estrelas",
  fundo: "#1d2350",
  superficie: "#2a2160",
  texto: "#fff4c2",
  destaque: "#ffd23f",
  textoDestaque: "#1b1530",
  borda: "#b07cff",
  raio: "999px",
  estiloBorda: "solid",
  sombra: "#120d2b",
};

/** Ligue os pontos: caderno pontilhado; controles de etiqueta de papel com traço de lápis. */
const TRACADO: TemaPalco = {
  id: "tracado",
  fundo: "radial-gradient(circle, #d8c7a0 1.3px, transparent 1.6px) 0 0 / 22px 22px, #fdf6e3",
  superficie: "#fffdf6",
  texto: "#3b2a14",
  destaque: "#b93a0b",
  textoDestaque: "#ffffff",
  borda: "#6b4e2a",
  raio: "14px 4px 14px 4px",
  estiloBorda: "dashed",
  sombra: "#d8c7a0",
};

/** Demais motores até o V2-PALCO 05: controles claros flutuando, sem faixas. */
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

const POR_MOTOR: Record<string, TemaPalco> = { estrelas: ESTRELAS, tracado: TRACADO };

export function temaDoJogo(tipoMecanica: string | undefined): TemaPalco {
  // Só chaves próprias: um tipo como "constructor" não pode cair no protótipo do objeto.
  return tipoMecanica && Object.hasOwn(POR_MOTOR, tipoMecanica) ? POR_MOTOR[tipoMecanica] : PADRAO;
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
