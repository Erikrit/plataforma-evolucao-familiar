/**
 * Texto do leitor de tela para uma opção da escolha (E5-ACE-10): com o nome oculto na tela, a
 * figura ainda é anunciada pelo nome, com a posição, como na memória. Conferido no check:e5.
 */
export function rotuloOpcaoEscolha(nome: string, indice: number, mostrarNomes: boolean): string {
  return mostrarNomes ? nome : `Figura ${indice + 1}: ${nome}`;
}
