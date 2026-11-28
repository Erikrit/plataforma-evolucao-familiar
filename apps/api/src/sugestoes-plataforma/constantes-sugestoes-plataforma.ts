export const TIPOS_SUGESTAO_PLATAFORMA = ["ideia", "problema", "outro"] as const;
export type TipoSugestaoPlataforma = (typeof TIPOS_SUGESTAO_PLATAFORMA)[number];

export const TEXTO_MIN = 10;
export const TEXTO_MAX = 1000;
export const LIMITE_SUGESTOES_POR_DIA = 10;

export const MENSAGEM_TIPO_INVALIDO =
  "Escolha o tipo: Ideia, Problema ou Outro.";
export const MENSAGEM_TEXTO_INVALIDO =
  "Escreva entre 10 e 1.000 caracteres.";
export const MENSAGEM_TELA_ORIGEM_INVALIDA =
  "Tela de origem inválida.";
export const MENSAGEM_VERSAO_OBRIGATORIA =
  "Informe a versão do aplicativo.";
export const MENSAGEM_CHAVE_OBRIGATORIA =
  "Chave de envio obrigatória.";
export const MENSAGEM_LIMITE_DIA =
  "Você já enviou 10 sugestões hoje. Tente novamente amanhã.";
export const CODIGO_LIMITE_SUGESTOES_DIA = "LIMITE_SUGESTOES_DIA";
