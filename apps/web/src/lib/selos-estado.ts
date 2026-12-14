import type { TomSelo } from "@/lib/relato-dose";

/**
 * Ticket 15 (VIV-12/VIV-13): tom do selo de conta, convite e tipo da sugestão.
 * O texto do selo vem dos rótulos de sempre (`rotuloEstadoConta`,
 * `rotuloEstadoConvite` em `lib/api`); o tom só reforça, nunca é o único sinal.
 */
const TOM_CONTA: Record<string, TomSelo> = {
  conta_ativa: "sucesso",
  convite_expirado: "atencao",
};

export function tomEstadoConta(estado: string): TomSelo {
  return TOM_CONTA[estado] ?? "neutro";
}

const TOM_CONVITE: Record<string, TomSelo> = {
  ativado: "sucesso",
  expirado: "atencao",
};

export function tomEstadoConvite(estado: string): TomSelo {
  return TOM_CONVITE[estado] ?? "neutro";
}

const TOM_TIPO_SUGESTAO: Record<string, TomSelo> = {
  ideia: "sucesso",
  problema: "atencao",
};

export function tomTipoSugestao(tipo: string): TomSelo {
  return TOM_TIPO_SUGESTAO[tipo] ?? "neutro";
}
