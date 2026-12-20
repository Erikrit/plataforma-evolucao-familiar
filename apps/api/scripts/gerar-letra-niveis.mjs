#!/usr/bin/env node
/**
 * Letra inicial — gerador dos níveis Médio, Difícil e Expert (PILOTO-01, ticket 14g; PIL-P03-09..11).
 *
 * Determinístico: a mesma semente dá sempre os mesmos conjuntos. O que separa os níveis é o que a criança precisa ouvir:
 * - Médio: a letra, contra a de som vizinho (P e B, F e V...); da fase 9 em diante, a sílaba de duas letras;
 * - Difícil: a sílaba de duas letras, entre figuras da mesma letra;
 * - Expert: a sílaba de três letras, com figuras que só se separam na terceira (CAS, entre cavalo e cabra).
 * Dentro do nível sobem as figuras, as de começo parecido e, por fim, as do mesmo grupo da resposta (só animais, por exemplo).
 * O catálogo lê a saída congelada em `prisma/catalogo-jogos-letra-niveis-dados.mjs`. `--conferir` não grava: sai com
 * 1 se os dados divergem.
 *
 *   npm run letra:gerar -w @pef/api [-- --conferir]
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { CATALOGO_JOGOS_MEMORIA_ESCOLHA_E5 } from "../prisma/catalogo-jogos-memoria-escolha-e5.mjs";
import { avaliarConfiguracao, semelhancaComResposta, SONS_VIZINHOS } from "./lib-regua-jogos.mjs";

const destino = fileURLToPath(new URL("../prisma/catalogo-jogos-letra-niveis-dados.mjs", import.meta.url));
const VARIANTES = 2;
const TENTATIVAS = 600;
const RODADAS = 60;

/**
 * Palavras com figura: "SÍLABA Nome figura", e "/Outro" para outro nome que a família pode dar à mesma figura. Figura
 * cujo outro nome também começa como o pedido nunca aparece nele. Ficam de fora as de C e G brandos e as de CH (cenoura,
 * gelo, chave): têm a mesma letra, mas outro som, e confundiriam menos do que a régua conta. Palavra de uma
 * sílaba só (Sol, Trem) ou sem exemplo em `EXEMPLOS` (Cacto) entra só como figura que confunde. Revisão humana na homologação.
 */
