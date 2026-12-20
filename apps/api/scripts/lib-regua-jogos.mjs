/**
 * Régua de qualidade dos jogos digitais (M03 §15; DEV-CAT-M1, ticket 02).
 *
 * Verificador comum, sem banco, sobre a configuração editorial dos jogos.
 * Confere solução, resposta única, progressão, nome × figura, rótulo que entrega
 * a resposta e variantes repetidas. Devolve métricas por fase e as falhas;
 * qualquer falha reprova o catálogo.
 */
import { fonteApi, fonteWeb } from "./lib-fonte-api.mjs";
import { silhuetaDe, simboloEfetivo } from "../prisma/silhuetas-memoria.mjs";
import { trilhaDaFase } from "../prisma/trilhas-jogos.mjs";

/**
 * Vocabulário revisado: o que cada figura mostra. Um nome corresponde à figura se
 * alguma palavra dele começa por um dos termos (sem acento, minúsculas). Figura
 * nova entra aqui com revisão humana; sem entrada, a régua reprova.
 */
export const VOCABULARIO_FIGURAS = {
  "🐈": ["gato"], "🐟": ["peixe"], "🐝": ["abelha"], "🐇": ["coelho"], "🐦": ["passaro", "ave"],
  "🦋": ["borboleta"], "🦅": ["aguia", "ave"], "🪰": ["mosca"],
  "🌳": ["arvore", "parque", "floresta"], "🌸": ["flor"], "🍃": ["folha"], "🌵": ["cacto"],
  "🌱": ["semente", "broto", "muda", "plant"], "🪴": ["vaso", "planta", "terra"],
  "☀️": ["sol"], "🌙": ["lua"], "⭐": ["estrela"], "☁️": ["nuvem"], "☄️": ["cometa"], "🌧️": ["chuva"],
  "💧": ["gota", "agua", "enxagu", "molh"], "💦": ["gota", "respingo", "suor"], "🔥": ["fogo", "forno", "assar"],
  "⚽": ["bola", "futebol"], "🏀": ["bola", "basquete"], "🪁": ["pipa"],
  "⛵": ["barco", "veleiro"], "🚂": ["trem"], "🚲": ["bicicleta"], "🚗": ["carro"], "🚌": ["onibus"],
  "🛵": ["moto", "lambreta"], "✈️": ["aviao"],
  "🍎": ["maca"], "🍐": ["pera"], "🍌": ["banana"], "🍊": ["laranja"], "🍓": ["morango"], "🍇": ["uva"],
  "🍒": ["cereja"], "🍉": ["melancia"], "🍍": ["abacaxi"], "🍑": ["pessego"], "🥕": ["cenoura", "colh", "horta"],
  "🥪": ["sanduiche", "lanche"], "🍽️": ["prato", "comer", "refeicao"], "🎂": ["bolo"], "🥣": ["tigela", "misturar", "massa"],
  "😋": ["fome", "gostoso", "delicia"],
  "🏠": ["casa"], "🏰": ["castelo"], "⛪": ["igreja"], "⛺": ["tenda", "barraca"], "🏫": ["escola"],
  "🔑": ["chave"], "📘": ["livro"], "☕": ["xicara", "cafe"], "👟": ["sapato", "tenis"], "👕": ["camiseta", "roupa", "vest"],
  "🎒": ["mochila"], "🧼": ["sabao", "sabonete"], "🧺": ["cesto", "cesta"], "🚿": ["chuveiro", "banho", "ducha"],
  "🪥": ["escova", "dente"], "🛏️": ["cama", "dorm", "acord", "deit"], "⏰": ["despertador", "relogio", "acord"],
  "🚶": ["caminh", "andar", "passe"], "📄": ["papel", "folha"], "✏️": ["lapis", "desenh"], "✍️": ["escrev"],
  "💌": ["carta", "cartao", "envelope", "bilhete"],
  // Ticket 09: figuras novas do Marco 1 (termos = palavras do nome; revisão humana na homologação).
  "🐶": ["cachorro"],
  "🐢": ["tartaruga"],
  "🐸": ["sapo"],
  "🐄": ["vaca"],
  "🐖": ["porco"],
  "🐑": ["ovelha"],
  "🐴": ["cavalo"],
  "🐘": ["elefante"],
  "🦒": ["girafa"],
  "🐒": ["macaco"],
  "🦁": ["leao"],
  "🐧": ["pinguim"],
  "🦆": ["pato"],
  "🐌": ["caracol"],
  "🐞": ["joaninha"],
  "🦀": ["caranguejo"],
  "🐙": ["polvo"],
  "🐳": ["baleia"],
  "🐔": ["galinha"],
  "🐭": ["rato"],
  "🌻": ["girassol"],
  "🍄": ["cogumelo"],
  "🌷": ["tulipa"],
  "🥝": ["kiwi"],
  "🥥": ["coco"],
  "🍋": ["limao"],
  "🥭": ["manga"],
  "🌽": ["milho"],
  "🥦": ["brocolis"],
  "🥔": ["batata"],
  "🍞": ["pao"],
  "🧀": ["queijo"],
  "🥚": ["ovo"],
  "🍪": ["biscoito"],
  "🌈": ["arco", "iris"],
  "❄️": ["floco", "neve"],
  "⚡": ["raio"],
  "🚁": ["helicoptero"],
  "🚜": ["trator"],
  "🚀": ["foguete"],
  "🛴": ["patinete"],
  "🪑": ["cadeira"],
  "🕯️": ["vela"],
  "🧸": ["ursinho"],
  "🎈": ["balao"],
  "🎲": ["dado"],
  "🧦": ["meia"],
  "🧢": ["bone"],
  "🖍️": ["giz", "cera"],
  "📏": ["regua"],
  "✂️": ["tesoura"],
  // DEV-CAT-M1-CONTEUDO, ticket 07: Separar o lixo e Animais por habitat.
  "📰": ["jornal"], "✉️": ["envelope"], "📦": ["caixa", "papelao"], "🥤": ["copo"], "🧴": ["frasco"],
  "🍾": ["garrafa"], "🫙": ["pote"], "🥫": ["lata"], "🔩": ["parafuso"], "📎": ["clipe"],
  "🍂": ["folha"], "🧽": ["esponja"], "🩹": ["curativo"],
  "🐬": ["golfinho"], "🦈": ["tubarao"], "🦜": ["papagaio"], "🐿️": ["esquilo"], "🦥": ["preguica"],
  "🐻‍❄️": ["urso"], "🦓": ["zebra"], "🐐": ["cabra"],
  // PILOTO-01, ticket 02: figuras das histórias de Médio, Difícil e Expert (revisão humana na homologação).
  "♻️": ["recicl", "lixo"], "🥛": ["leite"], "🌾": ["trigo", "campo", "arroz", "farinha", "palha"], "🚚": ["caminhao"],
  "🍿": ["pipoca"], "🎣": ["vara", "pesc", "anzol"], "🧊": ["gelo", "gelar"], "🍳": ["frigideira", "frit"],
  "🧣": ["cachecol"], "⛄": ["boneco"], "🦴": ["osso"], "📖": ["livro", "lend", "ler"], "🪱": ["minhoca"],
  "🎫": ["bilhete"], "🌄": ["montanha"], "🍭": ["picole", "pirulito"], "🪵": ["madeira", "lenha", "tronco"],
  "🪚": ["serr"], "🔨": ["martel"], "🖌️": ["pincel", "pint"], "🪺": ["ninho"], "🌴": ["coqueiro", "palmeira"],
  "🥧": ["torta"], "🧱": ["tijolo"], "🏗️": ["guindaste", "obra"], "👑": ["rei", "coroa"], "🌼": ["flor"],
  "🎃": ["abobora"], "🫘": ["feijao", "cacau", "semente"], "🍫": ["chocolate"], "🤕": ["machuc"],
  "🛋️": ["sofa", "descans"], "😊": ["bem", "feliz"], "🥄": ["colher"], "🐛": ["lagarta"], "🍅": ["tomate"],
  "🍕": ["pizza"], "🥬": ["alface"], "🥗": ["salada"], "🧥": ["casaco"], "🍨": ["sorvete"], "🍦": ["sorvete"],
  "🖼️": ["quadro"], "👀": ["olh", "mostr"], "🧈": ["manteiga"], "🦉": ["coruja"], "✋": ["mao"],
  "🔦": ["lanterna"], "🔍": ["lupa", "procur"], "🔎": ["lupa", "procur"], "🪡": ["agulha", "costur"],
  "🚰": ["torneira"], "🍚": ["arroz"], "🪜": ["escada"], "🏡": ["casa"], "👋": ["solt"],
  "🌊": ["mar", "rio", "lago", "onda"], "🦺": ["colete"], "🌅": ["sol"], "🪨": ["pedra"], "🌿": ["planta", "feijao"],
  "🪓": ["machado", "cort"], "🛖": ["cabana"], "🩴": ["chinelo"], "🐫": ["camelo"], "🌲": ["pinheiro", "arvore"], "🤖": ["robo"], "🎵": ["musica"],
  "🔵": ["circulo"], "🟢": ["circulo"], "🟥": ["quadrado"], "🔺": ["triangulo"], "🔻": ["triangulo"],
};

/**
 * Classificar em caixas (DEV-CAT-M1-CONTEUDO, ticket 07). Curadoria: cada figura tem uma só caixa
 * defensável; `evitarCom` lista caixas onde ela também caberia (não podem aparecer na mesma fase);
 * `menosObvio` marca os casos que pedem pensar (mede a progressão). Figura fora da tabela reprova:
 * figura nova entra aqui com revisão humana (E5-HOM).
 * Lixo: cores da coleta seletiva (Resolução CONAMA 275/2001).
 */
export const CAIXAS_REVISADAS = {
  lixo: {
    papel: { nome: "Papel", cor: "azul" },
    plastico: { nome: "Plástico", cor: "vermelho" },
    vidro: { nome: "Vidro", cor: "verde" },
    metal: { nome: "Metal", cor: "amarelo" },
    organico: { nome: "Orgânico", cor: "marrom" },
    rejeito: { nome: "Não reciclável", cor: "cinza" },
  },
  habitat: {
    fazenda: { nome: "Fazenda", simbolo: "🚜" },
    mar: { nome: "Mar", simbolo: "🌊" },
    floresta: { nome: "Floresta", simbolo: "🌳" },
    gelo: { nome: "Gelo", simbolo: "🧊" },
    savana: { nome: "Savana", simbolo: "🌾" },
  },
};

export const CLASSIFICACAO_REVISADA = {
  lixo: {
    "📰": { caixa: "papel" },
    "📄": { caixa: "papel" },
    "✉️": { caixa: "papel" },
    "📦": { caixa: "papel", menosObvio: true },
    "🥤": { caixa: "plastico" },
    "🧴": { caixa: "plastico", menosObvio: true },
    "🍾": { caixa: "vidro" },
    "🫙": { caixa: "vidro", menosObvio: true },
    "🥫": { caixa: "metal" },
    "🔩": { caixa: "metal", menosObvio: true },
    "📎": { caixa: "metal", menosObvio: true },
    "🍌": { caixa: "organico" },
    "🍎": { caixa: "organico" },
    "🥕": { caixa: "organico" },
    "🥚": { caixa: "organico", menosObvio: true },
    "🍂": { caixa: "organico", menosObvio: true },
    "🧽": { caixa: "rejeito", menosObvio: true },
    "🩹": { caixa: "rejeito", menosObvio: true },
  },
  habitat: {
    "🐄": { caixa: "fazenda" },
    "🐖": { caixa: "fazenda" },
    "🐑": { caixa: "fazenda" },
    "🐔": { caixa: "fazenda" },
    "🐴": { caixa: "fazenda" },
    "🐐": { caixa: "fazenda" },
    "🐙": { caixa: "mar" },
    "🦈": { caixa: "mar" },
    "🦀": { caixa: "mar" },
    "🐳": { caixa: "mar", menosObvio: true },
    "🐬": { caixa: "mar", menosObvio: true },
    // Macaco: há macacos na savana (babuínos); esquilo, papagaio e preguiça são de floresta.
    "🐒": { caixa: "floresta", evitarCom: ["savana"] },
    "🦜": { caixa: "floresta" },
    "🐿️": { caixa: "floresta" },
    "🦥": { caixa: "floresta", menosObvio: true },
    // Pinguim e urso-polar vivem no gelo, mas caçam no mar: nunca junto da caixa Mar.
    "🐧": { caixa: "gelo", evitarCom: ["mar"], menosObvio: true },
    "🐻‍❄️": { caixa: "gelo", evitarCom: ["mar"] },
    // Leão é da savana, não da floresta ("rei da selva"): o caso menos óbvio do tema.
    "🦁": { caixa: "savana", menosObvio: true },
    "🦒": { caixa: "savana" },
    "🦓": { caixa: "savana" },
  },
};

/**
 * Termos de ação das cenas de Histórias (ticket 09): somados aos do vocabulário,
 * porque a cena nomeia a ação feita com a figura (ex.: "Assar no forno" com 🔥).
 */
const TERMOS_CENAS = {
  "🐣": ["pintinho"],
  "🧵": ["linha"],
  "☂️": ["guarda"],
  "📮": ["correio"],
  "🎉": ["festa", "cantar"],
  "🎁": ["presente", "embrulh"],
  "🌬️": ["vento", "sopr"],
  "🪣": ["balde"],
  "🧽": ["esponja", "molhar", "lavar"],
  "🚪": ["porta", "sair"],
  "🍯": ["mel"],
  "🐝": ["abelha"],
  "🌻": ["girassol"],
  "🍽️": ["prato", "comer", "servir"],
  "🎈": ["balao", "encher"],
  "🚗": ["carro"],
  "🍞": ["pao"],
  "🧀": ["queijo"],
  "🥪": ["sanduiche"],
  "🌈": ["arco"],
  "🌧️": ["chuva"],
  "🍎": ["maca"],
  "🥕": ["cenoura"],
  "🔥": ["fogo", "forno", "assar", "cozinh", "fogueira"],
  "💧": ["gota", "agua", "enxagu", "molh"],
  "🧼": ["sabao", "sabonete", "lavar"],
  "☀️": ["sol"],
  "🌳": ["arvore", "parque", "passear"],
  "📘": ["livro"],
  "✏️": ["lapis", "desenh"],
  "✂️": ["tesoura", "recort"],
  "🖍️": ["giz", "pintar"],
  "💌": ["carta", "cartao", "envelope", "bilhete"],
  "🏠": ["casa"],
  "🪥": ["escova", "dente"],
  "🎒": ["mochila"],
  "🚌": ["onibus"],
  "🏫": ["escola"],
  "⏰": ["despertador", "relogio", "acord"],
  "👕": ["camiseta", "roupa", "vest"],
  "🧺": ["cesto", "cesta"],
  "👟": ["tenis", "sapato"],
  "☁️": ["nuvem"],
  "🪁": ["pipa"],
  "🕯️": ["vela"],
  "🎂": ["bolo"],
  "🥣": ["tigela", "misturar", "massa"],
  "🥚": ["ovo"],
  "🐔": ["galinha"],
  "🌸": ["flor"],
  "🌱": ["semente", "broto", "plant"],
  "🪴": ["vaso", "planta", "terra"],
  "😋": ["fome", "gostoso", "delicia"],
  "📄": ["papel", "folha"],
  "🚿": ["chuveiro", "banho", "ducha"],
  "🚶": ["caminh", "andar", "passe"],
};
for (const [simbolo, termos] of Object.entries(TERMOS_CENAS)) {
  VOCABULARIO_FIGURAS[simbolo] = [...new Set([...(VOCABULARIO_FIGURAS[simbolo] ?? []), ...termos])];
}

