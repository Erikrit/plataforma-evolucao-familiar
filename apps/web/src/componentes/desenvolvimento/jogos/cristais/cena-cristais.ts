/**
 * Contrato da cena do Jardim dos Cristais (V2-JOGOS-2D, ticket 03; J2D-VIS).
 * Crepúsculo violeta; cristais por cor e forma distintas.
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

export type FormaCristal = "hexagono" | "losango" | "gota" | "triangulo" | "estrela" | "circulo";

/** Cor e nome acessível de cada tipo (forma distinta no desenho). */
export const TIPOS_CRISTAL: readonly { cor: number; nome: string; forma: FormaCristal }[] = [
  { cor: 0xe85d6a, nome: "rubi", forma: "hexagono" },
  { cor: 0x4f8fe8, nome: "safira", forma: "losango" },
  { cor: 0x3caf7a, nome: "esmeralda", forma: "gota" },
  { cor: 0xe8b84f, nome: "topázio", forma: "triangulo" },
  { cor: 0xa56be8, nome: "ametista", forma: "estrela" },
  { cor: 0xf0a0c0, nome: "quartzo", forma: "circulo" },
];

export const CORES_CENA = {
  ceu: 0x2a1848,
  ceuClaro: 0x4a2d6e,
  chao: 0x1a3a32,
  grade: 0x3d2a5c,
  selecao: 0xfff1a8,
  dica: 0x7dffb2,
  combinacao: 0xffffff,
} as const;

export function nomeDoTipo(tipo: number) {
  return TIPOS_CRISTAL[tipo]?.nome ?? `cristal ${tipo + 1}`;
}
