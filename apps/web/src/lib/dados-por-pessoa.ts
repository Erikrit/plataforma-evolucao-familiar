/**
 * Dados de saúde presos à pessoa de quem foram carregados (PILOTO-01 11e,
 * PIL-P02-03). A tela só os mostra para essa pessoa: ao trocar de pessoa, a
 * lista da anterior some na mesma renderização, mesmo que a carga da nova falhe.
 */
export type DadosDaPessoa<T> = { pessoaId: string; dados: T } | null;

/** Os dados, se forem da pessoa pedida; senão `null` (nada carregado para ela). */
export function dadosDaPessoa<T>(estado: DadosDaPessoa<T>, pessoaId: string): T | null {
  return estado !== null && estado.pessoaId === pessoaId ? estado.dados : null;
}

/**
 * Guarda a resposta só se ela é da pessoa que está na tela; a resposta atrasada
 * de outra pessoa é descartada e o estado fica como estava.
 */
export function receberDadosDaPessoa<T>(
  estado: DadosDaPessoa<T>,
  pessoaNaTela: string,
  pessoaDaResposta: string,
  dados: T,
): DadosDaPessoa<T> {
  return pessoaDaResposta === pessoaNaTela ? { pessoaId: pessoaDaResposta, dados } : estado;
}