/**
 * Grupo de cada figura (ticket 09): figuras do mesmo grupo se confundem mais.
 * Usado para desempatar a progressão por semelhança (decisão de 2026-11-26).
 */
const GRUPOS_FIGURAS = {
  animais: "🐈🐶🐟🐝🐇🐦🦋🦅🪰🐢🐸🐄🐖🐑🐴🐘🦒🐒🦁🐧🦆🐌🐞🦀🐙🐳🐔🐭🐣",
  plantas: "🌳🌸🍃🌵🌻🍄🌱🪴🌷",
  frutas: "🍎🍐🍌🍊🍓🍇🍒🍉🍍🍑🥝🥥🍋🥭",
  comidas: "🥕🌽🥦🍅🥔🍞🧀🥚🍪🎂🥪🥣",
  ceu: "☀️🌙⭐☁️☄️🌈❄️⚡🌧️",
  transportes: "⛵🚂🚲🚗🚌🛵✈️🚁🚜🚀🛴",
  casa: "🔑📘☕🏠🪑🛏️🕯️⏰🧼🧺🚿🪥",
  brinquedos: "⚽🏀🪁🧸🎈🎲",
  roupas: "👟👕🧦🧢🎒",
  escola: "✏️🖍️📏✂️📄🏫",
  lugares: "🏰⛪⛺",
  formas: "🔵🟢🟥🔺🔻🟦🟡🔶",
};
const SUPERGRUPOS = {
  animais: "seres vivos", plantas: "seres vivos", frutas: "alimentos", comidas: "alimentos",
  ceu: "natureza", casa: "objetos", brinquedos: "objetos", roupas: "objetos", escola: "objetos",
  transportes: "transportes", lugares: "lugares", formas: "formas",
};
const grupoDe = (simbolo) =>
  Object.entries(GRUPOS_FIGURAS).find(([, simbolos]) => [...new Intl.Segmenter().segment(simbolos)].some((p) => p.segment === simbolo))?.[0] ?? null;

/** Letras de som vizinho, que a criança confunde ao falar o nome (Letra inicial). L/R ficam de fora: o R inicial não soa como L. */
const SONS_VIZINHOS = { b: "p", p: "b", f: "v", v: "f", t: "d", d: "t", m: "n", n: "m", c: "g", g: "c", s: "z", z: "s" };

/** Regra de um conjunto de escolha (ticket 04): letra ou sílaba inicial, pista, ou nenhuma. */
function regraDaEscolha(conjunto) {
  if (conjunto.inicio) return { tipo: "inicio", inicio: normalizar(conjunto.inicio) };
  if (conjunto.pista) return { tipo: "pista" };
  return null;
}

/**
 * Distrações parecidas com a resposta (homologação de 2026-11-27):
 * - letra (`inicio` de uma letra): a distração começa com a letra de som vizinho;
 * - sílaba (`inicio` de duas ou mais letras): a distração começa com a mesma letra;
 * - pista: a distração é do mesmo grupo de figuras da resposta.
 */
function distracoesParecidas(conjunto, correta, distratores) {
  const regra = regraDaEscolha(conjunto);
  if (regra?.tipo === "inicio") {
    const { inicio } = regra;
    const primeira = (opcao) => normalizar(opcao.nome)[0];
    const alvo = inicio.length > 1 ? inicio[0] : SONS_VIZINHOS[inicio];
    return distratores.filter((d) => primeira(d) === alvo).length;
  }
  if (regra?.tipo === "pista") {
    const grupo = grupoDe(correta.simbolo);
    return grupo ? distratores.filter((d) => grupoDe(d.simbolo) === grupo).length : 0;
  }
  return 0;
}

/** 2 por distrator do mesmo grupo da resposta, 1 se só do mesmo supergrupo. */
function semelhancaComResposta(resposta, distratores) {
  const g = grupoDe(resposta.simbolo);
  if (!g) return 0;
  return distratores.reduce((total, d) => {
    const gd = grupoDe(d.simbolo);
    return total + (gd === g ? 2 : gd && SUPERGRUPOS[gd] === SUPERGRUPOS[g] ? 1 : 0);
  }, 0);
}

/** Letra (Forme a palavra) ou número (Do menor ao maior): a peça mostra o próprio nome. */
const ehNumero = (simbolo) => /^\d+$/.test(simbolo);
const ehAutodescritiva = (simbolo) => ehNumero(simbolo) || /^\p{Lu}$/u.test(simbolo);

const NOME_FORMA = { circulo: "circulo", quadrado: "quadrado", triangulo: "triangulo", losango: "losango" };

/** Cenas do motor diferencas (ticket 08): 5 colunas de 44 px cabem em 320 px; de 3 a 7 diferenças. */
const COLUNAS_CENA_MAX = 5;
const DIFERENCAS_MIN = 3;
const DIFERENCAS_MAX = 7;

/**
 * Ligue os pontos (ticket 09): quadro de 100 × 100, desenhado com margem (116 unidades de lado).
 * No celular de 320 px o desenho tem cerca de 270 px, então 9 de distância dão uns 21 px entre os
 * centros (pontos e números não se encostam; o toque prioriza o ponto esperado num alvo de 44 px);
 * um traço a menos de 5 de outro ponto parece passar por ele. A figura ocupa ao menos 60 do quadro.
 */
const QUADRO_TRACADO = 100;
const PONTOS_MIN = 5;
const PONTOS_MAX = 30;
const DISTANCIA_MIN_PONTOS = 9;
const DISTANCIA_MIN_TRACO = 5;
const MEDIDA_MIN_FIGURA = 60;

/**
 * Métrica principal (tem de crescer), secundárias (o empate passa se uma delas cresce)
 * e métricas que não podem cair. No labirinto, passos sozinhos não mediam dificuldade
 * (homologação H10, 2026-11-26): o que cresce são as decisões no caminho.
 * PILOTO-01, ticket 14b: os `extras` candidatos, deducoes, span, composicao, discriminacao, essenciais, ordens e livres
 * são medidas de desafio cognitivo usadas pela régua por nível (`REGUA_DESAFIO` em lib-regua-niveis.mjs).
 */
const METRICAS = {
  labirinto: { principal: "decisoes", secundarias: [], naoCaem: ["passos"], extras: ["juncoes", "becos"] },
  // PILOTO-01, ticket 14c (GOV-JOG-19-13): pares figura↔sombra válidos são outra dimensão da mesma habilidade.
  memoria: { principal: "pares", secundarias: ["semelhanca", "sombras"] },
  // Homologação de 2026-11-27: "parecidas" mede o quanto as distrações confundem (letra/pista)
  // e desempata a progressão; "proporcao" é a fração das distrações que são parecidas.
  escolha: { principal: "opcoes", secundarias: ["semelhanca", "parecidas"], extras: ["proporcao"] },
  sequencia: { principal: "periodo", secundarias: ["comprimento", "lacunaNoMeio"] },
  // Ticket 13: Pequenos com nome, Médios sem nome, Grandes com intrusas; a pista sai nos empates.
  // PILOTO-01, ticket 02 (PIL-P03-02): intrusa plausível (do mesmo cenário, fora da história) desempata.
  ordenacao: { principal: "cenas", secundarias: ["semNomes", "intrusas", "semPista", "plausiveis"], extras: ["candidatos"] },
  // Ticket 12: Sudoku cresce em casas vazias; Robô com setas, em curvas (comandos a planejar).
  sudoku: { principal: "vazias", secundarias: ["tamanho"], extras: ["deducoes"] },
  robo: { principal: "curvas", secundarias: [], naoCaem: ["passos"], extras: ["decisoes"] },
  // DEV-CAT-M1-CONTEUDO, ticket 05: caminho mais longo; cores e trocas não aliviam; decisões desempatam.
  cores: { principal: "passos", secundarias: ["decisoes"], naoCaem: ["cores", "trocas"] },
  // DEV-CAT-M1-CONTEUDO, ticket 11: rio mais longo; canal, pedras, curvas e correnteza não aliviam.
  barquinho: { principal: "comprimento", secundarias: [], naoCaem: ["estreitamento", "pedras", "curvas", "correnteza"] },
  // V2-JOGOS-2D, ticket 02 (RAP-04): mais pedras (a móvel conta uma); no empate, percurso de coleta mais
  // longo, mais contorno ou pedra móvel com alcance maior. O alcance não volta a cair.
  // PILOTO-01, ticket 14a (PIL-P03-10): o que cresce são os desvios obrigatórios — trechos retos que batem de
  // frente numa pedra em qualquer ordem de coleta; pedras, percurso, contorno e alcance desempatam.
  estrelas: { principal: "desvios", secundarias: ["pedras", "percurso", "contorno", "alcance"], naoCaem: ["alcance"] },
  // V2-JOGOS-2D, ticket 03 (CRI): meta cresce; tipos, tamanho e trocas iniciais desempatam e não caem.
  cobrinha: { principal: "quantidade", secundarias: ["bloqueios", "profundidade", "segmentos"], extras: ["essenciais", "ordens", "livres"] },
  // V2-JOGOS-2D, ticket 05 (ORQ-03): soma dos toques; no empate, músicos, ecos e consecutivos.
  orquestra: { principal: "toques", secundarias: ["musicos", "ecos", "consecutivos"], extras: ["span"] },
  // V2-JOGOS-2D, ticket 06 (FEI-03): soma dos itens; no empate, mistos, pico e triplos.
  feira: { principal: "itens", secundarias: ["mistos", "pico", "triplos"], extras: ["composicao"] },
  // PILOTO-01, ticket 13 (PIL-P04-02): peças que a água encontra na solução mais fácil; no empate, peças a
  // mudar desde o início, comportas no caminho, montagens que o reservatório elimina e canteiros.
  canais: { principal: "decisoes", secundarias: ["mudancas", "comportas", "armadilhas", "canteiros"] },
  // PILOTO-01, ticket 14 (PIL-P04-02; reexecução após 14b): encaixes errados plausíveis medidos pela geometria
  // (contorno e corte); no empate, pares de figuras confundíveis. Peças a mais só desempatam por último.
  "quebra-cabeca": { principal: "discriminacao", secundarias: ["parecidas", "pecas"] },
  cristais: { principal: "meta", secundarias: ["tipos", "tamanho", "trocas"], naoCaem: ["tipos", "tamanho"] },
  // DEV-CAT-M1-CONTEUDO, ticket 06: quantidades maiores; sobra (figuras do tipo além do pedido), variedade e
  // aproximação (distratores / vencedor perto do segundo) desempatam. Homologação de 2026-11-27: sobra e
  // aproximação não caem, senão a fase seguinte volta a ser "tocar todas" ou "ver de longe".
  // DEV-CAT-M1-CONTEUDO, ticket 07: mais itens; caixas e casos menos óbvios desempatam e não caem.
  classificar: { principal: "itens", secundarias: ["caixas", "menosObvios"], naoCaem: ["caixas", "menosObvios"] },
  // DEV-CAT-M1-CONTEUDO, ticket 08: cena com mais figuras; alvos (diferenças a achar) e sutis (troca ou
  // distrator do mesmo grupo) desempatam e não caem.
  diferencas: { principal: "figuras", secundarias: ["alvos", "sutis"], naoCaem: ["alvos", "sutis"] },
  // DEV-CAT-M1-CONTEUDO, ticket 09: mais pontos; a contagem de 2 em 2 desempata e não volta a 1 em 1.
  // PILOTO-01, ticket 02 (PIL-P03-03): curvas (mudanças de direção) medem a forma e desempatam.
  // PILOTO-01, ticket 14n (GOV-JOG-19-05): escolhas (passos com outro ponto quase tão perto quanto o próximo número)
  // medem o desafio espacial da busca; mais pontos num caminho previsível não sobem essa medida.
  tracado: { principal: "pontos", secundarias: ["passo", "curvas"], naoCaem: ["passo"], extras: ["escolhas"] },
  contagem: { principal: "quantidade", secundarias: ["sobra", "variedade", "aproximacao"], naoCaem: ["sobra", "aproximacao"] },
};

const normalizar = (texto) =>
  texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ").trim();
const palavras = (texto) => normalizar(texto).split(/\s+/).filter(Boolean);
const igualVisivel = (a, b) => a.simbolo === b.simbolo && normalizar(a.nome) === normalizar(b.nome);
const citaNomeInteiro = (texto, nome) => ` ${palavras(texto).join(" ")} `.includes(` ${palavras(nome).join(" ")} `);

/** Face objeto de um par da Memória: a que nomeia a figura (o item simples é a própria face). */
export const objetoDaMemoria = (item) => {
  const faces = Array.isArray(item.faces) ? item.faces : [item];
  return faces.find((face) => (face.face ?? "objeto") === "objeto") ?? faces[0];
};

/** Solução de um conjunto da Memória: as figuras pelo símbolo efetivo, sem face, ordem nem id (14c). */
export const chaveMemoria = (conjunto) => conjunto.map((item) => simboloEfetivo(objetoDaMemoria(item).simbolo)).sort().join(",");

/**
 * Pares figura↔sombra válidos da Memória (14c, GOV-JOG-19-13): exatamente uma face objeto e uma sombra do mesmo
 * símbolo efetivo, figura da curadoria de silhuetas (forma renderizada, `prisma/silhuetas-memoria.mjs`), com a
 * descrição curada como nome acessível, sem figura de contorno próximo no conjunto, sem citar o nome de outra figura e
 * sem repetir a descrição de outra sombra. Par normal mede 0; sombra inválida não conta e reprova.
 */
function medirSombras(conjunto, objetos) {
  const falhas = [];
  const presentes = objetos.map((o) => simboloEfetivo(o.simbolo));
  const descricoes = new Set();
  let validas = 0;
  for (const item of conjunto) {
    const faces = Array.isArray(item.faces) ? item.faces : null;
    if (!faces) {
      if (item.face === "sombra") falhas.push(["sombra", `“${item.nome}” com as duas cartas em sombra`]);
      continue;
    }
    const tipos = faces.map((face) => face.face ?? "objeto");
    if (!tipos.includes("sombra")) continue;
    const motivos = [];
    const objeto = faces.find((face) => (face.face ?? "objeto") === "objeto");
    const sombra = faces.find((face) => face.face === "sombra");
    if (faces.length !== 2 || !objeto || tipos.filter((t) => t === "sombra").length !== 1) {
      motivos.push(`par “${item.id}” sem exatamente uma face objeto e uma sombra`);
    } else {
      const efetivo = simboloEfetivo(objeto.simbolo);
      const curadoria = silhuetaDe(objeto.simbolo);
      if (simboloEfetivo(sombra.simbolo) !== efetivo) {
        motivos.push(`sombra ${sombra.simbolo} no par de ${objeto.simbolo}`);
      } else if (!curadoria) {
        motivos.push(`${objeto.simbolo} fora da curadoria de silhuetas`);
      } else {
        if (sombra.nome !== curadoria.descricao) motivos.push(`descrição da sombra de ${objeto.simbolo} fora da curadoria`);
        const parecidas = presentes.filter((s) => curadoria.proximas.includes(s));
        if (parecidas.length) motivos.push(`sombra de ${objeto.simbolo} confundível com ${parecidas.join(" ")}`);
        const citadas = objetos.filter((o) => citaNomeInteiro(sombra.nome, o.nome));
        if (citadas.length) motivos.push(`a sombra de ${objeto.simbolo} cita ${listaNomes(citadas.map((o) => o.nome))}`);
      }
      const descricao = normalizar(sombra.nome);
      if (descricoes.has(descricao)) motivos.push(`duas sombras com a descrição “${sombra.nome}”`);
      descricoes.add(descricao);
    }
    if (motivos.length) falhas.push(["sombra", motivos.join("; ")]);
    else validas += 1;
  }
  return { validas, falhas };
}
const listaNomes = (nomes) => nomes.map((nome) => `“${nome}”`).join(", ");