export const LEXICO = `
BA Banana 🍌; BA Baleia 🐳; BA Balão 🎈/Bexiga; BA Batata 🥔; BAL Balde 🪣; BAR Barco ⛵/Veleiro; BAR Barraca ⛺/Tenda;
BI Bicicleta 🚲; BI Bilhete 🎫/Ingresso; BIS Biscoito 🍪/Bolacha; BO Bola ⚽; BO Bolo 🎂; BO Boné 🧢; BO Boneco ⛄;
BO Boliche 🎳; BOR Borboleta 🦋; BRO Brócolis 🥦;
CA Casa 🏠; CA Cama 🛏️; CA Cavalo 🐴; CA Cachorro 🐶/Cão; CA Cadeira 🪑; CA Camelo 🐫; CA Camiseta 👕/Blusa;
CA Caminhão 🚚; CA Cabra 🐐/Bode; CA Cabana 🛖/Oca; CA Casaco 🧥; CA Cadeado 🔒; CA Caracol 🐌; CA Caranguejo 🦀;
CA Câmera 📷/Máquina; CAC Cacto 🌵; CAI Caixa 📦; CAN Canguru 🦘; CAR Carro 🚗; CAR Carneiro 🐏/Ovelha; CAR Cartola 🎩/Chapéu;
CAS Castelo 🏰; CAS Castor 🦫;
CO Coco 🥥; CO Coelho 🐇; CO Cogumelo 🍄; CO Cometa ☄️; CO Copo 🥤; CO Colher 🥄; CO Coqueiro 🌴/Palmeira; CO Coruja 🦉;
CO Colete 🦺; CO Coroa 👑; CO Cobra 🐍; COR Correio 📮/Caixa;
DA Dado 🎲; DES Despertador ⏰/Relógio; DRA Dragão 🐉/Dinossauro; DI Diamante 💎/Joia;
FEI Feijão 🫘; FLA Flamingo 🦩; FLOR Flor 🌸; FO Foguete 🚀; FO Folha 🍃; FO Fogo 🔥; FOR Formiga 🐜; FRI Frigideira 🍳/Ovo;
GA Gato 🐈; GA Galinha 🐔; GAR Garrafa 🍾; GO Gota 💧; GO Gorila 🦍; GOL Golfinho 🐬; GRI Grilo 🦗/Gafanhoto;
GUAR Guarda-chuva ☂️; GUIN Guindaste 🏗️;
LA Lápis ✏️; LA Laranja 🍊; LA Lagarta 🐛; LA Lata 🥫; LAN Lanterna 🔦; LE Leão 🦁; LEI Leite 🥛; LI Livro 📘; LI Limão 🍋;
LI Linha 🧵; LIN Língua 👅; LU Lua 🌙; LU Lupa 🔍; LON Lontra 🦦;
MA Maçã 🍎; MA Macaco 🐒; MA Machado 🪓; MAN Manga 🥭; MAN Manteiga 🧈; MAO Mão ✋; MAR Martelo 🔨; MEI Meia 🧦; MEL Mel 🍯;
ME Melancia 🍉; MI Milho 🌽; MI Minhoca 🪱; MO Moto 🛵; MO Mochila 🎒; MO Morango 🍓; MON Montanha 🌄; MOS Mosca 🪰;
NA Navio 🚢/Barco; NA Nariz 👃; NI Ninho 🪺; NU Nuvem ☁️;
PA Pato 🦆; PA Papagaio 🦜/Arara; PA Parafuso 🔩; PA Patinete 🛴; PA Papel 📄/Folha; PAN Panda 🐼; PAO Pão 🍞; PAS Pássaro 🐦/Ave;
PE Pera 🍐; PE Pedra 🪨; PE Pêssego 🍑; PEI Peixe 🐟; PI Pipa 🪁/Papagaio; PI Pipoca 🍿; PI Pirulito 🍭; PI Piano 🎹; PI Pimenta 🌶️;
PI Pinheiro 🌲/Árvore; PIN Pintinho 🐣; PIN Pinguim 🐧; PIN Pincel 🖌️; PIZ Pizza 🍕; PO Pote 🫙; POL Polvo 🐙; POM Pomba 🕊️/Pássaro; PON Ponte 🌉;
POR Porco 🐖; POR Porta 🚪; PRA Prato 🍽️; PRE Presente 🎁; PRE Preguiça 🦥;
RA Rato 🐭/Camundongo; RA Raio ⚡; RA Raposa 🦊; RE Régua 📏; RO Robô 🤖;
SA Sapo 🐸; SA Salada 🥗; SA Sabonete 🧼; SAL Sal 🧂; SAN Sanduíche 🥪/Lanche; SE Semente 🌱/Muda; SER Serrote 🪚;
SO Sofá 🛋️; SOL Sol ☀️; SOR Sorvete 🍨;
TAM Tambor 🥁; TAR Tartaruga 🐢; TE Tesoura ✂️; TE Teclado ⌨️; TI Tijolo 🧱; TI Tigela 🥣; TI Tigre 🐅; TO Tomate 🍅;
TOR Torta 🥧; TOR Torneira 🚰; TRA Trator 🚜; TREM Trem 🚂; TRI Trigo 🌾; TRO Troféu 🏆/Taça; TU Tubarão 🦈; TU Tulipa 🌷/Flor;
VA Vaca 🐄; VA Vaso 🪴; VA Vara 🎣; VE Vela 🕯️; VEN Vento 🌬️; VES Vestido 👗; VUL Vulcão 🌋;
A Abelha 🐝; A Abacaxi 🍍; A Avião ✈️; E Elefante 🐘; E Estrela ⭐; E Escada 🪜; O Ovo 🥚; O Ovelha 🐑; U Uva 🍇; U Urso 🐻
`.split(";").map((linha) => {
  const [, silaba, nome, simbolo, outros] = /^\s*(\S+) (\S+) ([^/\s]+)(?:\/(.+?))?\s*$/u.exec(linha);
  return { silaba, nome, simbolo, outros: outros?.split("/") ?? [] };
});

