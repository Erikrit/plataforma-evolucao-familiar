/**
 * Encontre as diferenças e Ache o objeto escondido (DEV-CAT-M1-CONTEUDO, ticket 08).
 * Motor `diferencas`: cenas em grade montadas com as figuras Twemoji locais, com posições
 * sorteadas de forma determinística por jogo, fase e variante (mesma semente, mesma cena).
 * 15 fases × 2 jogos, três trilhas: mais figuras; mais diferenças (3 a 7) e trocas sutis
 * (figura trocada por outra do mesmo grupo); no objeto escondido, mais distratores parecidos.
 * Régua: npm run regua:jogos -w @pef/api -- --estrito (o número de diferenças declarado é o real).
 * No máximo 5 colunas: a casa fica com pelo menos 44 px no celular de 320 px.
 */

import { trilhaDaFase } from "./trilhas-jogos.mjs";

const DIFICULDADE_DA_TRILHA = { pequenos: "simples", medios: "media", grandes: "avancada" };

/**
 * Grupos de figuras (os mesmos grupos da régua, `GRUPOS_FIGURAS`): troca no mesmo grupo é sutil.
 * Nomes conferidos contra o vocabulário revisado da régua; todas têm SVG local.
 */
const GRUPOS = {
  frutas: {
    super: "alimentos",
    figuras: [["🍎", "Maçã"], ["🍐", "Pera"], ["🍌", "Banana"], ["🍊", "Laranja"], ["🍓", "Morango"], ["🍇", "Uva"], ["🍒", "Cereja"],
      ["🍉", "Melancia"], ["🍍", "Abacaxi"], ["🍑", "Pêssego"], ["🥝", "Kiwi"], ["🥥", "Coco"], ["🍋", "Limão"], ["🥭", "Manga"]],
  },
  comidas: {
    super: "alimentos",
    figuras: [["🥕", "Cenoura"], ["🌽", "Milho"], ["🥦", "Brócolis"], ["🥔", "Batata"], ["🍞", "Pão"], ["🧀", "Queijo"], ["🥚", "Ovo"],
      ["🍪", "Biscoito"], ["🎂", "Bolo"], ["🥪", "Sanduíche"]],
  },
  animais: {
    super: "seres vivos",
    figuras: [["🐈", "Gato"], ["🐟", "Peixe"], ["🐝", "Abelha"], ["🐇", "Coelho"], ["🐦", "Pássaro"], ["🐸", "Sapo"], ["🐄", "Vaca"],
      ["🐖", "Porco"], ["🐑", "Ovelha"], ["🐴", "Cavalo"], ["🐘", "Elefante"], ["🦒", "Girafa"], ["🐒", "Macaco"], ["🦁", "Leão"],
      ["🐧", "Pinguim"], ["🦆", "Pato"], ["🐌", "Caracol"], ["🦀", "Caranguejo"], ["🐙", "Polvo"], ["🐳", "Baleia"], ["🐔", "Galinha"],
      ["🐭", "Rato"]],
  },
  plantas: {
    super: "seres vivos",
    figuras: [["🌳", "Árvore"], ["🌸", "Flor"], ["🍃", "Folha"], ["🌵", "Cacto"], ["🌻", "Girassol"], ["🍄", "Cogumelo"], ["🌷", "Tulipa"]],
  },
  transportes: {
    super: "transportes",
    figuras: [["⛵", "Barco"], ["🚂", "Trem"], ["🚲", "Bicicleta"], ["🚗", "Carro"], ["🚌", "Ônibus"], ["🛵", "Moto"], ["✈️", "Avião"],
      ["🚁", "Helicóptero"], ["🚜", "Trator"], ["🚀", "Foguete"], ["🛴", "Patinete"]],
  },
  casa: {
    super: "objetos",
    figuras: [["🔑", "Chave"], ["📘", "Livro"], ["☕", "Xícara"], ["🪑", "Cadeira"], ["🛏️", "Cama"], ["🕯️", "Vela"], ["⏰", "Despertador"],
      ["🧼", "Sabonete"], ["🧺", "Cesto"]],
  },
  brinquedos: {
    super: "objetos",
    figuras: [["⚽", "Bola de futebol"], ["🏀", "Bola de basquete"], ["🪁", "Pipa"], ["🧸", "Ursinho"], ["🎈", "Balão"], ["🎲", "Dado"]],
  },
  ceu: {
    super: "natureza",
    figuras: [["☀️", "Sol"], ["🌙", "Lua"], ["⭐", "Estrela"], ["☁️", "Nuvem"], ["🌈", "Arco-íris"], ["❄️", "Floco de neve"], ["⚡", "Raio"]],
  },
};