/**
 * O texto cita o nome (ou palavra derivada dele): alguma palavra começa pelo radical
 * de uma palavra do nome (a palavra sem a última letra, com ao menos três letras).
 */
function citaNome(texto, nome) {
  const radicais = palavras(nome).filter((p) => p.length >= 3).map((p) => p.slice(0, Math.max(3, p.length - 1)));
  return palavras(texto).some((p) => radicais.some((r) => p.startsWith(r)));
}

// ---------- Nome × figura ----------

function conferirFigura(item) {
  const termos = VOCABULARIO_FIGURAS[item.simbolo];
  if (!termos) return `${item.simbolo} sem referência no vocabulário revisado`;
  if (palavras(item.nome).some((p) => termos.some((t) => p.startsWith(t)))) return null;
  return `“${item.nome}” não corresponde a ${item.simbolo} (${termos.join(", ")})`;
}

function conferirPeca(peca) {
  const p = palavras(peca.nome);
  if (p.includes(NOME_FORMA[peca.forma]) && p.includes(normalizar(peca.cor))) return null;
  return `“${peca.nome}” não corresponde a ${peca.forma} ${peca.cor}`;
}

// ---------- Labirinto ----------

const VIZINHOS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const aberta = (mapa, l, c) => Boolean(mapa[l]?.[c]) && mapa[l][c] !== "#";

function localizar(mapa, marco) {
  const pontos = [];
  mapa.forEach((linha, l) => [...linha].forEach((celula, c) => celula === marco && pontos.push([l, c])));
  return pontos;
}

/**
 * Menor percurso que passa por todos os pontos P (qualquer ordem) e termina em F.
 * Devolve as células visitadas, do início à chegada, ou null se não houver.
 */
function menorPercurso(mapa) {
  const [inicio] = localizar(mapa, "I");
  const [chegada] = localizar(mapa, "F");
  if (!inicio || !chegada) return null;
  const pontos = localizar(mapa, "P");
  const todos = (1 << pontos.length) - 1;
  const marca = (l, c, m) => {
    const i = pontos.findIndex(([pl, pc]) => pl === l && pc === c);
    return i < 0 ? m : m | (1 << i);
  };
  const origem = [inicio[0], inicio[1], marca(inicio[0], inicio[1], 0)];
  const fila = [origem];
  const anterior = new Map([[origem.join("/"), null]]);
  for (let i = 0; i < fila.length; i += 1) {
    const [l, c, m] = fila[i];
    if (l === chegada[0] && c === chegada[1] && m === todos) {
      const celulas = [];
      for (let chave = [l, c, m].join("/"); chave; chave = anterior.get(chave)) {
        celulas.unshift(chave.split("/").slice(0, 2).map(Number));
      }
      return celulas;
    }
    for (const [dl, dc] of VIZINHOS) {
      const [nl, nc] = [l + dl, c + dc];
      if (!aberta(mapa, nl, nc)) continue;
      const nm = marca(nl, nc, m);
      const chave = `${nl}/${nc}/${nm}`;
      if (anterior.has(chave)) continue;
      anterior.set(chave, [l, c, m].join("/"));
      fila.push([nl, nc, nm]);
    }
  }
  return null;
}

const saidas = (mapa, l, c) => VIZINHOS.filter(([dl, dc]) => aberta(mapa, l + dl, c + dc)).length;

/**
 * Decisão: célula do percurso em que a criança tem mais de um caminho para seguir,
 * sem contar o lado de onde veio (no início, duas saídas; depois, três ou mais).
 */
function contarDecisoes(mapa, celulas) {
  return celulas.slice(0, -1).filter(([l, c], i) => saidas(mapa, l, c) >= (i === 0 ? 2 : 3)).length;
}

function avaliarMapa(mapa) {
  let juncoes = 0;
  let becos = 0;
  mapa.forEach((linha, l) =>
    [...linha].forEach((celula, c) => {
      if (celula === "#") return;
      const n = saidas(mapa, l, c);
      if (n >= 3) juncoes += 1;
      if (n === 1 && celula !== "I" && celula !== "F") becos += 1;
    }),
  );
  const celulas = menorPercurso(mapa);
  return {
    metricas: {
      decisoes: celulas ? contarDecisoes(mapa, celulas) : 0,
      passos: celulas ? celulas.length - 1 : 0,
      juncoes,
      becos,
    },
    falhas: celulas ? [] : [["solucao", "sem caminho do início à chegada passando pelos pontos"]],
  };
}

/** Mudanças de direção ao longo do percurso (Robô com setas). */
function contarCurvas(celulas) {
  let curvas = 0;
  for (let i = 2; i < celulas.length; i += 1) {
    const [a, b, c] = [celulas[i - 2], celulas[i - 1], celulas[i]];
    if (b[0] - a[0] !== c[0] - b[0] || b[1] - a[1] !== c[1] - b[1]) curvas += 1;
  }
  return curvas;
}

// ---------- Sudoku ----------

const CAIXAS = { 4: [2, 2], 6: [2, 3] };

function gradeValida(grade, n) {
  const [bl, bc] = CAIXAS[n] ?? [0, 0];
  const conjuntos = [];
  for (let i = 0; i < n; i += 1) {
    conjuntos.push(grade[i]);
    conjuntos.push(grade.map((linha) => linha[i]));
  }
  for (let l = 0; l < n; l += bl) {
    for (let c = 0; c < n; c += bc) {
      conjuntos.push(grade.slice(l, l + bl).flatMap((linha) => linha.slice(c, c + bc)));
    }
  }
  return conjuntos.every((v) => v.length === n && new Set(v).size === n && v.every((x) => x >= 1 && x <= n));
}

/** Conta soluções até `limite` (backtracking). */
function contarSolucoes(grade, n, limite = 2) {
  const [bl, bc] = CAIXAS[n];
  const g = grade.map((linha) => [...linha]);
  let total = 0;
  const pode = (l, c, v) => {
    for (let i = 0; i < n; i += 1) if (g[l][i] === v || g[i][c] === v) return false;
    const l0 = l - (l % bl);
    const c0 = c - (c % bc);
    for (let i = l0; i < l0 + bl; i += 1) for (let j = c0; j < c0 + bc; j += 1) if (g[i][j] === v) return false;
    return true;
  };
  const resolver = (pos) => {
    if (total >= limite) return;
    if (pos === n * n) { total += 1; return; }
    const [l, c] = [Math.floor(pos / n), pos % n];
    if (g[l][c]) { resolver(pos + 1); return; }
    for (let v = 1; v <= n; v += 1) {
      if (!pode(l, c, v)) continue;
      g[l][c] = v;
      resolver(pos + 1);
      g[l][c] = 0;
    }
  };
  resolver(0);
  return total;
}

/**
 * Rodadas de dedução encadeada (ticket 14b): a cada rodada preenchem-se juntas as casas que já se resolvem
 * (só um símbolo cabe na casa; sem nenhuma assim, o símbolo que só cabe num lugar da linha ou coluna). Casas
 * que só se resolvem depois de outras pedem mais rodadas; casas vazias todas resolvidas de cara dão 1.
 * atalho: grade que trava nessas duas regras conta só uma rodada a mais; evoluir se um sudoku exigir técnica maior.
 */
function contarDeducoes(inicial, n) {
  const [bl, bc] = CAIXAS[n];
  const g = inicial.map((linha) => [...linha]);
  const indices = [...Array(n).keys()];
  const simbolosPossiveis = (l, c) => {
    const usados = new Set([...g[l], ...g.map((linha) => linha[c])]);
    const l0 = l - (l % bl);
    const c0 = c - (c % bc);
    for (let i = l0; i < l0 + bl; i += 1) for (let j = c0; j < c0 + bc; j += 1) usados.add(g[i][j]);
    return indices.map((i) => i + 1).filter((v) => !usados.has(v));
  };
  let rodadas = 0;
  while (g.some((linha) => linha.includes(0))) {
    const vazias = indices.flatMap((l) => indices.filter((c) => !g[l][c]).map((c) => [l, c]));
    let jogadas = vazias.map(([l, c]) => [l, c, simbolosPossiveis(l, c)]).filter(([, , v]) => v.length === 1).map(([l, c, [v]]) => [l, c, v]);
    if (!jogadas.length) {
      const soCabeAquiNaLinhaOuColuna = (l, c, v) => {
        const daLinha = vazias.filter(([linha]) => linha === l);
        const daColuna = vazias.filter(([, coluna]) => coluna === c);
        return [daLinha, daColuna].some((casas) => casas.filter(([a, b]) => simbolosPossiveis(a, b).includes(v)).length === 1);
      };
      for (const [l, c] of vazias) {
        const v = simbolosPossiveis(l, c).find((simbolo) => soCabeAquiNaLinhaOuColuna(l, c, simbolo));
        if (v) jogadas.push([l, c, v]);
      }
    }
    rodadas += 1;
    if (!jogadas.length) break;
    jogadas.forEach(([l, c, v]) => (g[l][c] = v));
  }
  return rodadas;
}

const lerGrade = (linhas) => linhas.map((linha) => [...linha].map((x) => (x === "." ? 0 : Number(x))));

const espelhoHorizontal = (mapa) => mapa.map((linha) => [...linha].reverse().join(""));
const espelhoVertical = (mapa) => [...mapa].reverse();

// ---------- Por motor: variantes, métricas e falhas ----------

// ---------- Caminho de cores (ticket 05) ----------

const CORES_CAMINHO = ["a", "v", "m", "r"];
// Ordem fixa dos vizinhos: baixo, direita, cima, esquerda (caminho determinístico).
const VIZINHOS_CORES = [[1, 0], [0, 1], [-1, 0], [0, -1]];

/**
 * Pode pisar na casa com a cor indicada? Partida e chegada sempre; casa de troca (maiúscula)
 * sempre, e ele muda a cor; casa comum só se for da cor indicada. Devolve a cor seguinte,
 * ou null se não pode pisar.
 */
function pisarCores(linhas, l, c, cor) {
  const casa = linhas[l]?.[c];
  if (casa == null || casa === "#") return null;
  if (casa === "I" || casa === "F") return cor;
  if (CORES_CAMINHO.includes(casa.toLowerCase()) && casa === casa.toUpperCase()) return casa.toLowerCase();
  return casa === cor ? cor : null;
}

/** Menor caminho pelo par (casa, cor), da partida à chegada; null se não houver. */
function caminhoCores(linhas, corInicial) {
  const inicio = localizar(linhas, "I")[0];
  const chave = (l, c, cor) => `${l}/${c}/${cor}`;
  const anterior = new Map([[chave(...inicio, corInicial), null]]);
  const fila = [[...inicio, corInicial]];
  for (let i = 0; i < fila.length; i += 1) {
    const [l, c, cor] = fila[i];
    if (linhas[l][c] === "F") {
      const caminho = [];
      for (let k = chave(l, c, cor); k; k = anterior.get(k)) {
        const [kl, kc, kcor] = k.split("/");
        caminho.unshift([Number(kl), Number(kc), kcor]);
      }
      return caminho;
    }
    for (const [dl, dc] of VIZINHOS_CORES) {
      const proximaCor = pisarCores(linhas, l + dl, c + dc, cor);
      if (proximaCor == null || anterior.has(chave(l + dl, c + dc, proximaCor))) continue;
      anterior.set(chave(l + dl, c + dc, proximaCor), chave(l, c, cor));
      fila.push([l + dl, c + dc, proximaCor]);
    }
  }
  return null;
}

// ---------- Barquinho no rio (ticket 11) ----------

/**
 * Análise do rio, própria da régua e independente da simulação da web. O barco ocupa uma
 * casa e anda por água (`.`, `f` ou `B`), descendo ou virando para o lado; não sobe.
 * Devolve se há rota até a última linha e os becos sem saída: casas alcançáveis a partir
 * da partida que não chegam à última linha. Sem tempo e sem perder (M03 §15), nenhuma
 * casa pode prender o barco.
 */
function analisarRioBarquinho(rio) {
  const livre = (l, c) => [".", "f", "B"].includes(rio[l]?.[c]);
  const passos = (l, c) => [[l + 1, c], [l, c - 1], [l, c + 1]].filter(([nl, nc]) => livre(nl, nc));
  const alcancadas = new Set();
  const fila = [[0, rio[0].indexOf("B")]];
  alcancadas.add(fila[0].join("/"));
  for (let i = 0; i < fila.length; i += 1) {
    for (const [nl, nc] of passos(...fila[i])) {
      if (alcancadas.has(`${nl}/${nc}`)) continue;
      alcancadas.add(`${nl}/${nc}`);
      fila.push([nl, nc]);
    }
  }
  // Casas que chegam à última linha: propagação de baixo para cima até estabilizar.
  const chegam = new Set();
  for (let c = 0; c < rio[0].length; c += 1) if (livre(rio.length - 1, c)) chegam.add(`${rio.length - 1}/${c}`);
  for (let mudou = true; mudou; ) {
    mudou = false;
    for (let l = rio.length - 2; l >= 0; l -= 1) {
      for (let c = 0; c < rio[l].length; c += 1) {
        if (!livre(l, c) || chegam.has(`${l}/${c}`)) continue;
        if (passos(l, c).some(([nl, nc]) => chegam.has(`${nl}/${nc}`))) {
          chegam.add(`${l}/${c}`);
          mudou = true;
        }
      }
    }
  }
  return {
    rota: chegam.has(fila[0].join("/")),
    becos: [...alcancadas].filter((casa) => !chegam.has(casa)).map((casa) => casa.split("/").map(Number)),
  };
}

/** Canal de cada linha: primeira e última casa que não é margem. */
function canalDa(linha) {
  const esquerda = [...linha].findIndex((c) => c !== "#");
  const direita = linha.length - 1 - [...linha].reverse().findIndex((c) => c !== "#");
  return { esquerda, direita, largura: esquerda < 0 ? 0 : direita - esquerda + 1 };
}

// ---------- Ligue os pontos (ticket 09) ----------

const distancia = ([ax, ay], [bx, by]) => Math.hypot(bx - ax, by - ay);
const orientacao = (a, b, c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));

/** Os segmentos se cortam num ponto interno aos dois (encostar na ponta não conta). */
function segmentosSeCruzam([a, b], [c, d]) {
  const [o1, o2, o3, o4] = [orientacao(a, b, c), orientacao(a, b, d), orientacao(c, d, a), orientacao(c, d, b)];
  return o1 * o2 < 0 && o3 * o4 < 0;
}

function distanciaAoSegmento(p, [a, b]) {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const tamanho2 = dx * dx + dy * dy;
  const t = tamanho2 === 0 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / tamanho2));
  return distancia(p, [a[0] + t * dx, a[1] + t * dy]);
}

/**
 * Figura reconhecível: o contorno (com o traço que volta ao primeiro ponto) não se cruza e não
 * passa por cima de outro ponto. Devolve as falhas com os números que a criança vê.
 */
