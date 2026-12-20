/**
 * Simulação do Jardim dos Cristais (V2-JOGOS-2D, ticket 03; CRI-01 a CRI-03), sem biblioteca 2D.
 * Funções puras: a partida confirma só a conclusão; trocas e cascatas rodam no aparelho.
 * Células são tipos 0…tipos−1. Reposições usam a semente da fase (LCG) para reproduzir o caso.
 */

export type Celula = readonly [linha: number, coluna: number];
export type Grade = readonly (readonly number[])[];

export type FaseCristais = Readonly<{
  tamanho: number;
  tipos: number;
  meta: number;
  celulas: Grade;
  /** Semente das reposições (e do reembaralhamento sem jogadas). */
  semente: number;
}>;

/** CRI-02: jogando aceita troca; resolvendo trava; concluída encerra. */
export type Situacao = "jogando" | "resolvendo" | "concluida";

export type EstadoCristais = Readonly<{
  situacao: Situacao;
  celulas: Grade;
  /** Cursor de teclado / leitor. */
  foco: Celula;
  selecionada: Celula | null;
  /** Contador apresentado, limitado à meta (CRI-02). */
  coletados: number;
  /** Semente corrente das reposições (avança a cada peça nova). */
  semente: number;
  aviso: string | null;
  /** Células da última combinação, para realce breve. */
  combinacao: readonly Celula[];
  /** Par realçado pela dica 2. */
  dica: readonly [Celula, Celula] | null;
}>;

export type DicaCristais = Readonly<{ texto: string; par: readonly [Celula, Celula] | null }>;

export const TENTATIVAS_GERACAO = 80;
export const AVISO_TROCA_INVALIDA = "Junte três ou mais cristais iguais em linha ou coluna.";
export const AVISO_DIAGONAL = "Troque só cristais vizinhos de lado, não na diagonal.";
/** Arraste sem vizinho ortogonal (ticket 03A / protótipo). */
export const AVISO_ARRASTE_INVALIDO = "Arraste para um cristal vizinho de lado.";
/** Distância mínima (px) para tratar o gesto como arraste. */
export const LIMIAR_ARRASTE_PX = 12;

export type ResultadoGesto =
  | { tipo: "toque"; celula: Celula }
  | { tipo: "arraste"; de: Celula; para: Celula }
  | { tipo: "nulo" };

export type GradeNaTela = Readonly<{ origemX: number; origemY: number; lado: number }>;

export type JanelaGrade = Readonly<{ x: number; y: number; largura: number; altura: number }>;

const LCG_A = 1664525;
const LCG_C = 1013904223;

export function proximaSemente(semente: number): number {
  return (Math.imul(semente >>> 0, LCG_A) + LCG_C) >>> 0;
}

/** Próximo tipo 0…tipos−1 e a semente seguinte. */
export function sortearTipo(semente: number, tipos: number): { tipo: number; semente: number } {
  const seguinte = proximaSemente(semente);
  return { tipo: seguinte % tipos, semente: seguinte };
}

function clonar(grade: Grade): number[][] {
  return grade.map((linha) => [...linha]);
}

function mesmaCelula(a: Celula, b: Celula) {
  return a[0] === b[0] && a[1] === b[1];
}

function dentro(tamanho: number, [linha, coluna]: Celula) {
  return linha >= 0 && coluna >= 0 && linha < tamanho && coluna < tamanho;
}

export function saoVizinhos(a: Celula, b: Celula) {
  return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1;
}

function chave([linha, coluna]: Celula) {
  return `${linha},${coluna}`;
}

/** União das sequências horizontais e verticais de pelo menos três iguais (CRI-02). */
export function celulasEmCombinacao(grade: Grade): Celula[] {
  const tamanho = grade.length;
  const marcadas = new Set<string>();
  const marcar = (celulas: Celula[]) => {
    if (celulas.length < 3) return;
    for (const celula of celulas) marcadas.add(chave(celula));
  };

  for (let linha = 0; linha < tamanho; linha += 1) {
    let coluna = 0;
    while (coluna < tamanho) {
      const tipo = grade[linha][coluna];
      const grupo: Celula[] = [[linha, coluna]];
      let seguinte = coluna + 1;
      while (seguinte < tamanho && grade[linha][seguinte] === tipo) {
        grupo.push([linha, seguinte]);
        seguinte += 1;
      }
      marcar(grupo);
      coluna = seguinte;
    }
  }

  for (let coluna = 0; coluna < tamanho; coluna += 1) {
    let linha = 0;
    while (linha < tamanho) {
      const tipo = grade[linha][coluna];
      const grupo: Celula[] = [[linha, coluna]];
      let seguinte = linha + 1;
      while (seguinte < tamanho && grade[seguinte][coluna] === tipo) {
        grupo.push([seguinte, coluna]);
        seguinte += 1;
      }
      marcar(grupo);
      linha = seguinte;
    }
  }

  return [...marcadas].map((texto) => {
    const [linha, coluna] = texto.split(",").map(Number);
    return [linha, coluna] as Celula;
  });
}

