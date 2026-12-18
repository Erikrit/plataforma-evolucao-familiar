export type AcaoRoteamento =
  | "PARAR"
  | "DESENVOLVIMENTO"
  | "DIAGNOSTICO_LOCAL"
  | "VERIFICACAO_INDEPENDENTE"
  | "CONSELHO"
  | "VERIFICADO"
  | "CT_CURTO";

export type ResultadoRoteamento = {
  acao: AcaoRoteamento | string;
  motivo?: string;
  destino?: string;
  saida?: string;
  abreCt?: boolean;
  sessaoExtra?: boolean;
  mesmaCausa?: boolean;
  alteraCriterio?: boolean;
  revalidar?: boolean;
};

export type ModuloRoteamento = {
  LIMITES: Readonly<Record<string, unknown>>;
  rotearEvento: (e: unknown) => ResultadoRoteamento;
  classificarDuvida: (args: unknown) => ResultadoRoteamento & Record<string, unknown>;
  montarCtCurto: (e?: unknown) => unknown;
  temasDaFaixa: (ticket: string) => string[] | null;
  soGrafia: (antes: string, depois: string) => boolean;
  duvidaBemFormada: (d: unknown) => boolean;
  formatarPerguntaPresidente: (args: unknown) => unknown;
};

export type ModuloAntiLoop = {
  congelarConfig: (limites?: unknown) => unknown;
  assinaturaFalhas: (falhas: unknown) => string | null;
  detectarEnfraquecimento: (diff: unknown) => unknown;
  simularBloco: (eventos: unknown[], opts?: unknown) => Record<string, unknown>;
  causaDe: (ticket: string, falha: unknown) => string;
  normalizarMotivo: (motivo: unknown) => string;
  orcamentoDisponivel: (estado: unknown, ticket: string) => boolean;
};

export type ModuloFaixa = {
  lerFaixa: (texto: string) => unknown;
  normalizarTema: (t: string) => string;
  decisoesForaDaFaixa: (args: unknown) => unknown;
  linhasDecisoes: (texto: string) => string[];
};

export type ModuloFalhaHerdada = {
  elegivelHerdada: (args: unknown) => { ok: boolean; motivo?: string; checagens?: string[] };
};
