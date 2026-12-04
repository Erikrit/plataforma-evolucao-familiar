/**
 * Cor por pessoa — Guia de Experiência §2 (Família Viva).
 * Escolhida a partir do identificador, sempre a mesma para a mesma pessoa;
 * sem coluna no banco e sem configuração.
 */
export type CorPessoa = {
  nome: "rosa" | "sol" | "ceu" | "menta" | "uva" | "laranja";
  /** Fundo da faixa do cartão e do topo das telas da pessoa. */
  faixa: string;
  /** Texto sobre a faixa (≥ 4,5:1). */
  textoFaixa: string;
  /** Inicial do avatar sobre fundo branco (≥ 4,5:1). */
  tinta: string;
};

export const PALETA_PESSOAS: readonly CorPessoa[] = [
  { nome: "rosa", faixa: "#D6336C", textoFaixa: "#FFFFFF", tinta: "#C2185B" },
  { nome: "sol", faixa: "#FFB627", textoFaixa: "#3B2600", tinta: "#9A5B00" },
  { nome: "ceu", faixa: "#1F6FD1", textoFaixa: "#FFFFFF", tinta: "#1F5FA8" },
  { nome: "menta", faixa: "#0B7F62", textoFaixa: "#FFFFFF", tinta: "#0B6B53" },
  { nome: "uva", faixa: "#7445E0", textoFaixa: "#FFFFFF", tinta: "#6236C9" },
  { nome: "laranja", faixa: "#C2540A", textoFaixa: "#FFFFFF", tinta: "#A6460A" },
];

/** Hash FNV-1a de 32 bits: estável entre navegadores e servidor. */
function hash(texto: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < texto.length; i += 1) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function corDaPessoa(pessoaId: string): CorPessoa {
  return PALETA_PESSOAS[hash(pessoaId) % PALETA_PESSOAS.length];
}
