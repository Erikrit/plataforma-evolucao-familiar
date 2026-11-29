/**
 * Direções de quem anda numa grade (Labirinto e Caminho de cores): seta do teclado, nome para o
 * leitor de tela, ícone do botão e deslocamento.
 */
import type { PosicaoLabirinto } from "@/lib/api";

export const DIRECOES_GRADE = [
  { id: "cima", tecla: "ArrowUp", nome: "cima", icone: "↑", linha: -1, coluna: 0 },
  { id: "esquerda", tecla: "ArrowLeft", nome: "a esquerda", icone: "←", linha: 0, coluna: -1 },
  { id: "baixo", tecla: "ArrowDown", nome: "baixo", icone: "↓", linha: 1, coluna: 0 },
  { id: "direita", tecla: "ArrowRight", nome: "a direita", icone: "→", linha: 0, coluna: 1 },
] as const;
export type DirecaoGrade = (typeof DIRECOES_GRADE)[number];

export function andar(posicao: Readonly<PosicaoLabirinto>, direcao: DirecaoGrade): PosicaoLabirinto {
  return { linha: posicao.linha + direcao.linha, coluna: posicao.coluna + direcao.coluna };
}
