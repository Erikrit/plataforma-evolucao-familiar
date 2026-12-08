/** Orquestra do Bosque — lógica pura (ORQ-02 / ORQ-ACE). */

export const MUSICOS = ["S", "O", "C", "R"] as const;
export type CodigoMusico = (typeof MUSICOS)[number];

export type EstadoOrquestra =
  | "pronta"
  | "apresentacao"
  | "resposta"
  | "erro"
  | "rodada_ok"
  | "concluida";

export type RespostaToque = Readonly<{ certo: boolean; cursor: number }>;

export const NOMES: Record<CodigoMusico, string> = {
  S: "Sapo",
  O: "Coruja",
  C: "Coelho",
  R: "Raposa",
};

export const INSTRUMENTOS: Record<CodigoMusico, string> = {
  S: "Tambor",
  O: "Sino",
  C: "Xilofone",
  R: "Chocalho",
};

export const SIMBOLOS: Record<CodigoMusico, string> = {
  S: "●",
  O: "◆",
  C: "▲",
  R: "✦",
};

/** Personagens do protótipo aprovado (emoji + nome + instrumento + símbolo). */
export const EMOJIS: Record<CodigoMusico, string> = {
  S: "🐸",
  O: "🦉",
  C: "🐇",
  R: "🦊",
};

export function criarPartida(sequencias: readonly string[]) {
  let rodada = 0;
  let cursor = 0;
  let estado: EstadoOrquestra = "pronta";
  let revisao = 0;

  return {
    estado: () => estado,
    rodada: () => rodada,
    cursor: () => cursor,
    sequenciaAtual: () => sequencias[rodada],
    revisao: () => revisao,
    iniciarApresentacao() {
      if (estado === "apresentacao" || estado === "concluida") return null;
      if (estado === "rodada_ok") rodada += 1;
      cursor = 0;
      estado = "apresentacao";
      revisao += 1;
      return revisao;
    },
    finalizarApresentacao(token: number) {
      if (token !== revisao || estado !== "apresentacao") return false;
      estado = "resposta";
      return true;
    },
    interromperApresentacao() {
      if (estado === "concluida") {
        revisao += 1;
        return;
      }
      if (estado !== "apresentacao") return;
      revisao += 1;
      estado = "pronta";
      cursor = 0;
    },
    tocar(codigo: string): RespostaToque | null {
      if (estado !== "resposta") return null;
      const esperado = sequencias[rodada][cursor];
      if (codigo !== esperado) {
        estado = "erro";
        return { certo: false, cursor };
      }
      cursor += 1;
      if (cursor === sequencias[rodada].length) {
        estado = rodada === sequencias.length - 1 ? "concluida" : "rodada_ok";
      }
      return { certo: true, cursor };
    },
    reiniciar() {
      revisao += 1;
      rodada = 0;
      cursor = 0;
      estado = "pronta";
    },
  };
}

export type PartidaOrquestra = ReturnType<typeof criarPartida>;
