/**
 * Quebra-cabeça da Clareira — motor puro (PILOTO-01, ticket 14; PIL-P04-01..03).
 *
 * Mecânica do protótipo aprovado (referencias-aprovadas/Quebra-Cabeca-da-Clareira-8-Pecas.html): cada
 * figura foi cortada em duas peças; a criança junta as duas peças de cada figura na silhueta com o mesmo
 * contorno, por arraste ou tocando na peça e depois na silhueta. Peça na silhueta errada volta à bandeja.
 *
 * A fase diz quais figuras entram, onde fica a silhueta de cada uma (centro no SVG 500×520), o corte —
 * vertical (metades esquerda/direita) ou horizontal (de cima/de baixo), deslocado do meio (`desvio`) e com o
 * encaixe da costura para um lado ou outro (`encaixe`) — e a ordem das peças na bandeja.
 * A régua (`lib-regua-jogos.mjs`) mede com este mesmo módulo, pela geometria que o tabuleiro desenha: encaixes
 * errados plausíveis (peça que cobre quase igual a metade de outra silhueta) e pares de figuras confundíveis.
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

export type IdFigura =
  | "coelho" | "raposa" | "gato"
  | "passaro" | "coruja" | "pato"
  | "morango" | "pera" | "maca" | "laranja"
  | "tartaruga" | "caracol";

/** Nome de cada figura; o que as torna parecidas é a geometria (`semelhanca`), não um grupo declarado. */
export const FIGURAS: Readonly<Record<IdFigura, Readonly<{ nome: string }>>> = {
  coelho: { nome: "Coelho" },
  raposa: { nome: "Raposa" },
  gato: { nome: "Gato" },
  passaro: { nome: "Pássaro" },
  coruja: { nome: "Coruja" },
  pato: { nome: "Pato" },
  morango: { nome: "Morango" },
  pera: { nome: "Pera" },
  maca: { nome: "Maçã" },
  laranja: { nome: "Laranja" },
  tartaruga: { nome: "Tartaruga" },
  caracol: { nome: "Caracol" },
};

/**
 * Contorno de cada figura: caminho único (M, L, Q, Z absolutos) que cabe em ±50 do centro. Silhueta, recorte,
 * costura e a medida de semelhança usam o mesmo. Desenho próprio do projeto (`figuras.tsx` tem cor e detalhes).
 */
export const CONTORNOS: Readonly<Record<IdFigura, string>> = {
  coelho: "M-32 35Q-49 27 -40 13Q-35 7 -27 11Q-25-3 -13-12Q-24-41 -14-47Q-5-50 6-23Q5-50 16-47Q24-44 21-17Q39-13 41 4Q41 15 26 21Q36 29 28 36Q5 44-32 35Z",
  raposa: "M-40-44L-14-26Q0-30 14-26L40-44L37-8Q34 14 16 30L0 44L-16 30Q-34 14-37-8Z",
  gato: "M-36-42L-20-26Q0-32 20-26L36-42Q42-12 38 6Q34 34 0 40Q-34 34-38 6Q-42-12-36-42Z",
  passaro: "M-41 21L-27 1Q-19-19 2-21Q6-38 25-35Q39-32 41-19L49-13L40-7Q38 13 20 23Q-2 35-22 25L-36 32L-34 22Z",
  coruja: "M-30-42L-18-27Q0-33 18-27L30-42Q37-22 34-6Q41 20 26 36Q10 46 0 44Q-10 46-26 36Q-41 20-34-6Q-37-22-30-42Z",
  pato: "M-14-44Q4-48 9-33Q12-22 3-13Q24-17 41-7L47-13Q49 4 38 18Q24 38-8 38Q-36 36-42 16Q-46 0-30-8Q-17-12-22-20L-40-22Q-36-31-27-31Q-28-42-14-44Z",
  morango: "M-27-14L-35-26L-18-24L-7-38L2-27L15-34L20-22L36-22L28-12Q40 8 22 27Q7 45-3 41Q-15 39-30 17Q-44-3-27-14Z",
  pera: "M-9-29Q-9-43 4-44L8-39Q2-34 2-29Q12-37 25-32Q25-22 12-19Q15-8 24 2Q36 17 26 32Q15 46-11 42Q-35 40-37 21Q-38 7-25-5Q-16-13-16-23Q-16-28-9-29Z",
  maca: "M0-28Q-14-38-30-29Q-46-15-40 10Q-34 36-14 42Q-5 45 0 41Q5 45 14 42Q34 36 40 10Q46-15 30-29Q14-38 0-28Z",
  laranja: "M0-38Q28-38 38-12Q44 14 26 32Q12 44 0 43Q-12 44-26 32Q-44 14-38-12Q-28-38 0-38Z",
  tartaruga: "M-46 10Q-40-34 0-34Q34-34 42-2L48-8Q56 0 50 10L40 14Q36 22 28 24L30 34L18 34L16 26Q0 28-16 26L-18 34L-30 34L-28 24Q-44 20-46 10Z",
  caracol: "M-46 30Q-48 20-36 20Q-42-10-16-30Q10-44 28-24Q44-4 30 18L38 12L38-8L43-8L44 10Q50 12 50 22Q48 34 36 34L-40 34Q-46 34-46 30Z",
};

