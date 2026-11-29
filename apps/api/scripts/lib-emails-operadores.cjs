/**
 * Lista de operadores da plataforma (ADR-019 / M01 §17.3).
 * Fonte única usada pela API (via require) e pelos testes.
 */
function parsearEmailsOperadores(bruto) {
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

function ehEmailOperador(email, brutoLista) {
  if (email == null) return false;
  const normalizado = String(email).trim().toLowerCase();
  if (!normalizado) return false;
  return parsearEmailsOperadores(brutoLista).includes(normalizado);
}

module.exports = {
  parsearEmailsOperadores,
  ehEmailOperador,
};
