/**
 * Canais do Jardim — partida (PILOTO-01, ticket 13). Estado de uma tentativa sobre o motor puro:
 * montar (girar canos, abrir e fechar comportas), soltar a água, ver o resultado e pedir dica.
 * Mexer numa peça depois do teste seca a água e devolve as gotas: nova tentativa, sem penalidade.
 */
import {
  dica as dicaDoMotor,
  estadoInicial,
  simular,
  type EstadoCanais,
  type FaseCanais,
  type ResultadoTeste,
} from "./motor";

export type ModoPartida = "montando" | "correndo" | "testado" | "vencida";

export const COMO_JOGAR = [
  "Toque num cano para girar.",
  "Toque numa comporta para abrir ou fechar.",
  "Toque na nascente ou em Soltar água para testar.",
  "Cada trecho molhado gasta uma gota. Água que vaza se perde.",
  "Regue todos os canteiros sem vazar.",
  "No teclado: Tab ou as setas escolhem a peça; Enter ou Espaço age.",
] as const;

export const objetivoDaFase = (f: FaseCanais) =>
  f.canteiros.length === 1 ? "Regue o canteiro." : `Regue os ${f.canteiros.length} canteiros.`;

/** Frase curta do resultado do teste, também anunciada ao leitor de tela. */
export function textoResultado(r: ResultadoTeste) {
  if (r.vitoria) return "Todos os canteiros regados!";
  let t = `${r.regados} de ${r.total} ${r.total === 1 ? "canteiro regado" : "canteiros regados"}.`;
  if (r.vazamentos.length) t += " A água vazou.";
  else if (r.faltou) t += " A água acabou.";
  else if (r.bloqueadas.length) t += " Uma comporta segurou a água.";
  return t;
}

/** Gotas no reservatório até o passo visível do percurso. */
export function gotasNoPasso(f: FaseCanais, r: ResultadoTeste | null, passo: number) {
  if (!r) return f.reservatorio;
  return f.reservatorio - r.gastos.filter((g) => g.passo <= passo).reduce((s, g) => s + g.gotas, 0);
}

export function criarPartida(fase: FaseCanais) {
  let est: EstadoCanais = estadoInicial(fase);
  let modo: ModoPartida = "montando";
  let resultado: ResultadoTeste | null = null;
  let testou = false;
  let nivelDica = 0;
  let destaque: number | null = null;

  const limparDica = () => {
    nivelDica = 0;
    destaque = null;
  };

  return {
    fase,
    modo: () => modo,
    estado: (): Readonly<EstadoCanais> => est,
    resultado: () => resultado,
    destaque: () => destaque,
    /** Gira o cano ou abre/fecha a comporta. Seca a água do teste anterior. */
    mexer(i: number) {
      const p = fase.pecas[i];
      if (modo === "vencida" || !p || p.tipo === "fixo") return false;
      modo = "montando";
      resultado = null;
      limparDica();
      if (p.tipo === "cano") est.giros[i] = (est.giros[i] + 1) % 4;
      else est.abertas[i] = !est.abertas[i];
      return true;
    },
    /** Solta a água; o percurso fica em `correndo` até `concluirTeste`. */
    soltar() {
      if (modo === "vencida" || modo === "correndo") return null;
      limparDica();
      testou = true;
      resultado = simular(fase, est);
      modo = "correndo";
      return resultado;
    },
    /** Fim do percurso (animação acabou, pausa ou aba oculta): vence ou espera a próxima tentativa. */
    concluirTeste() {
      if (modo !== "correndo" || !resultado) return null;
      modo = resultado.vitoria ? "vencida" : "testado";
      return resultado;
    },
    /** Dica em dois níveis sobre a montagem atual; o 2º pedido destaca uma peça. */
    dica() {
      if (modo === "vencida") return null;
      nivelDica = Math.min(2, nivelDica + 1);
      const d = dicaDoMotor(fase, est, nivelDica, testou);
      destaque = d.destaque;
      return d.texto;
    },
    reiniciar() {
      est = estadoInicial(fase);
      modo = "montando";
      resultado = null;
      testou = false;
      limparDica();
    },
  };
}

export type PartidaCanais = ReturnType<typeof criarPartida>;
