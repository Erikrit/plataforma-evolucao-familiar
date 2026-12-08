/** Progressão por nível e sorteio de variantes (V2-PALCO 08A · REJ-01/02/03). */

export const NIVEIS_JOGO = ["facil", "medio", "dificil", "expert"] as const;
export type NivelJogo = (typeof NIVEIS_JOGO)[number];

export function ehNivelJogo(valor: unknown): valor is NivelJogo {
  return typeof valor === "string" && (NIVEIS_JOGO as readonly string[]).includes(valor);
}

/** REJ-02 A: começa em Fácil; concluir todas as fases libera o próximo com conteúdo. */
export function niveisLiberados(opcoes: {
  totalFases: number;
  concluidasPorNivel: Partial<Record<NivelJogo, readonly number[]>>;
  comConteudo: readonly NivelJogo[];
}): NivelJogo[] {
  const liberados: NivelJogo[] = [];
  for (const nivel of NIVEIS_JOGO) {
    if (!opcoes.comConteudo.includes(nivel)) break;
    if (liberados.length === 0) {
      liberados.push(nivel);
      continue;
    }
    const anterior = liberados[liberados.length - 1]!;
    const feitas = new Set(opcoes.concluidasPorNivel[anterior] ?? []);
    const completo =
      opcoes.totalFases > 0
      && [...Array(opcoes.totalFases)].every((_, i) => feitas.has(i + 1));
    if (!completo) break;
    liberados.push(nivel);
  }
  return liberados;
}

export function proximoNivelLiberavel(
  nivelAtual: NivelJogo,
  liberados: readonly NivelJogo[],
  comConteudo: readonly NivelJogo[],
): NivelJogo | null {
  const indice = NIVEIS_JOGO.indexOf(nivelAtual);
  if (indice < 0 || indice >= NIVEIS_JOGO.length - 1) return null;
  const candidato = NIVEIS_JOGO[indice + 1]!;
  if (!comConteudo.includes(candidato)) return null;
  if (!liberados.includes(candidato)) return null;
  return candidato;
}

/** Nível com pendência entre os liberados; se todos completos, o mais alto liberado. */
export function nivelParaContinuar(opcoes: {
  liberados: readonly NivelJogo[];
  totalFases: number;
  concluidasPorNivel: Partial<Record<NivelJogo, readonly number[]>>;
}): NivelJogo {
  const liberados = opcoes.liberados.length > 0 ? opcoes.liberados : (["facil"] as const);
  for (const nivel of liberados) {
    const feitas = new Set(opcoes.concluidasPorNivel[nivel] ?? []);
    const completo =
      opcoes.totalFases > 0
      && [...Array(opcoes.totalFases)].every((_, i) => feitas.has(i + 1));
    if (!completo) return nivel;
  }
  return liberados[liberados.length - 1]!;
}

export function niveisComConteudoNasFases(
  fases: readonly { configuracao: unknown }[],
): NivelJogo[] {
  return NIVEIS_JOGO.filter((nivel) =>
    fases.some((fase) => configDoNivel(fase.configuracao, nivel) != null),
  );
}

/**
 * REJ-01 B: com mais de uma variante, evita o índice imediatamente anterior.
 * Uma só variante, ou sem histórico, sorteia livremente.
 */
export function escolherIndiceVariante(
  total: number,
  indiceAnterior: number | null | undefined,
  sortear: (limite: number) => number,
): number {
  if (!Number.isInteger(total) || total < 1) {
    throw new RangeError("É preciso ao menos uma variante.");
  }
  if (total === 1) return 0;
  if (
    indiceAnterior == null
    || !Number.isInteger(indiceAnterior)
    || indiceAnterior < 0
    || indiceAnterior >= total
  ) {
    return sortear(total);
  }
  const escolhido = sortear(total - 1);
  return escolhido >= indiceAnterior ? escolhido + 1 : escolhido;
}

/** Primeiro `sortear(n)` escolhe a variante sem repetir; os demais ficam livres (embaralho). */
export function criarSorteioSemRepetir(
  indiceAnterior: number | null | undefined,
  sortear: (limite: number) => number,
) {
  let primeiro = true;
  let indiceVariante: number | null = null;
  return {
    sortear(limite: number) {
      if (primeiro) {
        primeiro = false;
        indiceVariante = escolherIndiceVariante(limite, indiceAnterior, sortear);
        return indiceVariante;
      }
      return sortear(limite);
    },
    indiceVariante() {
      return indiceVariante;
    },
  };
}

/**
 * Configuração editorial do nível.
 * Legado `{ cenarios }` (sem chave `niveis`) = só Fácil.
 * Com `niveis`, cada chave é um nível; Fácil também pode ficar na raiz
 * (`{ cenarios, niveis: { medio: … } }`) para não quebrar a régua.
 */
export function configDoNivel(configuracao: unknown, nivel: NivelJogo): unknown {
  if (configuracao == null || typeof configuracao !== "object" || Array.isArray(configuracao)) {
    return configuracao;
  }
  const bruto = configuracao as { niveis?: unknown } & Record<string, unknown>;
  const niveis = bruto.niveis;
  if (niveis != null && typeof niveis === "object" && !Array.isArray(niveis)) {
    const nomeado = (niveis as Record<string, unknown>)[nivel];
    if (nomeado !== undefined) return nomeado;
  }
  if (nivel !== "facil") return null;
  const { niveis: _niveis, ...raiz } = bruto;
  return Object.keys(raiz).length > 0 ? raiz : null;
}

export function niveisComConteudo(configuracao: unknown): NivelJogo[] {
  return NIVEIS_JOGO.filter((nivel) => configDoNivel(configuracao, nivel) != null);
}
