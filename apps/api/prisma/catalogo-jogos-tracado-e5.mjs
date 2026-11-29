/**
 * Ligue os pontos (DEV-CAT-M1-CONTEUDO, ticket 09). Motor `tracado`: pontos numerados em ordem
 * revelam o contorno de uma figura Twemoji; o último ponto fecha a figura no primeiro.
 * Quadro de 100 × 100 (y para baixo). Cada figura é um contorno de trechos (retas e arcos): os
 * cantos são sempre pontos, e os demais se distribuem pelo comprimento, sempre no trecho de maior
 * espaçamento (o mesmo número de pontos gera sempre os mesmos pontos).
 * 15 fases em três trilhas: de 5 a 30 pontos; nos Grandes a contagem vai de 2 em 2.
 * Régua: npm run regua:jogos -w @pef/api -- --estrito (sem pontos sobrepostos, traço que não se
 * cruza nem passa por cima de outro ponto e nome que corresponde à figura).
 */

import { trilhaDaFase } from "./trilhas-jogos.mjs";

const DIFICULDADE_DA_TRILHA = { pequenos: "simples", medios: "media", grandes: "avancada" };

const rad = (graus) => (graus * Math.PI) / 180;
const pontoNoCirculo = ([cx, cy], raio, graus) => [cx + raio * Math.cos(rad(graus)), cy + raio * Math.sin(rad(graus))];
const anguloNoCirculo = ([cx, cy], [x, y]) => (Math.atan2(y - cy, x - cx) * 180) / Math.PI;

/** Arco de `de` a `ate` graus (y para baixo: 90° é embaixo), em polilinha fina; termina num canto. */
function arco(centro, raio, de, ate) {
  const passos = Math.max(8, Math.ceil(Math.abs(ate - de) / 3));
  return Array.from({ length: passos }, (_, i) => pontoNoCirculo(centro, raio, de + ((ate - de) * (i + 1)) / passos));
}

/** Interseção de dois círculos; `escolha` pega a de menor y (`"alto"`) ou a de maior y. */
function interseccao([c1, r1], [c2, r2], escolha = "alto") {
  const [dx, dy] = [c2[0] - c1[0], c2[1] - c1[1]];
  const d = Math.hypot(dx, dy);
  const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
  const h = Math.sqrt(r1 * r1 - a * a);
  const [mx, my] = [c1[0] + (a * dx) / d, c1[1] + (a * dy) / d];
  const candidatos = [[mx + (h * dy) / d, my - (h * dx) / d], [mx - (h * dy) / d, my + (h * dx) / d]];
  candidatos.sort((p, q) => p[1] - q[1]);
  return escolha === "alto" ? candidatos[0] : candidatos[1];
}

/** Contorno só de retas: cada vértice é um canto. */
const poligono = (...vertices) => ({ inicio: vertices[0], trechos: [...vertices.slice(1), vertices[0]].map((v) => [v]) });

function estrela() {
  // Miolo largo (raio 25): pontas de uns 60°, para os pontos vizinhos da ponta não se encostarem.
  const centro = [50, 53];
  const vertices = Array.from({ length: 10 }, (_, i) => pontoNoCirculo(centro, i % 2 === 0 ? 46 : 25, -90 + i * 36));
  return poligono(...vertices);
}

function balao() {
  const centro = [50, 42];
  const direita = pontoNoCirculo(centro, 40, 70);
  // O arco vai da direita do nó, por cima, até a esquerda do nó; o nó fecha embaixo.
  return { inicio: direita, trechos: [arco(centro, 40, 70, -250), [[50, 96]], [direita]] };
}

function arvore() {
  const centro = [50, 40];
  const raio = 34;
  const de = (Math.acos((42 - 50) / raio) * 180) / Math.PI;
  const juncaoEsquerda = pontoNoCirculo(centro, raio, de);
  return {
    inicio: [42, 94],
    trechos: [[juncaoEsquerda], arco(centro, raio, de, 360 + (180 - de)), [[58, 94]], [[42, 94]]],
  };
}

function cogumelo() {
  const centro = [50, 54];
  return {
    inicio: [6, 54],
    trechos: [arco(centro, 44, 180, 360), [[64, 54]], [[64, 92]], [[36, 92]], [[36, 54]], [[6, 54]]],
  };
}

function lua() {
  const externo = [[50, 50], 44];
  // Círculo de dentro bem deslocado: pontas de uns 55°, sem pontos encostados nas pontas.
  const interno = [[88, 50], 34];
  const topo = interseccao(externo, interno, "alto");
  const base = interseccao(externo, interno, "baixo");
  const aTopo = anguloNoCirculo(externo[0], topo);
  const aBase = anguloNoCirculo(externo[0], base);
  const iBase = anguloNoCirculo(interno[0], base);
  const iTopo = anguloNoCirculo(interno[0], topo);
  return {
    inicio: topo,
    trechos: [arco(externo[0], externo[1], aTopo, aBase - 360), arco(interno[0], interno[1], iBase, iTopo + 360)],
  };
}

