/**
 * Quebra-cabeça da Clareira — motor puro (PILOTO-01, ticket 14; PIL-P04-01..03).
 *
 * Mecânica do protótipo aprovado (referencias-aprovadas/Quebra-Cabeca-da-Clareira-8-Pecas.html): cada
 * figura foi cortada em duas peças; a criança junta as duas peças de cada figura na silhueta com o mesmo
 * contorno, por arraste ou tocando na peça e depois na silhueta. Peça na silhueta errada volta à bandeja.
 *
 * A fase diz quais figuras entram, onde fica a silhueta de cada uma (centro no SVG 500×520), se o corte é
 * vertical (metades esquerda/direita) ou horizontal (de cima/de baixo) e a ordem das peças na bandeja.
 * A régua (`lib-regua-jogos.mjs`) mede com este mesmo módulo: peças, pares de figuras parecidas (mesma
 * família de contorno) e cortes horizontais.
 */

export const LARGURA = 500;
export const ALTURA = 520;
/** Centros das silhuetas: a figura ocupa ±50 em volta do centro, acima da bandeja (y ≥ 336). */
export const AREA = { xMin: 55, xMax: 445, yMin: 55, yMax: 285 } as const;
/** Silhuetas não se sobrepõem: os quadros de 100 × 100 ficam separados. */
export const DISTANCIA_MIN = 105;
export const MIN_FIGURAS = 2;
export const MAX_FIGURAS = 6;
/** Tolerância do arraste (protótipo): a metade solta até 43 unidades do seu lugar encaixa. */
export const TOLERANCIA = 43;

export type Familia = "frutas" | "aves" | "orelhudos" | "casco";
export type IdFigura =
  | "coelho" | "raposa" | "gato"
  | "passaro" | "coruja" | "pato"
  | "morango" | "pera" | "maca" | "laranja"
  | "tartaruga" | "caracol";

/** Figuras da mesma família têm contorno parecido: é o que torna a escolha mais difícil. */
export const FIGURAS: Readonly<Record<IdFigura, Readonly<{ nome: string; familia: Familia }>>> = {
  coelho: { nome: "Coelho", familia: "orelhudos" },
  raposa: { nome: "Raposa", familia: "orelhudos" },
  gato: { nome: "Gato", familia: "orelhudos" },
  passaro: { nome: "Pássaro", familia: "aves" },
  coruja: { nome: "Coruja", familia: "aves" },
  pato: { nome: "Pato", familia: "aves" },
  morango: { nome: "Morango", familia: "frutas" },
  pera: { nome: "Pera", familia: "frutas" },
  maca: { nome: "Maçã", familia: "frutas" },
  laranja: { nome: "Laranja", familia: "frutas" },
  tartaruga: { nome: "Tartaruga", familia: "casco" },
  caracol: { nome: "Caracol", familia: "casco" },
};

export type Corte = "v" | "h";
export type FiguraDaFase = Readonly<{ figura: IdFigura; alvo: readonly [number, number]; corte: Corte }>;
/** `ordem`: peças da bandeja, da esquerda para a direita e de cima para baixo; peça = 2 × figura + lado. */
export type FaseQuebraCabeca = Readonly<{ figuras: readonly FiguraDaFase[]; ordem: readonly number[] }>;

export const figuraDaPeca = (peca: number) => Math.floor(peca / 2);
export const ladoDaPeca = (peca: number) => peca % 2;

/**
 * Âncora da metade em relação ao centro da figura (deslocamentos do protótipo, -17 e +19): lado 0 à
 * esquerda (ou em cima), lado 1 à direita (ou embaixo). É o ponto sob o dedo e o centro da tolerância.
 */
export function centroDaMetade(corte: Corte, lado: number): [number, number] {
  const s = lado === 0 ? -17 : 19;
  return corte === "v" ? [s, 0] : [0, s];
}

export function nomeDaMetade(corte: Corte, lado: number) {
  if (corte === "v") return lado === 0 ? "metade esquerda" : "metade direita";
  return lado === 0 ? "metade de cima" : "metade de baixo";
}

export type Bandeja = Readonly<{
  /** Centro de cada vaga, na ordem da fase. */
  vagas: readonly (readonly [number, number])[];
  escala: number;
  /** Área de toque de cada vaga, em unidades do SVG. */
  largura: number;
  altura: number;
}>;

/** Bandeja: uma linha até 4 peças; duas linhas acima disso. A escala cabe na vaga sem encostar. */
export function bandeja(total: number): Bandeja {
  const linhas = total <= 4 ? 1 : 2;
  const colunas = Math.ceil(total / linhas);
  const largura = LARGURA / colunas;
  const ys = linhas === 1 ? [432] : [392, 472];
  const altura = linhas === 1 ? 150 : 80;
  const escala = Math.min(0.86, (largura - 20) / 100, (altura - 6) / 100);
  const vagas = Array.from({ length: total }, (_, k) => [largura * ((k % colunas) + 0.5), ys[Math.floor(k / colunas)]] as const);
  return { vagas, escala, largura: largura - 6, altura: altura - 6 };
}

const inteiroEntre = (v: unknown, min: number, max: number): v is number =>
  typeof v === "number" && Number.isInteger(v) && v >= min && v <= max;