export type Corte = "v" | "h";
/** Desvio do corte em relação ao meio: até 14 unidades para um lado, com as duas partes ainda grandes. */
export const DESVIO_MAX = 14;
/**
 * `desvio` (padrão 0) desloca a costura para o lado 1 (direita ou baixo) quando positivo; `encaixe` (padrão 1) põe a
 * saliência da costura no lado 1 (como no protótipo) ou, com -1, no lado 0.
 */
export type FiguraDaFase = Readonly<{ figura: IdFigura; alvo: readonly [number, number]; corte: Corte; desvio?: number; encaixe?: 1 | -1 }>;
type CorteDaFigura = Pick<FiguraDaFase, "corte" | "desvio" | "encaixe">;
/** `ordem`: peças da bandeja, da esquerda para a direita e de cima para baixo; peça = 2 × figura + lado. */
export type FaseQuebraCabeca = Readonly<{ figuras: readonly FiguraDaFase[]; ordem: readonly number[] }>;

export const figuraDaPeca = (peca: number) => Math.floor(peca / 2);
export const ladoDaPeca = (peca: number) => peca % 2;

/**
 * Âncora da metade em relação ao centro da figura (deslocamentos do protótipo, -17 e +19, mais metade do desvio):
 * lado 0 à esquerda (ou em cima), lado 1 à direita (ou embaixo). É o ponto sob o dedo e o centro da tolerância.
 */
export function centroDaMetade({ corte, desvio = 0 }: CorteDaFigura, lado: number): [number, number] {
  const s = (lado === 0 ? -17 : 19) + desvio / 2;
  return corte === "v" ? [s, 0] : [0, s];
}

/** Costura do protótipo no corte vertical do meio: reta com um encaixe saliente para a direita. */
const COSTURA: readonly (readonly [string, ...number[]])[] = [["M", 0, -65], ["L", 0, -15], ["C", 0, -10, 13, -14, 13, -3], ["C", 13, 8, 0, 5, 0, 11], ["L", 0, 65]];

/** Ponto no referencial do corte vertical → figura: desvio e encaixe no eixo x; o corte horizontal gira 90°. */
function noCorte({ corte, desvio = 0, encaixe = 1 }: CorteDaFigura, x: number, y: number, comDesvio = true): [number, number] {
  const xv = comDesvio ? desvio + encaixe * x : x;
  return corte === "v" ? [xv, y] : [-y, xv];
}

const caminho = (f: CorteDaFigura, comandos: readonly (readonly [string, ...number[]])[], comDesvio?: boolean) =>
  comandos.map(([c, ...n]) => c + Array.from({ length: n.length / 2 }, (_, k) => noCorte(f, n[2 * k], n[2 * k + 1], comDesvio).join(" ")).join(" ")).join("");

/** Costura da figura (caminho SVG em volta do centro): a mesma linha recorta as duas partes. */
export const costura = (f: CorteDaFigura) => caminho(f, COSTURA);

/** Região da parte `lado` (0 esquerda/cima, 1 direita/baixo): a costura fechada por um quadro além da figura. */
export function recorte(f: CorteDaFigura, lado: number) {
  const borda = lado === 0 ? -65 : 65;
  return `${costura(f)}${caminho(f, [["L", borda, 65], ["L", borda, -65]], false)}Z`;
}