function nuvem() {
  const direita = [[74, 56], 18];
  const alto = [[46, 40], 22];
  const esquerda = [[22, 58], 16];
  const i1 = interseccao(direita, alto, "alto");
  const i2 = interseccao(alto, esquerda, "alto");
  const angulo = ([c], p) => anguloNoCirculo(c, p);
  return {
    inicio: [22, 74],
    trechos: [
      [[74, 74]],
      arco(direita[0], direita[1], 90, angulo(direita, i1)),
      arco(alto[0], alto[1], angulo(alto, i1), angulo(alto, i2) - 360),
      arco(esquerda[0], esquerda[1], angulo(esquerda, i2), -270),
    ],
  };
}

function folha() {
  const [a, b] = [[14, 86], [86, 14]];
  return {
    inicio: a,
    trechos: [
      arco([86, 86], 72, anguloNoCirculo([86, 86], a), anguloNoCirculo([86, 86], b) + 360),
      arco([14, 14], 72, anguloNoCirculo([14, 14], b), anguloNoCirculo([14, 14], a)),
    ],
  };
}

/** Figuras do jogo: nome e Twemoji conferidos contra o vocabulário revisado da régua. */
const FIGURAS = {
  pipa: { nome: "Pipa", simbolo: "🪁", contorno: poligono([50, 6], [84, 40], [50, 94], [16, 40]) },
  casa: { nome: "Casa", simbolo: "🏠", contorno: poligono([50, 8], [90, 44], [90, 92], [10, 92], [10, 44]) },
  lapis: { nome: "Lápis", simbolo: "✏️", contorno: poligono([50, 4], [64, 28], [64, 94], [36, 94], [36, 28]) },
  raio: { nome: "Raio", simbolo: "⚡", contorno: poligono([60, 4], [24, 54], [46, 54], [36, 96], [78, 42], [56, 42]) },
  barco: { nome: "Barco", simbolo: "⛵", contorno: poligono([50, 6], [84, 60], [94, 60], [78, 90], [22, 90], [6, 60], [50, 60]) },
  peixe: {
    nome: "Peixe",
    simbolo: "🐟",
    // Cauda em trapézio (borda reta atrás): sem ponta fina.
    contorno: poligono([8, 50], [36, 26], [70, 38], [94, 20], [94, 80], [70, 62], [36, 74]),
  },
  foguete: {
    nome: "Foguete",
    simbolo: "🚀",
    contorno: poligono([50, 4], [66, 30], [66, 66], [82, 92], [18, 92], [34, 66], [34, 30]),
  },
  estrela: { nome: "Estrela", simbolo: "⭐", contorno: estrela() },
  balao: { nome: "Balão", simbolo: "🎈", contorno: balao() },
  camiseta: {
    nome: "Camiseta",
    simbolo: "👕",
    contorno: poligono([34, 8], [50, 18], [66, 8], [92, 28], [80, 46], [70, 40], [70, 92], [30, 92], [30, 40], [20, 46], [8, 28]),
  },
  arvore: { nome: "Árvore", simbolo: "🌳", contorno: arvore() },
  cogumelo: { nome: "Cogumelo", simbolo: "🍄", contorno: cogumelo() },
  lua: { nome: "Lua", simbolo: "🌙", contorno: lua() },
  nuvem: { nome: "Nuvem", simbolo: "☁️", contorno: nuvem() },
  folha: { nome: "Folha", simbolo: "🍃", contorno: folha() },
  cacto: {
    nome: "Cacto",
    simbolo: "🌵",
    contorno: poligono(
      [40, 94], [40, 66], [16, 66], [16, 32], [28, 32], [28, 52], [40, 52], [40, 10],
      [60, 10], [60, 42], [72, 42], [72, 22], [84, 22], [84, 56], [60, 56], [60, 94],
    ),
  },
  casaChamine: {
    nome: "Casa",
    simbolo: "🏠",
    contorno: poligono([50, 8], [68, 24], [68, 10], [80, 10], [80, 35], [92, 46], [80, 46], [80, 92], [20, 92], [20, 46], [8, 46]),
  },
  tulipa: {
    nome: "Tulipa",
    simbolo: "🌷",
    // Pétalas rasas: pontas de mais de 50°.
    contorno: poligono([22, 14], [36, 24], [50, 10], [64, 24], [78, 14], [78, 42], [56, 64], [56, 94], [44, 94], [44, 64], [22, 42]),
  },
};

