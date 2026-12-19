import { BadRequestException } from "@nestjs/common";
import { randomInt } from "node:crypto";

type FiguraMemoria = Readonly<{
  id: string;
  nome: string;
  simbolo: string;
  face?: "objeto" | "sombra";
}>;
type FormaSequencia = "circulo" | "quadrado" | "triangulo" | "losango";
type CorSequencia = "azul" | "dourado" | "verde" | "roxo";
type FiguraSequencia = Readonly<{
  id: string;
  forma: FormaSequencia;
  cor: CorSequencia;
  nome: string;
}>;
type FiguraEscolha = Readonly<{ id: string; nome: string; simbolo: string }>;
type PosicaoMapa = Readonly<{ linha: number; coluna: number }>;

export type ConfigMemoria = Readonly<{ conjuntos: readonly (readonly FiguraMemoria[])[] }>;
export type ConfigSequencia = Readonly<{
  comprimento: number;
  lacuna: number;
  padroes: readonly (readonly FiguraSequencia[])[];
}>;
export type ConfigLabirinto = Readonly<{ mapas: readonly (readonly string[])[] }>;
export type ConfigEscolha = Readonly<{
  conjuntos: readonly Readonly<{
    enunciado: string;
    opcoes: readonly FiguraEscolha[];
    resposta: string;
    dica?: string;
    /** Palavra e figura (ticket 09): o nome da opção só aparece depois do acerto. */
    ocultarNomes?: boolean;
    /** Letra inicial (V2-PALCO 05): letra ou sílaba pedida, mostrada no cartaz. */
    inicio?: string;
  }>[];
}>;
export type CenaOrdenacao = Readonly<{ id: string; nome: string; simbolo: string }>;
export type ConfigOrdenacao = Readonly<{
  conjuntos: readonly Readonly<{
    enunciado: string;
    cenas: readonly CenaOrdenacao[];
    dica?: string;
    /** Ticket 13: Médios e Grandes mostram só a figura. */
    ocultarNomes?: boolean;
    /** Ticket 13: cenas que não fazem parte da resposta e devem ficar de fora. */
    intrusas?: readonly CenaOrdenacao[];
  }>[];
}>;

import { analisarCobras } from "./tabuleiro-cobrinha";

export type MotorJogo<TConfig = unknown> = Readonly<{
  id: string;
  validarConfiguracao(config: unknown): TConfig;
  montarConteudo(config: TConfig, sortear?: (limite: number) => number): unknown;
}>;

const PECAS_SEQUENCIA: readonly FiguraSequencia[] = [
  peca("circulo", "azul"),
  peca("circulo", "dourado"),
  peca("circulo", "roxo"),
  peca("circulo", "verde"),
  peca("quadrado", "azul"),
  peca("quadrado", "verde"),
  peca("triangulo", "azul"),
  peca("triangulo", "verde"),
  peca("losango", "verde"),
  peca("losango", "roxo"),
];

function peca(forma: FormaSequencia, cor: CorSequencia): FiguraSequencia {
  const nomeForma = {
    circulo: "Círculo",
    quadrado: "Quadrado",
    triangulo: "Triângulo",
    losango: "Losango",
  }[forma];
  return { id: `${forma}-${cor}`, forma, cor, nome: `${nomeForma} ${cor}` };
}

function embaralhar<T>(itens: readonly T[], sortear: (limite: number) => number): T[] {
  const resultado = [...itens];
  for (let i = resultado.length - 1; i > 0; i -= 1) {
    const outro = sortear(i + 1);
    [resultado[i], resultado[outro]] = [resultado[outro], resultado[i]];
  }
  return resultado;
}

function localizar(mapa: readonly string[], marco: "I" | "F") {
  const linha = mapa.findIndex((conteudo) => conteudo.includes(marco));
  if (linha < 0) throw new BadRequestException("Configuração de labirinto inválida.");
  return { linha, coluna: mapa[linha].indexOf(marco) };
}

function localizarTodos(mapa: readonly string[], marco: string): PosicaoMapa[] {
  const pontos: PosicaoMapa[] = [];
  for (let linha = 0; linha < mapa.length; linha += 1) {
    for (let coluna = 0; coluna < mapa[linha].length; coluna += 1) {
      if (mapa[linha][coluna] === marco) pontos.push({ linha, coluna });
    }
  }
  return pontos;
}

function exigirObjeto(config: unknown, motor: string): Record<string, unknown> {
  if (!config || typeof config !== "object" || Array.isArray(config)) {
    throw new BadRequestException(`Configuração inválida para o motor ${motor}.`);
  }
  return config as Record<string, unknown>;
}

function validarFaceMemoria(valor: unknown): { nome: string; simbolo: string; face?: "objeto" | "sombra" } {
  if (!valor || typeof valor !== "object") {
    throw new BadRequestException("Face de memória inválida.");
  }
  const face = valor as Record<string, unknown>;
  if (typeof face.nome !== "string" || typeof face.simbolo !== "string") {
    throw new BadRequestException("Face de memória inválida.");
  }
  if (face.face != null && face.face !== "objeto" && face.face !== "sombra") {
    throw new BadRequestException("Face de memória inválida.");
  }
  return {
    nome: face.nome,
    simbolo: face.simbolo,
    ...(face.face ? { face: face.face } : {}),
  };
}

function validarFiguraMemoria(valor: unknown): FiguraMemoria[] {
  if (!valor || typeof valor !== "object") {
    throw new BadRequestException("Figura de memória inválida.");
  }
  const figura = valor as Record<string, unknown>;
  if (typeof figura.id !== "string") {
    throw new BadRequestException("Figura de memória inválida.");
  }
  const id = figura.id;
  if (Array.isArray(figura.faces)) {
    if (figura.faces.length !== 2) {
      throw new BadRequestException("Par de faces de memória deve ter exatamente duas faces.");
    }
    return figura.faces.map((face) => {
      const validada = validarFaceMemoria(face);
      return { id, ...validada };
    });
  }
  if (typeof figura.nome !== "string" || typeof figura.simbolo !== "string") {
    throw new BadRequestException("Figura de memória inválida.");
  }
  return [{ id, nome: figura.nome, simbolo: figura.simbolo }];
}

function validarFiguraSequencia(valor: unknown): FiguraSequencia {
  if (!valor || typeof valor !== "object") {
    throw new BadRequestException("Peça de sequência inválida.");
  }
  const pecaValor = valor as Record<string, unknown>;
  const formas = new Set(["circulo", "quadrado", "triangulo", "losango"]);
  const cores = new Set(["azul", "dourado", "verde", "roxo"]);
  if (
    typeof pecaValor.id !== "string"
    || typeof pecaValor.nome !== "string"
    || typeof pecaValor.forma !== "string"
    || typeof pecaValor.cor !== "string"
    || !formas.has(pecaValor.forma)
    || !cores.has(pecaValor.cor)
  ) {
    throw new BadRequestException("Peça de sequência inválida.");
  }
  return {
    id: pecaValor.id,
    nome: pecaValor.nome,
    forma: pecaValor.forma as FormaSequencia,
    cor: pecaValor.cor as CorSequencia,
  };
}

function validarFiguraEscolha(valor: unknown): FiguraEscolha {
  if (!valor || typeof valor !== "object") {
    throw new BadRequestException("Opção de escolha inválida.");
  }
  const figura = valor as Record<string, unknown>;
  if (
    typeof figura.id !== "string"
    || typeof figura.nome !== "string"
    || typeof figura.simbolo !== "string"
  ) {
    throw new BadRequestException("Opção de escolha inválida.");
  }
  return { id: figura.id, nome: figura.nome, simbolo: figura.simbolo };
}

const motorMemoria: MotorJogo<ConfigMemoria> = {
  id: "memoria",
  validarConfiguracao(config) {
    const bruto = exigirObjeto(config, "memoria");
    if (!Array.isArray(bruto.conjuntos) || bruto.conjuntos.length === 0) {
      throw new BadRequestException("Configuração de memória sem conjuntos.");
    }
    const conjuntos = bruto.conjuntos.map((conjunto) => {
      if (!Array.isArray(conjunto) || conjunto.length === 0) {
        throw new BadRequestException("Conjunto de memória inválido.");
      }
      const cartas = conjunto.flatMap((item) => {
        const faces = validarFiguraMemoria(item);
        if (faces.length === 2) return faces;
        return [faces[0], { ...faces[0] }];
      });
      const ids = cartas.map((carta) => carta.id);
      if (new Set(ids).size * 2 !== ids.length) {
        throw new BadRequestException("Cada chave de par deve aparecer exatamente duas vezes.");
      }
      return cartas;
    });
    return { conjuntos };
  },
  montarConteudo(config, sortear = randomInt) {
    const cartas = config.conjuntos[sortear(config.conjuntos.length)];
    return { tipo: "memoria", cartas: embaralhar([...cartas], sortear) };
  },
};

