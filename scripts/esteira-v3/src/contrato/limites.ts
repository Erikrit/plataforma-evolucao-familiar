/**
 * Limites defensivos provisórios da F1 (EST-F0-D13).
 * Não são normativos do contrato produtivo; excesso é rejeitado sem truncar.
 */
export const LIMITES_PROVISORIOS = Object.freeze({
  envelopeUtf8Bytes: 64 * 1024,
  respostaUtf8Bytes: 64 * 1024,
  idOuSlug: 128,
  caminhoRelativo: 512,
  textoLivre: 2048,
  lista: 32,
  shaGit: 40,
  sha256: 64,
});

export type LimitesProvisorios = typeof LIMITES_PROVISORIOS;