/** Pontos de um caminho com M, L, Q, C e Z absolutos; curvas viram 8 segmentos. Outro comando é erro, não máscara vazia. */
function pontos(d: string): [number, number][] {
  const t = d.match(/[A-Za-z]|-?\d*\.?\d+/g) ?? [];
  const saida: [number, number][] = [];
  let [i, cmd, x, y] = [0, "M", 0, 0];
  const num = () => Number(t[i++]);
  const curva = (ctrl: number[], ex: number, ey: number) => {
    for (let k = 1; k <= 8; k += 1) {
      const u = k / 8;
      const pesos = ctrl.length === 2 ? [(1 - u) ** 2, 2 * (1 - u) * u, u * u] : [(1 - u) ** 3, 3 * (1 - u) ** 2 * u, 3 * (1 - u) * u * u, u ** 3];
      const xs = [x, ...ctrl.filter((_, j) => j % 2 === 0), ex];
      const ys = [y, ...ctrl.filter((_, j) => j % 2 === 1), ey];
      saida.push([pesos.reduce((s, p, j) => s + p * xs[j], 0), pesos.reduce((s, p, j) => s + p * ys[j], 0)]);
    }
    [x, y] = [ex, ey];
  };
  while (i < t.length) {
    if (/^[A-Za-z]$/.test(t[i])) cmd = t[i++];
    if (!"MLQCZ".includes(cmd)) throw new Error(`caminho com comando não suportado: ${cmd}`);
    if (cmd === "Z") continue;
    if (cmd === "M" || cmd === "L") {
      [x, y] = [num(), num()];
      saida.push([x, y]);
    } else {
      const ctrl = Array.from({ length: cmd === "Q" ? 2 : 4 }, num);
      curva(ctrl, num(), num());
    }
  }
  return saida;
}

function dentro(poligono: readonly [number, number][], px: number, py: number) {
  let impar = false;
  for (let a = 0, b = poligono.length - 1; a < poligono.length; b = a, a += 1) {
    const [[xa, ya], [xb, yb]] = [poligono[a], poligono[b]];
    if (ya > py !== yb > py && px < ((xb - xa) * (py - ya)) / (yb - ya) + xa) impar = !impar;
  }
  return impar;
}

/** Grade da medida: passo de 2 unidades em ±56 (a figura ocupa ±50). */
const PASSO = 2;
const RAIO = 56;
const LADO_GRADE = (2 * RAIO) / PASSO + 1;
type Mascara = Readonly<{ chave: string; celulas: Uint8Array; cx: number; cy: number }>;
const mascaras = new Map<string, Mascara>();
const semelhancas = new Map<string, number>();

/** Células da grade cobertas pela parte `lado` da figura com este corte, e o centro delas (cache por figura e corte). */
function mascara(f: FiguraDaFase, lado: number): Mascara {
  const chave = `${f.figura}|${f.corte}|${f.desvio ?? 0}|${f.encaixe ?? 1}|${lado}`;
  const pronta = mascaras.get(chave);
  if (pronta) return pronta;
  const [contorno, regiao] = [pontos(CONTORNOS[f.figura]), pontos(recorte(f, lado))];
  const celulas = new Uint8Array(LADO_GRADE * LADO_GRADE);
  let [sx, sy, n] = [0, 0, 0];
  for (let j = 0; j < LADO_GRADE; j += 1) {
    for (let i = 0; i < LADO_GRADE; i += 1) {
      const [x, y] = [i * PASSO - RAIO + PASSO / 2, j * PASSO - RAIO + PASSO / 2];
      if (dentro(contorno, x, y) && dentro(regiao, x, y)) {
        celulas[j * LADO_GRADE + i] = 1;
        [sx, sy, n] = [sx + i, sy + j, n + 1];
      }
    }
  }
  const m = { chave, celulas, cx: n ? sx / n : 0, cy: n ? sy / n : 0 };
  mascaras.set(chave, m);
  return m;
}

/**
 * Interseção ÷ união de duas máscaras quadradas de `lado` × `lado` células, com a célula (i, j) de `a` sobre a
 * (i + dx, j + dy) de `b`. A união é |A| + |B| − interseção: conta as duas máscaras inteiras, também a parte de B
 * que a translação leva para fora da grade de A (correção do 14o: antes a união só via o alcance de A).
 */
export function iouMascaras(a: Uint8Array, b: Uint8Array, dx: number, dy: number, lado = LADO_GRADE) {
  let [na, nb, inter] = [0, 0, 0];
  for (let j = 0; j < lado; j += 1) {
    const jb = j + dy;
    for (let i = 0; i < lado; i += 1) {
      const va = a[j * lado + i];
      na += va;
      nb += b[j * lado + i];
      const ib = i + dx;
      if (va && ib >= 0 && jb >= 0 && ib < lado && jb < lado) inter += b[jb * lado + ib];
    }
  }
  const uniao = na + nb - inter;
  return uniao ? inter / uniao : 0;
}