const comprimento = (pontos) => pontos.slice(1).reduce((t, p, i) => t + Math.hypot(p[0] - pontos[i][0], p[1] - pontos[i][1]), 0);

/** Ponto na polilinha a uma fração do comprimento dela. */
function pontoNaFracao(pontos, fracao) {
  let resta = comprimento(pontos) * fracao;
  for (let i = 1; i < pontos.length; i += 1) {
    const [a, b] = [pontos[i - 1], pontos[i]];
    const passo = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (resta <= passo || i === pontos.length - 1) {
      const t = passo === 0 ? 0 : Math.min(1, resta / passo);
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    }
    resta -= passo;
  }
  return pontos.at(-1);
}

/** `total` pontos no contorno: todos os cantos, e cada ponto extra no trecho de maior espaçamento. */
function pontosDoContorno({ inicio, trechos }, total) {
  if (total < trechos.length) throw new Error(`Contorno com ${trechos.length} cantos não cabe em ${total} pontos.`);
  let anterior = inicio;
  const linhas = trechos.map((trecho) => {
    const linha = [anterior, ...trecho];
    anterior = trecho.at(-1);
    return linha;
  });
  const extras = linhas.map(() => 0);
  const tamanhos = linhas.map(comprimento);
  for (let k = trechos.length; k < total; k += 1) {
    let melhor = 0;
    linhas.forEach((_, i) => {
      if (tamanhos[i] / (extras[i] + 1) > tamanhos[melhor] / (extras[melhor] + 1)) melhor = i;
    });
    extras[melhor] += 1;
  }
  const pontos = [];
  linhas.forEach((linha, i) => {
    pontos.push(linha[0]);
    for (let k = 1; k <= extras[i]; k += 1) pontos.push(pontoNaFracao(linha, k / (extras[i] + 1)));
  });
  return pontos.map(([x, y]) => [Math.round(x), Math.round(y)]);
}

/** [pontos, figura da variante 1, figura da variante 2]: os pontos crescem de 5 a 30. */
const PLANOS = [
  [5, "pipa", "casa"], [6, "raio", "lapis"], [7, "barco", "pipa"], [8, "peixe", "casa"], [9, "foguete", "raio"],
  [10, "estrela", "balao"], [12, "camiseta", "arvore"], [14, "cogumelo", "lua"], [16, "cacto", "nuvem"], [18, "casaChamine", "tulipa"],
  [20, "foguete", "folha"], [22, "estrela", "peixe"], [25, "cacto", "balao"], [27, "camiseta", "lua"], [30, "estrela", "cogumelo"],
];

const fasesLigue = PLANOS.map(([total, ...figuras], indice) => {
  const numero = indice + 1;
  const trilha = trilhaDaFase(numero);
  // Nos Grandes a contagem vai de 2 em 2 (2, 4, 6...).
  const passo = trilha === "grandes" ? 2 : 1;
  const inicio = passo;
  const ultimo = inicio + (total - 1) * passo;
  const enunciado = passo === 1
    ? `Ligue os pontos do 1 ao ${ultimo} e descubra a figura.`
    : `Ligue os pontos contando de 2 em 2, do 2 ao ${ultimo}, e descubra a figura.`;
  const dica = passo === 1
    ? "Siga os números em ordem; o último ponto fecha a figura."
    : "Conte de 2 em 2: depois do 2 vem o 4, depois o 6.";
  return {
    numero,
    trilha,
    dificuldade: DIFICULDADE_DA_TRILHA[trilha],
    titulo: passo === 1 ? `${total} pontos` : `${total} pontos · de 2 em 2`,
    objetivo: "Ligue os pontos em ordem para revelar a figura.",
    configuracao: {
      conjuntos: figuras.map((id) => {
        const { nome, simbolo, contorno } = FIGURAS[id];
        return { enunciado, nome, simbolo, inicio, passo, pontos: pontosDoContorno(contorno, total), dica };
      }),
    },
  };
});

export const CATALOGO_JOGOS_TRACADO_E5 = [
  {
    id: "ligue-pontos",
    nome: "Ligue os pontos",
    descricao: "Ligue os números em ordem e descubra a figura.",
    categoria: "coordenacao",
    instrucoes: "Toque nos pontos em ordem, um de cada vez; não precisa arrastar. No teclado, use Tab até o ponto e Enter.",
    tipoMecanica: "tracado",
    versao: 1,
    faixaEtariaMin: 5,
    faixaEtariaMax: 12,
    ordemEditorial: 25,
    fases: fasesLigue,
  },
];
