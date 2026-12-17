/**
 * Regras puras do Labirinto e da Entrega no jardim (PILOTO-01, ticket 06; PIL-P03-07/08).
 * Cada passo parte do estado anterior: toques e teclas em sequência rápida não se perdem, a sebe
 * e a borda não deixam passar e a conclusão acontece uma vez. A dica é gradual: o 1º pedido diz
 * para que lado fica o alvo, sem o caminho; do 2º em diante, aponta o próximo passo.
 */
import type { ConteudoLabirinto, PosicaoLabirinto } from "@/lib/api";
import { andar, DIRECOES_GRADE, type DirecaoGrade } from "./direcoes-grade";

export type EstadoLabirinto = Readonly<{
  posicao: PosicaoLabirinto;
  coletados: readonly string[];
  concluiu: boolean;
}>;

/** parede: sebe ou borda; cedo: chegou ao final com entrega pendente; ignorado: já concluiu. */
export type EventoLabirinto = "parede" | "andou" | "entregou" | "cedo" | "concluiu" | "ignorado";

export function chavePosicao(posicao: PosicaoLabirinto) {
  return `${posicao.linha}/${posicao.coluna}`;
}

function mesmaPosicao(a: PosicaoLabirinto, b: PosicaoLabirinto) {
  return a.linha === b.linha && a.coluna === b.coluna;
}

export function podeAndar(mapa: readonly string[], posicao: PosicaoLabirinto) {
  const celula = mapa[posicao.linha]?.[posicao.coluna];
  return Boolean(celula && celula !== "#");
}

export function estadoInicialLabirinto(conteudo: ConteudoLabirinto): EstadoLabirinto {
  return { posicao: conteudo.inicio, coletados: [], concluiu: false };
}

export function entregasPendentes(conteudo: ConteudoLabirinto, estado: EstadoLabirinto) {
  return (conteudo.pontos ?? []).filter((ponto) => !estado.coletados.includes(chavePosicao(ponto)));
}

export function passoLabirinto(
  conteudo: ConteudoLabirinto,
  estado: EstadoLabirinto,
  direcaoId: DirecaoGrade["id"],
): { estado: EstadoLabirinto; evento: EventoLabirinto } {
  if (estado.concluiu) return { estado, evento: "ignorado" };
  const direcao = DIRECOES_GRADE.find((item) => item.id === direcaoId)!;
  const destino = andar(estado.posicao, direcao);
  if (!podeAndar(conteudo.mapa, destino)) return { estado, evento: "parede" };
  const chave = chavePosicao(destino);
  const entregou =
    (conteudo.pontos ?? []).some((ponto) => mesmaPosicao(ponto, destino)) && !estado.coletados.includes(chave);
  const coletados = entregou ? [...estado.coletados, chave] : estado.coletados;
  const proximo = { posicao: destino, coletados, concluiu: false };
  if (mesmaPosicao(destino, conteudo.chegada)) {
    if (entregasPendentes(conteudo, proximo).length > 0) return { estado: proximo, evento: "cedo" };
    return { estado: { ...proximo, concluiu: true }, evento: "concluiu" };
  }
  return { estado: proximo, evento: entregou ? "entregou" : "andou" };
}

/** Primeira direção do menor caminho entre sebes (busca em largura). */
function primeiroPasso(conteudo: ConteudoLabirinto, origem: PosicaoLabirinto, alvo: PosicaoLabirinto) {
  const fila: { posicao: PosicaoLabirinto; primeira?: DirecaoGrade }[] = [{ posicao: origem }];
  const visitadas = new Set([chavePosicao(origem)]);
  for (let i = 0; i < fila.length; i += 1) {
    const { posicao, primeira } = fila[i];
    if (mesmaPosicao(posicao, alvo)) return primeira;
    for (const direcao of DIRECOES_GRADE) {
      const proxima = andar(posicao, direcao);
      const chave = chavePosicao(proxima);
      if (!podeAndar(conteudo.mapa, proxima) || visitadas.has(chave)) continue;
      visitadas.add(chave);
      fila.push({ posicao: proxima, primeira: primeira ?? direcao });
    }
  }
}

/** "abaixo e à direita", "acima"...: para que lado o alvo fica, sem dizer por onde ir. */
function ladoDoAlvo(de: PosicaoLabirinto, alvo: PosicaoLabirinto) {
  const vertical = alvo.linha < de.linha ? "acima" : alvo.linha > de.linha ? "abaixo" : "";
  const horizontal = alvo.coluna < de.coluna ? "à esquerda" : alvo.coluna > de.coluna ? "à direita" : "";
  return [vertical, horizontal].filter(Boolean).join(" e ");
}

export function dicaLabirinto(
  conteudo: ConteudoLabirinto,
  estado: EstadoLabirinto,
  nivel: number,
): { texto: string; direcao: DirecaoGrade["id"] | null } | null {
  if (estado.concluiu) return null;
  const comEntregas = (conteudo.pontos ?? []).length > 0;
  const pendente = entregasPendentes(conteudo, estado)[0];
  const alvo = pendente ?? conteudo.chegada;
  const passo = primeiroPasso(conteudo, estado.posicao, alvo);
  if (!passo) return null;
  const nomeAlvo = pendente ? "a próxima entrega" : comEntregas ? "a caixa postal" : "o portão";
  if (nivel <= 1) {
    const frase = `${nomeAlvo[0].toUpperCase()}${nomeAlvo.slice(1)} fica ${ladoDoAlvo(estado.posicao, alvo)}.`;
    return { texto: `${frase} Procure uma passagem entre as sebes.`, direcao: null };
  }
  return { texto: `Vá para ${passo.nome} até ${nomeAlvo}.`, direcao: passo.id };
}
