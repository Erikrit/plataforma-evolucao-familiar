import { BadRequestException } from "@nestjs/common";
import { randomInt } from "node:crypto";

type FiguraMemoria = Readonly<{
  id: string;
  nome: string;
  simbolo: string;
  face?: "objeto" | "sombra";
}>;
type FiguraEscolha = Readonly<{ id: string; nome: string; simbolo: string }>;
type PosicaoMapa = Readonly<{ linha: number; coluna: number }>;

export type ConfigMemoria = Readonly<{ conjuntos: readonly (readonly FiguraMemoria[])[] }>;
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

import { analisarCobras, LADO_PADRAO, ladoValido } from "./tabuleiro-cobrinha";

export type MotorJogo<TConfig = unknown> = Readonly<{
  id: string;
  validarConfiguracao(config: unknown): TConfig;
  montarConteudo(config: TConfig, sortear?: (limite: number) => number): unknown;
}>;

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

// ---------- Traçado (DEV-CAT-M1-CONTEUDO, ticket 09): Ligue os pontos ----------

/** Quadro de 100 × 100 (y para baixo). O último ponto fecha a figura no primeiro. */
const QUADRO_TRACADO = 100;
const texto = (valor: unknown): valor is string => typeof valor === "string" && valor.length > 0;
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

// ---------- Trilha das Estrelas (V2-JOGOS-2D, ticket 02): jogo 2D, ADR-018 ----------

/** Coordenadas normalizadas na área jogável (origem no alto à esquerda); pedras em (x, y, raio). */
type PontoEstrelas = readonly [number, number];
type PedraEstrelas = readonly [number, number, number];
type PedraMovelEstrelas = Readonly<{ centro: number; y: number; alcance: number; raio: number; velocidade: number }>;
/** Cerca (PILOTO-01 14v, só no laboratório): com `abertaEm`, é passagem e abre pela paridade das estrelas recolhidas. */
type CercaEstrelas = Readonly<{ trecho: readonly [number, number, number, number]; abertaEm?: 0 | 1 }>;
export type CenarioEstrelas = Readonly<{
  raposa: PontoEstrelas;
  estrelas: readonly PontoEstrelas[];
  pedras: readonly PedraEstrelas[];
  pedraMovel?: PedraMovelEstrelas;
  cercas?: readonly CercaEstrelas[];
}>;
export type ConfigEstrelas = Readonly<{ cenarios: readonly CenarioEstrelas[] }>;

const TOTAL_ESTRELAS = 5;
const RAIO_PEDRA_ESTRELAS = { minimo: 0.02, maximo: 0.12 } as const;
const VELOCIDADE_PEDRA_MOVEL = { minima: 0.1, maxima: 3 } as const;

const MAX_CERCAS_ESTRELAS = 40;
/** Medidas da simulação da web, em alturas da área 4:3 (o teste do 14v confere). */
const MEDIDAS_CERCA = { aspecto: 4 / 3, raposa: 0.04, coleta: 0.075, cerca: 0.02, estrela: 0.03 } as const;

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

function distanciaAoTrecho([px, py]: PontoEstrelas, [x1, y1, x2, y2]: CercaEstrelas["trecho"]) {
  const { aspecto } = MEDIDAS_CERCA;
  const [dx, dy] = [(x2 - x1) * aspecto, y2 - y1];
  const t = Math.min(1, Math.max(0, ((px - x1) * aspecto * dx + (py - y1) * dy) / (dx * dx + dy * dy)));
  return Math.hypot((px - x1) * aspecto - dx * t, py - y1 - dy * t);
}

/**
 * Cercas do cenário. As passagens existem nas duas fases (uma abre quando a outra fecha) e ficam longe das
 * estrelas: a troca acontece na coleta, com a raposa a até um raio de coleta, e não pode fechar sobre ela.
 */
function lerCercas(valor: unknown, raposa: PontoEstrelas, estrelas: readonly PontoEstrelas[]): CercaEstrelas[] {
  if (!Array.isArray(valor) || valor.length === 0 || valor.length > MAX_CERCAS_ESTRELAS) invalidoEstrelas();
  const cercas = valor.map((item: unknown): CercaEstrelas => {
    const { trecho, abertaEm } = exigirObjeto(item, "estrelas");
    if (!Array.isArray(trecho) || trecho.length !== 4) invalidoEstrelas();
    if (abertaEm !== undefined && abertaEm !== 0 && abertaEm !== 1) invalidoEstrelas();
    const [x1, y1, x2, y2] = trecho.map(lerCoordenada);
    if (x1 === x2 && y1 === y2) invalidoEstrelas();
    return { trecho: [x1, y1, x2, y2], ...(abertaEm === undefined ? {} : { abertaEm }) };
  });
  const { raposa: raio, coleta, cerca, estrela } = MEDIDAS_CERCA;
  const abertas = [0, 1].map((fase) => cercas.some(({ abertaEm }) => abertaEm === fase));
  if (abertas[0] !== abertas[1]) invalidoEstrelas();
  for (const { trecho, abertaEm } of cercas) {
    if (distanciaAoTrecho(raposa, trecho) < raio + cerca) invalidoEstrelas();
    const minimo = abertaEm === undefined ? cerca + estrela : coleta + raio + cerca;
    if (estrelas.some((ponto) => distanciaAoTrecho(ponto, trecho) < minimo - 1e-9)) invalidoEstrelas();
  }
  return cercas;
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
  const raposa = lerPontoEstrelas(bruto.raposa);
  const estrelas = bruto.estrelas.map(lerPontoEstrelas);
  return {
    raposa,
    estrelas,
    pedras,
    ...(bruto.pedraMovel == null ? {} : { pedraMovel: lerPedraMovel(bruto.pedraMovel) }),
    ...(bruto.cercas == null ? {} : { cercas: lerCercas(bruto.cercas, raposa, estrelas) }),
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

/** 14y: `lado` opcional na fase (8 a 10, padrão 8); o conteúdo sempre leva o lado para a web desenhar a grade. */
const motorCobrinha: MotorJogo<{ cenarios: number[][][]; lado: number }> = {
  id: "cobrinha",
  validarConfiguracao(config) {
    const { cenarios, lado = LADO_PADRAO } = exigirObjeto(config, "cobrinha");
    if (!ladoValido(lado)) throw new BadRequestException("Lado da grade de cobras inválido.");
    if (!Array.isArray(cenarios) || !cenarios.length) throw new BadRequestException("Fase sem cobras.");
    return {
      lado,
      cenarios: cenarios.map(cenario => {
        const resultado = analisarCobras(cenario, lado);
        if (!resultado) throw new BadRequestException("Tabuleiro de cobras inválido ou sem solução.");
        return resultado.cobras;
      }),
    };
  },
  montarConteudo({ cenarios, lado }, sortear = randomInt) {
    return { tipo: "cobrinha", cobras: cenarios[sortear(cenarios.length)], lado };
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
  labirinto: motorLabirinto as MotorJogo,
  escolha: motorEscolha as MotorJogo,
  ordenacao: motorOrdenacao as MotorJogo,
  sudoku: motorSudoku as MotorJogo,
  estrelas: motorEstrelas as MotorJogo,
  cristais: motorCristais as MotorJogo,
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
