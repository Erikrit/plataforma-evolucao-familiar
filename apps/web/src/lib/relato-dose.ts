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
