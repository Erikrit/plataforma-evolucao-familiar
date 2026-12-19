/**
 * Quebra-cabeça da Clareira — fase do protótipo aprovado em 08/12/2026
 * (referencias-aprovadas/Quebra-Cabeca-da-Clareira-8-Pecas.html), idêntica: coelho, pássaro, morango e
 * pera, cortes verticais, silhuetas e ordem da bandeja originais. Referência da mecânica e da arte; fora da
 * trilha desde a reexecução do ticket 14 (mede 0 encaixe errado plausível: o desafio trivial reprovado em 18/12).
 * Peça = 2 × figura + lado (0 = metade esquerda, 1 = direita).
 */
export const PROTOTIPO_QUEBRA_CABECA = {
  figuras: [
    { figura: "coelho", alvo: [117, 230], corte: "v" },
    { figura: "passaro", alvo: [347, 126], corte: "v" },
    { figura: "morango", alvo: [376, 277], corte: "v" },
    { figura: "pera", alvo: [224, 143], corte: "v" },
  ],
  ordem: [3, 4, 1, 6, 7, 0, 5, 2],
};