/** Palavra que serve de exemplo na dica, por começo pedido: nenhuma é figura do jogo. */
const EXEMPLOS = {
  B: "bebê", C: "cozinha", D: "dedo", F: "fada", G: "gol", M: "mamãe", N: "neném", P: "papai", T: "tatu", V: "vovó",
  BA: "bala", BI: "bico", BO: "boca", CA: "caneca", CO: "comida", DA: "dama", DI: "dinheiro", FO: "foca", GA: "gaveta", GO: "gola",
  LA: "lama", LE: "leque", LI: "lixo", LU: "luva", MA: "mala", ME: "menino", MI: "mico", MO: "mola", PA: "panela", PE: "peteca", PI: "pilha",
  PO: "poço", SA: "sala", SE: "sede", SO: "sopa", TE: "telha", TI: "tia", TO: "toca", TU: "tubo", VA: "vale", VE: "velho",
  BAL: "balcão", BAR: "barba", BIS: "bispo", BOR: "borda", CAI: "cais", CAN: "canto", CAR: "carta", CAS: "casca", COR: "corda",
  FEI: "feira", FLA: "flanela", FOR: "forte", GAR: "garfo", GOL: "golpe", GRI: "grito", LAN: "lancha", LEI: "leitura", LON: "longe",
  MAN: "manta", MAR: "março", MEI: "meigo", MON: "monge", MOS: "mostra", PAN: "pano", PEI: "peito", PIN: "pingo", POL: "polpa", POM: "pompom", PON: "ponto", POR: "porto",
  PRA: "praça", PRE: "prego", SAN: "santo", SER: "serra", SOR: "sorte", TAM: "tampa", TAR: "tarde", TOR: "torre", TRA: "trave", TRI: "trilho",
  TRO: "troco", VEN: "venda", VES: "vespa", VUL: "vulto",
};

/**
 * Matriz [letras do pedido, figuras, começos parecidos, semelhança, começos quase iguais] por fase. Pisos e marcos
 * 1/3/5/8/15 dos começos parecidos: Médio 2/3/5/6/6, Difícil 4/5/6/6/6, Expert 6/6/6/6/6. Nunca mais figuras que na
 * antiga cópia deslocada (o tempo-base é um por fase, calculado do Fácil).
 */
export const MATRIZ = {
  medio: [
    [1, 4, 2, 0, 0], [1, 4, 3, 0, 0], [1, 5, 3, 0, 0], [1, 5, 4, 0, 0], [1, 6, 5, 0, 0],
    [1, 7, 5, 0, 0], [1, 7, 6, 0, 0], [1, 8, 6, 0, 0], [2, 8, 7, 0, 0], [2, 8, 7, 1, 0],
    [2, 8, 7, 2, 0], [2, 8, 7, 3, 0], [2, 8, 7, 4, 0], [2, 8, 7, 5, 0], [2, 8, 7, 6, 0],
  ],
  dificil: [
    [2, 5, 4, 0, 0], [2, 6, 4, 0, 0], [2, 6, 5, 0, 0], [2, 7, 5, 0, 0], [2, 7, 6, 0, 0],
    [2, 8, 6, 0, 0], [2, 8, 7, 0, 0], [2, 8, 7, 1, 0], [2, 8, 7, 2, 0], [2, 8, 7, 3, 0],
    [2, 8, 7, 4, 0], [2, 8, 7, 5, 0], [2, 8, 7, 6, 0], [2, 8, 7, 7, 0], [2, 8, 7, 8, 0],
  ],
  expert: [
    [3, 7, 6, 0, 2], [3, 7, 6, 1, 2], [3, 8, 6, 1, 2], [3, 8, 7, 1, 2], [3, 8, 7, 2, 2],
    [3, 8, 7, 3, 2], [3, 8, 7, 4, 2], [3, 8, 7, 5, 2], [3, 8, 7, 6, 2], [3, 8, 7, 7, 2],
    [3, 8, 7, 8, 2], [3, 8, 7, 9, 2], [3, 8, 7, 10, 2], [3, 8, 7, 11, 2], [3, 8, 7, 12, 2],
  ],
};

export const semAcento = (texto) => texto.normalize("NFD").replace(/\p{M}/gu, "").toUpperCase();
/** Letras de enchimento no pedido de uma letra: nenhuma soa como outra do jogo. */
const ALHEIAS = "AEOULR";

/** Semente estável (FNV-1a) e gerador mulberry32, como nos outros geradores de níveis. */
const sementeDe = (texto) => [...texto].reduce((h, c) => Math.imul(h ^ c.codePointAt(0), 0x01000193) >>> 0, 0x811c9dc5);
function prng(semente) {
  let s = semente | 0;
  return (limite) => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * limite);
  };
}

function embaralhar(itens, sortear) {
  const lista = [...itens];
  for (let i = lista.length - 1; i > 0; i -= 1) {
    const j = sortear(i + 1);
    [lista[i], lista[j]] = [lista[j], lista[i]];
  }
  return lista;
}

const opcaoDe = ({ nome, simbolo }) => ({ id: semAcento(nome).toLowerCase(), nome, simbolo });

