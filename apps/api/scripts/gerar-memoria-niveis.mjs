#!/usr/bin/env node
/**
 * Memória de figuras — gerador dos níveis Médio, Difícil e Expert (PILOTO-01, ticket 14c; PIL-P03-09..11,
 * GOV-JOG-19-13 opção 1: sombras).
 *
 * Determinístico: a mesma semente dá sempre o mesmo conjunto. A matriz diz, por nível e fase, quantos pares entram
 * (`pares`, teto de 10 = 20 cartas), quantos pares são do mesmo grupo de figuras (`semelhanca`, métrica de desafio
 * da régua: pares menos grupos) e quantos pares são figura↔sombra (`sombras`, secundária). A cada fase sobe ao menos
 * uma das três; sem oscilação. O Fácil aceito fica intacto e não entra aqui.
 *
 * Para cada variante: sorteia os grupos, quantos pares cada grupo leva e quantas sombras cada grupo hospeda (só
 * figuras da curadoria de `prisma/silhuetas-memoria.mjs`), depois as figuras. Aceita o conjunto só se a régua
 * (`avaliarConfiguracao`) não acusa falha, mede exatamente a matriz e as figuras (símbolos efetivos) não formam a
 * solução de outra variante, fase ou nível, inclusive do Fácil. O catálogo lê a saída congelada em
 * `prisma/catalogo-jogos-memoria-niveis-dados.mjs`. `--conferir` não grava: sai com 1 se os dados divergem.
 * O gerador lê o Fácil do catálogo, que importa esses dados: apagado o arquivo, restaurá-lo pelo Git antes de regenerar.
 *
 *   npm run memoria:gerar -w @pef/api [-- --conferir]
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { CATALOGO_JOGOS_PILOTO_E5 } from "../prisma/catalogo-jogos-piloto-e5.mjs";
import { configRaizSemNiveis } from "../prisma/niveis-catalogo.mjs";
import { silhuetaDe } from "../prisma/silhuetas-memoria.mjs";
import { avaliarConfiguracao, chaveMemoria } from "./lib-regua-jogos.mjs";

const destino = fileURLToPath(new URL("../prisma/catalogo-jogos-memoria-niveis-dados.mjs", import.meta.url));
const VARIANTES = 2;
const TENTATIVAS = 20000;

/**
 * Matriz [pares, semelhanca, sombras] por fase. Pisos e marcos 1/3/5/8/15 de `semelhanca` acima de REGUA_DESAFIO
 * (Médio 2/3/4/5/6, Difícil 4/4/5/6/7, Expert 5/5/6/7/7); até a fase 5 a semelhança cresce; depois dela, a cada
 * fase avança a semelhança ou as sombras (no máximo uma fase seguida só com pares a mais).
 */
export const MATRIZ = {
  medio: [[5, 2, 0], [5, 2, 1], [6, 3, 1], [6, 3, 2], [6, 4, 2], [7, 4, 3], [7, 5, 3], [7, 5, 4], [8, 5, 5], [8, 6, 5], [8, 6, 6], [9, 6, 7], [9, 7, 7], [9, 7, 8], [10, 7, 8]],
  dificil: [[6, 4, 0], [6, 4, 1], [7, 4, 1], [7, 5, 1], [7, 5, 2], [8, 5, 2], [8, 6, 2], [8, 6, 3], [9, 6, 4], [9, 7, 4], [9, 7, 5], [10, 7, 6], [10, 7, 7], [10, 7, 8], [10, 7, 9]],
  expert: [[7, 5, 0], [7, 5, 1], [8, 5, 1], [8, 6, 1], [8, 6, 2], [9, 6, 2], [9, 7, 2], [9, 7, 3], [9, 7, 4], [10, 7, 4], [10, 7, 5], [10, 7, 6], [10, 7, 7], [10, 7, 8], [10, 7, 9]],
};

/**
 * Figuras por grupo (os grupos da semelhança em `lib-regua-jogos.mjs`), com id e nome. Só figuras com SVG Twemoji
 * local e termo no vocabulário revisado; os nomes do Fácil foram mantidos.
 */
