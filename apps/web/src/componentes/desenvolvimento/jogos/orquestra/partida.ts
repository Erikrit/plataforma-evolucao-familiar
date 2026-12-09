/** Orquestra do Bosque — lógica pura (ORQ-02 / ORQ-ACE / HOM-08E-05). */

export const MUSICOS_FACIL = ["S", "O", "C", "R"] as const;
export const MUSICOS_MEDIO = ["S", "O", "C", "R", "T", "E"] as const;
/** Todos os códigos aceitos pelo motor (Fácil ⊂ Médio). */
export const MUSICOS = MUSICOS_MEDIO;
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
  T: "Tartaruga",
  E: "Esquilo",
};

export const NOTAS: Record<CodigoMusico, string> = {
  S: "dó",
  O: "ré",
  C: "mi",
  R: "fá",
  T: "sol",
  E: "lá",
};

export const INSTRUMENTOS: Record<CodigoMusico, string> = {
  S: "Tambor",
  O: "Sino",
  C: "Xilofone",
  R: "Chocalho",
  T: "Flauta",
  E: "Harpa",
};

export const SIMBOLOS: Record<CodigoMusico, string> = {
  S: "●",
  O: "◆",
  C: "▲",
  R: "✦",
  T: "◐",
  E: "✧",
};

/** Personagens do protótipo aprovado (emoji + nome + instrumento + símbolo). */
export const EMOJIS: Record<CodigoMusico, string> = {
  S: "🐸",
  O: "🦉",
  C: "🐇",
  R: "🦊",
  T: "🐢",
  E: "🐿️",
};

/** Fácil: só SOCR. Médio+: aparece T ou E → elenco de 6 com notas. */
export function elencoDaPartida(sequencias: readonly string[]): readonly CodigoMusico[] {
  const usados = new Set(sequencias.join(""));
  if (usados.has("T") || usados.has("E")) return MUSICOS_MEDIO;
  return MUSICOS_FACIL;
}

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