const motorSequencia: MotorJogo<ConfigSequencia> = {
  id: "sequencia",
  validarConfiguracao(config) {
    const bruto = exigirObjeto(config, "sequencia");
    if (
      typeof bruto.comprimento !== "number"
      || !Number.isInteger(bruto.comprimento)
      || bruto.comprimento < 2
      || typeof bruto.lacuna !== "number"
      || !Number.isInteger(bruto.lacuna)
      || bruto.lacuna < 0
      || bruto.lacuna >= bruto.comprimento
      || !Array.isArray(bruto.padroes)
      || bruto.padroes.length === 0
    ) {
      throw new BadRequestException("Configuração de sequência inválida.");
    }
    const padroes = bruto.padroes.map((padrao) => {
      if (!Array.isArray(padrao) || padrao.length === 0) {
        throw new BadRequestException("Padrão de sequência inválido.");
      }
      return padrao.map(validarFiguraSequencia);
    });
    return {
      comprimento: bruto.comprimento,
      lacuna: bruto.lacuna,
      padroes,
    };
  },
  montarConteudo(config, sortear = randomInt) {
    const padrao = config.padroes[sortear(config.padroes.length)];
    const correta = padrao[config.lacuna % padrao.length];
    const sequencia = Array.from({ length: config.comprimento }, (_, indice) =>
      indice === config.lacuna ? null : padrao[indice % padrao.length],
    );
    const outrasPecas = PECAS_SEQUENCIA.filter((item) => item.id !== correta.id);
    const mesmaForma = embaralhar(
      outrasPecas.filter((item) => item.forma === correta.forma),
      sortear,
    );
    const mesmaCor = embaralhar(
      outrasPecas.filter((item) => item.cor === correta.cor),
      sortear,
    );
    const soMudaCor = padrao.every((item) => item.forma === correta.forma);
    const soMudaForma = padrao.every((item) => item.cor === correta.cor);
    const distratoras = soMudaCor
      ? mesmaForma.slice(0, 2)
      : soMudaForma
        ? mesmaCor.slice(0, 2)
        : [mesmaForma[0], mesmaCor[0]];
    const alternativas = embaralhar([correta, ...distratoras], sortear);
    return {
      tipo: "sequencia",
      sequencia,
      alternativas,
      resposta: correta.id,
    };
  },
};