function conferirContorno(pontos, rotulos) {
  const falhas = [];
  const n = pontos.length;
  const segmentos = pontos.map((p, i) => ({ ab: [p, pontos[(i + 1) % n]], de: rotulos[i], ate: rotulos[(i + 1) % n], i }));
  const vizinhos = (s, t) => Math.abs(s.i - t.i) <= 1 || Math.abs(s.i - t.i) === n - 1;
  segmentos.forEach((s) => {
    pontos.forEach((p, k) => {
      if (k !== s.i && k !== (s.i + 1) % n && distanciaAoSegmento(p, s.ab) < DISTANCIA_MIN_TRACO) {
        falhas.push(["figura", `o traço do ${s.de} ao ${s.ate} passa por cima do ponto ${rotulos[k]}`]);
      }
    });
    segmentos.forEach((t) => {
      if (t.i > s.i && !vizinhos(s, t) && segmentosSeCruzam(s.ab, t.ab)) {
        falhas.push(["figura", `o traço do ${s.de} ao ${s.ate} cruza o do ${t.de} ao ${t.ate}`]);
      }
    });
  });
  return falhas;
}

/** Virada mínima que conta como mudança de direção no traço (PIL-P03-03). */
const VIRADA_MIN_GRAUS = 30;

/** Pontos onde o traço (fechado) muda de direção em 30° ou mais. */
function contarViradas(pontos) {
  if (!Array.isArray(pontos) || pontos.length < 3 || pontos.some((p) => !Array.isArray(p) || p.length !== 2)) return 0;
  const n = pontos.length;
  return pontos.filter((b, i) => {
    const [a, c] = [pontos[(i - 1 + n) % n], pontos[(i + 1) % n]];
    const giro = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]);
    const graus = Math.abs(((giro + 3 * Math.PI) % (2 * Math.PI)) - Math.PI) * (180 / Math.PI);
    return graus >= VIRADA_MIN_GRAUS - 1e-9;
  }).length;
}

/** Outro ponto ainda não ligado a até 1,5× a distância do próximo número é uma escolha plausível (14n). */
const FATOR_ESCOLHA = 1.5;

/**
 * Passos (sem o traço que fecha a figura) em que algum ponto ainda não ligado está quase tão perto quanto o
 * próximo número: ali a proximidade não basta e a criança precisa achar o número (GOV-JOG-19-05). Num contorno
 * denso e regular o próximo é sempre o vizinho óbvio, então mais pontos não somam escolhas.
 */
function contarEscolhas(pontos) {
  let escolhas = 0;
  for (let i = 0; i < pontos.length - 1; i += 1) {
    const alcance = FATOR_ESCOLHA * distancia(pontos[i], pontos[i + 1]);
    if (pontos.slice(i + 2).some((p) => distancia(pontos[i], p) <= alcance)) escolhas += 1;
  }
  return escolhas;
}

function avaliarTracado(conjunto) {
  const falhas = [];
  const pontos = conjunto.pontos ?? [];
  const passo = conjunto.passo;
  // 14n: passo inválido não vira 0 (a falha de solução já o acusa e a régua vê a métrica não finita).
  const metricas = { pontos: pontos.length, passo: Number.isInteger(passo) ? passo : Number.NaN, curvas: contarViradas(pontos) };
  if (!Array.isArray(pontos) || pontos.some((p) => !Array.isArray(p) || p.length !== 2 || !p.every(Number.isFinite))) {
    // Sem pontos válidos a escolha não é medida: NaN, nunca 0 (a régua por nível acusa a métrica não finita).
    return { metricas: { ...metricas, curvas: Number.NaN, escolhas: Number.NaN }, falhas: [["solucao", "pontos precisam ser pares [x, y]"]] };
  }
  metricas.escolhas = contarEscolhas(pontos);
  if (pontos.length < PONTOS_MIN || pontos.length > PONTOS_MAX) {
    falhas.push(["solucao", `${pontos.length} pontos: o jogo pede de ${PONTOS_MIN} a ${PONTOS_MAX}`]);
  }
  if (passo !== 1 && passo !== 2) falhas.push(["solucao", `passo ${passo}: a contagem vai de 1 em 1 ou de 2 em 2`]);
  if (!Number.isInteger(conjunto.inicio) || conjunto.inicio < 1) falhas.push(["solucao", `início ${conjunto.inicio} inválido`]);
  const rotulos = pontos.map((_, i) => (conjunto.inicio ?? 1) + i * (Number.isInteger(passo) ? passo : 1));
  pontos.forEach(([x, y], i) => {
    if (x < 0 || y < 0 || x > QUADRO_TRACADO || y > QUADRO_TRACADO) {
      falhas.push(["solucao", `ponto ${rotulos[i]} fora do quadro de ${QUADRO_TRACADO} × ${QUADRO_TRACADO}`]);
    }
  });
  pontos.forEach((p, i) => {
    for (let j = i + 1; j < pontos.length; j += 1) {
      const d = distancia(p, pontos[j]);
      if (d < DISTANCIA_MIN_PONTOS) {
        falhas.push(["solucao", `pontos ${rotulos[i]} e ${rotulos[j]} sobrepostos (distância ${Math.round(d)}; mínimo ${DISTANCIA_MIN_PONTOS})`]);
      }
    }
  });
  if (pontos.length >= 3) falhas.push(...conferirContorno(pontos, rotulos));
  const medida = (eixo) => Math.max(...pontos.map((p) => p[eixo])) - Math.min(...pontos.map((p) => p[eixo]));
  const [largura, altura] = [medida(0), medida(1)];
  if (Math.max(largura, altura) < MEDIDA_MIN_FIGURA) {
    falhas.push(["figura", `figura com ${largura} de largura e ${altura} de altura: a maior medida precisa de ao menos ${MEDIDA_MIN_FIGURA}`]);
  }
  const erro = conferirFigura({ nome: conjunto.nome ?? "", simbolo: conjunto.simbolo });
  if (erro) falhas.push(["nome-figura", erro]);
  // A figura é a surpresa: enunciado e dica não dizem o nome dela.
  if (conjunto.nome && citaNome(conjunto.enunciado ?? "", conjunto.nome)) {
    falhas.push(["rotulo", `o enunciado entrega a figura (“${conjunto.nome}”)`]);
  }
  if (conjunto.nome && conjunto.dica && citaNome(conjunto.dica, conjunto.nome)) {
    falhas.push(["dica", `a dica entrega a figura (“${conjunto.nome}”)`]);
  }
  return { metricas, falhas };
}

// ---------- Trilha das Estrelas (V2-JOGOS-2D, ticket 02) ----------

/**
 * Medidas da cena, iguais às da simulação da web (o check:e5 confere): área 4:3, distâncias em
 * alturas da área com o x multiplicado pelo aspecto.
 */
export const MEDIDAS_ESTRELAS = { aspecto: 4 / 3, raioRaposa: 0.04, raioColeta: 0.075, totalEstrelas: 5 };
const RAIO_PEDRA_ESTRELAS = { minimo: 0.02, maximo: 0.12 };
/** Grade da análise de caminho, em alturas da área; a folga mantém a rota longe da borda das pedras. */
const CELULA_ESTRELAS = 0.01;
const FOLGA_ESTRELAS = 0.01;
/** Meia largura da estrela desenhada: ela não encosta em pedra nem em outra estrela. */
const MEIA_ESTRELA = 0.03;

const metrico = ([x, y]) => [x * MEDIDAS_ESTRELAS.aspecto, y];
const distanciaEstrelas = (a, b) => Math.hypot(...metrico([b[0] - a[0], b[1] - a[1]]));

/** Distância do ponto ao trecho horizontal percorrido pela pedra móvel. */
function distanciaAoTrechoMovel(ponto, movel) {
  const x = Math.min(Math.max(ponto[0], movel.centro - movel.alcance), movel.centro + movel.alcance);
  return distanciaEstrelas(ponto, [x, movel.y]);
}

/**
 * Grade de casas livres para o centro da raposa: dentro da área e longe das pedras fixas.
 * A pedra móvel fica de fora: ela passa, e a criança espera (sem relógio, E5-F04).
 */
function gradeEstrelas(pedras) {
  const { aspecto, raioRaposa } = MEDIDAS_ESTRELAS;
  const colunas = Math.round(aspecto / CELULA_ESTRELAS) + 1;
  const linhas = Math.round(1 / CELULA_ESTRELAS) + 1;
  const livre = new Uint8Array(colunas * linhas);
  for (let j = 0; j < linhas; j += 1) {
    for (let i = 0; i < colunas; i += 1) {
      const [mx, my] = [i * CELULA_ESTRELAS, j * CELULA_ESTRELAS];
      const naArea = mx >= raioRaposa && mx <= aspecto - raioRaposa && my >= raioRaposa && my <= 1 - raioRaposa;
      const longe = pedras.every(([x, y, r]) => Math.hypot(mx - x * aspecto, my - y) >= r + raioRaposa + FOLGA_ESTRELAS);
      livre[j * colunas + i] = naArea && longe ? 1 : 0;
    }
  }
  return { colunas, linhas, livre };
}

/** Casa livre mais perto do ponto, a no máximo `alcance`; `null` se não houver. */
function casaPerto(grade, ponto, alcance) {
  const [mx, my] = metrico(ponto);
  const passos = Math.ceil(alcance / CELULA_ESTRELAS);
  const [ci, cj] = [Math.round(mx / CELULA_ESTRELAS), Math.round(my / CELULA_ESTRELAS)];
  let melhor = null;
  for (let j = cj - passos; j <= cj + passos; j += 1) {
    for (let i = ci - passos; i <= ci + passos; i += 1) {
      if (i < 0 || j < 0 || i >= grade.colunas || j >= grade.linhas || !grade.livre[j * grade.colunas + i]) continue;
      const d = Math.hypot(i * CELULA_ESTRELAS - mx, j * CELULA_ESTRELAS - my);
      if (d <= alcance && (!melhor || d < melhor.d)) melhor = { casa: j * grade.colunas + i, d };
    }
  }
  return melhor?.casa ?? null;
}

const VIZINHOS_I = [1, -1, 0, 0, 1, 1, -1, -1];
const VIZINHOS_J = [0, 0, 1, -1, 1, -1, 1, -1];
const VIZINHOS_CUSTO = [1, 1, 1, 1, Math.SQRT2, Math.SQRT2, Math.SQRT2, Math.SQRT2];

/**
 * Menores distâncias (em alturas da área) da casa de origem às casas livres; 8 vizinhos.
 * Com `alvos`, para assim que todos estiverem resolvidos.
 */
function caminhosEstrelas(grade, origem, alvos = null) {
  const { colunas, livre } = grade;
  const dist = new Float64Array(livre.length).fill(Infinity);
  const anterior = new Int32Array(livre.length).fill(-1);
  // Fila de prioridade em arrays tipados (cada casa entra no máximo uma vez por vizinha).
  const chaves = new Float64Array(livre.length * 8 + 1);
  const casas = new Int32Array(livre.length * 8 + 1);
  let tamanho = 0;
  const trocar = (a, b) => {
    const chave = chaves[a];
    const casa = casas[a];
    chaves[a] = chaves[b];
    casas[a] = casas[b];
    chaves[b] = chave;
    casas[b] = casa;
  };
  const inserir = (chave, casa) => {
    let k = tamanho++;
    chaves[k] = chave;
    casas[k] = casa;
    while (k > 0 && chaves[(k - 1) >> 1] > chaves[k]) { trocar(k, (k - 1) >> 1); k = (k - 1) >> 1; }
  };
  const retirar = () => {
    const topo = casas[0];
    tamanho -= 1;
    chaves[0] = chaves[tamanho];
    casas[0] = casas[tamanho];
    for (let k = 0; ;) {
      const e = 2 * k + 1;
      const d = e + 1;
      let menor = k;
      if (e < tamanho && chaves[e] < chaves[menor]) menor = e;
      if (d < tamanho && chaves[d] < chaves[menor]) menor = d;
      if (menor === k) break;
      trocar(menor, k);
      k = menor;
    }
    return topo;
  };
  dist[origem] = 0;
  inserir(0, origem);
  const pendentes = new Set(alvos ?? []);
  while (tamanho) {
    const d = chaves[0];
    const casa = retirar();
    if (d > dist[casa]) continue;
    if (alvos) {
      pendentes.delete(casa);
      if (pendentes.size === 0) break;
    }
    const i = casa % colunas;
    const j = (casa - i) / colunas;
    for (let v = 0; v < 8; v += 1) {
      const di = VIZINHOS_I[v];
      const dj = VIZINHOS_J[v];
      const custo = VIZINHOS_CUSTO[v];
      const ni = i + di;
      const nj = j + dj;
      if (ni < 0 || nj < 0 || ni >= colunas || nj >= grade.linhas) continue;
      const vizinha = nj * colunas + ni;
      // Na diagonal, as duas casas do canto também precisam estar livres: a rota não corta a pedra.
      if (!livre[vizinha] || (di && dj && (!livre[j * colunas + ni] || !livre[nj * colunas + i]))) continue;
      const nova = d + custo * CELULA_ESTRELAS;
      if (nova < dist[vizinha]) {
        dist[vizinha] = nova;
        anterior[vizinha] = casa;
        inserir(nova, vizinha);
      }
    }
  }
  return { dist, anterior };
}

/**
 * Trecho reto bloqueado de frente: passa perto do centro da pedra a menos de FRENTE_PEDRA do raio de
 * bloqueio (pedra + raposa). A simulação da web (COSSENO_RASPAO = 0,5) para abaixo de ~0,87; 0,8 dá folga.
 * O trecho termina ao alcançar a estrela (raio de coleta), como na tela.
 */
const FRENTE_PEDRA = 0.8;
function trechoBloqueado(a, b, pedras) {
  const total = distanciaEstrelas(a, b);
  const fim = total > MEDIDAS_ESTRELAS.raioColeta
    ? [b[0] - ((b[0] - a[0]) * MEDIDAS_ESTRELAS.raioColeta) / total, b[1] - ((b[1] - a[1]) * MEDIDAS_ESTRELAS.raioColeta) / total]
    : a;
  return pedras.some(([x, y, r]) => distanciaAoSegmentoEstrelas([x, y], a, fim) < FRENTE_PEDRA * (r + MEDIDAS_ESTRELAS.raioRaposa));
}

function distanciaAoSegmentoEstrelas(p, a, b) {
  const [ax, ay] = metrico(a);
  const [bx, by] = metrico(b);
  const [px, py] = metrico(p);
  const comprimento2 = (bx - ax) ** 2 + (by - ay) ** 2;
  const t = comprimento2 === 0 ? 0 : Math.min(1, Math.max(0, ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / comprimento2));
  return Math.hypot(px - (ax + t * (bx - ax)), py - (ay + t * (by - ay)));
}

/**
 * Desvios obrigatórios: na ordem de coleta mais favorável, quantos trechos retos (largada → estrela →
 * estrela) batem de frente numa pedra fixa. 0 com pedras = toque direto em cada estrela resolve.
 * Devolve também a ordem que realiza o mínimo, para o teste da simulação conferir os trechos.
 */
export function desviosEstrelas({ raposa, estrelas, pedras = [] }) {
  const pontos = [raposa, ...estrelas];
  const bloqueado = pontos.map((a) => pontos.map((b) => (a === b ? 0 : trechoBloqueado(a, b, pedras) ? 1 : 0)));
  let melhor = { desvios: Infinity, ordem: [] };
  const seguir = (atual, usados, total, ordem) => {
    if (total >= melhor.desvios) return;
    if (ordem.length === estrelas.length) { melhor = { desvios: total, ordem }; return; }
    for (let k = 1; k <= estrelas.length; k += 1) {
      if (!(usados & (1 << k))) seguir(k, usados | (1 << k), total + bloqueado[atual][k], [...ordem, k - 1]);
    }
  };
  seguir(0, 1, 0, []);
  return melhor;
}

