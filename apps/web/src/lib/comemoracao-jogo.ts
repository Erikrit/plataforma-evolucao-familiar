/**
 * Regras visuais das comemorações e do cartão Continuar (V2, JOG-V2-01/03/04/05).
 * Só decidem o que mostrar: saldo, estrelas e progresso continuam no servidor (JOG-V2-07).
 */
type FaseComTrilha = { numero: number; trilha: string; estado: string };

export type TipoComemoracao = "fase" | "trilha";

/** Fases da mesma trilha da fase indicada, na ordem recebida. */
export function fasesDaTrilhaDe<T extends FaseComTrilha>(fases: readonly T[], numero: number): T[] {
  const atual = fases.find((fase) => fase.numero === numero);
  return atual ? fases.filter((fase) => fase.trilha === atual.trilha) : [];
}

/** Trilha concluída quando, com esta fase, todas as fases da trilha estão concluídas (E5-ACE-13). */
export function tipoComemoracao(fases: readonly FaseComTrilha[], numero: number): TipoComemoracao {
  const trilha = fasesDaTrilhaDe(fases, numero);
  const completa =
    trilha.length > 0 &&
    trilha.every((fase) => fase.numero === numero || fase.estado === "concluida");
  return completa ? "trilha" : "fase";
}

export type MarcadorFase = { numero: number; estado: string; atual: boolean };

/**
 * Jogo em andamento para o cartão Continuar: o primeiro, na ordem do catálogo,
 * que já foi começado e ainda tem fase pendente.
 * atalho: a API não informa a última partida jogada; se precisar do "mais recente", expor a data no catálogo.
 */
export function jogoParaContinuar<J extends { fases: readonly FaseComTrilha[] }>(
  jogos: readonly J[],
): { jogo: J; faseNumero: number; marcadores: MarcadorFase[] } | null {
  for (const jogo of jogos) {
    const comecado = jogo.fases.some((fase) => fase.estado !== "nao_explorada");
    const pendente = jogo.fases.find((fase) => fase.estado !== "concluida");
    if (!comecado || !pendente) continue;
    return {
      jogo,
      faseNumero: pendente.numero,
      marcadores: fasesDaTrilhaDe(jogo.fases, pendente.numero).map((fase) => ({
        numero: fase.numero,
        estado: fase.estado,
        atual: fase.numero === pendente.numero,
      })),
    };
  }
  return null;
}

type Armazenamento = Pick<Storage, "getItem" | "setItem">;

const CHAVE_SOM = "pef.jogos.som";

/** Som das comemorações: ligado por padrão; a escolha fica no aparelho. */
export function lerSomLigado(armazenamento: Armazenamento | null | undefined): boolean {
  try {
    return armazenamento?.getItem(CHAVE_SOM) !== "desligado";
  } catch {
    return true;
  }
}

export function gravarSomLigado(armazenamento: Armazenamento | null | undefined, ligado: boolean) {
  try {
    armazenamento?.setItem(CHAVE_SOM, ligado ? "ligado" : "desligado");
  } catch {
    // Sem armazenamento (modo privado, cota): a escolha vale só nesta tela.
  }
}