function textosDe(inicio, letras) {
  const exemplo = EXEMPLOS[inicio];
  const vizinha = SONS_VIZINHOS[inicio.toLowerCase()]?.toUpperCase();
  return {
    enunciado: `Qual figura começa com ${inicio}?`,
    dica: letras === 1
      ? `${inicio} e ${vizinha} soam parecidos. Fale devagar: qual figura começa com o som de “${exemplo}”?`
      : `Fale o nome de cada figura bem devagar, em pedaços. Qual começa com “${inicio.toLowerCase()}”, como em “${exemplo}”?`,
  };
}

/** Começo pedido da palavra com `letras` letras, ou `null` quando ele não é uma sílaba inteira e sem acento. */
export function inicioDe({ nome, silaba }, letras) {
  if (letras === 1) return silaba[0];
  const inteira = silaba.length === letras && nome.length > letras;
  return inteira && nome.toUpperCase().startsWith(silaba) ? silaba : null;
}

const comecaCom = (palavra, inicio) => [palavra.nome, ...palavra.outros].some((nome) => semAcento(nome).startsWith(inicio));

/** Semelhança da régua entre duas palavras, calculada uma vez por par. */
const semelhancas = new Map();
function semelhancaEntre(certa, outra) {
  const par = `${certa.simbolo}|${outra.simbolo}`;
  if (!semelhancas.has(par)) semelhancas.set(par, semelhancaComResposta(certa, [outra]));
  return semelhancas.get(par);
}

/** `quantas` palavras da lista cuja semelhança com a resposta soma exatamente `soma`, ou `null`. */
function escolherPorSemelhanca(lista, certa, quantas, soma, sortear) {
  const [nenhuma, vizinhas, doGrupo] = [0, 1, 2].map((valor) => lista.filter((p) => semelhancaEntre(certa, p) === valor));
  const divisoes = Array.from({ length: quantas + 1 }, (_, g) => [quantas - g - (soma - 2 * g), soma - 2 * g, g])
    .filter(([n, v, g]) => n >= 0 && v >= 0 && n <= nenhuma.length && v <= vizinhas.length && g <= doGrupo.length);
  if (divisoes.length === 0) return null;
  const [n, v, g] = divisoes[sortear(divisoes.length)];
  return [...nenhuma.slice(0, n), ...vizinhas.slice(0, v), ...doGrupo.slice(0, g)];
}

/** Conjunto com as medidas exatas da matriz, ou `null` nesta tentativa. */
function tentarConjunto(certa, inicio, [letras, figuras, parecidas, semelhanca, quase], sortear) {
  const letraParecida = letras === 1 ? SONS_VIZINHOS[inicio.toLowerCase()].toUpperCase() : inicio[0];
  const alheias = letras === 1 ? ALHEIAS : ALHEIAS.replace(inicio[0], "");
  const livres = embaralhar(LEXICO.filter((p) => p !== certa && !comecaCom(p, inicio)), sortear);
  const doComeco = livres.filter((p) => p.silaba[0] === letraParecida);
  const quaseIguais = letras === 3 ? doComeco.filter((p) => semAcento(p.nome).startsWith(inicio.slice(0, 2))).slice(0, quase) : [];
  const demais = escolherPorSemelhanca(
    doComeco.filter((p) => !quaseIguais.includes(p)), certa, parecidas - quaseIguais.length, semelhanca - quaseIguais.reduce((total, p) => total + semelhancaEntre(certa, p), 0), sortear,
  );
  const enchimento = escolherPorSemelhanca(livres.filter((p) => alheias.includes(p.silaba[0])), certa, figuras - 1 - parecidas, 0, sortear);
  if (!demais || !enchimento) return null;
  const conjunto = {
    inicio, ...textosDe(inicio, letras), ocultarNomes: true,
    opcoes: [certa, ...quaseIguais, ...demais, ...enchimento].map(opcaoDe),
    resposta: opcaoDe(certa).id,
  };
  const [{ metricas, falhas }] = avaliarConfiguracao("escolha", { conjuntos: [conjunto] }).avaliacoes;
  const confere = metricas.opcoes === figuras && metricas.parecidas === parecidas && metricas.semelhanca === semelhanca;
  return falhas.length === 0 && confere && quaseIguais.length === quase ? conjunto : null;
}

/** Começo pedido e resposta: o mesmo par não volta em outra fase nem em outro nível. */
const pedidoDe = ({ inicio, resposta }) => `${inicio}:${resposta}`;

