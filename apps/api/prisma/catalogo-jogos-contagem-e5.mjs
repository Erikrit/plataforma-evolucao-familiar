/**
 * Conte e toque e Qual tem mais? (DEV-CAT-M1-CONTEUDO, ticket 06).
 * Motor `contagem`: marcar N figuras do tipo pedido (conta:true), que aparecem em número maior
 * que N, entre distratores; ou escolher o único grupo com mais/menos. 15 fases × 2 jogos, três trilhas;
 * régua: quantidade, sobra, variedade e aproximação
 * (npm run regua:jogos -w @pef/api -- --estrito).
 *
 * Homologação de 2026-11-27 (reprovada): pedir todas as figuras do tipo dispensava contar, e os
 * grupos do Qual tem mais? ficaram longe até a fase 10. Agora sobram figuras do tipo pedido e o
 * vencedor chega a uma figura do segundo colocado.
 */

import { trilhaDaFase } from "./trilhas-jogos.mjs";

const FRUTAS = [
  ["maca", "Maçã", "Maçãs", "🍎"],
  ["pera", "Pera", "Peras", "🍐"],
  ["banana", "Banana", "Bananas", "🍌"],
  ["uva", "Uva", "Uvas", "🍇"],
  ["morango", "Morango", "Morangos", "🍓"],
  ["laranja", "Laranja", "Laranjas", "🍊"],
];

const ANIMAIS = [
  ["gato", "Gato", "Gatos", "🐈"],
  ["peixe", "Peixe", "Peixes", "🐟"],
  ["abelha", "Abelha", "Abelhas", "🐝"],
  ["coelho", "Coelho", "Coelhos", "🐇"],
  ["passaro", "Pássaro", "Pássaros", "🐦"],
  ["elefante", "Elefante", "Elefantes", "🐘"],
];

function repetir(prefixo, nome, simbolo, n, conta) {
  return Array.from({ length: n }, (_, i) => ({
    id: `${prefixo}-${i + 1}`,
    nome,
    simbolo,
    conta,
  }));
}

const trilhaDe = trilhaDaFase;

const DIFICULDADE_DA_TRILHA = { pequenos: "simples", medios: "media", grandes: "avancada" };

function dificuldadeDe(numero) {
  return DIFICULDADE_DA_TRILHA[trilhaDaFase(numero)];
}

/**
 * [alvo, sobra, distratores]: o pedido cresce; sobram figuras do tipo pedido (é preciso contar e
 * parar) e sobem os distratores. Nos empates do alvo, a sobra sobe.
 */
const PLANOS_TOCAR = [
  [2, 1, 1], [3, 1, 1], [3, 2, 2], [4, 2, 2], [5, 2, 2],
  [5, 3, 3], [6, 3, 3], [7, 3, 4], [7, 4, 4], [8, 4, 4],
  [8, 5, 5], [9, 5, 5], [10, 5, 6], [10, 6, 6], [11, 6, 6],
];

function montarFigurasTocar(tema, alvo, sobra, distratores, deslocamentoAlvo) {
  const idxAlvo = deslocamentoAlvo % tema.length;
  const [idAlvo, nomeAlvo, plural, simbAlvo] = tema[idxAlvo];
  const doTipo = repetir(idAlvo, nomeAlvo, simbAlvo, alvo + sobra, true);
  const outros = tema.filter((_, i) => i !== idxAlvo);
  const figurasDistra = [];
  for (let i = 0; i < distratores; i += 1) {
    const [id, nome, , simbolo] = outros[i % outros.length];
    figurasDistra.push({
      id: `${id}-d${i + 1}`,
      nome,
      simbolo,
      conta: false,
    });
  }
  return {
    figuras: [...doTipo, ...figurasDistra],
    // "em N", não "nas N": há mais figuras do tipo do que o pedido.
    enunciado: `Toque em ${alvo} ${plural.toLowerCase()}.`,
  };
}

function fasesTocar(temaA, temaB, dicaBase) {
  return PLANOS_TOCAR.map(([alvo, sobra, distratores], indice) => {
    const numero = indice + 1;
    const a = montarFigurasTocar(temaA, alvo, sobra, distratores, 0);
    const b = montarFigurasTocar(temaB, alvo, sobra, distratores, numero % temaB.length);
    return {
      numero,
      trilha: trilhaDe(numero),
      dificuldade: dificuldadeDe(numero),
      titulo: `Toque · ${alvo}`,
      objetivo: a.enunciado,
      configuracao: {
        conjuntos: [
          { modo: "tocar", enunciado: a.enunciado, alvo, figuras: a.figuras, dica: dicaBase },
          { modo: "tocar", enunciado: b.enunciado, alvo, figuras: b.figuras, dica: dicaBase },
        ],
      },
    };
  });
}

