/**
 * Singular e plural dos textos que a API monta para as telas (Guia de Experiência §5).
 * Espelho de apps/web/src/lib/plural.ts; o teste do web confere que as duas são iguais.
 */
/** Palavra no singular só para 1 (ou -1); 0, 2 e mais vão para o plural. */
export function palavraPlural(n: number, singular: string, plural: string): string {
  return Math.abs(n) === 1 ? singular : plural;
}

/** Quantidade com a palavra concordando: `plural(1, "estrela", "estrelas")` → "1 estrela". */
export function plural(n: number, singular: string, varios: string): string {
  return `${n} ${palavraPlural(n, singular, varios)}`;
}