/** Pedidos do Fácil aceito, que nenhum nível de cima pode repetir. */
function pedidosDoFacil() {
  const letra = CATALOGO_JOGOS_MEMORIA_ESCOLHA_E5.find((jogo) => jogo.id === "letra-inicial");
  return letra.fases.flatMap((fase) => fase.configuracao.conjuntos.map(pedidoDe));
}

/** As 15 fases de um nível, ou `null` se nesta rodada as respostas acabam antes. Nenhuma resposta se repete no nível. */
function tentarNivel(nivel, usados, rodada) {
  const pedidos = new Set(usados);
  const respostas = new Set();
  const saida = [];
  // Da última fase para a primeira: as mais exigentes têm menos respostas possíveis.
  for (let i = MATRIZ[nivel].length - 1; i >= 0; i -= 1) {
    const alvo = MATRIZ[nivel][i];
    const variantes = [];
    for (let v = 0; v < VARIANTES; v += 1) {
      const sortear = prng(sementeDe(`letra-inicial|${nivel}|f${i + 1}|v${v}|r${rodada}`));
      const candidatas = LEXICO.map((palavra) => ({ palavra, inicio: inicioDe(palavra, alvo[0]) })).filter(({ palavra, inicio }) =>
        EXEMPLOS[inicio] && !respostas.has(palavra) && !pedidos.has(pedidoDe({ inicio, resposta: opcaoDe(palavra).id })));
      // Letras diferentes nas duas variantes; só quando não dá, a mesma letra volta com outra sílaba.
      const outraLetra = candidatas.filter(({ inicio }) => !variantes.some((outra) => outra.inicio[0] === inicio[0]));
      if (candidatas.length === 0) return null;
      let conjunto = null;
      for (let t = 0; t < 2 * TENTATIVAS && !conjunto; t += 1) {
        const lista = t < TENTATIVAS && outraLetra.length ? outraLetra : candidatas;
        const { palavra, inicio } = lista[sortear(lista.length)];
        conjunto = tentarConjunto(palavra, inicio, alvo, sortear);
        if (conjunto) respostas.add(palavra);
      }
      if (!conjunto) return null;
      pedidos.add(pedidoDe(conjunto));
      variantes.push(conjunto);
    }
    saida.unshift(variantes);
  }
  return saida;
}

/** `{ medio, dificil, expert }`: por nível, 15 fases × 2 variantes. */
export function gerarConjuntosLetra() {
  const pedidos = pedidosDoFacil();
  return Object.fromEntries(Object.keys(MATRIZ).map((nivel) => {
    for (let rodada = 0; rodada < RODADAS; rodada += 1) {
      const fases = tentarNivel(nivel, pedidos, rodada);
      if (!fases) continue;
      pedidos.push(...fases.flat().map(pedidoDe));
      return [nivel, fases];
    }
    throw new Error(`letra:gerar — ${nivel}: matriz sem conjuntos em ${RODADAS} rodadas`);
  }));
}

/** Módulo com uma variante por linha, para o diff mostrar a que mudou. */
export function serializarDados(porNivel) {
  const blocos = Object.entries(porNivel).map(([nivel, fases]) => {
    const linhas = fases.map((variantes, i) => `    [ // fase ${i + 1}\n${variantes.map((v) => `      ${JSON.stringify(v)},`).join("\n")}\n    ],`);
    return `  ${nivel}: [\n${linhas.join("\n")}\n  ],`;
  });
  return [
    "/**",
    " * GERADO por `npm run letra:gerar -w @pef/api` (scripts/gerar-letra-niveis.mjs).",
    " * Não editar à mão: regua-niveis.test.mjs confere que estes dados são a saída do gerador.",
    " * Por nível, 15 fases × 2 variantes: o começo pedido, as figuras e a resposta.",
    " */",
    "export const CONJUNTOS_LETRA_NIVEIS = {",
    ...blocos,
    "};",
    "",
  ].join("\n");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const texto = serializarDados(gerarConjuntosLetra());
  if (process.argv.includes("--conferir")) {
    if (readFileSync(destino, "utf8").replace(/\r\n/g, "\n") !== texto) {
      console.error("letra:gerar — dados congelados divergem do gerador; rode npm run letra:gerar -w @pef/api");
      process.exit(1);
    }
    console.log("letra:gerar — dados congelados conferem com o gerador");
  } else {
    writeFileSync(destino, texto);
    console.log(`letra:gerar — gravado ${destino}`);
  }
}
