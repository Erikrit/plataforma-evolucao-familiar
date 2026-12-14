/**
 * Navegação comum do mapa de fases (V2-PALCO 08 / 08A).
 * Persistência e sorteio no servidor; aqui só a leitura do mapa e das ações.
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

/** REJ-02 A: Fácil primeiro; concluir todas as fases do nível libera o próximo com conteúdo. */
export function niveisLiberados(opcoes: {
  totalFases: number;
  concluidasPorNivel: Partial<Record<NivelMapa, readonly number[]>>;
  comConteudo: readonly NivelMapa[];
}): NivelMapa[] {
  const liberados: NivelMapa[] = [];
  for (const nivel of NIVEIS_MAPA) {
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

/** Nível com pendência entre os liberados; se todos completos, o mais alto liberado. */
export function nivelParaContinuar(opcoes: {
  liberados: readonly NivelMapa[];
  totalFases: number;
  concluidasPorNivel: Partial<Record<NivelMapa, readonly number[]>>;
}): NivelMapa {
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

/**
 * Após concluir: Ver trilha sempre; Próxima fase ou Jogar no próximo nível (REJ-02).
 */
export function acoesAposConcluirFase(opcoes: {
  temProxima: boolean;
  proximoNivel?: NivelMapa | null;
}): {
  verTrilha: true;
  proximaFase: boolean;
  jogarNoProximoNivel: NivelMapa | null;
} {
  return {
    verTrilha: true,
    proximaFase: opcoes.temProxima,
    jogarNoProximoNivel: opcoes.temProxima ? null : (opcoes.proximoNivel ?? null),
  };
}

export function pontosDoCaminho(totalFases: number): { x: number; y: number }[] {
  if (totalFases <= 0) return [];
  return CAMINHO_PROTOTIPO.slice(0, Math.min(totalFases, CAMINHO_PROTOTIPO.length)).map(
    (ponto) => ({ ...ponto }),
  );
}
