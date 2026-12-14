/**
 * Contrato da cena do Jardim dos Cristais (V2-JOGOS-2D, tickets 03/03B; J2D-VIS).
 * Visual do protótipo aprovado: gemas com símbolo e gradiente; tabuleiro escuro com borda dourada.
 */
import type { ControladorCristais } from "./controlador-cristais";

export type CenaCristais = Readonly<{
  alvo: HTMLElement;
  controlador: ControladorCristais;
  aoRedimensionar?: (medida: { largura: number; altura: number }) => void;
}>;

export type RenderizadorCristais = Readonly<{
  destruir: () => void;
  /** Converte ponto do ponteiro (client) em célula da grade, ou null fora. */
  celulaNoPonto: (clientX: number, clientY: number) => readonly [number, number] | null;
}>;

export type MontarCenaCristais = (cena: CenaCristais) => Promise<RenderizadorCristais>;

/** Cor, símbolo e nome acessível de cada tipo (protótipo Jardim-dos-Cristais-v2.html). */
export type TipoCristal = Readonly<{
  simbolo: string;
  nome: string;
  brilho: number;
  gema: number;
}>;

export const TIPOS_CRISTAL: readonly TipoCristal[] = [
  { simbolo: "◆", nome: "ametista", brilho: 0xd98afa, gema: 0x5f358d },
  { simbolo: "⬢", nome: "esmeralda", brilho: 0x77dd97, gema: 0x126052 },
  { simbolo: "▲", nome: "rubi", brilho: 0xff8779, gema: 0xa02e49 },
  { simbolo: "✦", nome: "safira", brilho: 0x82e8ff, gema: 0x255d98 },
  { simbolo: "●", nome: "citrino", brilho: 0xffeab2, gema: 0xaf6a14 },
  { simbolo: "■", nome: "turmalina", brilho: 0xf4a0cf, gema: 0x984b79 },
];

export const CORES_CENA = {
  /** Fallback enquanto o webp carrega. */
  ceu: 0x171421,
  tabuleiro: 0x0b302e,
  bordaTabuleiro: 0xc19961,
  selecao: 0xfff3a6,
  dica: 0xfff4ad,
  combinacao: 0xffffff,
  foco: 0xc8b8ff,
} as const;

export function nomeDoTipo(tipo: number) {
  return TIPOS_CRISTAL[tipo]?.nome ?? `cristal ${tipo + 1}`;
}
