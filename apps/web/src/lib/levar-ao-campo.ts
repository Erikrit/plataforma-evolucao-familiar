/**
 * Ticket 16 (R3, C3): leva a tela até o formulário recém-aberto e põe o foco
 * no primeiro campo. Com movimento reduzido, a rolagem é imediata.
 */
export function levarAoCampo(id: string) {
  const campo = document.getElementById(id);
  if (!campo) return;
  const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  campo.scrollIntoView({ block: "center", behavior: reduzir ? "auto" : "smooth" });
  campo.focus({ preventScroll: true });
}