/** Forma da fase: figuras conhecidas e distintas, silhuetas dentro da área e separadas, ordem completa. */
export function problemasDeForma(fase: FaseQuebraCabeca): string[] {
  const problemas: string[] = [];
  const { figuras, ordem } = fase;
  if (!Array.isArray(figuras) || figuras.length < MIN_FIGURAS || figuras.length > MAX_FIGURAS) {
    return [`fase com ${Array.isArray(figuras) ? figuras.length : 0} figuras; entre ${MIN_FIGURAS} e ${MAX_FIGURAS}`];
  }
  const vistas = new Set<string>();
  figuras.forEach((f, i) => {
    if (!Object.hasOwn(FIGURAS, f.figura)) problemas.push(`figura ${i + 1} desconhecida: ${f.figura}`);
    if (vistas.has(f.figura)) problemas.push(`figura repetida: ${f.figura}`);
    vistas.add(f.figura);
    if (f.corte !== "v" && f.corte !== "h") problemas.push(`figura ${i + 1} com corte inválido`);
    const [x, y] = f.alvo ?? [];
    if (!inteiroEntre(x, AREA.xMin, AREA.xMax) || !inteiroEntre(y, AREA.yMin, AREA.yMax)) {
      problemas.push(`silhueta ${i + 1} fora da área`);
    }
    for (let j = 0; j < i; j += 1) {
      const [ox, oy] = figuras[j].alvo;
      if (Math.max(Math.abs(x - ox), Math.abs(y - oy)) < DISTANCIA_MIN) problemas.push(`silhuetas ${j + 1} e ${i + 1} encostadas`);
    }
  });
  const total = figuras.length * 2;
  const ordenada = Array.isArray(ordem) ? [...ordem].sort((a, b) => a - b) : [];
  if (ordenada.length !== total || ordenada.some((p, i) => p !== i)) problemas.push("ordem da bandeja não tem cada peça uma vez");
  return problemas;
}

export type Medidas = Readonly<{ pecas: number; parecidas: number; horizontais: number }>;

/** Métricas da régua: peças; pares de figuras da mesma família; figuras cortadas na horizontal. */
export function medir(fase: FaseQuebraCabeca): Medidas {
  const familias = fase.figuras.map((f) => FIGURAS[f.figura].familia);
  let parecidas = 0;
  familias.forEach((a, i) => familias.slice(0, i).forEach((b) => (parecidas += a === b ? 1 : 0)));
  return {
    pecas: fase.figuras.length * 2,
    parecidas,
    horizontais: fase.figuras.filter((f) => f.corte === "h").length,
  };
}

export type ResultadoEncaixe = "encaixou" | "diferente" | "ignorada";
export type Destaque = Readonly<{ peca: number; figura: number }>;

export const COMO_JOGAR = [
  "Cada figura foi cortada em duas peças.",
  "Arraste a peça até a silhueta com o mesmo contorno.",
  "Ou toque na peça e depois na silhueta.",
  "Peça no lugar errado volta para a bandeja.",
  "Junte as duas peças de todas as figuras.",
  "No teclado: Tab escolhe a peça ou a silhueta; Enter ou Espaço confirma.",
] as const;

export const objetivoDaFase = (fase: FaseQuebraCabeca) => `Junte as ${fase.figuras.length} figuras.`;

/** Estado de uma tentativa: peças encaixadas, peça escolhida e dica em dois níveis. */
export function criarPartida(fase: FaseQuebraCabeca) {
  const total = fase.figuras.length * 2;
  let colocadas: boolean[] = Array(total).fill(false);
  let selecionada: number | null = null;
  let nivelDica = 0;
  let destaque: Destaque | null = null;
  const limparDica = () => {
    nivelDica = 0;
    destaque = null;
  };

  return {
    fase,
    total,
    colocada: (peca: number) => colocadas[peca] === true,
    quantas: () => colocadas.filter(Boolean).length,
    concluida: () => colocadas.every(Boolean),
    /** Figura completa: as duas metades encaixadas (a costura some). */
    completa: (figura: number) => colocadas[figura * 2] && colocadas[figura * 2 + 1],
    selecionada: () => selecionada,
    destaque: () => destaque,
    selecionar(peca: number) {
      if (peca < 0 || peca >= total || colocadas[peca]) return false;
      selecionada = peca;
      return true;
    },
    /** Põe a peça na silhueta da figura. Silhueta errada: a peça volta e segue escolhida, como no protótipo. */
    encaixar(peca: number, figura: number): ResultadoEncaixe {
      if (peca < 0 || peca >= total || colocadas[peca] || figura < 0 || figura >= fase.figuras.length) return "ignorada";
      if (figuraDaPeca(peca) !== figura) return "diferente";
      colocadas = colocadas.map((c, i) => c || i === peca);
      if (selecionada === peca) selecionada = null;
      limparDica();
      return "encaixou";
    },
    /** 1º pedido: orientação geral; 2º: destaca uma peça e a silhueta dela (a escolhida, se houver). */
    dica(): { texto: string; destaque: Destaque | null } {
      if (colocadas.every(Boolean)) return { texto: "", destaque: null };
      nivelDica = Math.min(2, nivelDica + 1);
      if (nivelDica === 1) {
        destaque = null;
        return { texto: "Cada peça é metade de uma figura. Compare o contorno da peça com as silhuetas.", destaque };
      }
      const peca = selecionada ?? fase.ordem.find((p) => !colocadas[p]) ?? 0;
      destaque = { peca, figura: figuraDaPeca(peca) };
      return { texto: "A peça que brilha encaixa na silhueta que brilha.", destaque };
    },
    reiniciar() {
      colocadas = Array(total).fill(false);
      selecionada = null;
      limparDica();
    },
  };
}

export type PartidaQuebraCabeca = ReturnType<typeof criarPartida>;
