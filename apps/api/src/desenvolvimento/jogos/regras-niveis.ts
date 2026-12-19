/** Progressão por nível e sorteio de variantes (V2-PALCO 08A · REJ-01/02/03). */

export const NIVEIS_JOGO = ["facil", "medio", "dificil", "expert"] as const;
export type NivelJogo = (typeof NIVEIS_JOGO)[number];

export function ehNivelJogo(valor: unknown): valor is NivelJogo {
  return typeof valor === "string" && (NIVEIS_JOGO as readonly string[]).includes(valor);
}

/**
 * PIL-P03-09 (supersede REJ-02 A): cada nível tem trilha independente; todo nível com trilha completa
 * fica disponível desde o início, sem exigir o anterior. A sequência de fases segue dentro do nível.
 */
export function niveisLiberados(comConteudo: readonly NivelJogo[]): NivelJogo[] {
  return NIVEIS_JOGO.filter((nivel) => comConteudo.includes(nivel));
}

function trilhaCompleta(totalFases: number, concluidas: readonly number[]): boolean {
  const feitas = new Set(concluidas);
  return totalFases > 0 && [...Array(totalFases)].every((_, i) => feitas.has(i + 1));
}

/** Convite ao nível seguinte só ao concluir a trilha inteira do nível jogado (não é desbloqueio). */
export function proximoNivelAposTrilha(opcoes: {
  nivel: NivelJogo;
  totalFases: number;
  concluidasNoNivel: readonly number[];
  comConteudo: readonly NivelJogo[];
}): NivelJogo | null {
  if (!trilhaCompleta(opcoes.totalFases, opcoes.concluidasNoNivel)) return null;
  const candidato = NIVEIS_JOGO[NIVEIS_JOGO.indexOf(opcoes.nivel) + 1];
  return candidato && opcoes.comConteudo.includes(candidato) ? candidato : null;
}

/** Retomada: o nível aberto por último (campo de progresso existente); sem abertura, o primeiro disponível. */
export function nivelParaContinuar(opcoes: {
  comConteudo: readonly NivelJogo[];
  aberturas: readonly { nivel: string; ultimaAberturaEm: Date | null }[];
}): NivelJogo {
  const disponiveis = niveisLiberados(opcoes.comConteudo);
  let escolhido: { nivel: NivelJogo; em: number } | null = null;
  for (const item of opcoes.aberturas) {
    if (!item.ultimaAberturaEm || !ehNivelJogo(item.nivel) || !disponiveis.includes(item.nivel)) continue;
    const em = item.ultimaAberturaEm.getTime();
    if (!escolhido || em > escolhido.em) escolhido = { nivel: item.nivel, em };
  }
  return escolhido?.nivel ?? disponiveis[0] ?? "facil";
}

/** Níveis com configuração em todas as fases: trilha parcial não aparece nem abre. */
export function niveisComConteudoNasFases(
  fases: readonly { configuracao: unknown }[],
): NivelJogo[] {
  if (fases.length === 0) return [];
  return NIVEIS_JOGO.filter((nivel) =>
    fases.every((fase) => configDoNivel(fase.configuracao, nivel) != null),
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
