export type Ponto = [number, number];
/**
 * `aguarda`: cobras ainda saindo cujo corpo ou trajeto cruza o caminho desta (PIL-P03-08). `bloqueador` decide a
 * regra (bloqueio real) e é conferido no COB-ACE; desde o 14y não aparece para o jogador.
 */
export type Tentativa = { cobra: number; bloqueador: number | null; aguarda: number[] };

export const nomes = ["Azul", "Roxa", "Dourada", "Laranja", "Verde", "Rosa"];
export const cores = ["#418dd5", "#9b55cd", "#d89c26", "#e27831", "#58a755", "#d7528f"];
/** 14y: lado da grade (8 a 10) vem do conteúdo; ausente, vale 8 (conteúdo antigo ou em cache). */
export const LADO_PADRAO = 8;
export const ponto = (casa: number, lado = LADO_PADRAO): Ponto => [casa % lado, Math.floor(casa / lado)];

export type Identidade = { nome: string; cor: string };

const encostam = (a: number[], b: number[], lado: number) =>
  a.some(x => b.some(y => Math.abs(x - y) === lado || (Math.abs(x - y) === 1 && Math.floor(x / lado) === Math.floor(y / lado))));

/**
 * Cor e nome de cada cobra (UX/Inclusão, 14x). Até seis, seguem o índice, como antes. Acima disso, as seis cores
 * se repetem: cada cobra recebe a cor menos usada entre as que nenhuma vizinha já tem, e o nome ganha número
 * quando a cor se repete ("Azul 2"), para mensagens, dica e leitor de tela apontarem uma única cobra.
 * atalho: se todas as cores encostam (não ocorre nas 24 amostras), fica a menos usada; evoluir para padrão no corpo
 * das duplicatas (plano B de UX/Inclusão) se a geração integral do 14w achar esse caso.
 */
export function identidades(corpos: number[][], lado = LADO_PADRAO): Identidade[] {
  if (corpos.length <= nomes.length) return corpos.map((_, i) => ({ nome: nomes[i], cor: cores[i] }));
  const escolhidas: number[] = [];
  const usos = nomes.map(() => 0);
  corpos.forEach((corpo, i) => {
    const vetadas = new Set(escolhidas.filter((_, j) => encostam(corpo, corpos[j], lado)));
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
export const LADO_GRADE = CELULA * LADO_PADRAO;
/** 14y: o canvas segue com 512; a célula encolhe com o lado da grade. */
export const celula = (lado = LADO_PADRAO) => LADO_GRADE / lado;

export function direcao([cabeca, pescoco]: number[], lado = LADO_PADRAO): Ponto {
  const [xc, yc] = ponto(cabeca, lado), [xp, yp] = ponto(pescoco, lado);
  return [xc - xp, yc - yp];
}

export function nomeDirecao(corpo: number[], lado = LADO_PADRAO) {
  const [x, y] = direcao(corpo, lado);
  if (x) return x > 0 ? "direita" : "esquerda";
  return y > 0 ? "baixo" : "cima";
}

/** Casas do caminho de saída, da frente da cabeça até a borda. */
export function trajeto(corpo: number[], lado = LADO_PADRAO): number[] {
  const [dx, dy] = direcao(corpo, lado);
  const [coluna, linha] = ponto(corpo[0], lado);
  const casas: number[] = [];
  for (let x = coluna + dx, y = linha + dy; x >= 0 && x < lado && y >= 0 && y < lado; x += dx, y += dy) casas.push(y * lado + x);
  return casas;
}

/**
 * Aviso de toque bloqueado (decisão do humano, 22/12/2026, ticket 14y): diz só que a cobra tocada está bloqueada,
 * sem nomear nem destacar quem bloqueia; descobrir quem está no caminho faz parte do desafio. Usa o nome numerado.
 */
export function avisoBloqueio(cobra: number, rotulos: readonly string[] = nomes): string {
  return `A ${rotulos[cobra].toLowerCase()} está bloqueada.`;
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
export function criarPartida(corpos: number[][], lado = LADO_PADRAO) {
  const inicial = corpos.map((_, i) => i);
  let presentes = inicial;
  const saindo = new Map<number, Tentativa>();
  function obstaculo(id: number) {
    for (const casa of trajeto(corpos[id], lado)) {
      const outro = presentes.find(i => !saindo.has(i) && corpos[i].includes(casa));
      if (outro !== undefined) return outro;
    }
    return null;
  }
  function cruzamentos(id: number) {
    const caminho = trajeto(corpos[id], lado);
    return [...saindo.keys()].filter(outra => [...corpos[outra], ...trajeto(corpos[outra], lado)].some(casa => caminho.includes(casa)));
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