const motorLabirinto: MotorJogo<ConfigLabirinto> = {
  id: "labirinto",
  validarConfiguracao(config) {
    const bruto = exigirObjeto(config, "labirinto");
    if (!Array.isArray(bruto.mapas) || bruto.mapas.length === 0) {
      throw new BadRequestException("Configuração de labirinto sem mapas.");
    }
    const mapas = bruto.mapas.map((mapa) => {
      if (!Array.isArray(mapa) || mapa.length === 0 || mapa.some((linha) => typeof linha !== "string")) {
        throw new BadRequestException("Mapa de labirinto inválido.");
      }
      return mapa as string[];
    });
    for (const mapa of mapas) {
      if (!mapa.every((linha) => linha.length === mapa[0].length && /^[#.IFP]+$/.test(linha))) {
        throw new BadRequestException("Mapa de labirinto com caracteres inválidos.");
      }
      if (localizarTodos(mapa, "I").length !== 1 || localizarTodos(mapa, "F").length !== 1) {
        throw new BadRequestException("Mapa de labirinto precisa de um início e uma chegada.");
      }
      localizar(mapa, "I");
      localizar(mapa, "F");
    }
    return { mapas };
  },
  montarConteudo(config, sortear = randomInt) {
    const mapa = config.mapas[sortear(config.mapas.length)];
    return {
      tipo: "labirinto",
      mapa,
      inicio: localizar(mapa, "I"),
      chegada: localizar(mapa, "F"),
      pontos: localizarTodos(mapa, "P"),
    };
  },
};

const motorEscolha: MotorJogo<ConfigEscolha> = {
  id: "escolha",
  validarConfiguracao(config) {
    const bruto = exigirObjeto(config, "escolha");
    if (!Array.isArray(bruto.conjuntos) || bruto.conjuntos.length === 0) {
      throw new BadRequestException("Configuração de escolha sem conjuntos.");
    }
    const conjuntos = bruto.conjuntos.map((conjunto) => {
      if (!conjunto || typeof conjunto !== "object" || Array.isArray(conjunto)) {
        throw new BadRequestException("Conjunto de escolha inválido.");
      }
      const item = conjunto as Record<string, unknown>;
      if (typeof item.enunciado !== "string" || item.enunciado.length === 0) {
        throw new BadRequestException("Enunciado de escolha inválido.");
      }
      if (!Array.isArray(item.opcoes) || item.opcoes.length < 2) {
        throw new BadRequestException("Escolha precisa de ao menos duas opções.");
      }
      const opcoes = item.opcoes.map(validarFiguraEscolha);
      if (new Set(opcoes.map((opcao) => opcao.id)).size !== opcoes.length) {
        throw new BadRequestException("Opções de escolha com ids duplicados.");
      }
      if (typeof item.resposta !== "string" || !opcoes.some((opcao) => opcao.id === item.resposta)) {
        throw new BadRequestException("Resposta de escolha inválida.");
      }
      if (item.dica != null && typeof item.dica !== "string") {
        throw new BadRequestException("Dica de escolha inválida.");
      }
      if (item.ocultarNomes != null && typeof item.ocultarNomes !== "boolean") {
        throw new BadRequestException("Configuração de nomes da escolha inválida.");
      }
      if (item.inicio != null && (typeof item.inicio !== "string" || !/^\p{Lu}{1,3}$/u.test(item.inicio))) {
        throw new BadRequestException("Início da escolha inválido.");
      }
      return {
        enunciado: item.enunciado,
        opcoes,
        resposta: item.resposta,
        ...(typeof item.dica === "string" ? { dica: item.dica } : {}),
        ...(item.ocultarNomes === true ? { ocultarNomes: true } : {}),
        ...(typeof item.inicio === "string" ? { inicio: item.inicio } : {}),
      };
    });
    return { conjuntos };
  },
  montarConteudo(config, sortear = randomInt) {
    const conjunto = config.conjuntos[sortear(config.conjuntos.length)];
    return {
      tipo: "escolha",
      enunciado: conjunto.enunciado,
      opcoes: embaralhar([...conjunto.opcoes], sortear),
      resposta: conjunto.resposta,
      ...(conjunto.dica ? { dica: conjunto.dica } : {}),
      ...(conjunto.ocultarNomes ? { ocultarNomes: true } : {}),
      ...(conjunto.inicio ? { inicio: conjunto.inicio } : {}),
    };
  },
};

function validarCenaOrdenacao(valor: unknown): CenaOrdenacao {
  if (!valor || typeof valor !== "object") {
    throw new BadRequestException("Cena de ordenação inválida.");
  }
  const cena = valor as Record<string, unknown>;
  if (
    typeof cena.id !== "string"
    || typeof cena.nome !== "string"
    || typeof cena.simbolo !== "string"
  ) {
    throw new BadRequestException("Cena de ordenação inválida.");
  }
  return { id: cena.id, nome: cena.nome, simbolo: cena.simbolo };
}

const motorOrdenacao: MotorJogo<ConfigOrdenacao> = {
  id: "ordenacao",
  validarConfiguracao(config) {
    const bruto = exigirObjeto(config, "ordenacao");
    if (!Array.isArray(bruto.conjuntos) || bruto.conjuntos.length === 0) {
      throw new BadRequestException("Configuração de ordenação sem conjuntos.");
    }
    const conjuntos = bruto.conjuntos.map((conjunto) => {
      if (!conjunto || typeof conjunto !== "object" || Array.isArray(conjunto)) {
        throw new BadRequestException("Conjunto de ordenação inválido.");
      }
      const item = conjunto as Record<string, unknown>;
      if (typeof item.enunciado !== "string" || item.enunciado.length === 0) {
        throw new BadRequestException("Enunciado de ordenação inválido.");
      }
      if (!Array.isArray(item.cenas) || item.cenas.length < 2) {
        throw new BadRequestException("Ordenação precisa de ao menos duas cenas.");
      }
      const cenas = item.cenas.map(validarCenaOrdenacao);
      if (item.intrusas != null && !Array.isArray(item.intrusas)) {
        throw new BadRequestException("Cenas intrusas inválidas.");
      }
      const intrusas = (item.intrusas ?? []).map(validarCenaOrdenacao);
      const todas = [...cenas, ...intrusas];
      if (new Set(todas.map((cena) => cena.id)).size !== todas.length) {
        throw new BadRequestException("Cenas de ordenação com ids duplicados.");
      }
      if (item.dica != null && typeof item.dica !== "string") {
        throw new BadRequestException("Dica de ordenação inválida.");
      }
      if (item.ocultarNomes != null && typeof item.ocultarNomes !== "boolean") {
        throw new BadRequestException("Configuração de nomes da ordenação inválida.");
      }
      return {
        enunciado: item.enunciado,
        cenas,
        ...(typeof item.dica === "string" ? { dica: item.dica } : {}),
        ...(item.ocultarNomes === true ? { ocultarNomes: true } : {}),
        ...(intrusas.length ? { intrusas } : {}),
      };
    });
    return { conjuntos };
  },
  montarConteudo(config, sortear = randomInt) {
    const conjunto = config.conjuntos[sortear(config.conjuntos.length)];
    const ordemCorreta = conjunto.cenas.map((cena) => cena.id);
    let cenas = embaralhar([...conjunto.cenas, ...(conjunto.intrusas ?? [])], sortear);
    if (cenas.every((cena, indice) => cena.id === ordemCorreta[indice])) {
      cenas = [...cenas.slice(1), cenas[0]];
    }
    return {
      tipo: "ordenacao",
      enunciado: conjunto.enunciado,
      cenas,
      ordemCorreta,
      ...(conjunto.dica ? { dica: conjunto.dica } : {}),
      ...(conjunto.ocultarNomes ? { ocultarNomes: true } : {}),
      ...(conjunto.intrusas?.length ? { intrusas: conjunto.intrusas.length } : {}),
    };
  },
};

// ---------- Sudoku de figuras (DEV-CAT-M1, ticket 12) ----------

export type ConfigSudoku = Readonly<{
  tamanho: 4 | 6;
  simbolos: readonly FiguraEscolha[];
  grades: readonly Readonly<{ inicial: readonly string[]; solucao: readonly string[] }>[];
}>;

const CAIXAS_SUDOKU: Record<number, readonly [number, number]> = { 4: [2, 2], 6: [2, 3] };

function lerGradeSudoku(linhas: unknown, tamanho: number, permiteVazio: boolean): number[][] {
  if (!Array.isArray(linhas) || linhas.length !== tamanho) {
    throw new BadRequestException("Grade de sudoku inválida.");
  }
  return linhas.map((linha) => {
    if (typeof linha !== "string" || linha.length !== tamanho) {
      throw new BadRequestException("Grade de sudoku inválida.");
    }
    return [...linha].map((x) => {
      if (x === "." && permiteVazio) return 0;
      const v = Number(x);
      if (!Number.isInteger(v) || v < 1 || v > tamanho) throw new BadRequestException("Grade de sudoku inválida.");
      return v;
    });
  });
}

const motorSudoku: MotorJogo<ConfigSudoku> = {
  id: "sudoku",
  validarConfiguracao(config) {
    const bruto = exigirObjeto(config, "sudoku");
    const tamanho = bruto.tamanho;
    if (tamanho !== 4 && tamanho !== 6) throw new BadRequestException("Tamanho de sudoku inválido.");
    if (!Array.isArray(bruto.simbolos) || bruto.simbolos.length !== tamanho) {
      throw new BadRequestException("Símbolos de sudoku inválidos.");
    }
    const simbolos = bruto.simbolos.map(validarFiguraEscolha);
    if (!Array.isArray(bruto.grades) || bruto.grades.length === 0) {
      throw new BadRequestException("Configuração de sudoku sem grades.");
    }
    const grades = bruto.grades.map((grade) => {
      const item = exigirObjeto(grade, "sudoku");
      const inicial = lerGradeSudoku(item.inicial, tamanho, true);
      const solucao = lerGradeSudoku(item.solucao, tamanho, false);
      if (inicial.some((linha, l) => linha.some((v, c) => v !== 0 && v !== solucao[l][c]))) {
        throw new BadRequestException("Grade de sudoku incoerente com a solução.");
      }
      return { inicial: item.inicial as string[], solucao: item.solucao as string[] };
    });
    return { tamanho, simbolos, grades };
  },
  montarConteudo(config, sortear = randomInt) {
    const grade = config.grades[sortear(config.grades.length)];
    const [linhasCaixa, colunasCaixa] = CAIXAS_SUDOKU[config.tamanho];
    return {
      tipo: "sudoku",
      tamanho: config.tamanho,
      caixa: { linhas: linhasCaixa, colunas: colunasCaixa },
      simbolos: config.simbolos,
      inicial: lerGradeSudoku(grade.inicial, config.tamanho, true),
      solucao: lerGradeSudoku(grade.solucao, config.tamanho, false),
    };
  },
};

// ---------- Robô com setas (DEV-CAT-M1, ticket 12): mapa do labirinto, sem pontos ----------

const motorRobo: MotorJogo<ConfigLabirinto> = {
  id: "robo",
  validarConfiguracao(config) {
    const validado = motorLabirinto.validarConfiguracao(config);
    if (validado.mapas.some((mapa) => localizarTodos(mapa, "P").length > 0)) {
      throw new BadRequestException("O robô não usa pontos de entrega.");
    }
    return validado;
  },
  montarConteudo(config, sortear = randomInt) {
    const mapa = config.mapas[sortear(config.mapas.length)];
    return { tipo: "robo", mapa, inicio: localizar(mapa, "I"), chegada: localizar(mapa, "F") };
  },
};

// ---------- Caminho de cores (DEV-CAT-M1-CONTEUDO, ticket 05): grade do labirinto com cor ----------

/**
 * Só se pisa na cor indicada (a azul, v verde, m amarelo, r vermelho). Letra maiúscula é
 * casa de troca: sempre pode ser pisada e muda a cor indicada. I partida, F chegada, # parede.
 */
export type ConfigCores = Readonly<{ mapas: readonly Readonly<{ cor: string; linhas: readonly string[] }>[] }>;

const CORES_CAMINHO = ["a", "v", "m", "r"] as const;
/** Parede, partida, chegada, as cores e as casas de troca (cor em maiúscula). */
const CASAS_CORES = new Set(["#", "I", "F", ...CORES_CAMINHO, ...CORES_CAMINHO.map((cor) => cor.toUpperCase())]);
const casasValidas = (linha: string) => linha.length > 0 && [...linha].every((casa) => CASAS_CORES.has(casa));

function lerMapaCores(item: unknown): { cor: string; linhas: string[] } {
  const mapa = exigirObjeto(item, "cores");
  const bruto = mapa.linhas;
  if (!Array.isArray(bruto) || bruto.length === 0 || bruto.some((linha) => typeof linha !== "string")) {
    throw new BadRequestException("Mapa do caminho de cores inválido.");
  }
  const linhas = bruto as string[];
  if (linhas.some((linha) => linha.length !== linhas[0].length || !casasValidas(linha))) {
    throw new BadRequestException("Mapa do caminho de cores inválido.");
  }
  if (localizarTodos(linhas, "I").length !== 1 || localizarTodos(linhas, "F").length !== 1) {
    throw new BadRequestException("Mapa do caminho de cores precisa de uma partida e uma chegada.");
  }
  if (typeof mapa.cor !== "string" || !(CORES_CAMINHO as readonly string[]).includes(mapa.cor)) {
    throw new BadRequestException("Cor inicial do caminho de cores inválida.");
  }
  return { cor: mapa.cor, linhas };
}

const motorCores: MotorJogo<ConfigCores> = {
  id: "cores",
  validarConfiguracao(config) {
    const bruto = exigirObjeto(config, "cores");
    if (!Array.isArray(bruto.mapas) || bruto.mapas.length === 0) {
      throw new BadRequestException("Configuração do caminho de cores sem mapas.");
    }
    return { mapas: bruto.mapas.map(lerMapaCores) };
  },
  montarConteudo(config, sortear = randomInt) {
    const { cor, linhas } = config.mapas[sortear(config.mapas.length)];
    return { tipo: "cores", mapa: linhas, cor, inicio: localizar(linhas, "I"), chegada: localizar(linhas, "F") };
  },
};

// ---------- Contagem (DEV-CAT-M1-CONTEUDO, ticket 06): Conte e toque / Qual tem mais? ----------

type FiguraContagem = Readonly<{ id: string; nome: string; simbolo: string; conta?: boolean }>;
type GrupoContagem = Readonly<{ id: string; nome: string; simbolo: string; quantidade: number }>;
type ConjuntoTocar = Readonly<{
  modo: "tocar";
  enunciado: string;
  alvo: number;
  figuras: readonly FiguraContagem[];
  dica?: string;
}>;
type ConjuntoComparar = Readonly<{
  modo: "comparar";
  criterio: "mais" | "menos";
  enunciado: string;
  grupos: readonly GrupoContagem[];
  resposta: string;
  dica?: string;
}>;
export type ConfigContagem = Readonly<{ conjuntos: readonly (ConjuntoTocar | ConjuntoComparar)[] }>;

function validarFiguraContagem(valor: unknown, comConta = false): FiguraContagem {
  if (!valor || typeof valor !== "object") {
    throw new BadRequestException("Figura de contagem inválida.");
  }
  const figura = valor as Record<string, unknown>;
  if (typeof figura.id !== "string" || typeof figura.nome !== "string" || typeof figura.simbolo !== "string") {
    throw new BadRequestException("Figura de contagem inválida.");
  }
  if (comConta && figura.conta !== true && figura.conta !== false) {
    throw new BadRequestException("Figura de contagem precisa dizer se conta.");
  }
  return {
    id: figura.id,
    nome: figura.nome,
    simbolo: figura.simbolo,
    ...(comConta ? { conta: figura.conta as boolean } : {}),
  };
}

function lerConjuntoContagem(valor: unknown): ConjuntoTocar | ConjuntoComparar {
  if (!valor || typeof valor !== "object" || Array.isArray(valor)) {
    throw new BadRequestException("Conjunto de contagem inválido.");
  }
  const item = valor as Record<string, unknown>;
  if (item.modo === "tocar") {
    if (typeof item.enunciado !== "string" || item.enunciado.length === 0) {
      throw new BadRequestException("Enunciado de contagem inválido.");
    }
    if (!Number.isInteger(item.alvo) || (item.alvo as number) < 1) {
      throw new BadRequestException("Alvo de contagem inválido.");
    }
    if (!Array.isArray(item.figuras) || item.figuras.length < (item.alvo as number)) {
      throw new BadRequestException("Figuras de contagem insuficientes para o alvo.");
    }
    const figuras = item.figuras.map((f) => validarFiguraContagem(f, true));
    const queContam = figuras.filter((f) => f.conta === true).length;
    // Homologação de 2026-11-27: o tipo pedido pode ter mais figuras que o alvo (é preciso contar e parar).
    if (queContam < (item.alvo as number)) {
      throw new BadRequestException("Alvo maior que a quantidade de figuras que contam.");
    }
    if (!figuras.some((f) => f.conta === false)) {
      throw new BadRequestException("Contagem ao toque precisa de distrator.");
    }
    if (new Set(figuras.map((f) => f.id)).size !== figuras.length) {
      throw new BadRequestException("Figuras de contagem com ids duplicados.");
    }
    if (item.dica != null && typeof item.dica !== "string") {
      throw new BadRequestException("Dica de contagem inválida.");
    }
    return {
      modo: "tocar",
      enunciado: item.enunciado,
      alvo: item.alvo as number,
      figuras,
      ...(typeof item.dica === "string" ? { dica: item.dica } : {}),
    };
  }
  if (item.modo === "comparar") {
    if (item.criterio !== "mais" && item.criterio !== "menos") {
      throw new BadRequestException("Critério de contagem inválido.");
    }
    if (typeof item.enunciado !== "string" || item.enunciado.length === 0) {
      throw new BadRequestException("Enunciado de contagem inválido.");
    }
    if (!Array.isArray(item.grupos) || item.grupos.length < 2) {
      throw new BadRequestException("Comparar precisa de ao menos dois grupos.");
    }
    const grupos = item.grupos.map((grupo) => {
      const base = validarFiguraContagem(grupo);
      const bruto = grupo as Record<string, unknown>;
      if (!Number.isInteger(bruto.quantidade) || (bruto.quantidade as number) < 1) {
        throw new BadRequestException("Quantidade de grupo inválida.");
      }
      return { ...base, quantidade: bruto.quantidade as number };
    });
    if (new Set(grupos.map((g) => g.id)).size !== grupos.length) {
      throw new BadRequestException("Grupos de contagem com ids duplicados.");
    }
    if (typeof item.resposta !== "string" || !grupos.some((g) => g.id === item.resposta)) {
      throw new BadRequestException("Resposta de contagem inválida.");
    }
    if (item.dica != null && typeof item.dica !== "string") {
      throw new BadRequestException("Dica de contagem inválida.");
    }
    return {
      modo: "comparar",
      criterio: item.criterio,
      enunciado: item.enunciado,
      grupos,
      resposta: item.resposta,
      ...(typeof item.dica === "string" ? { dica: item.dica } : {}),
    };
  }
  throw new BadRequestException("Modo de contagem inválido.");
}

const motorContagem: MotorJogo<ConfigContagem> = {
  id: "contagem",
  validarConfiguracao(config) {
    const bruto = exigirObjeto(config, "contagem");
    if (!Array.isArray(bruto.conjuntos) || bruto.conjuntos.length === 0) {
      throw new BadRequestException("Configuração de contagem sem conjuntos.");
    }
    return { conjuntos: bruto.conjuntos.map(lerConjuntoContagem) };
  },
  montarConteudo(config, sortear = randomInt) {
    const conjunto = config.conjuntos[sortear(config.conjuntos.length)];
    if (conjunto.modo === "tocar") {
      return {
        tipo: "contagem",
        modo: "tocar",
        enunciado: conjunto.enunciado,
        alvo: conjunto.alvo,
        // A partida não revela quais contam: a criança descobre tocando.
        figuras: embaralhar(
          conjunto.figuras.map(({ id, nome, simbolo }) => ({ id, nome, simbolo })),
          sortear,
        ),
        // Todas as figuras do tipo pedido; acerta quem marca exatamente `alvo` delas.
        corretas: conjunto.figuras.filter((f) => f.conta).map((f) => f.id),
        ...(conjunto.dica ? { dica: conjunto.dica } : {}),
      };
    }
    return {
      tipo: "contagem",
      modo: "comparar",
      criterio: conjunto.criterio,
      enunciado: conjunto.enunciado,
      grupos: embaralhar([...conjunto.grupos], sortear),
      resposta: conjunto.resposta,
      ...(conjunto.dica ? { dica: conjunto.dica } : {}),
    };
  },
};

// ---------- Classificar em caixas (DEV-CAT-M1-CONTEUDO, ticket 07): Separar o lixo / Animais por habitat ----------

type CaixaClassificar = Readonly<{ id: string; nome: string; cor?: string; simbolo?: string }>;
type ItemClassificar = Readonly<{ id: string; nome: string; simbolo: string; caixa: string }>;
type ConjuntoClassificar = Readonly<{
  tema: string;
  enunciado: string;
  caixas: readonly CaixaClassificar[];
  itens: readonly ItemClassificar[];
  dica?: string;
}>;
export type ConfigClassificar = Readonly<{ conjuntos: readonly ConjuntoClassificar[] }>;

const texto = (valor: unknown): valor is string => typeof valor === "string" && valor.length > 0;

function lerConjuntoClassificar(valor: unknown): ConjuntoClassificar {
  if (!valor || typeof valor !== "object" || Array.isArray(valor)) {
    throw new BadRequestException("Conjunto de classificar inválido.");
  }
  const item = valor as Record<string, unknown>;
  if (!texto(item.tema) || !texto(item.enunciado)) {
    throw new BadRequestException("Tema ou enunciado de classificar inválido.");
  }
  if (!Array.isArray(item.caixas) || item.caixas.length < 2) {
    throw new BadRequestException("Classificar precisa de ao menos duas caixas.");
  }
  const caixas = item.caixas.map((bruta) => {
    const caixa = (bruta ?? {}) as Record<string, unknown>;
    if (!texto(caixa.id) || !texto(caixa.nome)) throw new BadRequestException("Caixa de classificar inválida.");
    if (caixa.cor != null && !texto(caixa.cor)) throw new BadRequestException("Cor de caixa inválida.");
    if (caixa.simbolo != null && !texto(caixa.simbolo)) throw new BadRequestException("Símbolo de caixa inválido.");
    // Além do nome, a caixa se reconhece pela cor (lixeiras) ou pelo símbolo (habitats).
    if (!texto(caixa.cor) && !texto(caixa.simbolo)) throw new BadRequestException("Caixa sem cor nem símbolo.");
    return {
      id: caixa.id,
      nome: caixa.nome,
      ...(texto(caixa.cor) ? { cor: caixa.cor } : {}),
      ...(texto(caixa.simbolo) ? { simbolo: caixa.simbolo } : {}),
    };
  });
  const idsCaixas = new Set(caixas.map((c) => c.id));
  if (idsCaixas.size !== caixas.length) throw new BadRequestException("Caixas de classificar com ids duplicados.");
  if (!Array.isArray(item.itens) || item.itens.length === 0) {
    throw new BadRequestException("Classificar precisa de itens.");
  }
  const itens = item.itens.map((bruto) => {
    const figura = (bruto ?? {}) as Record<string, unknown>;
    if (!texto(figura.id) || !texto(figura.nome) || !texto(figura.simbolo) || !texto(figura.caixa)) {
      throw new BadRequestException("Item de classificar inválido.");
    }
    if (!idsCaixas.has(figura.caixa)) {
      throw new BadRequestException("Item aponta para caixa que não está na fase.");
    }
    return { id: figura.id, nome: figura.nome, simbolo: figura.simbolo, caixa: figura.caixa };
  });
  if (new Set(itens.map((i) => i.id)).size !== itens.length) {
    throw new BadRequestException("Itens de classificar com ids duplicados.");
  }
  if (item.dica != null && typeof item.dica !== "string") {
    throw new BadRequestException("Dica de classificar inválida.");
  }
  return {
    tema: item.tema,
    enunciado: item.enunciado,
    caixas,
    itens,
    ...(typeof item.dica === "string" ? { dica: item.dica } : {}),
  };
}

const motorClassificar: MotorJogo<ConfigClassificar> = {
  id: "classificar",
  validarConfiguracao(config) {
    const bruto = exigirObjeto(config, "classificar");
    if (!Array.isArray(bruto.conjuntos) || bruto.conjuntos.length === 0) {
      throw new BadRequestException("Configuração de classificar sem conjuntos.");
    }
    return { conjuntos: bruto.conjuntos.map(lerConjuntoClassificar) };
  },
  montarConteudo(config, sortear = randomInt) {
    const conjunto = config.conjuntos[sortear(config.conjuntos.length)];
    return {
      tipo: "classificar",
      tema: conjunto.tema,
      enunciado: conjunto.enunciado,
      caixas: conjunto.caixas,
      // Como nos demais motores, a partida confere no aparelho: cada item leva a caixa certa.
      itens: embaralhar([...conjunto.itens], sortear),
      ...(conjunto.dica ? { dica: conjunto.dica } : {}),
    };
  },
};

// ---------- Diferenças (DEV-CAT-M1-CONTEUDO, ticket 08): Encontre as diferenças / Ache o objeto escondido ----------

/** Casa da cena: figura Twemoji ou vazia (null). */
type CenaDiferencas = readonly (string | null)[];
type ConjuntoDiferencas =
  | Readonly<{
      modo: "diferencas";
      enunciado: string;
      colunas: number;
      cenaA: CenaDiferencas;
      cenaB: CenaDiferencas;
      /** Casas que mudam de uma cena para a outra, conferidas contra o número declarado. */
      diferencas: readonly number[];
      nomes: Readonly<Record<string, string>>;
      dica?: string;
    }>
  | Readonly<{
      modo: "escondido";
      enunciado: string;
      colunas: number;
      cena: CenaDiferencas;
      alvo: string;
      resposta: number;
      nomes: Readonly<Record<string, string>>;
      dica?: string;
    }>;
export type ConfigDiferencas = Readonly<{ conjuntos: readonly ConjuntoDiferencas[] }>;

function lerCena(valor: unknown, colunas: number): CenaDiferencas {
  if (!Array.isArray(valor) || valor.length === 0 || valor.length % colunas !== 0) {
    throw new BadRequestException(`A cena não fecha a grade de ${colunas} colunas.`);
  }
  return valor.map((casa) => {
    if (casa === null) return null;
    if (!texto(casa)) throw new BadRequestException("Casa de cena inválida.");
    return casa;
  });
}

function lerNomes(valor: unknown, cenas: readonly CenaDiferencas[]): Readonly<Record<string, string>> {
  const brutos = (valor && typeof valor === "object" && !Array.isArray(valor) ? valor : {}) as Record<string, unknown>;
  const nomes: Record<string, string> = {};
  for (const simbolo of new Set(cenas.flat().filter((s): s is string => s !== null))) {
    const nome = brutos[simbolo];
    if (!texto(nome)) throw new BadRequestException(`Figura ${simbolo} sem nome na cena.`);
    nomes[simbolo] = nome;
  }
  return nomes;
}

function lerConjuntoDiferencas(valor: unknown): ConjuntoDiferencas {
  if (!valor || typeof valor !== "object" || Array.isArray(valor)) {
    throw new BadRequestException("Conjunto de diferenças inválido.");
  }
  const item = valor as Record<string, unknown>;
  if (!texto(item.enunciado)) throw new BadRequestException("Enunciado de diferenças inválido.");
  const colunas = item.colunas;
  if (!Number.isInteger(colunas) || (colunas as number) < 2 || (colunas as number) > 5) {
    throw new BadRequestException("Colunas da cena inválidas (2 a 5).");
  }
  if (item.dica != null && typeof item.dica !== "string") throw new BadRequestException("Dica de diferenças inválida.");
  const comum = {
    enunciado: item.enunciado,
    colunas: colunas as number,
    ...(typeof item.dica === "string" ? { dica: item.dica } : {}),
  };
  if (item.modo === "diferencas") {
    const cenaA = lerCena(item.cenaA, comum.colunas);
    const cenaB = lerCena(item.cenaB, comum.colunas);
    if (cenaA.length !== cenaB.length) throw new BadRequestException("As duas cenas precisam ter o mesmo tamanho.");
    const diferencas = cenaA.map((_, i) => i).filter((i) => cenaA[i] !== cenaB[i]);
    if (item.diferencas !== diferencas.length) {
      throw new BadRequestException(`A fase declara ${String(item.diferencas)} diferenças, mas as cenas têm ${diferencas.length}.`);
    }
    if (diferencas.length === 0) throw new BadRequestException("As cenas precisam ter ao menos uma diferença.");
    return { modo: "diferencas", ...comum, cenaA, cenaB, diferencas, nomes: lerNomes(item.nomes, [cenaA, cenaB]) };
  }
  if (item.modo === "escondido") {
    const cena = lerCena(item.cena, comum.colunas);
    if (!texto(item.alvo)) throw new BadRequestException("Objeto escondido inválido.");
    const alvo = item.alvo;
    const vezes = cena.filter((casa) => casa === alvo).length;
    if (vezes !== 1) throw new BadRequestException("O objeto escondido precisa aparecer uma só vez.");
    return { modo: "escondido", ...comum, cena, alvo, resposta: cena.indexOf(alvo), nomes: lerNomes(item.nomes, [cena]) };
  }
  throw new BadRequestException("Modo de diferenças inválido.");
}

const motorDiferencas: MotorJogo<ConfigDiferencas> = {
  id: "diferencas",
  validarConfiguracao(config) {
    const bruto = exigirObjeto(config, "diferencas");
    if (!Array.isArray(bruto.conjuntos) || bruto.conjuntos.length === 0) {
      throw new BadRequestException("Configuração de diferenças sem conjuntos.");
    }
    return { conjuntos: bruto.conjuntos.map(lerConjuntoDiferencas) };
  },
  montarConteudo(config, sortear = randomInt) {
    // As cenas já vêm sorteadas de forma determinística no catálogo; a partida só escolhe a variante.
    // Como nos demais motores, a partida confere no aparelho (diferenças e resposta vão no conteúdo).
    return { tipo: "diferencas", ...config.conjuntos[sortear(config.conjuntos.length)] };
  },
};

// ---------- Traçado (DEV-CAT-M1-CONTEUDO, ticket 09): Ligue os pontos ----------

/** Quadro de 100 × 100 (y para baixo). O último ponto fecha a figura no primeiro. */
const QUADRO_TRACADO = 100;
type ConjuntoTracado = Readonly<{
  enunciado: string;
  /** Figura revelada ao fechar o contorno. */
  nome: string;
  simbolo: string;
  /** Número do primeiro ponto e passo da contagem (2 em 2 nos Grandes). */
  inicio: number;
  passo: number;
  pontos: readonly (readonly [number, number])[];
  dica?: string;
}>;
export type ConfigTracado = Readonly<{ conjuntos: readonly ConjuntoTracado[] }>;

function lerConjuntoTracado(valor: unknown): ConjuntoTracado {
  if (!valor || typeof valor !== "object" || Array.isArray(valor)) {
    throw new BadRequestException("Conjunto de traçado inválido.");
  }
  const item = valor as Record<string, unknown>;
  if (!texto(item.enunciado)) throw new BadRequestException("Enunciado de traçado inválido.");
  if (!texto(item.nome) || !texto(item.simbolo)) throw new BadRequestException("Figura do traçado inválida.");
  if (!Number.isInteger(item.inicio) || (item.inicio as number) < 0) throw new BadRequestException("Início do traçado inválido.");
  if (!Number.isInteger(item.passo) || (item.passo as number) < 1 || (item.passo as number) > 10) {
    throw new BadRequestException("Passo do traçado inválido.");
  }
  if (!Array.isArray(item.pontos) || item.pontos.length < 3) {
    throw new BadRequestException("O traçado precisa de ao menos 3 pontos.");
  }
  const pontos = item.pontos.map((bruto) => {
    if (!Array.isArray(bruto) || bruto.length !== 2 || !bruto.every((n) => typeof n === "number" && Number.isFinite(n))) {
      throw new BadRequestException("Ponto do traçado inválido.");
    }
    const [x, y] = bruto as [number, number];
    if (x < 0 || y < 0 || x > QUADRO_TRACADO || y > QUADRO_TRACADO) {
      throw new BadRequestException(`Ponto do traçado fora do quadro de ${QUADRO_TRACADO} × ${QUADRO_TRACADO}.`);
    }
    return [x, y] as const;
  });
  if (new Set(pontos.map(([x, y]) => `${x},${y}`)).size !== pontos.length) {
    throw new BadRequestException("Ponto do traçado repetido.");
  }
  if (item.dica != null && typeof item.dica !== "string") throw new BadRequestException("Dica de traçado inválida.");
  return {
    enunciado: item.enunciado,
    nome: item.nome,
    simbolo: item.simbolo,
    inicio: item.inicio as number,
    passo: item.passo as number,
    pontos,
    ...(typeof item.dica === "string" ? { dica: item.dica } : {}),
  };
}

const motorTracado: MotorJogo<ConfigTracado> = {
  id: "tracado",
  validarConfiguracao(config) {
    const bruto = exigirObjeto(config, "tracado");
    if (!Array.isArray(bruto.conjuntos) || bruto.conjuntos.length === 0) {
      throw new BadRequestException("Configuração de traçado sem conjuntos.");
    }
    return { conjuntos: bruto.conjuntos.map(lerConjuntoTracado) };
  },
  montarConteudo(config, sortear = randomInt) {
    // Como nos demais motores, a partida confere no aparelho (a figura vai no conteúdo e aparece ao fechar).
    return { tipo: "tracado", ...config.conjuntos[sortear(config.conjuntos.length)] };
  },
};

// ---------- Barquinho no rio (DEV-CAT-M1-CONTEUDO, ticket 11): jogo 2D, ADR-018 ----------

/** Rio de cima (B, partida) para baixo (margem final): # margem, . água, o pedra, f folha. */
export type ConfigBarquinho = Readonly<{ correnteza: number; rios: readonly (readonly string[])[] }>;

const CORRENTEZA_BARQUINHO = { minima: 0.5, maxima: 2 } as const;

function lerRioBarquinho(valor: unknown): string[] {
  if (!Array.isArray(valor) || valor.length < 2 || valor.some((linha) => typeof linha !== "string")) {
    throw new BadRequestException("Rio do barquinho inválido.");
  }
  const rio = valor as string[];
  const colunas = rio[0].length;
  if (colunas < 3 || rio.some((linha) => linha.length !== colunas || !/^[#.ofB]+$/.test(linha))) {
    throw new BadRequestException("Rio do barquinho inválido.");
  }
  const barcos = [...rio.join("")].filter((casa) => casa === "B").length;
  if (barcos !== 1 || !rio[0].includes("B")) {
    throw new BadRequestException("O rio precisa de um barco na primeira linha.");
  }
  return rio;
}

const motorBarquinho: MotorJogo<ConfigBarquinho> = {
  id: "barquinho",
  validarConfiguracao(config) {
    const bruto = exigirObjeto(config, "barquinho");
    const correnteza = bruto.correnteza;
    if (
      typeof correnteza !== "number" ||
      correnteza < CORRENTEZA_BARQUINHO.minima ||
      correnteza > CORRENTEZA_BARQUINHO.maxima
    ) {
      throw new BadRequestException("Correnteza do barquinho inválida.");
    }
    if (!Array.isArray(bruto.rios) || bruto.rios.length === 0) {
      throw new BadRequestException("Configuração do barquinho sem rios.");
    }
    return { correnteza, rios: bruto.rios.map(lerRioBarquinho) };
  },
  montarConteudo(config, sortear = randomInt) {
    return { tipo: "barquinho", correnteza: config.correnteza, rio: config.rios[sortear(config.rios.length)] };
  },
};

// ---------- Trilha das Estrelas (V2-JOGOS-2D, ticket 02): jogo 2D, ADR-018 ----------

/** Coordenadas normalizadas na área jogável (origem no alto à esquerda); pedras em (x, y, raio). */
type PontoEstrelas = readonly [number, number];
type PedraEstrelas = readonly [number, number, number];
type PedraMovelEstrelas = Readonly<{ centro: number; y: number; alcance: number; raio: number; velocidade: number }>;
export type CenarioEstrelas = Readonly<{
  raposa: PontoEstrelas;
  estrelas: readonly PontoEstrelas[];
  pedras: readonly PedraEstrelas[];
  pedraMovel?: PedraMovelEstrelas;
}>;
export type ConfigEstrelas = Readonly<{ cenarios: readonly CenarioEstrelas[] }>;

const TOTAL_ESTRELAS = 5;
const RAIO_PEDRA_ESTRELAS = { minimo: 0.02, maximo: 0.12 } as const;
const VELOCIDADE_PEDRA_MOVEL = { minima: 0.1, maxima: 3 } as const;

function invalidoEstrelas(): never {
  throw new BadRequestException("Cenário da Trilha das Estrelas inválido.");
}

function lerCoordenada(valor: unknown): number {
  if (typeof valor !== "number" || !Number.isFinite(valor) || valor < 0 || valor > 1) invalidoEstrelas();
  return valor;
}

function lerPontoEstrelas(valor: unknown): PontoEstrelas {
  if (!Array.isArray(valor) || valor.length !== 2) invalidoEstrelas();
  return [lerCoordenada(valor[0]), lerCoordenada(valor[1])];
}

function lerRaioPedra(valor: unknown): number {
  if (typeof valor !== "number" || valor < RAIO_PEDRA_ESTRELAS.minimo || valor > RAIO_PEDRA_ESTRELAS.maximo) {
    invalidoEstrelas();
  }
  return valor;
}

function lerPedraMovel(valor: unknown): PedraMovelEstrelas {
  const bruto = exigirObjeto(valor, "estrelas");
  const alcance = bruto.alcance;
  const velocidade = bruto.velocidade;
  if (typeof alcance !== "number" || alcance <= 0) invalidoEstrelas();
  if (
    typeof velocidade !== "number" ||
    velocidade < VELOCIDADE_PEDRA_MOVEL.minima ||
    velocidade > VELOCIDADE_PEDRA_MOVEL.maxima
  ) {
    invalidoEstrelas();
  }
  const centro = lerCoordenada(bruto.centro);
  // O trecho percorrido cabe na área jogável.
  lerCoordenada(centro - alcance);
  lerCoordenada(centro + alcance);
  return { centro, y: lerCoordenada(bruto.y), alcance, raio: lerRaioPedra(bruto.raio), velocidade };
}

function lerCenarioEstrelas(valor: unknown): CenarioEstrelas {
  const bruto = exigirObjeto(valor, "estrelas");
  if (!Array.isArray(bruto.estrelas) || bruto.estrelas.length !== TOTAL_ESTRELAS) {
    throw new BadRequestException("A Trilha das Estrelas precisa de cinco estrelas.");
  }
  if (!Array.isArray(bruto.pedras)) invalidoEstrelas();
  const pedras = bruto.pedras.map((pedra: unknown): PedraEstrelas => {
    if (!Array.isArray(pedra) || pedra.length !== 3) invalidoEstrelas();
    return [lerCoordenada(pedra[0]), lerCoordenada(pedra[1]), lerRaioPedra(pedra[2])];
  });
  return {
    raposa: lerPontoEstrelas(bruto.raposa),
    estrelas: bruto.estrelas.map(lerPontoEstrelas),
    pedras,
    ...(bruto.pedraMovel == null ? {} : { pedraMovel: lerPedraMovel(bruto.pedraMovel) }),
  };
}

const motorEstrelas: MotorJogo<ConfigEstrelas> = {
  id: "estrelas",
  validarConfiguracao(config) {
    const bruto = exigirObjeto(config, "estrelas");
    if (!Array.isArray(bruto.cenarios) || bruto.cenarios.length === 0) {
      throw new BadRequestException("Configuração da Trilha das Estrelas sem cenários.");
    }
    return { cenarios: bruto.cenarios.map(lerCenarioEstrelas) };
  },
  montarConteudo(config, sortear = randomInt) {
    // Sem tráfego de movimentos: a partida roda no aparelho e só a conclusão vai ao servidor.
    return { tipo: "estrelas", ...config.cenarios[sortear(config.cenarios.length)] };
  },
};

// ---------- Jardim dos Cristais (V2-JOGOS-2D, ticket 03): jogo 2D, ADR-018 ----------

type GradeCristais = readonly (readonly number[])[];
export type CenarioCristais = Readonly<{ celulas: GradeCristais; semente: number }>;
export type ConfigCristais = Readonly<{
  tamanho: number;
  tipos: number;
  meta: number;
  cenarios: readonly CenarioCristais[];
}>;

function invalidoCristais(): never {
  throw new BadRequestException("Cenário do Jardim dos Cristais inválido.");
}

function lerGradeCristais(valor: unknown, tamanho: number, tipos: number): GradeCristais {
  if (!Array.isArray(valor) || valor.length !== tamanho) invalidoCristais();
  return valor.map((linha) => {
    if (!Array.isArray(linha) || linha.length !== tamanho) invalidoCristais();
    return linha.map((celula) => {
      if (typeof celula !== "number" || !Number.isInteger(celula) || celula < 0 || celula >= tipos) {
        invalidoCristais();
      }
      return celula;
    });
  });
}

function lerCenarioCristais(valor: unknown, tamanho: number, tipos: number): CenarioCristais {
  const bruto = exigirObjeto(valor, "cristais");
  if (typeof bruto.semente !== "number" || !Number.isInteger(bruto.semente)) invalidoCristais();
  return { celulas: lerGradeCristais(bruto.celulas, tamanho, tipos), semente: bruto.semente };
}

const motorCristais: MotorJogo<ConfigCristais> = {
  id: "cristais",
  validarConfiguracao(config) {
    const bruto = exigirObjeto(config, "cristais");
    const { tamanho, tipos, meta } = bruto;
    if (typeof tamanho !== "number" || !Number.isInteger(tamanho) || tamanho < 5 || tamanho > 6) {
      throw new BadRequestException("Grade do Jardim dos Cristais inválida.");
    }
    if (typeof tipos !== "number" || !Number.isInteger(tipos) || tipos < 4 || tipos > 6) {
      throw new BadRequestException("Tipos do Jardim dos Cristais inválidos.");
    }
    if (typeof meta !== "number" || !Number.isInteger(meta) || meta < 1) {
      throw new BadRequestException("Meta do Jardim dos Cristais inválida.");
    }
    if (!Array.isArray(bruto.cenarios) || bruto.cenarios.length === 0) {
      throw new BadRequestException("Configuração do Jardim dos Cristais sem cenários.");
    }
    return {
      tamanho,
      tipos,
      meta,
      cenarios: bruto.cenarios.map((cenario: unknown) => lerCenarioCristais(cenario, tamanho, tipos)),
    };
  },
  montarConteudo(config, sortear = randomInt) {
    const cenario = config.cenarios[sortear(config.cenarios.length)];
    return {
      tipo: "cristais",
      tamanho: config.tamanho,
      tipos: config.tipos,
      meta: config.meta,
      celulas: cenario.celulas,
      semente: cenario.semente,
    };
  },
};

const motorCobrinha: MotorJogo<number[][][]> = {
  id: "cobrinha",
  validarConfiguracao(config) {
    const { cenarios } = exigirObjeto(config, "cobrinha");
    if (!Array.isArray(cenarios) || !cenarios.length) throw new BadRequestException("Fase sem cobras.");
    return cenarios.map(cenario => {
      const resultado = analisarCobras(cenario);
      if (!resultado) throw new BadRequestException("Tabuleiro de cobras inválido ou sem solução.");
      return resultado.cobras;
    });
  },
  montarConteudo(cenarios, sortear = randomInt) {
    return { tipo: "cobrinha", cobras: cenarios[sortear(cenarios.length)] };
  },
};

const CODIGOS_ORQUESTRA = new Set(["S", "O", "C", "R", "T", "E"]);

function lerSequenciasOrquestra(bruto: unknown): string[] {
  if (!Array.isArray(bruto) || bruto.length !== 3) {
    throw new BadRequestException("Orquestra precisa de três sequências.");
  }
  const lidas = bruto.map((item) => {
    if (typeof item !== "string" || item.length < 2 || !/^[SOCRTE]+$/.test(item)) {
      throw new BadRequestException("Sequência da Orquestra inválida.");
    }
    for (const codigo of item) {
      if (!CODIGOS_ORQUESTRA.has(codigo)) {
        throw new BadRequestException("Código de músico inválido.");
      }
    }
    return item;
  });
  if (new Set(lidas).size !== 3) {
    throw new BadRequestException("As três sequências da Orquestra precisam ser distintas.");
  }
  return lidas;
}

const motorOrquestra: MotorJogo<string[][]> = {
  id: "orquestra",
  validarConfiguracao(config) {
    const { cenarios } = exigirObjeto(config, "orquestra");
    if (!Array.isArray(cenarios) || !cenarios.length) {
      throw new BadRequestException("Orquestra sem cenários.");
    }
    return cenarios.map(lerSequenciasOrquestra);
  },
  montarConteudo(cenarios, sortear = randomInt) {
    return { tipo: "orquestra", sequencias: cenarios[sortear(cenarios.length)] };
  },
};

function lerPedidosFeira(bruto: unknown): number[][] {
  if (!Array.isArray(bruto) || bruto.length !== 3) {
    throw new BadRequestException("Feira precisa de três pedidos.");
  }
  const lidos = bruto.map((item) => {
    if (!Array.isArray(item) || item.length !== 3) {
      throw new BadRequestException("Pedido da Feira inválido.");
    }
    const pedido = item.map((n) => {
      if (typeof n !== "number" || !Number.isInteger(n) || n < 0) {
        throw new BadRequestException("Quantidade da Feira inválida.");
      }
      return n;
    });
    const soma = pedido.reduce((a, b) => a + b, 0);
    if (soma < 1 || soma > 12) {
      throw new BadRequestException("Soma do pedido da Feira fora de 1 a 12.");
    }
    return pedido;
  });
  if (new Set(lidos.map((p) => p.join(","))).size !== 3) {
    throw new BadRequestException("Os três pedidos da Feira precisam ser distintos.");
  }
  return lidos;
}

const motorFeira: MotorJogo<number[][][]> = {
  id: "feira",
  validarConfiguracao(config) {
    const { cenarios } = exigirObjeto(config, "feira");
    if (!Array.isArray(cenarios) || !cenarios.length) {
      throw new BadRequestException("Feira sem cenários.");
    }
    return cenarios.map(lerPedidosFeira);
  },
  montarConteudo(cenarios, sortear = randomInt) {
    return { tipo: "feira", pedidos: cenarios[sortear(cenarios.length)] };
  },
};

/** Canais do Jardim (PILOTO-01, ticket 13): grade 6 × 5, máscara N=1, E=2, S=4, W=8. */
const GRADE_CANAIS = { largura: 6, altura: 5 } as const;
const TIPOS_PECA_CANAIS = new Set(["cano", "fixo", "comporta"]);
type PecaCanais = { tipo: "cano" | "fixo" | "comporta"; x: number; y: number; m: number; giro?: number; aberta?: boolean };
export type CenarioCanais = Readonly<{
  fonte: readonly [number, number, number];
  reservatorio: number;
  canteiros: readonly (readonly [number, number, number])[];
  pecas: readonly PecaCanais[];
}>;

function invalidoCanais(): never {
  throw new BadRequestException("Cenário de Canais do Jardim inválido.");
}

const inteiroEntre = (v: unknown, min: number, max: number): v is number =>
  typeof v === "number" && Number.isInteger(v) && v >= min && v <= max;
const bitsDe = (m: number) => [1, 2, 4, 8].filter((b) => m & b).length;

/**
 * Forma do cenário: casas dentro da grade e sem sobreposição, máscaras com saída, comporta reta.
 * Resolubilidade, "não começa resolvido" e progressão ficam na régua e no check-canais, com o
 * mesmo motor do tabuleiro (canais/motor.ts).
 */
function lerCenarioCanais(bruto: unknown): CenarioCanais {
  const c = exigirObjeto(bruto, "canais");
  const ocupadas = new Set<string>();
  const casa = (x: unknown, y: unknown) => {
    if (!inteiroEntre(x, 0, GRADE_CANAIS.largura - 1) || !inteiroEntre(y, 0, GRADE_CANAIS.altura - 1)) invalidoCanais();
    const chave = `${x},${y}`;
    if (ocupadas.has(chave)) invalidoCanais();
    ocupadas.add(chave);
  };
  const ponto = (v: unknown): [number, number, number] => {
    if (!Array.isArray(v) || v.length !== 3 || !inteiroEntre(v[2], 1, 15)) invalidoCanais();
    casa(v[0], v[1]);
    return [v[0], v[1], v[2]];
  };
  if (!inteiroEntre(c.reservatorio, 1, 60)) invalidoCanais();
  const fonte = ponto(c.fonte);
  if (!Array.isArray(c.canteiros) || c.canteiros.length < 1 || c.canteiros.length > 4) invalidoCanais();
  const canteiros = c.canteiros.map(ponto);
  if (!Array.isArray(c.pecas) || c.pecas.length < 1 || c.pecas.length > 28) invalidoCanais();
  const pecas = c.pecas.map((item: unknown): PecaCanais => {
    const p = exigirObjeto(item, "canais");
    if (typeof p.tipo !== "string" || !TIPOS_PECA_CANAIS.has(p.tipo)) invalidoCanais();
    if (!inteiroEntre(p.m, 1, 15) || bitsDe(p.m) < 2) invalidoCanais();
    if (p.tipo === "comporta" && p.m !== 5 && p.m !== 10) invalidoCanais();
    if (p.giro !== undefined && !inteiroEntre(p.giro, 0, 3)) invalidoCanais();
    if (p.aberta !== undefined && typeof p.aberta !== "boolean") invalidoCanais();
    casa(p.x, p.y);
    return {
      tipo: p.tipo as PecaCanais["tipo"],
      x: p.x as number,
      y: p.y as number,
      m: p.m,
      ...(p.giro !== undefined ? { giro: p.giro as number } : {}),
      ...(p.aberta !== undefined ? { aberta: p.aberta as boolean } : {}),
    };
  });
  return { fonte, reservatorio: c.reservatorio, canteiros, pecas };
}

const motorCanais: MotorJogo<CenarioCanais[]> = {
  id: "canais",
  validarConfiguracao(config) {
    const { cenarios } = exigirObjeto(config, "canais");
    if (!Array.isArray(cenarios) || !cenarios.length) {
      throw new BadRequestException("Canais do Jardim sem cenários.");
    }
    return cenarios.map(lerCenarioCanais);
  },
  montarConteudo(cenarios, sortear = randomInt) {
    return { tipo: "canais", fase: cenarios[sortear(cenarios.length)] };
  },
};

/**
 * Quebra-cabeça da Clareira (PILOTO-01, ticket 14): figuras com silhueta no SVG 500 × 520 e corte
 * vertical ou horizontal, opcionalmente deslocado do meio (`desvio`, inteiro até 14) e com o encaixe virado
 * (`encaixe` 1 ou -1); `ordem` lista cada peça (2 × figura + lado) uma vez, na ordem da bandeja.
 * Figuras conhecidas, área e separação das silhuetas ficam no check-quebra-cabeca e na régua, com o
 * mesmo motor do tabuleiro (quebra-cabeca/motor.ts).
 */
type FiguraQuebraCabeca = { figura: string; alvo: [number, number]; corte: "v" | "h"; desvio?: number; encaixe?: 1 | -1 };
export type CenarioQuebraCabeca = Readonly<{ figuras: readonly FiguraQuebraCabeca[]; ordem: readonly number[] }>;

/** Mesmo limite de `DESVIO_MAX` do motor web (quebra-cabeca/motor.ts); o check-quebra-cabeca confere que coincidem. */
export const DESVIO_MAX_QUEBRA_CABECA = 14;

function invalidoQuebraCabeca(): never {
  throw new BadRequestException("Cenário de Quebra-cabeça da Clareira inválido.");
}

function lerCenarioQuebraCabeca(bruto: unknown): CenarioQuebraCabeca {
  const c = exigirObjeto(bruto, "quebra-cabeca");
  if (!Array.isArray(c.figuras) || c.figuras.length < 2 || c.figuras.length > 6) invalidoQuebraCabeca();
  const nomes = new Set<string>();
  const figuras = c.figuras.map((item: unknown): FiguraQuebraCabeca => {
    const f = exigirObjeto(item, "quebra-cabeca");
    if (typeof f.figura !== "string" || !/^[a-z]{2,20}$/.test(f.figura) || nomes.has(f.figura)) invalidoQuebraCabeca();
    nomes.add(f.figura);
    if (f.corte !== "v" && f.corte !== "h") invalidoQuebraCabeca();
    if (!Array.isArray(f.alvo) || f.alvo.length !== 2 || !inteiroEntre(f.alvo[0], 0, 500) || !inteiroEntre(f.alvo[1], 0, 520)) {
      invalidoQuebraCabeca();
    }
    if (f.desvio !== undefined && !inteiroEntre(f.desvio, -DESVIO_MAX_QUEBRA_CABECA, DESVIO_MAX_QUEBRA_CABECA)) invalidoQuebraCabeca();
    if (f.encaixe !== undefined && f.encaixe !== 1 && f.encaixe !== -1) invalidoQuebraCabeca();
    return {
      figura: f.figura,
      alvo: [f.alvo[0], f.alvo[1]],
      corte: f.corte,
      ...(f.desvio !== undefined ? { desvio: f.desvio as number } : {}),
      ...(f.encaixe !== undefined ? { encaixe: f.encaixe as 1 | -1 } : {}),
    };
  });
  const total = figuras.length * 2;
  const ordem = c.ordem;
  if (!Array.isArray(ordem) || ordem.length !== total) invalidoQuebraCabeca();
  const vistas = new Set<number>();
  for (const peca of ordem) {
    if (!inteiroEntre(peca, 0, total - 1) || vistas.has(peca)) invalidoQuebraCabeca();
    vistas.add(peca);
  }
  return { figuras, ordem: [...(ordem as number[])] };
}

const motorQuebraCabeca: MotorJogo<CenarioQuebraCabeca[]> = {
  id: "quebra-cabeca",
  validarConfiguracao(config) {
    const { cenarios } = exigirObjeto(config, "quebra-cabeca");
    if (!Array.isArray(cenarios) || !cenarios.length) {
      throw new BadRequestException("Quebra-cabeça da Clareira sem cenários.");
    }
    return cenarios.map(lerCenarioQuebraCabeca);
  },
  montarConteudo(cenarios, sortear = randomInt) {
    return { tipo: "quebra-cabeca", fase: cenarios[sortear(cenarios.length)] };
  },
};

const MOTORES: Record<string, MotorJogo> = {
  canais: motorCanais as MotorJogo,
  "quebra-cabeca": motorQuebraCabeca as MotorJogo,
  cobrinha: motorCobrinha as MotorJogo,
  orquestra: motorOrquestra as MotorJogo,
  feira: motorFeira as MotorJogo,
  memoria: motorMemoria as MotorJogo,
  sequencia: motorSequencia as MotorJogo,
  labirinto: motorLabirinto as MotorJogo,
  escolha: motorEscolha as MotorJogo,
  ordenacao: motorOrdenacao as MotorJogo,
  sudoku: motorSudoku as MotorJogo,
  robo: motorRobo as MotorJogo,
  barquinho: motorBarquinho as MotorJogo,
  estrelas: motorEstrelas as MotorJogo,
  cristais: motorCristais as MotorJogo,
  cores: motorCores as MotorJogo,
  contagem: motorContagem as MotorJogo,
  classificar: motorClassificar as MotorJogo,
  diferencas: motorDiferencas as MotorJogo,
  tracado: motorTracado as MotorJogo,
};

export function obterMotor(tipoMecanica: string): MotorJogo {
  const motor = MOTORES[tipoMecanica];
  if (!motor) {
    throw new BadRequestException("Tipo de mecânica de jogo não suportado.");
  }
  return motor;
}

export function montarConteudoMotor(
  tipoMecanica: string,
  configuracao: unknown,
  sortear: (limite: number) => number = randomInt,
) {
  const motor = obterMotor(tipoMecanica);
  const config = motor.validarConfiguracao(configuracao);
  return motor.montarConteudo(config, sortear);
}
