/**
 * Separar o lixo e Animais por habitat (DEV-CAT-M1-CONTEUDO, ticket 07).
 * Motor `classificar`: levar cada figura à caixa certa (arrastando ou tocando a figura e depois a
 * caixa). 15 fases × 2 jogos, três trilhas: mais itens, mais caixas e casos menos óbvios.
 * Cada figura tem uma só caixa defensável; a régua confere contra a classificação revisada
 * (`CLASSIFICACAO_REVISADA` em scripts/lib-regua-jogos.mjs; npm run regua:jogos -w @pef/api -- --estrito).
 * Lixo: cores da coleta seletiva (Resolução CONAMA 275/2001), com rótulo e símbolo na tela.
 */

import { trilhaDaFase } from "./trilhas-jogos.mjs";

const DIFICULDADE_DA_TRILHA = { pequenos: "simples", medios: "media", grandes: "avancada" };

/** Nomes sem a palavra da caixa: "Garrafa", não "Garrafa de vidro" (a régua reprova rótulo que entrega). */
const LIXO = {
  caixas: {
    papel: { id: "papel", nome: "Papel", cor: "azul" },
    plastico: { id: "plastico", nome: "Plástico", cor: "vermelho" },
    vidro: { id: "vidro", nome: "Vidro", cor: "verde" },
    metal: { id: "metal", nome: "Metal", cor: "amarelo" },
    organico: { id: "organico", nome: "Orgânico", cor: "marrom" },
    rejeito: { id: "rejeito", nome: "Não reciclável", cor: "cinza" },
  },
  // [id, nome, símbolo]: óbvios primeiro; menos óbvios em `dificeis`.
  itens: {
    papel: { obvios: [["jornal", "Jornal", "📰"], ["folha", "Folha de caderno", "📄"], ["envelope", "Envelope", "✉️"]], dificeis: [["caixa", "Caixa de entrega", "📦"]] },
    plastico: { obvios: [["copo", "Copo descartável", "🥤"]], dificeis: [["frasco", "Frasco de xampu", "🧴"]] },
    vidro: { obvios: [["garrafa", "Garrafa", "🍾"]], dificeis: [["pote", "Pote de geleia", "🫙"]] },
    metal: { obvios: [["lata", "Lata de milho", "🥫"]], dificeis: [["parafuso", "Parafuso", "🔩"], ["clipe", "Clipe", "📎"]] },
    organico: {
      obvios: [["banana", "Casca de banana", "🍌"], ["maca", "Miolo de maçã", "🍎"], ["cenoura", "Resto de cenoura", "🥕"]],
      dificeis: [["ovo", "Casca de ovo", "🥚"], ["folhas", "Folhas secas", "🍂"]],
    },
    rejeito: { obvios: [], dificeis: [["esponja", "Esponja usada", "🧽"], ["curativo", "Curativo usado", "🩹"]] },
  },
};

const HABITAT = {
  caixas: {
    fazenda: { id: "fazenda", nome: "Fazenda", simbolo: "🚜" },
    mar: { id: "mar", nome: "Mar", simbolo: "🌊" },
    floresta: { id: "floresta", nome: "Floresta", simbolo: "🌳" },
    gelo: { id: "gelo", nome: "Gelo", simbolo: "🧊" },
    savana: { id: "savana", nome: "Savana", simbolo: "🌾" },
  },
  itens: {
    fazenda: {
      obvios: [["vaca", "Vaca", "🐄"], ["porco", "Porco", "🐖"], ["ovelha", "Ovelha", "🐑"], ["galinha", "Galinha", "🐔"], ["cavalo", "Cavalo", "🐴"], ["cabra", "Cabra", "🐐"]],
      dificeis: [],
    },
    mar: { obvios: [["polvo", "Polvo", "🐙"], ["tubarao", "Tubarão", "🦈"], ["caranguejo", "Caranguejo", "🦀"]], dificeis: [["baleia", "Baleia", "🐳"], ["golfinho", "Golfinho", "🐬"]] },
    // Macaco não entra com a Savana (há macacos na savana): a curadoria marca `evitarCom`.
    floresta: { obvios: [["macaco", "Macaco", "🐒"], ["papagaio", "Papagaio", "🦜"], ["esquilo", "Esquilo", "🐿️"]], dificeis: [["preguica", "Bicho-preguiça", "🦥"]] },
    // Gelo nunca com o Mar: pinguim e urso-polar caçam no mar.
    gelo: { obvios: [["urso", "Urso-polar", "🐻‍❄️"]], dificeis: [["pinguim", "Pinguim", "🐧"]] },
    savana: { obvios: [["girafa", "Girafa", "🦒"], ["zebra", "Zebra", "🦓"]], dificeis: [["leao", "Leão", "🦁"]] },
  },
  evitar: { macaco: ["savana"] },
};

const rodar = (lista, passo) => (lista.length ? lista.map((_, i) => lista[(i + passo) % lista.length]) : []);

/**
 * Escolhe `total` itens, `dificeis` deles menos óbvios, com ao menos um por caixa.
 * `passo` gira as listas para a segunda variante não repetir a primeira.
 */
