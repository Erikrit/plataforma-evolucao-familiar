/**
 * Áreas da pessoa na Família Viva (V2-EXPERIENCIA, ticket 14).
 * A autorização vem da API (`areas[].disponivel`); aqui só se traduz para a tela.
 */

export type AreaPessoa = "cuidados" | "desenvolvimento" | "historico" | "resumo";

/** Caminho da área, relativo a `/pessoas/{id}`, na ordem dos cartões. */
const CAMINHO_AREA: Record<AreaPessoa, string> = {
  cuidados: "/cuidados",
  desenvolvimento: "/desenvolvimento/biblioteca",
  historico: "/historico",
  resumo: "/resumo",
};

/** VIV-08: um cartão por área autorizada, na ordem fixa; o resto não aparece. */
export function areasAutorizadasPessoa(
  areas: { id: string; disponivel: boolean }[] | undefined,
): { area: AreaPessoa; caminho: string }[] {
  const autorizadas = new Set(
    (areas ?? []).filter((a) => a.disponivel).map((a) => a.id),
  );
  return (Object.keys(CAMINHO_AREA) as AreaPessoa[])
    .filter((area) => autorizadas.has(area))
    .map((area) => ({ area, caminho: CAMINHO_AREA[area] }));
}

const TIPOS_DESENVOLVIMENTO = new Set([
  "participacao",
  "correcao_participacao",
  "conclusao_fase_jogo",
  "resgate_recompensa",
]);

/**
 * VIV-09: área do marcador de um evento do Histórico. A API envia `dominio`;
 * o tipo só decide quando ele falta.
 */
export function areaDoEvento(evento: {
  tipo: string;
  dominio?: "cuidados" | "desenvolvimento";
}): "cuidados" | "desenvolvimento" {
  if (evento.dominio) return evento.dominio;
  return TIPOS_DESENVOLVIMENTO.has(evento.tipo) ? "desenvolvimento" : "cuidados";
}