export const FIGURAS_POR_GRUPO = {
  animais: [["🐈", "gato", "Gato"], ["🐶", "cachorro", "Cachorro"], ["🐟", "peixe", "Peixe"], ["🐝", "abelha", "Abelha"], ["🐇", "coelho", "Coelho"], ["🐦", "passaro", "Pássaro"], ["🦋", "borboleta", "Borboleta"], ["🐢", "tartaruga", "Tartaruga"], ["🐸", "sapo", "Sapo"], ["🐄", "vaca", "Vaca"], ["🐖", "porco", "Porco"], ["🐑", "ovelha", "Ovelha"], ["🐴", "cavalo", "Cavalo"], ["🐘", "elefante", "Elefante"], ["🦒", "girafa", "Girafa"], ["🐒", "macaco", "Macaco"], ["🦁", "leao", "Leão"], ["🐧", "pinguim", "Pinguim"], ["🦆", "pato", "Pato"], ["🐌", "caracol", "Caracol"], ["🐞", "joaninha", "Joaninha"], ["🦀", "caranguejo", "Caranguejo"], ["🐙", "polvo", "Polvo"], ["🐳", "baleia", "Baleia"], ["🐔", "galinha", "Galinha"], ["🐭", "rato", "Rato"], ["🐣", "pintinho", "Pintinho"]],
  plantas: [["🌳", "arvore", "Árvore"], ["🌸", "flor", "Flor"], ["🍃", "folha", "Folha"], ["🌵", "cacto", "Cacto"], ["🌻", "girassol", "Girassol"], ["🍄", "cogumelo", "Cogumelo"], ["🌱", "broto", "Broto"], ["🪴", "vaso", "Vaso de planta"], ["🌷", "tulipa", "Tulipa"]],
  frutas: [["🍎", "maca", "Maçã"], ["🍐", "pera", "Pera"], ["🍌", "banana", "Banana"], ["🍊", "laranja", "Laranja"], ["🍓", "morango", "Morango"], ["🍇", "uva", "Uva"], ["🍒", "cereja", "Cereja"], ["🍉", "melancia", "Melancia"], ["🍍", "abacaxi", "Abacaxi"], ["🍑", "pessego", "Pêssego"], ["🥝", "kiwi", "Kiwi"], ["🥥", "coco", "Coco"], ["🍋", "limao", "Limão"], ["🥭", "manga", "Manga"]],
  comidas: [["🥕", "cenoura", "Cenoura"], ["🌽", "milho", "Milho"], ["🥦", "brocolis", "Brócolis"], ["🍅", "tomate", "Tomate"], ["🥔", "batata", "Batata"], ["🍞", "pao", "Pão"], ["🧀", "queijo", "Queijo"], ["🥚", "ovo", "Ovo"], ["🍪", "biscoito", "Biscoito"], ["🎂", "bolo", "Bolo"], ["🥪", "sanduiche", "Sanduíche"], ["🥣", "tigela", "Tigela"]],
  ceu: [["☀️", "sol", "Sol"], ["🌙", "lua", "Lua"], ["⭐", "estrela", "Estrela"], ["☁️", "nuvem", "Nuvem"], ["☄️", "cometa", "Cometa"], ["🌈", "arco-iris", "Arco-íris"], ["❄️", "floco", "Floco de neve"], ["⚡", "raio", "Raio"], ["🌧️", "chuva", "Chuva"]],
  transportes: [["⛵", "barco", "Barco"], ["🚂", "trem", "Trem"], ["🚲", "bicicleta", "Bicicleta"], ["🚗", "carro", "Carro"], ["🚌", "onibus", "Ônibus"], ["🛵", "moto", "Moto"], ["✈️", "aviao", "Avião"], ["🚁", "helicoptero", "Helicóptero"], ["🚜", "trator", "Trator"], ["🚀", "foguete", "Foguete"], ["🛴", "patinete", "Patinete"]],
  casa: [["🔑", "chave", "Chave"], ["📘", "livro", "Livro"], ["☕", "xicara", "Xícara"], ["🏠", "casa", "Casa"], ["🪑", "cadeira", "Cadeira"], ["🛏️", "cama", "Cama"], ["🕯️", "vela", "Vela"], ["⏰", "despertador", "Despertador"], ["🧼", "sabonete", "Sabonete"], ["🧺", "cesto", "Cesto"], ["🚿", "chuveiro", "Chuveiro"], ["🪥", "escova", "Escova de dentes"]],
  brinquedos: [["⚽", "bola", "Bola"], ["🏀", "bola-basquete", "Bola de basquete"], ["🪁", "pipa", "Pipa"], ["🧸", "ursinho", "Ursinho"], ["🎈", "balao", "Balão"], ["🎲", "dado", "Dado"]],
  roupas: [["👟", "tenis", "Tênis"], ["👕", "camiseta", "Camiseta"], ["🧦", "meia", "Meia"], ["🧢", "bone", "Boné"], ["🎒", "mochila", "Mochila"]],
  escola: [["✏️", "lapis", "Lápis"], ["🖍️", "giz", "Giz de cera"], ["📏", "regua", "Régua"], ["✂️", "tesoura", "Tesoura"], ["📄", "papel", "Papel"], ["🏫", "escola", "Escola"]],
};
const GRUPOS = Object.keys(FIGURAS_POR_GRUPO);

/** PRNG pequeno e estável (mulberry32), como em gerar-quebra-cabeca.mjs. */
function sementeDe(texto) {
  let h = 2166136261;
  for (const c of texto) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}
