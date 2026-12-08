/**
 * Navegação comum do mapa de fases (V2-PALCO 08).
 * Persistência por nível e sorteio de variantes ficam no 08A.
 */

export type FaseParaMapa = {
  numero: number;
  estado: string;
  liberada: boolean;
  melhorEstrelas?: number | null;
};

export type EstadoNoMapa = "concluida" | "atual" | "bloqueada";

export type DestinoAbertura =
  | { tipo: "fase"; numero: number }
  | { tipo: "mapa" };

export type NivelMapa = "facil" | "medio" | "dificil" | "expert";

export const NIVEIS_MAPA: readonly NivelMapa[] = ["facil", "medio", "dificil", "expert"];

const ROTULOS_NIVEL: Record<NivelMapa, string> = {
  facil: "Fácil",
  medio: "Médio",
  dificil: "Difícil",
  expert: "Expert",
};

/** Coordenadas do protótipo aprovado (Mapa-da-Trilha-das-Estrelas-v3), em % × px. */
const CAMINHO_PROTOTIPO: readonly { x: number; y: number }[] = [
  25, 45, 70, 65, 40, 22, 30, 57, 76, 61, 37, 23, 39, 65, 72,
].map((x, i) => ({ x, y: 990 - i * 65 }));

export function rotuloNivel(nivel: NivelMapa): string {
  return ROTULOS_NIVEL[nivel];
}

/** Catálogo: fase pendente direto; jogo completo abre o mapa interno. */
export function destinoAberturaDoJogo(
  fases: readonly FaseParaMapa[],
): DestinoAbertura {
  if (fases.length === 0) return { tipo: "mapa" };
  const pendente = fases.find((fase) => fase.estado !== "concluida");
  if (!pendente) return { tipo: "mapa" };
  return { tipo: "fase", numero: pendente.numero };
}

export function estadoNoMapa(
  fase: FaseParaMapa,
  numeroAtual: number | null,
): EstadoNoMapa {
  if (fase.estado === "concluida") return "concluida";
  if (numeroAtual != null && fase.numero === numeroAtual) return "atual";
  if (fase.liberada) return "atual";
  return "bloqueada";
}

export function mensagemBloqueio(numeroFase: number): string {
  if (numeroFase <= 1) return "Esta fase ainda está bloqueada.";
  return `Conclua a fase ${numeroFase - 1} para liberar.`;
}

/** Após concluir: Ver trilha sempre; Próxima só quando houver fase seguinte. */
export function acoesAposConcluirFase(opcoes: { temProxima: boolean }): {
  verTrilha: true;
  proximaFase: boolean;
} {
  return { verTrilha: true, proximaFase: opcoes.temProxima };
}

export function pontosDoCaminho(totalFases: number): { x: number; y: number }[] {
  if (totalFases <= 0) return [];
  return CAMINHO_PROTOTIPO.slice(0, Math.min(totalFases, CAMINHO_PROTOTIPO.length)).map(
    (ponto) => ({ ...ponto }),
  );
}
