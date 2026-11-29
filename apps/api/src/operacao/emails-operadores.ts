/**
 * Espelha `scripts/lib-emails-operadores.cjs` (ADR-019).
 * Testes do parse: `npm run test:emails-operadores -w @pef/api`.
 */
export function parsearEmailsOperadores(
  bruto: string | null | undefined = process.env.PEF_OPERADORES_EMAILS,
): string[] {
  if (bruto == null) return [];
  const texto = String(bruto).trim();
  if (!texto) return [];
  return [
    ...new Set(
      texto
        .split(",")
        .map((parte) => parte.trim().toLowerCase())
        .filter(Boolean),
    ),
  ];
}

export function ehEmailOperador(
  email: string | null | undefined,
  brutoLista: string | null | undefined = process.env.PEF_OPERADORES_EMAILS,
): boolean {
  if (email == null) return false;
  const normalizado = String(email).trim().toLowerCase();
  if (!normalizado) return false;
  return parsearEmailsOperadores(brutoLista).includes(normalizado);
}
