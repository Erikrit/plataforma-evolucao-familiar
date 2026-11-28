/** Mapa fechado de rótulos de tela de origem (M01 §17.2 / LAN-SUG-03). */
export const TELAS_ORIGEM = [
  "Início",
  "Cuidados · Rotina",
  "Cuidados · Medicamentos",
  "Cuidados · Consultas e exames",
  "Desenvolvimento · Biblioteca",
  "Desenvolvimento · Jogos",
  "Desenvolvimento · Recompensas",
  "Desenvolvimento · Cadastros",
  "Histórico",
  "Resumo",
  "Gestão da família",
  "Como funciona",
  "Enviar sugestão",
  "Configurações",
  "Outra tela",
] as const;

export type TelaOrigem = (typeof TELAS_ORIGEM)[number];

const CONJUNTO = new Set<string>(TELAS_ORIGEM);

export function ehTelaOrigemValida(valor: string): valor is TelaOrigem {
  return CONJUNTO.has(valor);
}
