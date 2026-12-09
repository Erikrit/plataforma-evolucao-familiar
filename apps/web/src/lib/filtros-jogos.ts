import { ROTULOS_CATEGORIA_DESENVOLVIMENTO } from "./rotulos-experiencia";

export const TODAS_CATEGORIAS_JOGOS = "todas";

/** Situação do jogo no catálogo (PALCO 08D); o parâmetro da URL continua `fases`. */
export type FiltroFasesJogos = "todas" | "concluidas" | "pendentes";

export function categoriaDosJogos(entrada: string | null) {
  return entrada && Object.hasOwn(ROTULOS_CATEGORIA_DESENVOLVIMENTO, entrada)
    ? entrada
    : TODAS_CATEGORIAS_JOGOS;
}

export function filtroFasesDosJogos(entrada: string | null): FiltroFasesJogos {
  if (entrada === "concluidas" || entrada === "pendentes") return entrada;
  return "todas";
}

const NIVEIS = new Set(["facil", "medio", "dificil", "expert"]);

export function nivelDosJogos(entrada: string | null): "facil" | "medio" | "dificil" | "expert" {
  return entrada && NIVEIS.has(entrada)
    ? (entrada as "facil" | "medio" | "dificil" | "expert")
    : "facil";
}

export function consultaCatalogoJogos(opcoes: {
  categoria?: string | null;
  fases?: string | null;
  nivel?: string | null;
}) {
  const parametros = new URLSearchParams();
  const categoria = categoriaDosJogos(opcoes.categoria ?? null);
  if (categoria !== TODAS_CATEGORIAS_JOGOS) {
    parametros.set("categoria", categoria);
  }
  const fases = filtroFasesDosJogos(opcoes.fases ?? null);
  if (fases !== "todas") {
    parametros.set("fases", fases);
  }
  const nivel = nivelDosJogos(opcoes.nivel ?? null);
  if (nivel !== "facil") {
    parametros.set("nivel", nivel);
  }
  const texto = parametros.toString();
  return texto ? `?${texto}` : "";
}