export function temCombinacao(grade: Grade) {
  return grade.some((linha, l) => linha.some((tipo, c) =>
    (c >= 2 && linha[c - 1] === tipo && linha[c - 2] === tipo)
    || (l >= 2 && grade[l - 1][c] === tipo && grade[l - 2][c] === tipo)));
}

function trocarNoLugar(grade: number[][], a: Celula, b: Celula) {
  const temporario = grade[a[0]][a[1]];
  grade[a[0]][a[1]] = grade[b[0]][b[1]];
  grade[b[0]][b[1]] = temporario;
}

/** Cópia da grade com as duas células trocadas. */
export function trocarCelulas(grade: Grade, a: Celula, b: Celula): Grade {
  const copia = clonar(grade);
  trocarNoLugar(copia, a, b);
  return copia;
}

/** A troca produz combinação imediata (antes da cascata). */
export function trocaGeraCombinacao(grade: Grade, a: Celula, b: Celula) {
  return temCombinacao(trocarCelulas(grade, a, b));
}

function* percorrerTrocasValidas(grade: Grade): Generator<readonly [Celula, Celula]> {
  const tamanho = grade.length;
  for (let linha = 0; linha < tamanho; linha += 1) {
    for (let coluna = 0; coluna < tamanho; coluna += 1) {
      const origem: Celula = [linha, coluna];
      for (const destino of [
        [linha, coluna + 1],
        [linha + 1, coluna],
      ] as Celula[]) {
        if (!dentro(tamanho, destino)) continue;
        if (trocaGeraCombinacao(grade, origem, destino)) yield [origem, destino];
      }
    }
  }
}

/** Primeira troca ortogonal válida no estado atual (dica 2 / reembaralhamento). */
export function encontrarTrocaValida(grade: Grade): readonly [Celula, Celula] | null {
  return percorrerTrocasValidas(grade).next().value ?? null;
}

/** Todas as trocas ortogonais válidas, na ordem de varredura (régua e medidor). */
export function trocasValidas(grade: Grade): (readonly [Celula, Celula])[] {
  return [...percorrerTrocasValidas(grade)];
}

export function temTrocaValida(grade: Grade) {
  return encontrarTrocaValida(grade) != null;
}

export type SortearTipo = (semente: number, tipos: number) => { tipo: number; semente: number };

/** Gravidade por coluna e reposição pelo topo (CRI-02). */
export function aplicarGravidadeEReposicao(
  grade: Grade,
  removidas: readonly Celula[],
  tipos: number,
  sementeInicial: number,
  sortear: SortearTipo = sortearTipo,
): { celulas: Grade; semente: number } {
  const tamanho = grade.length;
  const mortas = new Set(removidas.map(chave));
  const nova = clonar(grade);
  let semente = sementeInicial;

  for (let coluna = 0; coluna < tamanho; coluna += 1) {
    const vivos: number[] = [];
    for (let linha = tamanho - 1; linha >= 0; linha -= 1) {
      if (!mortas.has(chave([linha, coluna]))) vivos.push(nova[linha][coluna]);
    }
    for (let linha = tamanho - 1; linha >= 0; linha -= 1) {
      if (vivos.length) {
        nova[linha][coluna] = vivos.shift()!;
      } else {
        const sorteio = sortear(semente, tipos);
        semente = sorteio.semente;
        nova[linha][coluna] = sorteio.tipo;
      }
    }
  }

  return { celulas: nova, semente };
}

/**
 * Resolve todas as combinações da queda até estabilizar (CRI-02).
 * Conta cada célula uma vez por onda; soma as ondas da jogada.
 */
export function resolverCascata(
  grade: Grade,
  tipos: number,
  sementeInicial: number,
  sortear: SortearTipo = sortearTipo,
): { celulas: Grade; semente: number; removidos: number; ondas: number } {
  let celulas = grade;
  let semente = sementeInicial;
  let removidos = 0;
  let ondas = 0;

  for (;;) {
    const combinacao = celulasEmCombinacao(celulas);
    if (combinacao.length === 0) break;
    ondas += 1;
    removidos += combinacao.length;
    const passo = aplicarGravidadeEReposicao(celulas, combinacao, tipos, semente, sortear);
    celulas = passo.celulas;
    semente = passo.semente;
  }

  return { celulas, semente, removidos, ondas };
}