/** Menor percurso que sai da largada (índice 0) e passa por todas as estrelas (5 estrelas: 120 ordens). */
function menorColeta(distancias, n) {
  let melhor = Infinity;
  const seguir = (atual, usados, total) => {
    if (total >= melhor) return;
    if (usados === (1 << n) - 1) { melhor = total; return; }
    for (let k = 1; k <= n; k += 1) {
      if (!(usados & (1 << (k - 1)))) seguir(k, usados | (1 << (k - 1)), total + distancias[atual][k]);
    }
  };
  seguir(0, 0, 0);
  return melhor;
}

/** Distâncias pela grade entre largada e estrelas; `null` onde não há caminho. */
function distanciasEstrelas(grade, casas) {
  const alvos = casas.filter((casa) => casa != null);
  return casas.map((origem) => {
    if (origem == null) return casas.map(() => null);
    const { dist } = caminhosEstrelas(grade, origem, alvos);
    return casas.map((destino) => (Number.isFinite(dist[destino]) ? dist[destino] : null));
  });
}

/**
 * Rota pela grade entre dois pontos, desviando das pedras fixas; pontos normalizados.
 * O check:e5 a usa para conduzir a simulação da web até cada estrela (RAP-ACE).
 */
export function rotaEstrelas(cenario, de, ate) {
  const grade = gradeEstrelas(cenario.pedras ?? []);
  const origem = casaPerto(grade, de, 0.05);
  const destino = casaPerto(grade, ate, MEDIDAS_ESTRELAS.raioColeta * 0.8);
  if (origem == null || destino == null) return null;
  const { anterior, dist } = caminhosEstrelas(grade, origem, [destino]);
  if (!Number.isFinite(dist[destino])) return null;
  const rota = [];
  for (let casa = destino; casa !== -1; casa = anterior[casa]) {
    rota.unshift([((casa % grade.colunas) * CELULA_ESTRELAS) / MEDIDAS_ESTRELAS.aspecto, Math.floor(casa / grade.colunas) * CELULA_ESTRELAS]);
  }
  return rota;
}

const coordenadaValida = (v) => typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 1;
const pontoValido = (p) => Array.isArray(p) && p.length === 2 && p.every(coordenadaValida);
const raioValido = (r) => typeof r === "number" && r >= RAIO_PEDRA_ESTRELAS.minimo && r <= RAIO_PEDRA_ESTRELAS.maximo;

function conferirFormaEstrelas({ raposa, estrelas, pedras, pedraMovel }) {
  const falhas = [];
  const { totalEstrelas } = MEDIDAS_ESTRELAS;
  if (!pontoValido(raposa)) falhas.push("raposa fora da área");
  if (estrelas.length !== totalEstrelas) falhas.push(`${estrelas.length} estrelas; a fase tem ${totalEstrelas}`);
  estrelas.forEach((p, k) => { if (!pontoValido(p)) falhas.push(`estrela ${k + 1} fora da área`); });
  pedras.forEach((p, k) => {
    if (!Array.isArray(p) || p.length !== 3 || !pontoValido(p.slice(0, 2)) || !raioValido(p[2])) falhas.push(`pedra ${k + 1} inválida`);
  });
  if (pedraMovel) {
    const { centro, y, alcance, raio, velocidade } = pedraMovel;
    const valida = coordenadaValida(y) && alcance > 0 && coordenadaValida(centro - alcance) && coordenadaValida(centro + alcance) &&
      raioValido(raio) && typeof velocidade === "number" && velocidade > 0 && velocidade <= 3;
    if (!valida) falhas.push("pedra móvel inválida");
  }
  return falhas;
}

function conferirEspacosEstrelas({ raposa, estrelas, pedras, pedraMovel }) {
  const { raioRaposa } = MEDIDAS_ESTRELAS;
  const falhas = [];
  if (pedras.some(([x, y, r]) => distanciaEstrelas(raposa, [x, y]) < r + raioRaposa)) falhas.push("a raposa começa sobre uma pedra");
  estrelas.forEach((estrela, k) => {
    if (pedras.some(([x, y, r]) => distanciaEstrelas(estrela, [x, y]) < r + MEIA_ESTRELA)) falhas.push(`estrela ${k + 1} encosta em uma pedra`);
    if (estrelas.some((outra, o) => o < k && distanciaEstrelas(estrela, outra) < 2 * MEIA_ESTRELA + 0.02)) falhas.push(`estrela ${k + 1} encosta em outra estrela`);
  });
  if (!pedraMovel) return falhas;
  const folga = pedraMovel.raio + raioRaposa;
  if (distanciaAoTrechoMovel(raposa, pedraMovel) < folga) falhas.push("a pedra móvel passa pela largada");
  estrelas.forEach((estrela, k) => {
    if (distanciaAoTrechoMovel(estrela, pedraMovel) < folga) falhas.push(`a pedra móvel passa sobre a estrela ${k + 1}`);
  });
  pedras.forEach(([x, y, r], k) => {
    if (distanciaAoTrechoMovel([x, y], pedraMovel) < r + pedraMovel.raio) falhas.push(`a pedra móvel passa sobre a pedra ${k + 1}`);
  });
  return falhas;
}

/**
 * RAP-04 e RAP-ACE: as cinco estrelas têm caminho a partir da largada, desviando das pedras fixas;
 * o trecho da pedra móvel deixa largada, estrelas e pedras livres. Métricas: pedras (a móvel conta
 * uma), percurso de coleta mais curto, contorno que as pedras obrigam e alcance da pedra móvel.
 */
function avaliarEstrelas(variante) {
  const cenario = { estrelas: [], pedras: [], ...variante };
  const { raposa, estrelas, pedras, pedraMovel } = cenario;
  const { totalEstrelas, raioColeta } = MEDIDAS_ESTRELAS;
  const metricas = { desvios: 0, pedras: pedras.length + (pedraMovel ? 1 : 0), percurso: 0, contorno: 0, alcance: pedraMovel ? Math.round(pedraMovel.alcance * 100) : 0 };
  const forma = conferirFormaEstrelas(cenario);
  if (forma.length) return { metricas, falhas: forma.map((detalhe) => ["solucao", detalhe]) };
  const espacos = conferirEspacosEstrelas(cenario);
  if (espacos.length) return { metricas, falhas: espacos.map((detalhe) => ["solucao", detalhe]) };

  const comPedras = gradeEstrelas(pedras);
  const casas = [casaPerto(comPedras, raposa, 0.05), ...estrelas.map((e) => casaPerto(comPedras, e, raioColeta * 0.8))];
  if (casas[0] == null) return { metricas, falhas: [["solucao", "a raposa começa encostada em pedra ou borda"]] };
  const distancias = distanciasEstrelas(comPedras, casas);
  const semCaminho = casas.slice(1).flatMap((casa, k) => (casa == null || distancias[0][k + 1] == null ? [k + 1] : []));
  if (semCaminho.length) return { metricas, falhas: semCaminho.map((k) => ["solucao", `estrela ${k} sem caminho até a raposa`]) };

  // Contorno: percurso com as pedras menos o percurso na mesma grade sem pedras (o erro da grade se cancela).
  // Sem pedras, a área é um retângulo: a menor rota em 8 vizinhos é a distância octil, sem busca.
  const semPedras = gradeEstrelas([]);
  const casasLivres = [raposa, ...estrelas].map((p) => casaPerto(semPedras, p, 0.05));
  const octil = (a, b) => {
    const di = Math.abs((a % semPedras.colunas) - (b % semPedras.colunas));
    const dj = Math.abs(Math.floor(a / semPedras.colunas) - Math.floor(b / semPedras.colunas));
    return (Math.max(di, dj) + (Math.SQRT2 - 1) * Math.min(di, dj)) * CELULA_ESTRELAS;
  };
  const percurso = menorColeta(distancias, totalEstrelas);
  const reto = menorColeta(casasLivres.map((a) => casasLivres.map((b) => octil(a, b))), totalEstrelas);
  metricas.percurso = Math.round(percurso * 100);
  metricas.contorno = Math.max(0, Math.round((percurso - reto) * 100));
  metricas.desvios = desviosEstrelas(cenario).desvios;
  // PIL-P03-04 e 14a: pedra fixa que nenhum trecho reto encontra de frente é decorativa.
  const falhas = pedras.length > 0 && metricas.desvios === 0
    ? [["desvio", "as pedras fixas não mudam a rota: há ordem de coleta com todos os trechos retos livres"]]
    : [];
  return { metricas, falhas };
}

/** Cenário em texto, com estrelas e pedras em ordem: a ordem da lista não muda a fase. */
function chaveEstrelas({ raposa, estrelas = [], pedras = [], pedraMovel }, espelhar = false) {
  const x = (v) => (espelhar ? 1 - v : v).toFixed(3);
  const ponto = ([px, py, ...resto]) => [x(px), py.toFixed(3), ...resto.map((r) => r.toFixed(3))].join(",");
  const movel = pedraMovel ? [x(pedraMovel.centro), pedraMovel.y, pedraMovel.alcance, pedraMovel.raio].join(",") : "-";
  return [ponto(raposa), estrelas.map(ponto).sort().join(";"), pedras.map(ponto).sort().join(";"), movel].join("|");
}

/** CRI: combinação inicial e contagem de trocas válidas (espelho leve da simulação web). */
function combinacaoCristais(celulas) {
  const n = celulas.length;
  const marcas = new Set();
  for (let l = 0; l < n; l += 1) {
    for (let c = 0; c < n; ) {
      let f = c + 1;
      while (f < n && celulas[l][f] === celulas[l][c]) f += 1;
      if (f - c >= 3) for (let k = c; k < f; k += 1) marcas.add(`${l},${k}`);
      c = f;
    }
  }
  for (let c = 0; c < n; c += 1) {
    for (let l = 0; l < n; ) {
      let f = l + 1;
      while (f < n && celulas[f][c] === celulas[l][c]) f += 1;
      if (f - l >= 3) for (let k = l; k < f; k += 1) marcas.add(`${k},${c}`);
      l = f;
    }
  }
  return marcas.size;
}

function trocaCristaisGera(celulas, a, b) {
  const g = celulas.map((linha) => [...linha]);
  const t = g[a[0]][a[1]];
  g[a[0]][a[1]] = g[b[0]][b[1]];
  g[b[0]][b[1]] = t;
  return combinacaoCristais(g) > 0;
}

function contarTrocasCristais(celulas) {
  const n = celulas.length;
  let total = 0;
  for (let l = 0; l < n; l += 1) {
    for (let c = 0; c < n; c += 1) {
      for (const [dl, dc] of [[0, 1], [1, 0]]) {
        const l2 = l + dl;
        const c2 = c + dc;
        if (l2 >= n || c2 >= n) continue;
        if (trocaCristaisGera(celulas, [l, c], [l2, c2])) total += 1;
      }
    }
  }
  return total;
}

/** Canais do Jardim: o motor do tabuleiro (fonte única) resolve e mede; ver `canais/motor.ts`. */
const motorCanais = () => fonteWeb("componentes/desenvolvimento/jogos/canais/motor");

function avaliarCanais(fase) {
  const M = motorCanais();
  const vazias = { decisoes: 0, mudancas: 0, comportas: 0, armadilhas: 0, canteiros: 0 };
  const forma = M.problemasDeForma(fase);
  if (forma.length) return { metricas: vazias, falhas: forma.map((p) => ["solucao", p]) };
  const med = M.medir(fase);
  if (!med) return { metricas: vazias, falhas: [["solucao", "busca do solucionador estourou o teto"]] };
  const falhas = [];
  if (med.solucoes === 0) falhas.push(["solucao", "sem montagem que regue tudo dentro do reservatório"]);
  if (med.solucoes > 2) falhas.push(["solucao", `${med.solucoes} montagens resolvem: desafio frouxo`]);
  if (med.resolvidaNoInicio) falhas.push(["solucao", "começa resolvida"]);
  const { decisoes, mudancas, comportas, armadilhas, canteiros } = med;
  return { metricas: { decisoes, mudancas, comportas, armadilhas, canteiros }, falhas };
}

/** Mesma fase de cabeça para baixo (N ↔ S): não conta como variante nova. */
function espelharCanais(fase) {
  const virar = (m) => (m & 0b1010) | ((m & 1) << 2) | ((m & 4) >> 2);
  const y = (v) => motorCanais().ALTURA - 1 - v;
  return {
    fonte: [fase.fonte[0], y(fase.fonte[1]), virar(fase.fonte[2])],
    reservatorio: fase.reservatorio,
    canteiros: fase.canteiros.map(([cx, cy, m]) => [cx, y(cy), virar(m)]),
    pecas: fase.pecas.map((p) => ({ ...p, y: y(p.y), m: virar(p.m) })),
  };
}

/** Quebra-cabeça da Clareira: o motor do tabuleiro (fonte única) confere a forma e mede; ver `quebra-cabeca/motor.ts`. */
const motorQuebraCabeca = () => fonteWeb("componentes/desenvolvimento/jogos/quebra-cabeca/motor");

function avaliarQuebraCabeca(fase) {
  const M = motorQuebraCabeca();
  const forma = M.problemasDeForma(fase);
  if (forma.length) return { metricas: { pecas: 0, parecidas: 0, discriminacao: 0 }, falhas: forma.map((p) => ["solucao", p]) };
  // Ticket 14: encaixes errados plausíveis pela geometria do tabuleiro (contorno e corte), não pela família declarada.
  return { metricas: M.medir(fase), falhas: [] };
}

/** Mesma fase espelhada (esquerda ↔ direita): não conta como variante nova. */
function espelharQuebraCabeca(fase) {
  const { LARGURA } = motorQuebraCabeca();
  const trocar = (peca) => (fase.figuras[Math.floor(peca / 2)].corte === "v" ? peca ^ 1 : peca);
  // No corte vertical, o espelho também inverte o desvio e o encaixe da costura.
  const virar = (f) => (f.corte === "v" && f.desvio !== undefined ? { desvio: -f.desvio, encaixe: -(f.encaixe ?? 1) } : {});
  return {
    figuras: fase.figuras.map((f) => ({ ...f, alvo: [LARGURA - f.alvo[0], f.alvo[1]], ...virar(f) })),
    ordem: [...fase.ordem].reverse().map(trocar),
  };
}

function avaliarCristais({ celulas, config }) {
  const falhas = [];
  const { tamanho, tipos, meta } = config;
  const metricas = { meta: meta ?? 0, tipos: tipos ?? 0, tamanho: tamanho ?? 0, trocas: 0 };
  if (!Array.isArray(celulas) || celulas.length !== tamanho || celulas.some((l) => l.length !== tamanho)) {
    falhas.push(["solucao", `grade fora de ${tamanho}×${tamanho}`]);
    return { metricas, falhas };
  }
  if (celulas.some((linha) => linha.some((v) => v < 0 || v >= tipos))) {
    falhas.push(["solucao", "célula com tipo fora da faixa"]);
  }
  if (combinacaoCristais(celulas) > 0) falhas.push(["solucao", "combinação já na abertura"]);
  metricas.trocas = contarTrocasCristais(celulas);
  if (metricas.trocas < 1) falhas.push(["solucao", "sem troca válida na abertura"]);
  return { metricas, falhas };
}

