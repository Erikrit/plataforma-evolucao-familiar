/**
 * Início modernizado (PILOTO-01 ticket 11, protótipo 09 v1 aceito).
 * Só traduz para a tela o que a API já envia: nenhuma regra nem dado novo.
 */
import type { AreasAutorizadasCartao, DestaqueInicio } from "@/lib/api";

export type AcaoCartaoInicio = {
  area: "cuidados" | "desenvolvimento" | "historico" | null;
  /** Relativo a `/pessoas/{id}`. */
  caminho: string;
  rotulo: string;
};

const ACOES_AREA = [
  { area: "cuidados", caminho: "/cuidados", rotulo: "Rotina de hoje" },
  { area: "desenvolvimento", caminho: "/desenvolvimento/biblioteca", rotulo: "Biblioteca" },
] as const;

/**
 * Um botão por área operacional autorizada (protótipo: "cada área do cartão vira
 * um botão real"). Sem nenhuma, o destino único que a V2 já usava.
 */
export function acoesCartaoInicio(areas: AreasAutorizadasCartao | undefined): AcaoCartaoInicio[] {
  const acoes = ACOES_AREA.filter((a) => areas?.[a.area]).map((a) => ({ ...a }));
  if (acoes.length > 0) return acoes;
  if (areas?.historico) {
    return [{ area: "historico", caminho: "/historico", rotulo: "Abrir histórico" }];
  }
  return [{ area: null, caminho: "", rotulo: "Abrir ficha" }];
}

const MS_DIA = 864e5;

function diasEntre(de: Date, ate: Date): number {
  const inicio = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  return Math.round((inicio(ate) - inicio(de)) / MS_DIA);
}

const doisDigitos = (n: number) => String(n).padStart(2, "0");

/** "hoje, 16:30", "amanhã, 9:05", "21/12, 14:00"; experiência recente só com o dia. */
export function quandoDestaque(
  tipo: DestaqueInicio["tipo"],
  quandoIso: string,
  agora: Date,
): string {
  const quando = new Date(quandoIso);
  if (Number.isNaN(quando.getTime())) return "";
  const diferenca = diasEntre(agora, quando);
  const dia =
    diferenca === 0
      ? "hoje"
      : diferenca === 1
        ? "amanhã"
        : diferenca === -1
          ? "ontem"
          : `${doisDigitos(quando.getDate())}/${doisDigitos(quando.getMonth() + 1)}`;
  if (tipo === "experiencia_recente") return dia;
  return `${dia}, ${quando.getHours()}:${doisDigitos(quando.getMinutes())}`;
}

/** Data do topo do Início: "Quinta-feira, 17 de dezembro". */
export function dataDeHoje(agora: Date): string {
  const texto = agora.toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export type EstadoInicio = "carregando" | "erro" | "vazio" | "conteudo";

/**
 * O que a área principal do Início mostra (11d, PIL-P02-04). "Nenhuma pessoa" só
 * depois da resposta do Início; falha sem dados mostra só o erro, não um vazio falso.
 */
export function estadoInicio(e: {
  inicioCarregado: boolean;
  erro: string | null;
  pessoas: number;
  contextos: number;
}): EstadoInicio {
  if (e.pessoas > 0 || e.contextos > 0) return "conteudo";
  if (e.erro) return "erro";
  return e.inicioCarregado ? "vazio" : "carregando";
}