function escolherItens(tema, caixas, total, dificeis, passo) {
  const livres = new Map(caixas.map((caixa) => {
    const { obvios, dificeis: duros } = tema.itens[caixa];
    const permitido = ([id]) => !(tema.evitar?.[id] ?? []).some((outra) => caixas.includes(outra));
    return [caixa, { obvios: rodar(obvios.filter(permitido), passo), dificeis: rodar(duros.filter(permitido), passo) }];
  }));
  const faltam = { obvios: total - dificeis, dificeis };
  const escolhidos = [];
  const pegar = (caixa, tipo) => {
    const lista = livres.get(caixa)[tipo];
    if (faltam[tipo] === 0 || lista.length === 0) return false;
    const [id, nome, simbolo] = lista.shift();
    escolhidos.push({ id, nome, simbolo, caixa });
    faltam[tipo] -= 1;
    return true;
  };
  // 1ª volta: uma por caixa, começando pelas que só têm menos óbvios.
  const ordem = [...caixas].sort((a, b) => livres.get(a).obvios.length - livres.get(b).obvios.length);
  for (const caixa of ordem) {
    if (!pegar(caixa, "obvios") && !pegar(caixa, "dificeis")) throw new Error(`Sem item para a caixa ${caixa}.`);
  }
  for (let volta = 0; escolhidos.length < total; volta += 1) {
    const antes = escolhidos.length;
    for (const caixa of rodar(caixas, volta + passo)) {
      if (escolhidos.length < total) pegar(caixa, faltam.dificeis > 0 ? "dificeis" : "obvios") || pegar(caixa, "obvios");
    }
    if (escolhidos.length === antes) throw new Error(`Itens insuficientes: ${caixas.join(",")} × ${total}/${dificeis}.`);
  }
  // Mistura simples e estável (a partida ainda embaralha).
  return rodar(escolhidos, passo + 1);
}

function fasesClassificar(chaveTema, tema, planos, enunciado, dica) {
  return planos.map(([caixas, total, dificeis], indice) => {
    const numero = indice + 1;
    const conjunto = (passo) => ({
      tema: chaveTema,
      enunciado,
      caixas: caixas.map((id) => tema.caixas[id]),
      itens: escolherItens(tema, caixas, total, dificeis, passo),
      dica,
    });
    return {
      numero,
      trilha: trilhaDaFase(numero),
      dificuldade: DIFICULDADE_DA_TRILHA[trilhaDaFase(numero)],
      titulo: `${caixas.length} caixas · ${total} figuras`,
      objetivo: enunciado,
      configuracao: { conjuntos: [conjunto(0), conjunto(1)] },
    };
  });
}

const PL = ["papel", "organico"];
const PLO = ["papel", "plastico", "organico"];
const PLVO = ["papel", "plastico", "vidro", "organico"];
const PLVMO = ["papel", "plastico", "vidro", "metal", "organico"];
const TODAS = [...PLVMO, "rejeito"];

/** [caixas, itens, menos óbvios]: itens crescem; caixas e casos menos óbvios nunca diminuem. */
const PLANOS_LIXO = [
  [PL, 3, 0], [PL, 4, 0], [PL, 4, 1], [PLO, 4, 1], [PLO, 5, 1],
  [PLVO, 5, 1], [PLVO, 6, 2], [PLVMO, 6, 2], [PLVMO, 7, 3], [PLVMO, 8, 3],
  [TODAS, 8, 4], [TODAS, 9, 4], [TODAS, 10, 5], [TODAS, 11, 6], [TODAS, 12, 7],
];

const FM = ["fazenda", "mar"];
const FMF = ["fazenda", "mar", "floresta"];
const FFG = ["fazenda", "floresta", "gelo"];
const FMFS = ["fazenda", "mar", "floresta", "savana"];

const PLANOS_HABITAT = [
  [FM, 3, 0], [FM, 4, 0], [FM, 4, 1], [FMF, 4, 1], [FMF, 5, 1],
  [FFG, 6, 2], [FFG, 7, 2], [FMFS, 7, 3], [FMFS, 8, 3], [FMFS, 9, 4],
  [FMFS, 10, 4], [FMFS, 11, 4], [FMFS, 12, 4], [FMFS, 13, 4], [FMFS, 14, 4],
];

export const CATALOGO_JOGOS_CLASSIFICAR_E5 = [
  {
    id: "separar-lixo",
    nome: "Separar o lixo",
    descricao: "Leve cada coisa para a lixeira da coleta seletiva.",
    categoria: "autonomia",
    instrucoes: "Arraste a figura até a lixeira certa, ou toque na figura e depois na lixeira. Cada lixeira tem cor, nome e símbolo.",
    tipoMecanica: "classificar",
    versao: 1,
    faixaEtariaMin: 5,
    faixaEtariaMax: 12,
    ordemEditorial: 21,
    // V2-PALCO 05A (CAT-01 A): arquivado; fases e conquistas preservadas, sem novas partidas.
    ativo: false,
    fases: fasesClassificar(
      "lixo",
      LIXO,
      PLANOS_LIXO,
      "Coloque cada coisa na lixeira certa.",
      "Pense do que cada coisa é feita antes de escolher a lixeira.",
    ),
  },
  {
    id: "animais-habitat",
    nome: "Animais por habitat",
    descricao: "Leve cada animal para o lugar onde ele vive.",
    categoria: "autonomia",
    instrucoes: "Arraste o animal até o lugar certo, ou toque no animal e depois no lugar.",
    tipoMecanica: "classificar",
    versao: 1,
    faixaEtariaMin: 5,
    faixaEtariaMax: 12,
    ordemEditorial: 22,
    // V2-PALCO 05A (CAT-01 A): arquivado; fases e conquistas preservadas, sem novas partidas.
    ativo: false,
    fases: fasesClassificar(
      "habitat",
      HABITAT,
      PLANOS_HABITAT,
      "Leve cada animal para onde ele vive.",
      "Pense onde cada animal mora, come e se esconde.",
    ),
  },
];
