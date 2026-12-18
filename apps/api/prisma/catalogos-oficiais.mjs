/**
 * Composição única dos catálogos oficiais: o que a carga publica é o que a régua,
 * os checks e os smokes conferem (ticket 13 do DEV-CAT-M1-CONTEUDO).
 */
import { CATALOGO_BIBLIOTECA_E4 } from "./catalogo-biblioteca-e4.mjs";
import { CATALOGO_JOGOS_PILOTO_E5 } from "./catalogo-jogos-piloto-e5.mjs";
import { CATALOGO_JOGOS_EXPANSAO_E5 } from "./catalogo-jogos-expansao-e5.mjs";
import { CATALOGO_JOGOS_HISTORIAS_E5 } from "./catalogo-jogos-historias-e5.mjs";
import { CATALOGO_JOGOS_MARCO1_E5 } from "./catalogo-jogos-marco1-e5.mjs";
import { CATALOGO_JOGOS_MEMORIA_ESCOLHA_E5 } from "./catalogo-jogos-memoria-escolha-e5.mjs";
import { CATALOGO_JOGO_BARQUINHO_E5 } from "./catalogo-jogos-barquinho-e5.mjs";
import { CATALOGO_JOGOS_CORES_E5 } from "./catalogo-jogos-cores-e5.mjs";
import { CATALOGO_JOGOS_CONTAGEM_E5 } from "./catalogo-jogos-contagem-e5.mjs";
import { CATALOGO_JOGOS_CLASSIFICAR_E5 } from "./catalogo-jogos-classificar-e5.mjs";
import { CATALOGO_JOGOS_DIFERENCAS_E5 } from "./catalogo-jogos-diferencas-e5.mjs";
import { CATALOGO_JOGOS_TRACADO_E5 } from "./catalogo-jogos-tracado-e5.mjs";
import { CATALOGO_JOGO_ESTRELAS_V2 } from "./catalogo-jogos-estrelas-v2.mjs";
import { CATALOGO_JOGO_CRISTAIS_V2 } from "./catalogo-jogos-cristais-v2.mjs";

import { CATALOGO_JOGO_COBRINHA_V2 } from "./catalogo-jogos-cobrinha-v2.mjs";
import { CATALOGO_JOGO_ORQUESTRA_V2 } from "./catalogo-jogos-orquestra-v2.mjs";
import { CATALOGO_JOGO_FEIRA_V2 } from "./catalogo-jogos-feira-v2.mjs";
import { CATALOGO_JOGO_CANAIS_V2 } from "./catalogo-jogos-canais-v2.mjs";
import { CATALOGO_JOGO_QUEBRA_CABECA_V2 } from "./catalogo-jogos-quebra-cabeca-v2.mjs";
import { enriquecerCatalogoComNiveis } from "./niveis-catalogo.mjs";

export { CATALOGO_BIBLIOTECA_E4 };

/** Bruto editorial; a carga e os checks usam `CATALOGO_JOGOS_E5` com níveis. */
const CATALOGO_JOGOS_E5_BRUTO = [
  ...CATALOGO_JOGOS_PILOTO_E5,
  ...CATALOGO_JOGOS_EXPANSAO_E5,
  ...CATALOGO_JOGOS_HISTORIAS_E5,
  ...CATALOGO_JOGOS_MARCO1_E5,
  ...CATALOGO_JOGOS_MEMORIA_ESCOLHA_E5,
  ...CATALOGO_JOGO_BARQUINHO_E5,
  ...CATALOGO_JOGOS_CORES_E5,
  ...CATALOGO_JOGOS_CONTAGEM_E5,
  ...CATALOGO_JOGOS_CLASSIFICAR_E5,
  ...CATALOGO_JOGOS_DIFERENCAS_E5,
  ...CATALOGO_JOGOS_TRACADO_E5,
  // V2-JOGOS-2D: lote 2D ativado no ticket 07.
  ...CATALOGO_JOGO_ESTRELAS_V2,
  ...CATALOGO_JOGO_CRISTAIS_V2,
  ...CATALOGO_JOGO_COBRINHA_V2,
  ...CATALOGO_JOGO_ORQUESTRA_V2,
  ...CATALOGO_JOGO_FEIRA_V2,
  // PILOTO-01, ticket 13 (P04): Canais do Jardim, níveis próprios.
  ...CATALOGO_JOGO_CANAIS_V2,
  // PILOTO-01, ticket 14 (P04): Quebra-cabeça da Clareira, níveis próprios.
  ...CATALOGO_JOGO_QUEBRA_CABECA_V2,
];

/** V2-PALCO 08B: ativos ganham Médio/Difícil/Expert por deslocamento de fase. */
export const CATALOGO_JOGOS_E5 = enriquecerCatalogoComNiveis(CATALOGO_JOGOS_E5_BRUTO);

/**
 * Atividades Reais do Marco 1 (M03 §15): 60 ativas, igual a LIMITE_CATALOGO_ATIVO
 * (constantes-desenvolvimento.ts), e as 4 arquivadas pela D2.
 */
export const TOTAIS_ATIVIDADES = { ativas: 60, arquivadas: 4 };

/** Item de catálogo sem `ativo: false` é publicado ativo. */
export const estaAtivo = (item) => item.ativo !== false;
export const ativos = (lista) => lista.filter(estaAtivo);