function preencherEvitandoCombinacao(
  grade: number[][],
  tipos: number,
  sementeInicial: number,
  reservadas: ReadonlySet<string>,
): { semente: number; ok: boolean } {
  let semente = sementeInicial;
  const tamanho = grade.length;
  for (let linha = 0; linha < tamanho; linha += 1) {
    for (let coluna = 0; coluna < tamanho; coluna += 1) {
      if (reservadas.has(chave([linha, coluna]))) continue;
      const proibidos = new Set<number>();
      if (coluna >= 2 && grade[linha][coluna - 1] === grade[linha][coluna - 2]) {
        proibidos.add(grade[linha][coluna - 1]);
      }
      if (linha >= 2 && grade[linha - 1][coluna] === grade[linha - 2][coluna]) {
        proibidos.add(grade[linha - 1][coluna]);
      }
      // Evita completar três com a célula à direita/abaixo já reservada.
      if (coluna >= 1 && coluna + 1 < tamanho && grade[linha][coluna - 1] === grade[linha][coluna + 1]) {
        proibidos.add(grade[linha][coluna - 1]);
      }
      if (linha >= 1 && linha + 1 < tamanho && grade[linha - 1][coluna] === grade[linha + 1][coluna]) {
        proibidos.add(grade[linha - 1][coluna]);
      }
      const candidatos = [];
      for (let tipo = 0; tipo < tipos; tipo += 1) {
        if (!proibidos.has(tipo)) candidatos.push(tipo);
      }
      if (candidatos.length === 0) return { semente, ok: false };
      const sorteio = sortearTipo(semente, candidatos.length);
      semente = sorteio.semente;
      grade[linha][coluna] = candidatos[sorteio.tipo];
    }
  }
  return { semente, ok: true };
}

/**
 * Planta um padrão com uma troca válida e preenche o resto sem combinação inicial (CRI-03).
 * Padrão: duas iguais na primeira linha e a terceira na célula abaixo da terceira coluna —
 * trocar essa com a de cima forma três em linha.
 */
export function gerarGrade(
  tamanho: number,
  tipos: number,
  sementeInicial: number,
  tentativas = TENTATIVAS_GERACAO,
): { celulas: Grade; semente: number } | null {
  if (tamanho < 3 || tipos < 3) return null;
  let semente = sementeInicial;

  for (let tentativa = 0; tentativa < tentativas; tentativa += 1) {
    const origemLinha = sortearTipo(semente, tamanho - 1);
    semente = origemLinha.semente;
    const origemColuna = sortearTipo(semente, tamanho - 2);
    semente = origemColuna.semente;
    const linha = origemLinha.tipo;
    const coluna = origemColuna.tipo;
    const tipoA = sortearTipo(semente, tipos);
    semente = tipoA.semente;
    const tipoB = sortearTipo(semente, tipos - 1);
    semente = tipoB.semente;
    const outro = tipoB.tipo >= tipoA.tipo ? tipoB.tipo + 1 : tipoB.tipo;

    const grade: number[][] = Array.from({ length: tamanho }, () => Array(tamanho).fill(-1));
    grade[linha][coluna] = tipoA.tipo;
    grade[linha][coluna + 1] = tipoA.tipo;
    grade[linha][coluna + 2] = outro;
    grade[linha + 1][coluna + 2] = tipoA.tipo;

    const reservadas = new Set([
      chave([linha, coluna]),
      chave([linha, coluna + 1]),
      chave([linha, coluna + 2]),
      chave([linha + 1, coluna + 2]),
    ]);

    const preenchido = preencherEvitandoCombinacao(grade, tipos, semente, reservadas);
    semente = preenchido.semente;
    if (!preenchido.ok || temCombinacao(grade) || !temTrocaValida(grade)) continue;
    return { celulas: grade, semente };
  }
  return null;
}

function limitarColeta(coletados: number, meta: number) {
  return Math.min(coletados, meta);
}

export function criarPartidaCristais(fase: FaseCristais): EstadoCristais {
  return {
    situacao: "jogando",
    celulas: fase.celulas,
    foco: [0, 0],
    selecionada: null,
    coletados: 0,
    semente: fase.semente,
    aviso: null,
    combinacao: [],
    dica: null,
  };
}

