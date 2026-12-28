import type { TomSelo } from "@/lib/relato-dose";

/**
 * Tokens da identidade Família Viva — docs/ux-ui/GUIA-DE-EXPERIENCIA.md §2.
 * Fonte única de cor, tipografia e alvos: o tema Mantine (`mantine.ts`) e os
 * componentes compartilhados leem daqui, nunca de cor fixa.
 * PILOTO-01 ticket 10: acréscimos do protótipo 09 v1 aceito (MOD-01 a MOD-06).
 */
export const coresPef = {
  primaria: "#3A4FE0",
  primariaSuave: "#ECEEFD",
  /** Texto sobre `primariaSuave` (item ativo do menu, selo "A confirmar"). */
  primariaEscura: "#212F92",
  apoio: "#FFB627",
  fundo: "#F4F6FD",
  texto: "#1D2550",
  textoSecundario: "#4A5480",
  superficie: "#FFFFFF",
  borda: "#D5DBF0",
  navegacao: "#1D2550",
  navegacaoTexto: "#C9CFF2",
  cuidadosFundo: "#DDF5EE",
  cuidadosIcone: "#0B6B53",
  desenvolvimentoFundo: "#FFF1D1",
  desenvolvimentoIcone: "#9A5B00",
  desenvolvimentoTexto: "#8A5200",
  atencaoFundo: "#FFF1D1",
  atencaoTexto: "#8A5200",
  okTexto: "#0B5E49",
  neutroFundo: "#EEF0F7",
  neutroTexto: "#3F4770",
  erroFundo: "#FDECEF",
  erroTexto: "#A3123A",
  sombraCartao: "0 6px 18px color-mix(in srgb, #1D2550 8%, transparent)",
  /** Cartão tocável em foco do ponteiro e painéis por cima do conteúdo. */
  sombraAlta: "0 14px 34px color-mix(in srgb, #1D2550 14%, transparent)",
} as const;

/** Selo de status: o tom só reforça o texto (contraste ≥ 4,5:1, Guia §6). */
export const TONS_SELO: Record<TomSelo, { fundo: string; texto: string }> = {
  sucesso: { fundo: coresPef.cuidadosFundo, texto: coresPef.okTexto },
  atencao: { fundo: coresPef.atencaoFundo, texto: coresPef.atencaoTexto },
  neutro: { fundo: coresPef.neutroFundo, texto: coresPef.neutroTexto },
  informacao: { fundo: coresPef.primariaSuave, texto: coresPef.primariaEscura },
};

/**
 * Cor Mantine `cuidados` (botões cheios da área): o tom 6 é `cuidadosIcone`,
 * com texto branco a 6,48:1. Substitui o `teal` do Mantine, que dá 2,55:1.
 */
export const PALETA_CUIDADOS = [
  "#EAF8F3",
  "#DDF5EE",
  "#B4E6D6",
  "#86D3BB",
  "#4DB896",
  "#1F8E6C",
  "#0B6B53",
  "#095E49",
  "#07493A",
  "#04302A",
] as const;

/** Tamanhos em px. MOD-01: corpo de 17 px nas telas e 18 px em Cuidados. */
export const TIPOGRAFIA = {
  corpo: 17,
  corpoCuidados: 18,
  secundario: 15,
  rotulo: 13,
  /** Título de seção (`xl`) e do estado vazio. */
  secao: 21,
  vazio: 22,
  /** Título da tela (h1): cresce com a largura entre os dois valores. */
  telaMin: 28,
  telaMax: 34,
} as const;

/** Alvos de toque do protótipo (Guia §2 pede 44 px ou mais). */
export const ALVOS = {
  botao: 52,
  itemMenu: 52,
  subitemMenu: 48,
  minimo: 44,
} as const;

const remPef = (px: number) => `calc(${px / 16}rem * var(--mantine-scale))`;

/**
 * Leitura ampliada de Cuidados (MOD-01): o ticket 11a aplica no `style` do
 * contêiner das telas de Cuidados. O texto padrão e os campos de tamanho `md` passam a 18 px só ali.
 */
export const varsLeituraCuidados = {
  "--mantine-font-size-md": remPef(TIPOGRAFIA.corpoCuidados),
} as const;