/**
 * Ticket 14b (GOV-JOG-19-03): grafo de quem bloqueia quem, com a regra do tabuleiro (cobra sai pela cabeça, em
 * linha reta, e para em qualquer corpo à frente). `essenciais` conta só as precedências da redução transitiva:
 * cobra atrás de outra já bloqueada pela mesma cadeia não soma. `ordens` conta as ordens de saída válidas.
 * atalho: regra do raio replicada de tabuleiro-cobrinha.ts (grade 8×8); evoluir exportando as dependências de
 * `analisarCobras` quando o tabuleiro ou a regra de parada mudarem.
 */
function grafoCobrinha(cobras) {
  const ocupacao = new Map(cobras.flatMap((corpo, i) => corpo.map((casa) => [casa, i])));
  const bloqueiam = cobras.map(([cabeca, pescoco]) => {
    const [dx, dy] = [(cabeca % 8) - (pescoco % 8), (cabeca >> 3) - (pescoco >> 3)];
    const frente = new Set();
    for (let x = (cabeca % 8) + dx, y = (cabeca >> 3) + dy; x >= 0 && x < 8 && y >= 0 && y < 8; x += dx, y += dy) {
      if (ocupacao.has(y * 8 + x)) frente.add(ocupacao.get(y * 8 + x));
    }
    return frente;
  });
  const alcance = bloqueiam.map((frente) => new Set(frente));
  for (let k = 0; k < cobras.length; k += 1) {
    alcance.forEach((alcanca) => alcanca.has(k) && alcance[k].forEach((j) => alcanca.add(j)));
  }
  const essenciais = bloqueiam.reduce(
    (total, frente) => total + [...frente].filter((j) => ![...frente].some((k) => k !== j && alcance[k].has(j))).length,
    0,
  );
  const todas = (1 << cobras.length) - 1;
  const memo = new Map();
  const ordens = (saiu) => {
    if (saiu === todas) return 1;
    if (!memo.has(saiu)) {
      const livres = cobras.map((_, i) => i).filter((i) => !(saiu >> i & 1) && [...bloqueiam[i]].every((j) => saiu >> j & 1));
      memo.set(saiu, livres.reduce((t, i) => t + ordens(saiu | (1 << i)), 0));
    }
    return memo.get(saiu);
  };
  return { essenciais, ordens: ordens(0) };
}

