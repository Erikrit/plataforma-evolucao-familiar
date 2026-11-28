/**
 * Faixas etárias (D1, 2026-11-26), na ordem de exibição: as mesmas das trilhas dos jogos e da
 * segurança da ficha das Atividades Reais. Espelham FAIXAS_ETARIAS do servidor
 * (constantes-desenvolvimento.ts), no mesmo formato; o check:e4 confere que são iguais.
 */
export const FAIXAS_ETARIAS = [
  { id: "pequenos", nome: "Pequenos", min: 5, max: 6 },
  { id: "medios", nome: "Médios", min: 7, max: 9 },
  { id: "grandes", nome: "Grandes", min: 10, max: 12 },
] as const;

export type FaixaEtaria = (typeof FAIXAS_ETARIAS)[number]["id"];

export function nomeDaFaixa(id: FaixaEtaria): string {
  return FAIXAS_ETARIAS.find((faixa) => faixa.id === id)!.nome;
}
