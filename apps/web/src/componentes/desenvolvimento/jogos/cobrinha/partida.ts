export type Ponto = [number, number];
export type Tentativa = { cobra: number; bloqueador: number | null };

export const nomes = ["Azul", "Roxa", "Dourada", "Laranja", "Verde", "Rosa"];
export const cores = ["#418dd5", "#9b55cd", "#d89c26", "#e27831", "#58a755", "#d7528f"];
export const ponto = (casa: number): Ponto => [casa % 8, Math.floor(casa / 8)];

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

export function criarPartida(corpos: number[][]) {
  const inicial = corpos.map((_, i) => i);
  let presentes = inicial;
  let emSaida: Tentativa | null = null;
  function obstaculo(id: number) {
    const [dx, dy] = direcao(corpos[id]);
    const [coluna, linha] = ponto(corpos[id][0]);
    for (let x = coluna + dx, y = linha + dy; x >= 0 && x < 8 && y >= 0 && y < 8; x += dx, y += dy) {
      const outro = presentes.find(i => corpos[i].includes(y * 8 + x));
      if (outro !== undefined) return outro;
    }
    return null;
  }
  return {
    restantes: () => presentes,
    livre: () => presentes.find(id => obstaculo(id) === null),
    tentar(casa: number) {
      const cobra = presentes.find(i => corpos[i].includes(casa));
      if (emSaida || cobra === undefined) return null;
      const tentativa = { cobra, bloqueador: obstaculo(cobra) };
      if (tentativa.bloqueador === null) emSaida = tentativa;
      return tentativa;
    },
    finalizar(tentativa: Tentativa) {
      if (tentativa !== emSaida) return false;
      presentes = presentes.filter(id => id !== tentativa.cobra);
      emSaida = null;
      return true;
    },
    interromper() { emSaida = null; },
    reiniciar() { emSaida = null; presentes = inicial; },
  };
}