function reembaralharPreservandoContador(estado: EstadoCristais, fase: FaseCristais): EstadoCristais {
  const gerado = gerarGrade(fase.tamanho, fase.tipos, estado.semente);
  if (!gerado) {
    // Reserva: a configuração inicial da fase (já curada sem combinação e com troca).
    return {
      ...estado,
      situacao: "jogando",
      celulas: fase.celulas,
      selecionada: null,
      semente: fase.semente,
      aviso: "Novos cristais no jardim.",
      combinacao: [],
      dica: null,
    };
  }
  return {
    ...estado,
    situacao: "jogando",
    celulas: gerado.celulas,
    selecionada: null,
    semente: gerado.semente,
    aviso: "Novos cristais no jardim.",
    combinacao: [],
    dica: null,
  };
}

function aposEstabilizar(estado: EstadoCristais, fase: FaseCristais, celulas: Grade, semente: number, removidos: number): EstadoCristais {
  const coletados = limitarColeta(estado.coletados + removidos, fase.meta);
  const base: EstadoCristais = {
    ...estado,
    situacao: "jogando",
    celulas,
    selecionada: null,
    coletados,
    semente,
    combinacao: [],
    dica: null,
  };

  if (coletados >= fase.meta) {
    return { ...base, situacao: "concluida", aviso: "Meta alcançada!" };
  }
  if (!temTrocaValida(celulas)) {
    return reembaralharPreservandoContador(base, fase);
  }
  return { ...base, aviso: removidos > 0 ? `+${removidos} cristais` : null };
}

/** Distingue toque, arraste e cancelamento (soltura fora / sem destino). */
export function classificarGesto({
  inicio,
  fim,
  dx,
  dy,
  limiar = LIMIAR_ARRASTE_PX,
}: {
  inicio: Celula;
  fim: Celula | null;
  dx: number;
  dy: number;
  limiar?: number;
}): ResultadoGesto {
  const deslocou = Math.hypot(dx, dy) >= limiar;
  // Protótipo: deslocamento curto no mesmo cristal = toque; destino diferente = troca
  // (mesmo abaixo do limiar); deslocamento longo sem mudar de célula = cancelado.
  if (!deslocou && (!fim || mesmaCelula(inicio, fim))) return { tipo: "toque", celula: inicio };
  if (fim && !mesmaCelula(inicio, fim)) return { tipo: "arraste", de: inicio, para: fim };
  return { tipo: "nulo" };
}

/**
 * Aplica o gesto como no protótipo: toque seleciona; arraste entre vizinhos troca;
 * arraste sem vizinhança ortogonal só avisa.
 */
export function aplicarGesto(
  estado: EstadoCristais,
  fase: FaseCristais,
  gesto: ResultadoGesto,
): EstadoCristais {
  if (gesto.tipo === "nulo" || estado.situacao !== "jogando") return estado;
  if (gesto.tipo === "toque") return selecionarCristal(estado, fase, gesto.celula);
  if (!saoVizinhos(gesto.de, gesto.para)) {
    return { ...estado, aviso: AVISO_ARRASTE_INVALIDO, dica: null, combinacao: [] };
  }
  const limpo: EstadoCristais = { ...estado, selecionada: null, aviso: null, dica: null, combinacao: [] };
  return selecionarCristal(selecionarCristal(limpo, fase, gesto.de), fase, gesto.para);
}

/**
 * Grade centrada na janela jogável (PAL-IM-02): o cenário cobre o palco; as peças ficam
 * na área que o HUD não cobre.
 */
export function gradeNoPalco(largura: number, altura: number, janela?: JanelaGrade): GradeNaTela {
  const area = janela ?? { x: 0, y: 0, largura, altura };
  const lado = Math.min(area.largura, area.altura) * 0.92;
  return {
    lado,
    origemX: area.x + (area.largura - lado) / 2,
    origemY: area.y + (area.altura - lado) / 2,
  };
}

/**
 * Seleciona ou tenta a troca (CRI-01 / CRI-02). Durante a resolução, ignora o toque.
 * Diagonal e troca sem combinação preservam grade e contador.
 */
