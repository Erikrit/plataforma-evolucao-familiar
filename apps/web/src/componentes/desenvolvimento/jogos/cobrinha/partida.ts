export type Ponto = [number, number];
/** `aguarda`: cobras ainda saindo cujo corpo ou trajeto cruza o caminho desta (PIL-P03-08). */
export type Tentativa = { cobra: number; bloqueador: number | null; aguarda: number[] };

export const nomes = ["Azul", "Roxa", "Dourada", "Laranja", "Verde", "Rosa"];
export const cores = ["#418dd5", "#9b55cd", "#d89c26", "#e27831", "#58a755", "#d7528f"];
export const ponto = (casa: number): Ponto => [casa % 8, Math.floor(casa / 8)];

export type Identidade = { nome: string; cor: string };

const encostam = (a: number[], b: number[]) =>
  a.some(x => b.some(y => Math.abs(x - y) === 8 || (Math.abs(x - y) === 1 && x >> 3 === y >> 3)));

/**
 * Cor e nome de cada cobra (UX/Inclusão, 14x). Até seis, seguem o índice, como antes. Acima disso, as seis cores
 * se repetem: cada cobra recebe a cor menos usada entre as que nenhuma vizinha já tem, e o nome ganha número
 * quando a cor se repete ("Azul 2"), para mensagens, dica e leitor de tela apontarem uma única cobra.
 * atalho: se todas as cores encostam (não ocorre nas 24 amostras), fica a menos usada; evoluir para padrão no corpo
 * das duplicatas (plano B de UX/Inclusão) se a geração integral do 14w achar esse caso.
 */
export function identidades(corpos: number[][]): Identidade[] {
  if (corpos.length <= nomes.length) return corpos.map((_, i) => ({ nome: nomes[i], cor: cores[i] }));
  const escolhidas: number[] = [];
  const usos = nomes.map(() => 0);
  corpos.forEach((corpo, i) => {
    const vetadas = new Set(escolhidas.filter((_, j) => encostam(corpo, corpos[j])));
    const candidatas = usos.map((_, c) => c).filter(c => !vetadas.has(c));
    const cor = (candidatas.length ? candidatas : usos.map((_, c) => c)).reduce((a, b) => (usos[b] < usos[a] ? b : a));
    escolhidas[i] = cor;
    usos[cor]++;
  });
  const vistas = nomes.map(() => 0);
  return escolhidas.map(c => ({ nome: usos[c] > 1 ? `${nomes[c]} ${++vistas[c]}` : nomes[c], cor: cores[c] }));
}

/** HOM-08F-01: célula alinhada ao botão de toque (grade 8×8 no canvas 512). */
export const CELULA = 64;
export const LADO_GRADE = CELULA * 8;

export function direcao([cabeca, pescoco]: number[]): Ponto {
  return [cabeca % 8 - pescoco % 8, (cabeca >> 3) - (pescoco >> 3)];
}

export function nomeDirecao(corpo: number[]) {
  const [x, y] = direcao(corpo);
  if (x) return x > 0 ? "direita" : "esquerda";
  return y > 0 ? "baixo" : "cima";
}

/** Casas do caminho de saída, da frente da cabeça até a borda. */
export function trajeto(corpo: number[]): number[] {
  const [dx, dy] = direcao(corpo);
  const [coluna, linha] = ponto(corpo[0]);
  const casas: number[] = [];
  for (let x = coluna + dx, y = linha + dy; x >= 0 && x < 8 && y >= 0 && y < 8; x += dx, y += dy) casas.push(y * 8 + x);
  return casas;
}

/** Aviso da saída aceita que espera outras cobras deixarem o tabuleiro (PIL-P03-08); nulo se não espera. */
export function avisoEspera({ cobra, aguarda }: Tentativa, rotulos: readonly string[] = nomes): string | null {
  if (!aguarda.length) return null;
  const outras = aguarda.map(id => `a ${rotulos[id].toLowerCase()}`).join(" e ");
  return `A ${rotulos[cobra].toLowerCase()} espera ${outras} ${aguarda.length > 1 ? "saírem" : "sair"}.`;
}

/**
 * Regras da partida (PIL-P03-08). Uma saída aceita não trava as outras: a cobra que sai continua no
 * tabuleiro até `finalizar`, mas deixa de bloquear. Outra cobra com caminho livre sai na hora; se o
 * caminho dela cruza o corpo ou o trajeto de uma cobra que ainda sai, ela é aceita e espera (`aguarda`),
 * sem atravessar. Cobra parada no caminho continua sendo bloqueio real.
 */
export function criarPartida(corpos: number[][]) {
  const inicial = corpos.map((_, i) => i);
  let presentes = inicial;
  const saindo = new Map<number, Tentativa>();
  function obstaculo(id: number) {
    for (const casa of trajeto(corpos[id])) {
      const outro = presentes.find(i => !saindo.has(i) && corpos[i].includes(casa));
      if (outro !== undefined) return outro;
    }
    return null;
  }
  function cruzamentos(id: number) {
    const caminho = trajeto(corpos[id]);
    return [...saindo.keys()].filter(outra => [...corpos[outra], ...trajeto(corpos[outra])].some(casa => caminho.includes(casa)));
  }
  const liberada = (tentativa: Tentativa) =>
    saindo.get(tentativa.cobra) === tentativa && tentativa.aguarda.every(id => !presentes.includes(id));
  return {
    restantes: () => presentes,
    emSaida: () => [...saindo.keys()],
    livre: () => presentes.find(id => !saindo.has(id) && obstaculo(id) === null),
    tentar(casa: number): Tentativa | null {
      const cobra = presentes.find(i => corpos[i].includes(casa));
      if (cobra === undefined || saindo.has(cobra)) return null;
      const bloqueador = obstaculo(cobra);
      const tentativa = { cobra, bloqueador, aguarda: bloqueador === null ? cruzamentos(cobra) : [] };
      if (bloqueador === null) saindo.set(cobra, tentativa);
      return tentativa;
    },
    /** A saída pode começar a andar: as cobras que ela espera já deixaram o tabuleiro. */
    liberada,
    finalizar(tentativa: Tentativa) {
      if (!liberada(tentativa)) return false;
      presentes = presentes.filter(id => id !== tentativa.cobra);
      saindo.delete(tentativa.cobra);
      return true;
    },
    /** Pausa, dica ou aba oculta desfazem todas as saídas em andamento; nenhuma cobra sai. */
    interromper() { saindo.clear(); },
    reiniciar() { saindo.clear(); presentes = inicial; },
  };
}