const MOTORES = {
  labirinto: {
    variantes: (config) => config.mapas ?? [],
    avaliar: (mapa) => avaliarMapa(mapa),
    chave: (mapa) => mapa.join("/"),
    espelhos: (mapa) => [espelhoHorizontal(mapa), espelhoVertical(mapa)].map((m) => m.join("/")),
    // Só as paredes: mover início, chegada ou pontos não cria variante nova.
    paredes: (mapa) => {
      const semMarcos = mapa.map((linha) => linha.replace(/[IFP]/g, "."));
      return [semMarcos, espelhoHorizontal(semMarcos), espelhoVertical(semMarcos)].map((m) => m.join("/"));
    },
  },
  cores: {
    variantes: (config) => config.mapas ?? [],
    avaliar({ cor, linhas }) {
      const falhas = [];
      const metricas = { passos: 0, decisoes: 0, cores: 0, trocas: 0 };
      const colunas = linhas?.[0]?.length ?? 0;
      if (!Array.isArray(linhas) || linhas.some((linha) => linha.length !== colunas || !/^[#IFavmrAVMR]+$/.test(linha))) {
        falhas.push(["solucao", "mapa de cores com linhas desiguais ou letras fora do alfabeto"]);
        return { metricas, falhas };
      }
      if (localizar(linhas, "I").length !== 1 || localizar(linhas, "F").length !== 1) {
        falhas.push(["solucao", "mapa de cores precisa de uma partida e uma chegada"]);
        return { metricas, falhas };
      }
      if (!CORES_CAMINHO.includes(cor)) {
        falhas.push(["solucao", `cor inicial inválida: ${cor}`]);
        return { metricas, falhas };
      }
      metricas.cores = new Set([...linhas.join("")].filter((casa) => CORES_CAMINHO.includes(casa.toLowerCase())).map((casa) => casa.toLowerCase())).size;
      const caminho = caminhoCores(linhas, cor);
      if (!caminho) {
        falhas.push(["solucao", "sem rota pela cor indicada até a chegada"]);
        return { metricas, falhas };
      }
      metricas.passos = caminho.length - 1;
      metricas.trocas = caminho.filter(([l, c]) => /[AVMR]/.test(linhas[l][c])).length;
      // Decisão: casa do caminho com mais de uma saída pela cor (sem contar a casa de onde veio).
      metricas.decisoes = caminho.slice(0, -1).filter(([l, c, corAqui], i) => {
        const veio = caminho[i - 1];
        return VIZINHOS_CORES.filter(([dl, dc]) =>
          !(veio && veio[0] === l + dl && veio[1] === c + dc) && pisarCores(linhas, l + dl, c + dc, corAqui) != null,
        ).length >= 2;
      }).length;
      return { metricas, falhas };
    },
    chave: ({ cor, linhas }) => `${cor}:${(linhas ?? []).join("/")}`,
  },
  barquinho: {
    variantes: (config) => (config.rios ?? []).map((rio) => ({ rio, correnteza: config.correnteza })),
    avaliar({ rio, correnteza }) {
      const falhas = [];
      const metricas = { comprimento: rio.length, estreitamento: 0, pedras: 0, curvas: 0, correnteza: correnteza ?? 0 };
      const colunas = rio[0]?.length ?? 0;
      if (rio.length < 2 || rio.some((linha) => linha.length !== colunas)) {
        falhas.push(["solucao", "linhas do rio com tamanhos diferentes"]);
        return { metricas, falhas };
      }
      if (rio.some((linha) => linha[0] !== "#" || linha.at(-1) !== "#")) falhas.push(["solucao", "rio sem margem nas bordas"]);
      if ([...rio[0]].filter((c) => c === "B").length !== 1 || rio.slice(1).some((l) => l.includes("B"))) {
        falhas.push(["solucao", "o barco (B) precisa estar uma vez, na primeira linha"]);
        return { metricas, falhas };
      }
      const { rota, becos } = analisarRioBarquinho(rio);
      if (!rota) {
        falhas.push(["solucao", "sem rota do barco até a margem final"]);
      } else {
        if (becos.length) falhas.push(["solucao", `beco sem saída em ${becos.length} casa(s): ${becos.slice(0, 5).map(([l, c]) => `(${l},${c})`).join(", ")}`]);
      }
      const canais = rio.map(canalDa);
      const casasCanal = canais.reduce((total, canal) => total + canal.largura, 0);
      const pedras = rio.reduce((total, linha) => total + [...linha].filter((c) => c === "o").length, 0);
      metricas.estreitamento = colunas - Math.min(...canais.map((canal) => canal.largura));
      metricas.pedras = casasCanal ? Math.round((100 * pedras) / casasCanal) : 0;
      metricas.curvas = canais.filter((canal, i) => i > 0 && (canal.esquerda !== canais[i - 1].esquerda || canal.direita !== canais[i - 1].direita)).length;
      return { metricas, falhas };
    },
    chave: ({ rio }) => rio.join("/"),
    espelhos: ({ rio }) => [rio.map((linha) => [...linha].reverse().join("")).join("/")],
  },
  estrelas: {
    variantes: (config) => config.cenarios ?? [],
    avaliar: avaliarEstrelas,
    chave: (cenario) => chaveEstrelas(cenario),
    espelhos: (cenario) => [chaveEstrelas(cenario, true)],
  },
  cobrinha: {
    variantes: config => config.cenarios ?? [],
    avaliar(cenario) {
      const resultado = fonteApi("desenvolvimento/jogos/tabuleiro-cobrinha").analisarCobras(cenario);
      if (!resultado) return { metricas: {}, falhas: [["solucao", "rota inválida ou dependência circular"]] };
      const m = resultado.metricas;
      const ok = m.lados >= 2 && (m.quantidade !== 4 || m.livres >= 2)
        && (m.quantidade !== 5 || m.profundidade >= 3)
        && (m.quantidade !== 6 || (m.maxBloqueios >= 2 && m.lados === 4));
      return { metricas: { ...m, ...grafoCobrinha(resultado.cobras) }, falhas: ok ? [] : [["solucao", "dependências fora da matriz COB"]] };
    },
    chave: cenario => JSON.stringify(cenario),
  },
  orquestra: {
    variantes: (config) => config.cenarios ?? [],
    avaliar(sequencias) {
      const falhas = [];
      if (!Array.isArray(sequencias) || sequencias.length !== 3) {
        return { metricas: { span: 0, toques: 0, musicos: 0, ecos: 0, consecutivos: 0 }, falhas: [["solucao", "faltam três sequências"]] };
      }
      if (new Set(sequencias).size !== 3) falhas.push(["solucao", "sequências repetidas"]);
      let consecutivos = 0;
      let ecos = 0;
      for (const seq of sequencias) {
        // Mesmo alfabeto do motor (motores-jogos.ts): Médio+ usa seis músicos, com T e E (HOM-08E-05).
        if (typeof seq !== "string" || seq.length < 2 || !/^[SOCRTE]+$/.test(seq)) {
          falhas.push(["solucao", "sequência inválida"]);
          continue;
        }
        for (let i = 1; i < seq.length; i += 1) {
          if (seq[i] === seq[i - 1]) consecutivos += 1;
        }
        for (let i = 0; i < seq.length; i += 1) {
          for (let j = i + 2; j < seq.length; j += 1) {
            if (seq[i] === seq[j]) ecos += 1;
          }
        }
      }
      const texto = sequencias.join("");
      // 14b: unidades a memorizar na maior sequência (nota repetida em seguida não é unidade nova).
      const unidades = (seq) => [...seq].filter((nota, i) => i === 0 || nota !== seq[i - 1]).length;
      return {
        metricas: {
          span: Math.max(...sequencias.map((seq) => (typeof seq === "string" ? unidades(seq) : 0))),
          toques: texto.length,
          musicos: new Set(texto).size,
          ecos,
          consecutivos,
        },
        falhas,
      };
    },
    chave: (sequencias) => sequencias.join("/"),
  },
  feira: {
    variantes: (config) => config.cenarios ?? [],
    avaliar(pedidos) {
      const falhas = [];
      if (!Array.isArray(pedidos) || pedidos.length !== 3) {
        return { metricas: { itens: 0, mistos: 0, pico: 0, triplos: 0, composicao: 0 }, falhas: [["solucao", "faltam três pedidos"]] };
      }
      if (new Set(pedidos.map((p) => (Array.isArray(p) ? p.join(",") : ""))).size !== 3) {
        falhas.push(["solucao", "pedidos repetidos"]);
      }
      let itens = 0;
      let mistos = 0;
      let pico = 0;
      let triplos = 0;
      let composicao = 0;
      for (const pedido of pedidos) {
        if (!Array.isArray(pedido) || pedido.length !== 3) {
          falhas.push(["solucao", "pedido inválido"]);
          continue;
        }
        const soma = pedido.reduce((a, b) => a + (Number.isInteger(b) ? b : 0), 0);
        if (soma < 1 || soma > 12) falhas.push(["solucao", "soma fora de 1 a 12"]);
        itens += soma;
        pico = Math.max(pico, soma);
        const tipos = pedido.filter((n) => n > 0).length;
        composicao += tipos;
        if (tipos >= 2) mistos += 1;
        if (tipos === 3) triplos += 1;
      }
      return { metricas: { itens, mistos, pico, triplos, composicao }, falhas };
    },
    chave: (pedidos) => pedidos.map((p) => p.join(",")).join("/"),
  },
  canais: {
    variantes: (config) => config.cenarios ?? [],
    avaliar: avaliarCanais,
    chave: (fase) => JSON.stringify(fase),
    espelhos: (fase) => [JSON.stringify(espelharCanais(fase))],
  },
  "quebra-cabeca": {
    variantes: (config) => config.cenarios ?? [],
    avaliar: avaliarQuebraCabeca,
    chave: (fase) => JSON.stringify(fase),
    espelhos: (fase) => [JSON.stringify(espelharQuebraCabeca(fase))],
  },
  cristais: {
    variantes: (config) => (config.cenarios ?? []).map((cenario) => ({ ...cenario, config })),
    avaliar: avaliarCristais,
    chave: ({ celulas }) => celulas.map((linha) => linha.join(",")).join("/"),
    espelhos: ({ celulas }) => [
      celulas.map((linha) => [...linha].reverse().join(",")).join("/"),
      [...celulas].reverse().map((linha) => linha.join(",")).join("/"),
    ],
  },
  robo: {
    variantes: (config) => config.mapas ?? [],
    avaliar(mapa) {
      const base = avaliarMapa(mapa);
      const celulas = menorPercurso(mapa);
      return { ...base, metricas: { ...base.metricas, curvas: celulas ? contarCurvas(celulas) : 0 } };
    },
    chave: (mapa) => mapa.join("/"),
    espelhos: (mapa) => [espelhoHorizontal(mapa), espelhoVertical(mapa)].map((m) => m.join("/")),
    paredes: (mapa) => {
      const semMarcos = mapa.map((linha) => linha.replace(/[IFP]/g, "."));
      return [semMarcos, espelhoHorizontal(semMarcos), espelhoVertical(semMarcos)].map((m) => m.join("/"));
    },
  },
  // Ticket 06: Conte e toque (marcar conta:true) e Qual tem mais?/menos (um grupo vencedor).
  contagem: {
    variantes: (config) => config.conjuntos ?? [],
    avaliar(conjunto) {
      const falhas = [];
      const metricas = { quantidade: 0, sobra: 0, variedade: 0, aproximacao: 0 };
      if (conjunto.modo === "tocar") {
        const figuras = conjunto.figuras ?? [];
        const alvo = conjunto.alvo;
        const corretas = figuras.filter((f) => f.conta === true);
        const distratores = figuras.filter((f) => f.conta === false);
        if (!Number.isInteger(alvo) || alvo < 1) falhas.push(["solucao", "alvo deve ser ao menos 1"]);
        else if (alvo > corretas.length) {
          falhas.push(["solucao", `alvo ${alvo} maior que as ${corretas.length} figura(s) que contam`]);
        } else if (alvo === corretas.length) {
          falhas.push(["contar", `o pedido é tocar todas as ${alvo} figuras do tipo: sem sobra, não é preciso contar`]);
        }
        if (figuras.some((f) => f.conta !== true && f.conta !== false)) {
          falhas.push(["solucao", "cada figura precisa de conta true ou false"]);
        }
        if (distratores.length === 0 && figuras.length > 0) {
          falhas.push(["solucao", "tocar precisa de ao menos um distrator"]);
        }
        const ids = figuras.map((f) => f.id);
        if (new Set(ids).size !== ids.length) falhas.push(["solucao", "figuras com ids duplicados"]);
        for (const figura of figuras) {
          const erro = conferirFigura(figura);
          if (erro) falhas.push(["nome-figura", erro]);
        }
        metricas.quantidade = Number.isInteger(alvo) ? alvo : 0;
        metricas.sobra = Math.max(0, corretas.length - metricas.quantidade);
        metricas.variedade = new Set(figuras.map((f) => f.simbolo)).size;
        metricas.aproximacao = distratores.length;
        if (conjunto.dica && Number.isInteger(alvo) && new RegExp(`\\b${alvo}\\b`).test(conjunto.dica)) {
          falhas.push(["dica", `a dica entrega o alvo (${alvo})`]);
        }
        return { metricas, falhas };
      }
      if (conjunto.modo === "comparar") {
        const grupos = conjunto.grupos ?? [];
        const criterio = conjunto.criterio;
        if (criterio !== "mais" && criterio !== "menos") falhas.push(["solucao", "critério deve ser mais ou menos"]);
        if (grupos.length < 2) falhas.push(["solucao", "comparar precisa de ao menos dois grupos"]);
        const ids = grupos.map((g) => g.id);
        if (new Set(ids).size !== ids.length) falhas.push(["solucao", "grupos com ids duplicados"]);
        for (const item of grupos) {
          if (!Number.isInteger(item.quantidade) || item.quantidade < 1) {
            falhas.push(["solucao", `quantidade inválida em “${item.id}”`]);
          }
          const erro = conferirFigura(item);
          if (erro) falhas.push(["nome-figura", erro]);
        }
        const quantidades = grupos.map((g) => g.quantidade);
        const extremo = criterio === "mais" ? Math.max(...quantidades) : Math.min(...quantidades);
        const vencedores = grupos.filter((g) => g.quantidade === extremo);
        if (vencedores.length !== 1) {
          falhas.push(["resposta-unica", `${vencedores.length} grupos empatam no critério “${criterio}”`]);
        } else if (conjunto.resposta !== vencedores[0].id) {
          falhas.push(["solucao", `resposta “${conjunto.resposta}” não é o grupo com ${criterio}`]);
        }
        if (conjunto.dica && vencedores[0] && citaNome(conjunto.dica, vencedores[0].nome)) {
          falhas.push(["dica", `a dica entrega a resposta (“${vencedores[0].nome}”)`]);
        }
        metricas.quantidade = Math.max(...quantidades);
        metricas.variedade = new Set(grupos.map((g) => g.simbolo)).size;
        // Vencedor mais perto do segundo colocado → aproximação maior (20 − diferença).
        // Homologação de 2026-11-27: maior − menor deixava a disputa real longe e fácil de ver.
        const ordem = [...quantidades].sort((a, b) => (criterio === "mais" ? b - a : a - b));
        metricas.aproximacao = ordem.length >= 2 ? 20 - Math.abs(ordem[0] - ordem[1]) : 0;
        return { metricas, falhas };
      }
      falhas.push(["solucao", `modo “${conjunto.modo}” desconhecido`]);
      return { metricas, falhas };
    },
    chave: (conjunto) => {
      if (conjunto.modo === "tocar") {
        const corretas = (conjunto.figuras ?? []).filter((f) => f.conta).map((f) => f.id).sort().join(",");
        return `tocar:${conjunto.alvo}:${corretas}:${(conjunto.figuras ?? []).map((f) => f.id).sort().join(",")}`;
      }
      return `comparar:${conjunto.criterio}:${conjunto.resposta}:${(conjunto.grupos ?? []).map((g) => `${g.id}=${g.quantidade}`).sort().join(",")}`;
    },
  },
  // Ticket 07 de DEV-CAT-M1-CONTEUDO: classificar em caixas. Cada item tem uma só caixa correta,
  // conferida contra a classificação revisada (CLASSIFICACAO_REVISADA); caixas iguais às revisadas.
  classificar: {
    variantes: (config) => config.conjuntos ?? [],
    avaliar(conjunto) {
      const falhas = [];
      const caixas = conjunto.caixas ?? [];
      const itens = conjunto.itens ?? [];
      const tema = conjunto.tema;
      const revisadas = CAIXAS_REVISADAS[tema];
      const curadoria = CLASSIFICACAO_REVISADA[tema];
      if (!revisadas || !curadoria) falhas.push(["solucao", `tema “${tema}” sem curadoria`]);
      if (caixas.length < 2) falhas.push(["solucao", "classificar precisa de ao menos duas caixas"]);
      const idsCaixas = caixas.map((c) => c.id);
      if (new Set(idsCaixas).size !== idsCaixas.length) falhas.push(["solucao", "caixas com ids duplicados"]);
      const idsItens = itens.map((i) => i.id);
      if (new Set(idsItens).size !== idsItens.length) falhas.push(["solucao", "itens com ids duplicados"]);
      for (const caixa of caixas) {
        const certa = revisadas?.[caixa.id];
        if (!certa) {
          falhas.push(["caixa", `caixa “${caixa.id}” fora das caixas revisadas de ${tema}`]);
        } else if (caixa.nome !== certa.nome || (caixa.cor ?? null) !== (certa.cor ?? null) || (caixa.simbolo ?? null) !== (certa.simbolo ?? null)) {
          falhas.push(["caixa", `caixa “${caixa.id}” precisa ser “${certa.nome}”, ${certa.cor ?? certa.simbolo}`]);
        }
        if (!itens.some((i) => i.caixa === caixa.id)) {
          falhas.push(["solucao", `caixa “${caixa.id}” sem item: toda caixa recebe ao menos um`]);
        }
      }
      let menosObvios = 0;
      for (const item of itens) {
        const erro = conferirFigura(item);
        if (erro) falhas.push(["nome-figura", erro]);
        const revisado = curadoria?.[item.simbolo];
        if (!revisado) {
          falhas.push(["classificacao", `${item.simbolo} sem classificação revisada em ${tema}`]);
          continue;
        }
        if (revisado.caixa !== item.caixa) {
          falhas.push(["classificacao", `“${item.nome}” vai em “${revisado.caixa}” pela curadoria, não em “${item.caixa}”`]);
        } else if (!idsCaixas.includes(item.caixa)) {
          falhas.push(["classificacao", `“${item.nome}” vai em “${item.caixa}”, caixa que não está na fase`]);
        }
        for (const outra of (revisado.evitarCom ?? []).filter((id) => idsCaixas.includes(id))) {
          falhas.push(["classificacao", `“${item.nome}” também caberia em “${outra}”: tire a caixa ou o item`]);
        }
        if (revisado.menosObvio) menosObvios += 1;
        for (const caixa of caixas.filter((c) => citaNome(item.nome, c.nome))) {
          falhas.push(["rotulo", `“${item.nome}” cita a caixa “${caixa.nome}”`]);
        }
        if (conjunto.dica && citaNome(conjunto.dica, item.nome)) {
          falhas.push(["dica", `a dica entrega a caixa de “${item.nome}”`]);
        }
      }
      return { metricas: { itens: itens.length, caixas: caixas.length, menosObvios }, falhas };
    },
    chave: (conjunto) => `${conjunto.tema}:${(conjunto.itens ?? []).map((i) => `${i.simbolo}>${i.caixa}`).sort().join(",")}`,
  },
  // Ticket 08 de DEV-CAT-M1-CONTEUDO: cenas em grade com as figuras Twemoji locais.
  // Encontre as diferenças: o número declarado é o número real, de 3 a 7. Ache o objeto escondido:
  // o objeto aparece uma só vez, entre distratores do mesmo grupo de figuras.
  diferencas: {
    variantes: (config) => config.conjuntos ?? [],
    avaliar(conjunto) {
      const falhas = [];
      const zero = { figuras: 0, alvos: 0, sutis: 0 };
      const colunas = conjunto.colunas;
      const escondido = conjunto.modo === "escondido";
      const cenas = escondido ? [conjunto.cena] : [conjunto.cenaA, conjunto.cenaB];
      if (!Number.isInteger(colunas) || colunas < 2) return { metricas: zero, falhas: [["solucao", "colunas inválidas"]] };
      if (colunas > COLUNAS_CENA_MAX) {
        falhas.push(["celular", `${colunas} colunas: no celular de 320 px a casa fica menor que 44 px (máximo ${COLUNAS_CENA_MAX})`]);
      }
      if (cenas.some((cena) => !Array.isArray(cena) || cena.length === 0 || cena.length % colunas !== 0)) {
        return { metricas: zero, falhas: [...falhas, ["solucao", `a cena não fecha a grade de ${colunas} colunas`]] };
      }
      if (!escondido && cenas[0].length !== cenas[1].length) {
        return { metricas: zero, falhas: [...falhas, ["solucao", "as duas cenas precisam ter o mesmo tamanho"]] };
      }
      // Toda figura da cena tem nome (leitor de tela e mensagens) e o nome corresponde à figura.
      const nomes = conjunto.nomes ?? {};
      for (const simbolo of new Set(cenas.flat().filter(Boolean))) {
        if (!nomes[simbolo]) {
          falhas.push(["nome-figura", `${simbolo} sem nome na cena`]);
          continue;
        }
        const erro = conferirFigura({ nome: nomes[simbolo], simbolo });
        if (erro) falhas.push(["nome-figura", erro]);
      }
      const figuras = cenas[0].filter(Boolean).length;
      if (escondido) {
        const vezes = conjunto.cena.filter((s) => s === conjunto.alvo).length;
        if (vezes !== 1) falhas.push(["solucao", `o objeto aparece ${vezes} vezes: precisa aparecer uma só`]);
        const grupo = grupoDe(conjunto.alvo);
        const sutis = grupo ? conjunto.cena.filter((s) => s && s !== conjunto.alvo && grupoDe(s) === grupo).length : 0;
        if (vezes === 1 && sutis === 0) falhas.push(["solucao", "sem distrator parecido com o objeto"]);
        return { metricas: { figuras, alvos: 1, sutis }, falhas };
      }
      const [a, b] = cenas;
      const indices = a.map((_, i) => i).filter((i) => (a[i] ?? null) !== (b[i] ?? null));
      if (conjunto.diferencas !== indices.length) {
        falhas.push(["solucao", `declara ${conjunto.diferencas} diferenças, mas as cenas têm ${indices.length}`]);
      } else if (indices.length < DIFERENCAS_MIN || indices.length > DIFERENCAS_MAX) {
        falhas.push(["solucao", `${indices.length} diferenças: o jogo pede de ${DIFERENCAS_MIN} a ${DIFERENCAS_MAX}`]);
      }
      // Sutil: a figura troca por outra do mesmo grupo (maçã → pera), em vez de sumir ou aparecer.
      const sutis = indices.filter((i) => a[i] && b[i] && grupoDe(a[i]) && grupoDe(a[i]) === grupoDe(b[i])).length;
      if (conjunto.dica) {
        const envolvidas = new Set(indices.flatMap((i) => [a[i], b[i]]).filter(Boolean));
        for (const simbolo of envolvidas) {
          if (nomes[simbolo] && citaNome(conjunto.dica, nomes[simbolo])) {
            falhas.push(["dica", `a dica entrega a diferença “${nomes[simbolo]}”`]);
          }
        }
      }
      return { metricas: { figuras, alvos: indices.length, sutis }, falhas };
    },
    chave: (conjunto) => conjunto.modo === "escondido"
      ? `escondido:${conjunto.colunas}:${conjunto.alvo}:${(conjunto.cena ?? []).map((s) => s ?? ".").join(",")}`
      : `diferencas:${conjunto.colunas}:${(conjunto.cenaA ?? []).map((s) => s ?? ".").join(",")}|${(conjunto.cenaB ?? []).map((s) => s ?? ".").join(",")}`,
  },
  // Ticket 09 de DEV-CAT-M1-CONTEUDO: Ligue os pontos.
  tracado: {
    variantes: (config) => config.conjuntos ?? [],
    avaliar: avaliarTracado,
    chave: (conjunto) => `${conjunto.simbolo}:${(conjunto.pontos ?? []).map((p) => p.join(",")).join(" ")}`,
  },
  sudoku: {
    variantes: (config) => (config.grades ?? []).map((grade) => ({ grade, config })),
    avaliar({ grade, config }) {
      const falhas = [];
      const n = config.tamanho;
      const inicial = lerGrade(grade.inicial ?? []);
      const solucao = lerGrade(grade.solucao ?? []);
      if (!CAIXAS[n] || (config.simbolos ?? []).length !== n || !gradeValida(solucao, n)) {
        falhas.push(["solucao", "solução que não é um sudoku válido"]);
      } else if (inicial.some((linha, l) => linha.some((v, c) => v && v !== solucao[l][c]))) {
        falhas.push(["solucao", "casa dada diferente da solução"]);
      } else if (contarSolucoes(inicial, n) !== 1) {
        falhas.push(["resposta-unica", "a grade admite mais de uma solução"]);
      }
      for (const simbolo of config.simbolos ?? []) {
        const erro = conferirFigura(simbolo);
        if (erro) falhas.push(["nome-figura", erro]);
      }
      const deducoes = CAIXAS[n] ? contarDeducoes(inicial, n) : 0;
      return { metricas: { vazias: inicial.flat().filter((v) => !v).length, tamanho: n, deducoes }, falhas };
    },
    chave: ({ grade }) => `${(grade.inicial ?? []).join("/")}=${(grade.solucao ?? []).join("/")}`,
  },
  memoria: {
    variantes: (config) => config.conjuntos ?? [],
    avaliar(conjunto) {
      const falhas = [];
      const cartas = conjunto.flatMap((item) =>
        Array.isArray(item.faces) ? item.faces.map((face) => ({ ...face, id: item.id })) : [item, item],
      );
      const contagem = new Map();
      cartas.forEach((carta) => contagem.set(carta.id, (contagem.get(carta.id) ?? 0) + 1));
      if ([...contagem.values()].some((n) => n !== 2)) falhas.push(["solucao", "par sem exatamente duas cartas"]);
      const vazamentos = [];
      const objetos = [];
      for (const item of conjunto) {
        const faces = Array.isArray(item.faces) ? item.faces : [item];
        // A face objeto nomeia a figura; a outra (sombra) não pode repetir esse nome.
        const objeto = objetoDaMemoria(item);
        // 14c: a carta mostra a figura; o mesmo símbolo efetivo em dois pares é ambíguo, mesmo com nomes diferentes.
        if (objetos.some((outro) => simboloEfetivo(outro.simbolo) === simboloEfetivo(objeto.simbolo))) {
          falhas.push(["resposta-unica", `dois pares com a mesma figura “${objeto.nome}”`]);
        }
        objetos.push(objeto);
        const erro = conferirFigura(objeto);
        if (erro) falhas.push(["nome-figura", erro]);
        for (const face of faces) {
          if (face !== objeto && palavras(face.nome).join(" ").includes(palavras(objeto.nome).join(" "))) {
            vazamentos.push(face.nome);
          }
        }
      }
      if (vazamentos.length) falhas.push(["rotulo", `a sombra mostra o nome do objeto (${listaNomes(vazamentos)})`]);
      const sombras = medirSombras(conjunto, objetos);
      falhas.push(...sombras.falhas);
      // Semelhança: pares menos grupos distintos (mais pares do mesmo grupo, mais difícil).
      const grupos = new Set(objetos.map((o, i) => grupoDe(o.simbolo) ?? `sem-grupo-${i}`));
      return { metricas: { pares: contagem.size, semelhanca: contagem.size - grupos.size, sombras: sombras.validas }, falhas };
    },
    // 14c (GOV-JOG-19-13): a solução é o conjunto de figuras, pelo símbolo efetivo; trocar a face, a ordem ou o id
    // das mesmas figuras não faz solução nova.
    chave: (conjunto) => chaveMemoria(conjunto),
  },
  escolha: {
    variantes: (config) => config.conjuntos ?? [],
    avaliar(conjunto) {
      const falhas = [];
      const opcoes = conjunto.opcoes ?? [];
      const correta = opcoes.find((opcao) => opcao.id === conjunto.resposta);
      if (!correta) {
        falhas.push(["solucao", `resposta “${conjunto.resposta}” fora das opções`]);
      } else {
        const gemeas = opcoes.filter((opcao) => opcao !== correta && igualVisivel(opcao, correta));
        if (gemeas.length) falhas.push(["resposta-unica", `${gemeas.length + 1} opções iguais a “${correta.nome}”`]);
        const motivos = [];
        // Com nomes ocultos nos botões, o rótulo não aparece e não entrega a resposta.
        const visiveis = !conjunto.ocultarNomes;
        if (visiveis && normalizar(conjunto.enunciado) === normalizar(correta.nome)) motivos.push("o nome da resposta repete o enunciado");
        const nomes = opcoes.map((opcao) => normalizar(opcao.nome));
        const vezes = (nome) => nomes.filter((n) => n === nome).length;
        const distratoras = opcoes.filter((opcao) => opcao !== correta).map((opcao) => normalizar(opcao.nome));
        if (visiveis && vezes(normalizar(correta.nome)) === 1 && distratoras.every((nome) => vezes(nome) >= 2)) {
          motivos.push(`só a resposta tem nome diferente (“${correta.nome}”)`);
        }
        // Adivinha pela pista (ticket 04): a pista não diz o nome da resposta, nem em palavra derivada.
        const regra = regraDaEscolha(conjunto);
        if (regra?.tipo === "pista" && citaNome(conjunto.enunciado, correta.nome)) {
          motivos.push(`a pista diz o nome da resposta (“${correta.nome}”)`);
        }
        if (motivos.length) falhas.push(["rotulo", motivos.join("; ")]);
        // Dica de primeiro nível não pode dizer o nome da resposta.
        const dicaCita = regra?.tipo === "pista"
          ? citaNome(conjunto.dica ?? "", correta.nome)
          : conjunto.dica && ` ${palavras(conjunto.dica).join(" ")} `.includes(` ${palavras(correta.nome).join(" ")} `);
        if (dicaCita) falhas.push(["dica", `a dica entrega a resposta (“${correta.nome}”)`]);
        // Letra inicial (ticket 04): a resposta começa com a letra ou sílaba pedida, e só ela.
        if (regra?.tipo === "inicio") {
          const { inicio } = regra;
          const comeca = (opcao) => normalizar(opcao.nome).startsWith(inicio);
          const outras = opcoes.filter((opcao) => opcao !== correta && comeca(opcao));
          if (!comeca(correta)) {
            falhas.push(["solucao", `“${correta.nome}” não começa com ${conjunto.inicio}`]);
          } else if (outras.length) {
            falhas.push(["resposta-unica", `também começa com ${conjunto.inicio}: ${listaNomes(outras.map((opcao) => opcao.nome))}`]);
          }
        }
      }
      for (const opcao of opcoes) {
        const erro = conferirFigura(opcao);
        if (erro) falhas.push(["nome-figura", erro]);
      }
      const distratores = opcoes.filter((o) => o !== correta);
      const semelhanca = correta ? semelhancaComResposta(correta, distratores) : 0;
      const parecidas = correta ? distracoesParecidas(conjunto, correta, distratores) : 0;
      const proporcao = distratores.length ? parecidas / distratores.length : 1;
      return { metricas: { opcoes: opcoes.length, semelhanca, parecidas, proporcao }, falhas };
    },
    chave: (conjunto) => `${conjunto.resposta}:${(conjunto.opcoes ?? []).map((o) => o.id).sort().join(",")}`,
  },
  sequencia: {
    variantes: (config) => (config.padroes ?? []).map((padrao) => ({ padrao, config })),
    avaliar({ padrao, config }) {
      const falhas = [];
      const { comprimento, lacuna } = config;
      const posicao = lacuna % padrao.length;
      const evidencias = Array.from({ length: comprimento }, (_, i) => i).filter(
        (i) => i !== lacuna && i % padrao.length === posicao,
      );
      if (lacuna >= comprimento || evidencias.length === 0) {
        falhas.push(["solucao", "a peça que falta não aparece em outra posição da sequência"]);
      }
      for (const peca of padrao) {
        const erro = conferirPeca(peca);
        if (erro) falhas.push(["nome-figura", erro]);
      }
      return {
        metricas: { periodo: padrao.length, comprimento, lacunaNoMeio: lacuna < comprimento - 1 ? 1 : 0 },
        falhas,
      };
    },
    chave: ({ padrao }) => padrao.map((peca) => peca.id).join(","),
  },
  ordenacao: {
    variantes: (config) => config.conjuntos ?? [],
    avaliar(conjunto) {
      const falhas = [];
      const cenas = conjunto.cenas ?? [];
      const intrusas = conjunto.intrusas ?? [];
      const todas = [...cenas, ...intrusas];
      if (cenas.length < 2 || new Set(todas.map((cena) => cena.id)).size !== todas.length) {
        falhas.push(["solucao", "cenas insuficientes ou com ids repetidos"]);
      }
      // Sem nomes, a criança só vê a figura: duas peças com o mesmo símbolo também se confundem.
      const iguais = conjunto.ocultarNomes ? (a, b) => a.simbolo === b.simbolo : igualVisivel;
      if (todas.some((cena, i) => todas.some((outra, j) => j > i && iguais(cena, outra)))) {
        falhas.push(["resposta-unica", "duas peças iguais admitem mais de uma ordem"]);
      }
      // Do menor ao maior (ticket 12): a ordem certa é a crescente.
      if (cenas.every((cena) => ehNumero(cena.simbolo))) {
        const valores = cenas.map((cena) => Number(cena.simbolo));
        if (valores.some((v, i) => i > 0 && v <= valores[i - 1])) falhas.push(["solucao", "números fora da ordem crescente"]);
      }
      for (const cena of todas) {
        const erro = ehAutodescritiva(cena.simbolo)
          ? normalizar(cena.nome) === normalizar(cena.simbolo) ? null : `“${cena.nome}” não corresponde a ${cena.simbolo}`
          : conferirFigura(cena);
        if (erro) falhas.push(["nome-figura", erro]);
      }
      return {
        metricas: {
          cenas: cenas.length,
          semNomes: conjunto.ocultarNomes ? 1 : 0,
          intrusas: intrusas.length,
          semPista: conjunto.dica ? 0 : 1,
          plausiveis: intrusas.filter((intrusa) => intrusa.plausivel === true).length,
          // 14b: posições com mais de uma peça possível (todas menos a última) e intrusas que competem por elas.
          candidatos: Math.max(0, cenas.length - 1) + intrusas.filter((intrusa) => intrusa.plausivel === true).length,
        },
        falhas,
      };
    },
    chave: (conjunto) => (conjunto.cenas ?? []).map((cena) => cena.id).join(","),
  },
};

function avaliarVariedade(motor, variantes) {
  const falhas = [];
  const chaves = variantes.map(motor.chave);
  chaves.forEach((chave, i) => {
    for (let j = 0; j < i; j += 1) {
      if (chaves[j] === chave) {
        falhas.push(["variedade", `variante ${i + 1} repete a solução da variante ${j + 1}`, i + 1]);
      } else if (motor.espelhos?.(variantes[i]).includes(chaves[j])) {
        falhas.push(["variedade", `variante ${i + 1} é só espelhamento da variante ${j + 1}`, i + 1]);
      } else if (motor.paredes) {
        const [proprias, ...espelhadas] = motor.paredes(variantes[i]);
        const outras = motor.paredes(variantes[j])[0];
        if (proprias === outras) {
          falhas.push(["variedade", `variante ${i + 1} tem as mesmas paredes da variante ${j + 1}`, i + 1]);
        } else if (espelhadas.includes(outras)) {
          falhas.push(["variedade", `variante ${i + 1} tem as paredes espelhadas da variante ${j + 1}`, i + 1]);
        }
      }
    }
  });
  return falhas;
}

/**
 * Escolha com letra ou pista (homologação de 2026-11-27). Mais opções sozinhas não bastam:
 * - Médios: em cada fase, pelo menos metade das distrações é parecida;
 * - Grandes: todas as distrações são parecidas;
 * - dentro de cada trilha, as distrações parecidas não diminuem de uma fase para a outra;
 * - a média de distrações parecidas cresce de Pequenos para Médios e de Médios para Grandes.
 */
function avaliarDificuldadePorTrilha(jogo, fases) {
  if (jogo.tipoMecanica !== "escolha") return [];
  const regrada = jogo.fases.some((fase) => (fase.configuracao?.conjuntos ?? []).some((c) => regraDaEscolha(c) !== null));
  if (!regrada) return [];
  const trilhaDe = (fase) => fase.trilha ?? trilhaDaFase(fase.numero);
  const porTrilha = new Map();
  const falhas = [];
  jogo.fases.forEach((fase, i) => {
    const trilha = trilhaDe(fase);
    const { parecidas, proporcao, opcoes } = fases[i].metricas;
    // A fase vale pela variante mais fácil; a proporção é a menor entre as variantes.
    const distratores = Math.max(0, opcoes - 1);
    const contagem = `${Math.round(proporcao * distratores)} de ${distratores} distrações parecidas`;
    if (trilha === "medios" && proporcao < 0.5) falhas.push([fase.numero, `medios: ${contagem}; mínimo metade`]);
    if (trilha === "grandes" && proporcao < 1) falhas.push([fase.numero, `grandes: ${contagem}; todas precisam ser`]);
    const lista = porTrilha.get(trilha) ?? [];
    const anterior = lista.at(-1);
    if (anterior && parecidas < anterior.parecidas) {
      falhas.push([fase.numero, `parecidas ${anterior.parecidas} → ${parecidas} dentro de ${trilha}: a dificuldade cai`]);
    }
    lista.push({ numero: fase.numero, parecidas });
    porTrilha.set(trilha, lista);
  });
  const media = (lista) => lista.reduce((t, f) => t + f.parecidas, 0) / lista.length;
  const arred = (n) => Math.round(n * 10) / 10;
  const ordem = ["pequenos", "medios", "grandes"].filter((t) => porTrilha.has(t));
  for (let i = 1; i < ordem.length; i += 1) {
    const [antes, agora] = [porTrilha.get(ordem[i - 1]), porTrilha.get(ordem[i])];
    if (media(agora) <= media(antes)) {
      falhas.push([agora[0].numero, `distrações parecidas em ${ordem[i]} (${arred(media(agora))}) não passam das de ${ordem[i - 1]} (${arred(media(antes))})`]);
    }
  }
  return falhas;
}

/** Mecânicas com verificador na régua. */
export const temVerificador = (tipoMecanica) => Object.hasOwn(MOTORES, tipoMecanica);

/**
 * Avalia uma configuração jogável (a raiz da fase ou a de um nível). Devolve as variantes avaliadas
 * (métricas, falhas e chave da solução), as falhas de variedade e as métricas da variante mais fácil:
 * a criança pode cair em qualquer uma. Mecânica sem verificador devolve `null`.
 */
export function avaliarConfiguracao(tipoMecanica, configuracao) {
  const motor = MOTORES[tipoMecanica];
  if (!motor) return null;
  const { principal, secundarias, naoCaem = [], extras = [] } = METRICAS[tipoMecanica];
  const variantes = motor.variantes(configuracao ?? {});
  const avaliacoes = variantes.map((variante) => ({ ...motor.avaliar(variante), chave: motor.chave(variante) }));
  const metricas = {};
  for (const nome of [principal, ...secundarias, ...naoCaem, ...extras]) {
    metricas[nome] = avaliacoes.length ? Math.min(...avaliacoes.map((a) => a.metricas[nome])) : 0;
  }
  return { avaliacoes, variedade: avaliarVariedade(motor, variantes), metricas };
}

/**
 * Compara as métricas da variante mais fácil de duas configurações: a principal não cai; empatada,
 * alguma secundária cresce; as que `naoCaem` não caem. Devolve os motivos de reprovação.
 */
export function compararProgressao(tipoMecanica, antes, agora) {
  const { principal, secundarias, naoCaem = [] } = METRICAS[tipoMecanica];
  // 14n: métrica ausente ou não finita escaparia das comparações (NaN < x é falso); reprova sem comparar.
  const invalidas = [...new Set([principal, ...secundarias, ...naoCaem])].filter(
    (nome) => !Number.isFinite(antes?.[nome]) || !Number.isFinite(agora?.[nome]),
  );
  if (invalidas.length) return invalidas.map((nome) => `${nome} ${antes?.[nome]} → ${agora?.[nome]}: métrica ausente ou não finita`);
  const motivos = [];
  const trajeto = `${principal} ${antes[principal]} → ${agora[principal]}`;
  if (agora[principal] < antes[principal]) {
    motivos.push(`${trajeto}: a dificuldade cai`);
  } else if (agora[principal] === antes[principal] && !secundarias.some((s) => agora[s] > antes[s])) {
    motivos.push(`${trajeto}: a métrica do motor não cresce`);
  }
  for (const nome of naoCaem.filter((m) => agora[m] < antes[m])) {
    motivos.push(`${nome} ${antes[nome]} → ${agora[nome]}: a dificuldade cai`);
  }
  return motivos;
}

/**
 * Piora de uma mesma configuração entre duas versões: a principal ou uma métrica que não pode cair ficou
 * menor. atalho: piora só em secundária não é detectada; evoluir se a calibração precisar.
 */
export function compararPiora(tipoMecanica, antes, agora) {
  const { principal, naoCaem = [] } = METRICAS[tipoMecanica];
  return [principal, ...naoCaem]
    .filter((nome, i, lista) => lista.indexOf(nome) === i && agora[nome] < antes[nome])
    .map((nome) => `${nome} ${antes[nome]} → ${agora[nome]}`);
}

/**
 * Avalia o catálogo de jogos. `aprovado` é falso se houver qualquer falha.
 * Variantes e fases são numeradas a partir de 1.
 */
export function avaliarCatalogo(catalogo) {
  const falhas = [];
  const jogos = [];

  for (const jogo of catalogo) {
    const registrar = (fase, variante, regra, detalhe) =>
      falhas.push({ jogo: jogo.id, fase, ...(variante ? { variante } : {}), regra, detalhe });
    if (!temVerificador(jogo.tipoMecanica)) {
      registrar(undefined, undefined, "motor", `mecânica “${jogo.tipoMecanica}” sem verificador`);
      continue;
    }
    const fases = [];

    for (const fase of jogo.fases) {
      const { avaliacoes, variedade, metricas } = avaliarConfiguracao(jogo.tipoMecanica, fase.configuracao);
      if (avaliacoes.length < 2) registrar(fase.numero, undefined, "variedade", "fase com menos de duas variantes");
      avaliacoes.forEach(({ falhas: lista }, i) =>
        lista.forEach(([regra, detalhe]) => registrar(fase.numero, i + 1, regra, detalhe)),
      );
      variedade.forEach(([regra, detalhe, variante]) => registrar(fase.numero, variante, regra, detalhe));
      fases.push({ numero: fase.numero, metricas });
    }

    for (let i = 1; i < fases.length; i += 1) {
      compararProgressao(jogo.tipoMecanica, fases[i - 1].metricas, fases[i].metricas).forEach((motivo) =>
        registrar(fases[i].numero, undefined, "progressao", motivo),
      );
    }
    avaliarDificuldadePorTrilha(jogo, fases).forEach(([fase, detalhe]) => registrar(fase, undefined, "dificuldade-trilha", detalhe));
    jogos.push({ id: jogo.id, tipoMecanica: jogo.tipoMecanica, fases });
  }

  return { aprovado: falhas.length === 0, jogos, falhas };
}