function prng(semente) {
  let a = semente;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const embaralhar = (lista, sortear) => {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i -= 1) {
    const j = Math.floor(sortear() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
};

/** Reparte `total` em `quantos` parcelas ≥ `minimo`, sem passar de `tetos[i]`; `null` se não couber. */
function repartir(total, tetos, minimo, sortear) {
  const partes = tetos.map(() => minimo);
  let resto = total - minimo * tetos.length;
  if (resto < 0 || tetos.some((t) => t < minimo)) return null;
  while (resto > 0) {
    const livres = tetos.map((t, i) => (partes[i] < t ? i : -1)).filter((i) => i >= 0);
    if (!livres.length) return null;
    partes[livres[Math.floor(sortear() * livres.length)]] += 1;
    resto -= 1;
  }
  return partes;
}

const item = ([simbolo, id, nome], sombra) =>
  sombra
    ? { id, faces: [{ nome, simbolo, face: "objeto" }, { nome: silhuetaDe(simbolo).descricao, simbolo, face: "sombra" }] }
    : { id, nome, simbolo };

/** Um conjunto com a métrica exata da matriz, ou `null` nesta tentativa. */
function tentarConjunto([pares, semelhanca, sombras], sortear) {
  const grupos = embaralhar(GRUPOS, sortear).slice(0, pares - semelhanca);
  const tamanhos = repartir(pares, grupos.map((g) => FIGURAS_POR_GRUPO[g].length), 1, sortear);
  if (!tamanhos) return null;
  const elegiveis = grupos.map((g) => FIGURAS_POR_GRUPO[g].filter(([s]) => silhuetaDe(s)));
  const hospedes = repartir(sombras, grupos.map((_, i) => Math.min(tamanhos[i], elegiveis[i].length)), 0, sortear);
  if (!hospedes) return null;
  const conjunto = grupos.flatMap((g, i) => {
    const comSombra = embaralhar(elegiveis[i], sortear).slice(0, hospedes[i]);
    const demais = embaralhar(FIGURAS_POR_GRUPO[g].filter((f) => !comSombra.includes(f)), sortear)
      .slice(0, tamanhos[i] - hospedes[i]);
    return [...comSombra.map((f) => item(f, true)), ...demais.map((f) => item(f, false))];
  });
  const [avaliacao] = avaliarConfiguracao("memoria", { conjuntos: [conjunto] }).avaliacoes;
  const { metricas, falhas } = avaliacao;
  const confere = metricas.pares === pares && metricas.semelhanca === semelhanca && metricas.sombras === sombras;
  return falhas.length === 0 && confere ? conjunto : null;
}

/** Chaves das soluções do Fácil aceito, que nenhum nível de cima pode repetir. */
function chavesDoFacil() {
  const memoria = CATALOGO_JOGOS_PILOTO_E5.find((jogo) => jogo.id === "memoria");
  return memoria.fases.flatMap((fase) => configRaizSemNiveis(fase.configuracao).conjuntos.map(chaveMemoria));
}

/** `{ medio, dificil, expert }`: por nível, 15 fases × 2 variantes (lista de pares). */
export function gerarConjuntosMemoria() {
  const vistas = new Set(chavesDoFacil());
  const saida = {};
  for (const [nivel, fases] of Object.entries(MATRIZ)) {
    saida[nivel] = fases.map((alvo, indice) => {
      const variantes = [];
      for (let v = 0; v < VARIANTES; v += 1) {
        const sortear = prng(sementeDe(`memoria|${nivel}|f${indice + 1}|v${v}`));
        let conjunto = null;
        for (let t = 0; t < TENTATIVAS && !conjunto; t += 1) {
          const candidato = tentarConjunto(alvo, sortear);
          if (candidato && !vistas.has(chaveMemoria(candidato))) conjunto = candidato;
        }
        if (!conjunto) throw new Error(`memoria:gerar — ${nivel} fase ${indice + 1} variante ${v + 1}: matriz ${alvo} sem conjunto`);
        vistas.add(chaveMemoria(conjunto));
        variantes.push(conjunto);
      }
      return variantes;
    });
  }
  return saida;
}

/** Módulo com uma variante por linha, para o diff mostrar o conjunto que mudou. */
export function serializarDados(porNivel) {
  const niveis = Object.entries(porNivel).map(([nivel, fases]) => {
    const linhas = fases.map((variantes, i) => `    [ // fase ${i + 1}: ${MATRIZ[nivel][i].join("/")} (pares/semelhança/sombras)\n${variantes.map((v) => `      ${JSON.stringify(v)},`).join("\n")}\n    ],`);
    return `  ${nivel}: [\n${linhas.join("\n")}\n  ],`;
  });
  return [
    "/**",
    " * GERADO por `npm run memoria:gerar -w @pef/api` (scripts/gerar-memoria-niveis.mjs).",
    " * Não editar à mão: regua-niveis.test.mjs confere que estes dados são a saída do gerador.",
    " * Por nível, 15 fases × 2 variantes; cada variante é a lista de pares (`{ id, nome, simbolo }` ou `{ id, faces }`).",
    " */",
    "export const CONJUNTOS_MEMORIA_NIVEIS = {",
    ...niveis,
    "};",
    "",
  ].join("\n");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const texto = serializarDados(gerarConjuntosMemoria());
  if (process.argv.includes("--conferir")) {
    const atual = readFileSync(destino, "utf8").replace(/\r\n/g, "\n");
    if (atual !== texto) {
      console.error("memoria:gerar — dados congelados divergem do gerador; rode npm run memoria:gerar -w @pef/api");
      process.exit(1);
    }
    console.log("memoria:gerar — dados congelados conferem com o gerador");
  } else {
    writeFileSync(destino, texto);
    console.log(`memoria:gerar — gravado ${destino}`);
  }
}