/**
 * [critério, quantidades]: quantidade = maior grupo; aproximação = vencedor contra o segundo
 * colocado (2 de diferença nas quatro primeiras, 1 a partir da quinta); grupos de 2 a 4.
 */
const PLANOS_COMPARAR = [
  ["mais", [3, 1]],
  ["menos", [4, 2]],
  ["mais", [5, 3, 1]],
  ["menos", [6, 3, 5]],
  ["mais", [6, 5, 3]],
  ["menos", [7, 5, 4]],
  ["mais", [8, 7, 5]],
  ["menos", [9, 7, 6, 5]],
  ["mais", [10, 9, 7, 6]],
  ["menos", [11, 9, 8, 7]],
  ["mais", [12, 11, 10, 8]],
  ["menos", [13, 11, 10, 9]],
  ["mais", [14, 13, 12, 10]],
  ["menos", [15, 13, 12, 11]],
  ["mais", [16, 15, 14, 12]],
];

function gruposDe(tema, deslocamento, quantidades, sufixo) {
  return quantidades.map((quantidade, i) => {
    const [id, , plural, simbolo] = tema[(deslocamento + i) % tema.length];
    return { id: `${id}${sufixo}`, nome: plural, simbolo, quantidade };
  });
}

function respostaDe(criterio, grupos) {
  const qs = grupos.map((g) => g.quantidade);
  const extremo = criterio === "mais" ? Math.max(...qs) : Math.min(...qs);
  return grupos.find((g) => g.quantidade === extremo).id;
}

function fasesComparar(dicaMais, dicaMenos) {
  return PLANOS_COMPARAR.map(([criterio, quantidades], indice) => {
    const numero = indice + 1;
    const [temaA, temaB] = numero % 2 === 1 ? [FRUTAS, ANIMAIS] : [ANIMAIS, FRUTAS];
    const grupos = gruposDe(temaA, indice, quantidades, "");
    const varianteB = gruposDe(temaB, indice + 2, quantidades, "-b");
    const enunciado = criterio === "mais" ? "Qual grupo tem mais?" : "Qual grupo tem menos?";
    const dica = criterio === "mais" ? dicaMais : dicaMenos;
    return {
      numero,
      trilha: trilhaDe(numero),
      dificuldade: dificuldadeDe(numero),
      // Sem a quantidade no título: "até N" dizia o tamanho do grupo vencedor nas fases de "mais".
      titulo: enunciado.replace("?", ` · ${quantidades.length} grupos`),
      objetivo: enunciado,
      configuracao: {
        conjuntos: [
          { modo: "comparar", criterio, enunciado, grupos, resposta: respostaDe(criterio, grupos), dica },
          { modo: "comparar", criterio, enunciado, grupos: varianteB, resposta: respostaDe(criterio, varianteB), dica },
        ],
      },
    };
  });
}

export const CATALOGO_JOGOS_CONTAGEM_E5 = [
  {
    id: "conte-toque",
    nome: "Conte e toque",
    descricao: "Toque nas figuras pedidas, na quantidade certa.",
    categoria: "numeros",
    instrucoes: "Leia o pedido, conte e toque só nas figuras certas. Pode desmarcar tocando de novo.",
    tipoMecanica: "contagem",
    versao: 1,
    faixaEtariaMin: 5,
    faixaEtariaMax: 12,
    ordemEditorial: 19,
    // V2-PALCO 05A (CAT-01 A): arquivado; fases e conquistas preservadas, sem novas partidas.
    ativo: false,
    fases: fasesTocar(
      FRUTAS,
      ANIMAIS,
      "Conte com o dedo só as figuras do pedido e pare quando chegar ao número. As outras ficam de fora.",
    ),
  },
  {
    id: "qual-tem-mais",
    nome: "Qual tem mais?",
    descricao: "Escolha o grupo com mais ou com menos figuras.",
    categoria: "numeros",
    instrucoes: "Olhe os grupos, compare as quantidades e toque no que a pergunta pede.",
    tipoMecanica: "contagem",
    versao: 1,
    faixaEtariaMin: 5,
    faixaEtariaMax: 12,
    ordemEditorial: 20,
    // V2-PALCO 05A (CAT-01 A): arquivado; fases e conquistas preservadas, sem novas partidas.
    ativo: false,
    fases: fasesComparar(
      "Conte as figuras de cada grupo. Qual montinho é o maior?",
      "Conte as figuras de cada grupo. Qual montinho é o menor?",
    ),
  },
];