export function selecionarCristal(estado: EstadoCristais, fase: FaseCristais, alvo: Celula): EstadoCristais {
  if (estado.situacao !== "jogando") return estado;
  if (!dentro(fase.tamanho, alvo)) return estado;

  const comFoco: EstadoCristais = { ...estado, foco: alvo, aviso: null, dica: null, combinacao: [] };

  if (!comFoco.selecionada) {
    return { ...comFoco, selecionada: alvo };
  }

  if (mesmaCelula(comFoco.selecionada, alvo)) {
    return { ...comFoco, selecionada: null };
  }

  if (!saoVizinhos(comFoco.selecionada, alvo)) {
    // Cristal distante vira a nova seleção (CRI-02); diagonal sem vizinhança ortogonal.
    if (Math.abs(comFoco.selecionada[0] - alvo[0]) === 1 && Math.abs(comFoco.selecionada[1] - alvo[1]) === 1) {
      return { ...comFoco, selecionada: null, aviso: AVISO_DIAGONAL };
    }
    return { ...comFoco, selecionada: alvo };
  }

  if (!trocaGeraCombinacao(comFoco.celulas, comFoco.selecionada, alvo)) {
    return { ...comFoco, selecionada: null, aviso: AVISO_TROCA_INVALIDA };
  }

  const grade = trocarCelulas(comFoco.celulas, comFoco.selecionada, alvo);
  const primeira = celulasEmCombinacao(grade);
  // Estado intermediário “resolvendo”: a UI anima; estabilizar conclui a jogada.
  return {
    ...comFoco,
    situacao: "resolvendo",
    celulas: grade,
    selecionada: null,
    combinacao: primeira,
    aviso: null,
  };
}

/** Aplica a cascata inteira a partir de um estado em resolução (movimento reduzido / testes). */
export function estabilizarCristais(estado: EstadoCristais, fase: FaseCristais): EstadoCristais {
  if (estado.situacao !== "resolvendo") return estado;
  const resultado = resolverCascata(estado.celulas, fase.tipos, estado.semente);
  // A primeira onda já está na grade trocada; resolverCascata conta de novo a partir dela.
  return aposEstabilizar(estado, fase, resultado.celulas, resultado.semente, resultado.removidos);
}

/** Jogada completa: seleciona a troca válida e estabiliza (atalho dos testes e da régua). */
export function jogarTroca(estado: EstadoCristais, fase: FaseCristais, a: Celula, b: Celula): EstadoCristais {
  let atual = selecionarCristal(estado, fase, a);
  atual = selecionarCristal(atual, fase, b);
  return estabilizarCristais(atual, fase);
}

export function moverFoco(estado: EstadoCristais, fase: FaseCristais, deltaLinha: number, deltaColuna: number): EstadoCristais {
  if (estado.situacao === "concluida") return estado;
  const linha = Math.min(Math.max(estado.foco[0] + deltaLinha, 0), fase.tamanho - 1);
  const coluna = Math.min(Math.max(estado.foco[1] + deltaColuna, 0), fase.tamanho - 1);
  return { ...estado, foco: [linha, coluna] };
}

export function ativarFoco(estado: EstadoCristais, fase: FaseCristais): EstadoCristais {
  return selecionarCristal(estado, fase, estado.foco);
}

export function reiniciarCristais(fase: FaseCristais): EstadoCristais {
  return { ...criarPartidaCristais(fase), aviso: "Partida reiniciada." };
}

/** CRI-03: dica 1 orienta; dica 2 aponta um par válido no estado atual. */
export function dicaCristais(estado: EstadoCristais, nivel: number): DicaCristais | null {
  if (estado.situacao === "concluida") return null;
  if (nivel <= 1) {
    return {
      texto: "Procure dois cristais iguais com espaço para um terceiro ao lado ou abaixo.",
      par: null,
    };
  }
  const par = encontrarTrocaValida(estado.celulas);
  if (!par) return { texto: "Espere os novos cristais e procure de novo.", par: null };
  return { texto: "Troque os dois cristais destacados.", par };
}

/**
 * Percurso guloso até a meta com a semente da fase (CRI-ACE / régua).
 * Tenta cada troca válida na ordem de varredura; falha se exceder o limite de jogadas.
 */
export function percursoAteMeta(fase: FaseCristais, limiteJogadas = 80): Celula[][] | null {
  let estado = criarPartidaCristais(fase);
  const passos: Celula[][] = [];
  for (let jogada = 0; jogada < limiteJogadas; jogada += 1) {
    if (estado.coletados >= fase.meta) return passos;
    const par = encontrarTrocaValida(estado.celulas);
    if (!par) return null;
    passos.push([par[0], par[1]]);
    estado = jogarTroca(estado, fase, par[0], par[1]);
    if (estado.situacao === "concluida") return passos;
  }
  return estado.coletados >= fase.meta ? passos : null;
}
