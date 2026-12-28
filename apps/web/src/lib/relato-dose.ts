export type SituacaoRelatada = "tomou_conforme_informacao" | "informou_nao_tomou";

const SITUACOES: SituacaoRelatada[] = [
  "tomou_conforme_informacao",
  "informou_nao_tomou",
];

export type OpcoesRelatoDose =
  | { acao: "registrar"; situacoes: SituacaoRelatada[] }
  | { acao: "corrigir"; registroId: string; situacoes: SituacaoRelatada[] };

/**
 * CUI-F03 / fluxo 3: sem registro, oferece as duas situações e registra;
 * com registro ativo, oferece só a outra situação e corrige (PATCH), preservando o anterior.
 */
export function opcoesRelatoDose(cartao: {
  situacao: string;
  registroId: string | null;
}): OpcoesRelatoDose {
  if (!cartao.registroId) return { acao: "registrar", situacoes: SITUACOES };
  const outras = SITUACOES.filter((s) => s !== cartao.situacao);
  return { acao: "corrigir", registroId: cartao.registroId, situacoes: outras };
}

export function rotuloOpcaoRelato(situacao: SituacaoRelatada) {
  return situacao === "tomou_conforme_informacao"
    ? "Informou que tomou"
    : "Informou que não tomou";
}

/** `informacao`: aviso sem urgência (ex.: "A confirmar"), PILOTO-01 ticket 10. */
export type TomSelo = "sucesso" | "atencao" | "neutro" | "informacao";

/** O horário "HH:MM" de hoje já chegou? Horário ilegível conta como chegado. */
export function horarioChegou(horario: string, agora: Date): boolean {
  const m = horario.match(/^(\d{2}):(\d{2})$/);
  if (!m) return true;
  return agora.getHours() * 60 + agora.getMinutes() >= Number(m[1]) * 60 + Number(m[2]);
}

/** Ícone que acompanha o texto do selo da dose (traços em `familia-viva.tsx`). */
export type IconeSituacaoDose = "check" | "traco" | "vazio" | "relogio";

/**
 * Ticket 12 (VIV-02): situação da dose em selo com texto; o tom e o ícone só reforçam.
 * Ticket 16 (H4): com `horario` e `agora`, a dose de hoje sem relato fica
 * "A confirmar" até o horário chegar. Sem eles (ex.: dias passados), "Sem confirmação".
 * PILOTO-01 11a (protótipo 09 v1): relato de que não tomou é neutro, não alerta (Guia §5.9).
 */
export function seloSituacaoDose(
  situacao: string,
  horario?: string,
  agora?: Date,
): { tom: TomSelo; rotulo: string; icone: IconeSituacaoDose } {
  if (situacao === "tomou_conforme_informacao") {
    return { tom: "sucesso", rotulo: "Tomou conforme o relato", icone: "check" };
  }
  if (situacao === "informou_nao_tomou") {
    return { tom: "neutro", rotulo: "Informou que não tomou", icone: "traco" };
  }
  if (horario && agora && !horarioChegou(horario, agora)) {
    return { tom: "informacao", rotulo: "A confirmar", icone: "relogio" };
  }
  return { tom: "neutro", rotulo: "Sem confirmação", icone: "vazio" };
}
