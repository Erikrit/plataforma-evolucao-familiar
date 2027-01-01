/**
 * Forme a palavra e Do menor ao maior — Médio, Difícil e Expert com conteúdo próprio (PILOTO-01, ticket 14e;
 * PIL-P03-09..11). Substitui a cópia deslocada com teto: cada nível tem 15 fases × 2 variantes novas. O Fácil aceito
 * continua na raiz da fase.
 *
 * A dificuldade cresce por peças a ordenar e por sobras que confundem de verdade (`candidatos` da régua); no empate,
 * sai a pista. Toda sobra é `plausivel` por regra conferida em teste, nunca por quantidade:
 * - letra: troca comum de som ou de grafia com uma letra da palavra (S/Z, J/G, E/I, U/O, A/Ã...);
 * - número: fica a menos de 10 do limite que o pedido dá, e uma delas é sempre a menor da mesa.
 * Régua: npm run regua:niveis -w @pef/api -- --jogo forme-palavra (ou menor-maior)
 */
import { NUMEROS_NIVEIS } from "./catalogo-jogos-numeros-niveis-dados.mjs";

/**
 * Por nível, as 15 fases: [com pista, ...palavras], cada palavra em "figura palavra sobras". Curadoria: nomes de coisas
 * com figura inequívoca e sem letra repetida (duas peças iguais admitiriam mais de uma ordem). Revisão humana na
 * homologação.
 */
const PALAVRAS = {
  medio: [
    [true, "⚽ BOLA", "🌸 FLOR"],
    [false, "🦁 LEÃO", "🐻 URSO"],
    [true, "🕯️ VELA F", "🐭 RATO D"],
    [false, "🚂 TREM N", "🧊 GELO J"],
    [true, "🔑 CHAVE F", "🚪 PORTA B"],
    [false, "🍃 FOLHA V", "🐍 COBRA G"],
    [true, "🦓 ZEBRA SP", "🍽️ PRATO BD"],
    [false, "🌧️ CHUVA FO", "🧵 LINHA MR"],
    [true, "🐑 OVELHA F", "📰 JORNAL G"],
    [false, "🥄 COLHER Q", "🥁 TAMBOR P"],
    [true, "🦍 GORILA JU", "🧅 CEBOLA PS"],
    [false, "☄️ COMETA ND", "🪥 ESCOVA ZF"],
    [true, "🖌️ PINCEL BMS", "⛪ IGREJA LCQ"],
    [true, "🔨 MARTELO ND", "🏰 CASTELO GZ"],
    [false, "🥕 CENOURA SM", "✂️ TESOURA DZ"],
  ],
  dificil: [
    [true, "🎈 BALÃO", "🐅 TIGRE"],
    [false, "🎹 PIANO", "👃 NARIZ"],
    [true, "👟 TÊNIS Z", "🚢 NAVIO M"],
    [false, "✏️ LÁPIS B", "🪣 BALDE T"],
    [true, "🌉 PONTE BD", "🪰 MOSCA NÇ"],
    [false, "🦗 GRILO JE", "🧼 SABÃO PZ"],
    [true, "📏 RÉGUA EJL", "🦢 CISNE ZMÇ"],
    [false, "📎 CLIPE GRB", "🪨 PEDRA BTL"],
    [true, "🌷 TULIPA DB", "🪆 BONECA PM"],
    [true, "🦫 CASTOR GDZ", "👂 ORELHA UIÃ"],
    [false, "🛡️ ESCUDO ZTÇ", "🛼 PATINS BDM"],
    [true, "🪱 MINHOCA GE", "🧽 ESPONJA ZB"],
    [false, "👗 VESTIDO FZ", "🎳 BOLICHE PR"],
    [true, "⌨️ TECLADO GRU", "🧂 SALEIRO ZÇU"],
    [false, "🫛 ERVILHA FBU", "🐹 HAMSTER NDZ"],
  ],
  expert: [
    [true, "🚌 ÔNIBUS", "🖼️ QUADRO"],
    [false, "🧴 FRASCO", "🦦 LONTRA"],
    [true, "🫘 FEIJÃO G", "♟️ XADREZ S"],
    [false, "🌋 VULCÃO A", "🐉 DRAGÃO J"],
    [true, "👓 ÓCULOS ZQ", "🎩 CHAPÉU EX"],
    [false, "👅 LÍNGUA IJ", "⚓ ÂNCORA MQ"],
    [true, "🏢 PRÉDIO EBT", "🏆 TROFÉU EVD"],
    [false, "📷 CÂMERA NIQ", "🎵 MÚSICA UZN"],
    [true, "⏰ RELÓGIO JU", "🏟️ ESTÁDIO AZ"],
    [true, "🏭 FÁBRICA VPL", "🧛 VAMPIRO FBN"],
    [false, "🩳 BERMUDA PNT", "🪐 SATURNO DZM"],
    [true, "🏥 HOSPITAL ZB", "🩹 CURATIVO FD"],
    [true, "👸 PRINCESA BMZ", "🤿 MERGULHO NJI"],
    [false, "🥦 BRÓCOLIS PZG", "🦥 PREGUIÇA JSB"],
    [true, "🥪 SANDUÍCHE IX", "🔺 TRIÂNGULO AJ"],
  ],
};

const peca = (id, nome) => ({ id, nome, simbolo: nome });
const sobra = (id, nome) => ({ ...peca(id, nome), plausivel: true });
/** Conjunto do motor ordenacao; sem sobra e sem pista, as chaves ficam de fora, como no Fácil. */
const conjunto = (enunciado, cenas, intrusas, dica) =>
  ({ enunciado, cenas, ...(intrusas.length ? { intrusas } : {}), ...(dica ? { dica } : {}) });

function conjuntoPalavra(texto, comPista) {
  const [figura, palavra, sobras = ""] = texto.split(" ");
  const id = palavra.toLowerCase();
  return conjunto(
    `Forme a palavra da figura ${figura}`,
    [...palavra].map((letra, i) => peca(`${id}-${i}`, letra)),
    [...sobras].map((letra, i) => sobra(`${id}-x${i}`, letra)),
    comPista && `A palavra começa com ${palavra[0]}.`,
  );
}

/** Pedido e pista por quantidade de limites: nenhum, "maiores que" ou "entre". */
const PEDIDOS = [
  () => ["Coloque do menor para o maior.", "Com o mesmo número de algarismos, compare da esquerda para a direita."],
  (menor) => [`Do menor ao maior, só maiores que ${menor}.`, `O número que sobra é menor que ${menor}.`],
  (menor, maior) => [
    `Do menor ao maior, só entre ${menor} e ${maior}.`,
    `Um dos números que sobram é menor que ${menor}; o outro é maior que ${maior}.`,
  ],
];

function conjuntoNumeros({ numeros, limites, sobras, pista }) {
  const [enunciado, dica] = PEDIDOS[limites.length](...limites);
  return conjunto(enunciado, numeros.map((n) => peca(`n${n}`, String(n))), sobras.map((n) => sobra(`n${n}`, String(n))), pista && dica);
}

const porNivel = (niveis, daFase) => Object.fromEntries(Object.entries(niveis).map(([nivel, fases]) => [nivel, fases.map(daFase)]));

/** Conjuntos por título, nível e fase, para `comNiveisProprios`. */
export const CONJUNTOS_ORDENACAO_NIVEIS = {
  "forme-palavra": porNivel(PALAVRAS, ([comPista, ...textos]) => textos.map((texto) => conjuntoPalavra(texto, comPista))),
  "menor-maior": porNivel(NUMEROS_NIVEIS, (variantes) => variantes.map(conjuntoNumeros)),
};