const NOME = Object.fromEntries(Object.values(GRUPOS).flatMap((g) => g.figuras));
const GRUPO_DE = Object.fromEntries(Object.entries(GRUPOS).flatMap(([id, g]) => g.figuras.map(([s]) => [s, id])));
const simbolosDo = (grupo) => GRUPOS[grupo].figuras.map(([s]) => s);

/** Gerador pseudoaleatório com semente (mulberry32): a mesma variante gera sempre a mesma cena. */
function sorteador(texto) {
  let semente = 2166136261;
  for (const c of texto) semente = Math.imul(semente ^ c.codePointAt(0), 16777619) >>> 0;
  return () => {
    semente = (semente + 0x6d2b79f5) >>> 0;
    let t = semente;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function embaralhar(lista, aleatorio) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i -= 1) {
    const j = Math.floor(aleatorio() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

const nomesDa = (...cenas) => Object.fromEntries([...new Set(cenas.flat().filter(Boolean))].map((s) => [s, NOME[s]]));

/**
 * Duas cenas com `alvos` diferenças, `sutis` delas trocas no mesmo grupo. As demais alternam
 * entre a figura que some, a que aparece numa casa vazia e a troca por figura de outro tipo.
 */
function cenasComDiferencas(semente, colunas, linhas, figuras, alvos, sutis) {
  const aleatorio = sorteador(semente);
  const casas = colunas * linhas;
  const usadas = new Set();
  const livreDe = (simbolos) => embaralhar(simbolos, aleatorio).find((s) => !usadas.has(s));
  const usar = (s) => {
    if (!s) throw new Error(`Figuras insuficientes em ${semente}.`);
    usadas.add(s);
    return s;
  };
  const todas = Object.keys(GRUPOS).flatMap(simbolosDo);
  const cenaA = Array(casas).fill(null);
  const posicoes = embaralhar([...Array(casas).keys()], aleatorio);
  const ocupadas = posicoes.slice(0, figuras);
  const vazias = posicoes.slice(figuras);
  for (const i of ocupadas) cenaA[i] = usar(livreDe(todas));
  const cenaB = [...cenaA];
  const trocaveis = [...ocupadas];
  for (let k = 0; k < sutis; k += 1) {
    const i = trocaveis.shift();
    cenaB[i] = usar(livreDe(simbolosDo(GRUPO_DE[cenaA[i]])));
  }
  const tipos = ["some", "aparece", "troca"];
  for (let k = 0; k < alvos - sutis; k += 1) {
    let tipo = tipos[(k + Math.floor(aleatorio() * 3)) % 3];
    if (tipo === "aparece" && vazias.length === 0) tipo = "troca";
    if (tipo === "aparece") {
      const i = vazias.shift();
      cenaB[i] = usar(livreDe(todas));
    } else {
      const i = trocaveis.shift();
      if (tipo === "some") {
        cenaB[i] = null;
      } else {
        const outroTipo = GRUPOS[GRUPO_DE[cenaA[i]]].super;
        cenaB[i] = usar(livreDe(Object.keys(GRUPOS).filter((g) => GRUPOS[g].super !== outroTipo).flatMap(simbolosDo)));
      }
    }
  }
  return { cenaA, cenaB };
}

/** Uma cena com o objeto uma só vez e `sutis` distratores do mesmo grupo (podem se repetir). */
function cenaComEscondido(semente, colunas, linhas, figuras, sutis, grupoAlvo) {
  const aleatorio = sorteador(semente);
  const casas = colunas * linhas;
  const [alvo, ...parecidos] = embaralhar(simbolosDo(grupoAlvo), aleatorio);
  const outros = embaralhar(Object.keys(GRUPOS).filter((g) => g !== grupoAlvo).flatMap(simbolosDo), aleatorio);
  const conteudo = [alvo];
  for (let k = 0; k < sutis; k += 1) conteudo.push(parecidos[k % parecidos.length]);
  for (let k = 0; conteudo.length < figuras; k += 1) conteudo.push(outros[k % outros.length]);
  const posicoes = embaralhar([...Array(casas).keys()], aleatorio);
  const cena = Array(casas).fill(null);
  embaralhar(conteudo, aleatorio).forEach((s, k) => {
    cena[posicoes[k]] = s;
  });
  return { cena, alvo };
}

/** [colunas, linhas, figuras na cena, diferenças, trocas sutis]: figuras crescem; diferenças e sutis nunca caem. */
const PLANOS_DIFERENCAS = [
  [3, 3, 6, 3, 0], [3, 3, 7, 3, 0], [3, 3, 7, 3, 1], [4, 3, 9, 4, 1], [4, 3, 10, 4, 1],
  [4, 4, 12, 4, 2], [4, 4, 12, 5, 2], [4, 4, 13, 5, 3], [4, 5, 15, 5, 3], [4, 5, 16, 6, 3],
  [4, 5, 16, 6, 4], [5, 5, 18, 6, 5], [5, 5, 20, 7, 5], [5, 5, 20, 7, 6], [5, 5, 22, 7, 7],
];

/** [colunas, linhas, figuras na cena, distratores parecidos]: figuras crescem; parecidos nunca caem. */
const PLANOS_ESCONDIDO = [
  [3, 3, 6, 1], [3, 3, 8, 1], [3, 3, 8, 2], [4, 3, 10, 2], [4, 3, 11, 3],
  [4, 4, 13, 3], [4, 4, 14, 4], [4, 4, 15, 5], [4, 5, 17, 6], [4, 5, 18, 7],
  [5, 5, 20, 8], [5, 5, 21, 10], [5, 5, 22, 12], [5, 5, 23, 14], [5, 5, 24, 16],
];

/** Grupos do objeto escondido, alternados por fase e variante (só os grupos com muitas figuras). */
const GRUPOS_ESCONDIDO = ["frutas", "animais", "transportes", "comidas", "casa"];

const fase = (numero, titulo, objetivo, conjuntos) => ({
  numero,
  trilha: trilhaDaFase(numero),
  dificuldade: DIFICULDADE_DA_TRILHA[trilhaDaFase(numero)],
  titulo,
  objetivo,
  configuracao: { conjuntos },
});

const fasesDiferencas = PLANOS_DIFERENCAS.map(([colunas, linhas, figuras, alvos, sutis], indice) => {
  const numero = indice + 1;
  const enunciado = `Encontre as ${alvos} diferenças entre as duas cenas.`;
  const conjuntos = [0, 1].map((variante) => {
    const { cenaA, cenaB } = cenasComDiferencas(`encontre-diferencas:${numero}:${variante}`, colunas, linhas, figuras, alvos, sutis);
    return {
      modo: "diferencas",
      enunciado,
      colunas,
      cenaA,
      cenaB,
      diferencas: alvos,
      nomes: nomesDa(cenaA, cenaB),
      dica: "Compare uma linha de cada vez, da esquerda para a direita.",
    };
  });
  return fase(numero, `${alvos} diferenças · ${figuras} figuras`, enunciado, conjuntos);
});

const fasesEscondido = PLANOS_ESCONDIDO.map(([colunas, linhas, figuras, sutis], indice) => {
  const numero = indice + 1;
  const conjuntos = [0, 1].map((variante) => {
    const grupo = GRUPOS_ESCONDIDO[(indice * 2 + variante) % GRUPOS_ESCONDIDO.length];
    const { cena, alvo } = cenaComEscondido(`ache-escondido:${numero}:${variante}`, colunas, linhas, figuras, sutis, grupo);
    return {
      modo: "escondido",
      enunciado: `Ache esta figura: ${NOME[alvo]}.`,
      colunas,
      cena,
      alvo,
      nomes: nomesDa(cena),
      dica: "Há figuras parecidas: confira cada uma, linha por linha.",
    };
  });
  return fase(numero, `Cena com ${figuras} figuras`, "Ache a figura pedida no meio das outras.", conjuntos);
});

export const CATALOGO_JOGOS_DIFERENCAS_E5 = [
  {
    id: "encontre-diferencas",
    nome: "Encontre as diferenças",
    descricao: "Compare as duas cenas e ache o que mudou.",
    categoria: "memoria_atencao",
    instrucoes: "Toque no lugar que está diferente, em qualquer uma das cenas. Uma figura pode ter trocado, sumido ou aparecido.",
    tipoMecanica: "diferencas",
    versao: 1,
    faixaEtariaMin: 5,
    faixaEtariaMax: 12,
    ordemEditorial: 23,
    // V2-PALCO 05A (CAT-01 A): arquivado; fases e conquistas preservadas, sem novas partidas.
    ativo: false,
    fases: fasesDiferencas,
  },
  {
    id: "ache-escondido",
    nome: "Ache o objeto escondido",
    descricao: "Procure a figura pedida no meio de outras parecidas.",
    categoria: "memoria_atencao",
    instrucoes: "Veja a figura pedida e toque nela na cena. Ela aparece uma vez só.",
    tipoMecanica: "diferencas",
    versao: 1,
    faixaEtariaMin: 5,
    faixaEtariaMax: 12,
    ordemEditorial: 24,
    // V2-PALCO 05A (CAT-01 A): arquivado; fases e conquistas preservadas, sem novas partidas.
    ativo: false,
    fases: fasesEscondido,
  },
];