/** Arredonda para o inteiro mais próximo, com o meio para longe de zero: -d dá o oposto de d (Math.round não). */
const arredondarSimetrico = (d: number) => Math.sign(d) * Math.round(Math.abs(d));

/**
 * Quanto a parte `lado` da figura `a` cobre a mesma parte da figura `b` (interseção ÷ união, de 0 a 1), com a peça
 * centrada sobre a parte da silhueta, como a criança a encostaria. Contorno e corte entram juntos. Simétrica: trocar
 * `a` e `b` inverte a translação exatamente, também quando os centros ficam a meio passo da grade.
 */
export function semelhanca(a: FiguraDaFase, b: FiguraDaFase, lado: number) {
  const [pa, pb] = [mascara(a, lado), mascara(b, lado)];
  const chave = `${pa.chave}~${pb.chave}`;
  const pronta = semelhancas.get(chave);
  if (pronta !== undefined) return pronta;
  const valor = iouMascaras(pa.celulas, pb.celulas, arredondarSimetrico(pb.cx - pa.cx), arredondarSimetrico(pb.cy - pa.cy));
  semelhancas.set(chave, valor);
  return valor;
}

/**
 * Encaixe errado plausível: a peça cobre ao menos 80% (interseção ÷ união) da parte correspondente de outra
 * silhueta. Calibrado no 14 com os contornos atuais: pares de contorno parecido e o mesmo corte passam (gato ×
 * raposa, maçã × laranja, coruja × maçã); mesma família de contorno diferente (coelho × raposa) e corte deslocado
 * ou encaixe virado não. atalho: limiar provisório até a revisão profissional e o teste com crianças (19).
 */
export const LIMIAR_PLAUSIVEL = 0.8;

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

/**
 * Bandeja: uma linha até 4 peças; duas linhas acima disso, que ocupam a bandeja inteira (342 a 518). A escala cabe
 * na vaga sem encostar e é a mesma de antes do 14o (0,74 em duas linhas). A área de toque é a vaga menos 2 unidades:
 * vizinhas não se sobrepõem e, em duas linhas, medem 81 × 86 unidades — 44 px quando o quadro tem 272 px (paisagem
 * baixa de 667 × 375).
 */
export function bandeja(total: number): Bandeja {
  const linhas = total <= 4 ? 1 : 2;
  const colunas = Math.ceil(total / linhas);
  const largura = LARGURA / colunas;
  const ys = linhas === 1 ? [432] : [386, 474];
  const altura = linhas === 1 ? 150 : 88;
  const escala = Math.min(0.86, (largura - 20) / 100, (altura - 14) / 100);
  const vagas = Array.from({ length: total }, (_, k) => [largura * ((k % colunas) + 0.5), ys[Math.floor(k / colunas)]] as const);
  return { vagas, escala, largura: largura - 2, altura: altura - 2 };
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
    if (f.desvio !== undefined && !inteiroEntre(f.desvio, -DESVIO_MAX, DESVIO_MAX)) problemas.push(`figura ${i + 1} com desvio do corte inválido`);
    if (f.encaixe !== undefined && f.encaixe !== 1 && f.encaixe !== -1) problemas.push(`figura ${i + 1} com encaixe inválido`);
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

export type Medidas = Readonly<{ pecas: number; parecidas: number; discriminacao: number }>;

/**
 * Métricas da régua: peças; `discriminacao`, encaixes errados plausíveis (cada peça × cada silhueta de outra figura
 * em que ela parece caber); `parecidas`, pares de figuras com ao menos um desses encaixes. Peças a mais sem contorno
 * e corte parecidos não sobem nenhuma das duas.
 */
export function medir(fase: FaseQuebraCabeca): Medidas {
  let [discriminacao, parecidas] = [0, 0];
  fase.figuras.forEach((a, i) => fase.figuras.slice(0, i).forEach((b) => {
    let par = 0;
    for (const lado of [0, 1]) par += semelhanca(a, b, lado) >= LIMIAR_PLAUSIVEL ? 2 : 0;
    discriminacao += par;
    parecidas += par > 0 ? 1 : 0;
  }));
  return { pecas: fase.figuras.length * 2, parecidas, discriminacao };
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
        return { texto: "Cada peça é metade de uma figura. Compare o contorno e o corte da peça com as silhuetas.", destaque };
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
