/**
 * PILOTO-01 / 14u — protótipo de conceito da Cobrinha, só no laboratório (GOV-JOG-22-01).
 * Tabuleiros de amostra F1/F8/F15 × 4 níveis × 2 variantes, com a régua específica da mecânica.
 * Não é catálogo: nada aqui entra na carga oficial nem no build normal.
 *
 * Conceito (parecer de Jogos, ficha docs/esteira/tickets/piloto-01/jogos/cobrinha.md): seis cobras longas,
 * curvas e entrelaçadas desde o Fácil F1; o tabuleiro começa ocupado e o desafio cresce por dependências.
 * Cada linha de cobra vai da cabeça à cauda; casas 0..63 da grade 8×8 (linha × 8 + coluna).
 */

/** Casas à frente da cabeça até a borda, na direção cabeça ← pescoço. `lado`: grade lado×lado (14y; padrão 8). */
export function trajeto(corpo, lado = 8) {
  const [x0, y0] = [corpo[0] % lado, Math.floor(corpo[0] / lado)];
  const dx = x0 - (corpo[1] % lado);
  const dy = y0 - Math.floor(corpo[1] / lado);
  const casas = [];
  for (let x = x0 + dx, y = y0 + dy; x >= 0 && x < lado && y >= 0 && y < lado; x += dx, y += dy) {
    casas.push(y * lado + x);
  }
  return casas;
}

/** Para cada cobra, as cobras que estão no seu trajeto (precisam sair antes). */
export function dependencias(cobras, lado = 8) {
  const dono = new Map();
  cobras.forEach((corpo, i) => corpo.forEach((casa) => dono.set(casa, i)));
  return cobras.map((corpo) => new Set(trajeto(corpo, lado).map((casa) => dono.get(casa)).filter((i) => i !== undefined)));
}

/** Regra única de "cobra livre": nenhuma cobra do seu caminho continua no tabuleiro. */
const estaLivre = (deps, i, noTabuleiro) => [...deps[i]].every((j) => !noTabuleiro.has(j));

/** Gerador congruente determinístico (mesma semente → mesma sequência). */
function sorteador(semente) {
  let estado = semente >>> 0 || 1;
  return () => (estado = (Math.imul(estado, 1664525) + 1013904223) >>> 0) / 2 ** 32;
}

/**
 * Joga até o fim escolhendo a próxima cobra por `escolher(candidatas)`; erro = toque em cobra bloqueada
 * (na partida real vira contorno + mensagem, sem perda). Cobra que erra sai da lista até a próxima saída,
 * como quem não repete o mesmo toque inútil.
 */
function jogar(cobras, escolher, lado = 8) {
  const deps = dependencias(cobras, lado);
  const presentes = new Set(cobras.map((_, i) => i));
  let erros = 0;
  while (presentes.size) {
    const tentadas = new Set();
    for (;;) {
      const candidatas = [...presentes].filter((i) => !tentadas.has(i));
      const i = escolher(candidatas, presentes);
      if (estaLivre(deps, i, presentes)) {
        presentes.delete(i);
        break;
      }
      erros++;
      tentadas.add(i);
    }
  }
  return erros;
}

/** Tocador ingênuo: cobra ao acaso. Média de erros e fração de partidas sem erro. */
export function tocadorAleatorio(cobras, rodadas = 1000, semente = 14, lado = 8) {
  const sorte = sorteador(semente);
  let total = 0;
  let semErro = 0;
  for (let k = 0; k < rodadas; k++) {
    const erros = jogar(cobras, (lista) => lista[Math.floor(sorte() * lista.length)], lado);
    total += erros;
    if (!erros) semErro++;
  }
  return { media: total / rodadas, semErro: semErro / rodadas };
}

/** Tocador por ordem de leitura: cabeça mais acima e mais à esquerda primeiro. */
export const tocadorLeitura = (cobras, lado = 8) => jogar(cobras, (lista) => lista.reduce((a, b) => (cobras[b][0] < cobras[a][0] ? b : a)), lado);

/** Tocador guloso: a cobra com mais casas vazias logo à frente da cabeça. */
export function tocadorEspaco(cobras, lado = 8) {
  return jogar(cobras, (lista, presentes) => {
    const ocupadas = new Set([...presentes].flatMap((i) => cobras[i]));
    const espaco = (i) => {
      const casas = trajeto(cobras[i], lado);
      const parada = casas.findIndex((casa) => ocupadas.has(casa));
      return parada < 0 ? casas.length + 0.5 : parada; // caminho aberto parece ainda melhor
    };
    return lista.reduce((a, b) => (espaco(b) > espaco(a) ? b : a));
  }, lado);
}

/** Tocador deliberado: lê as dependências e só toca cobra livre. Deve fazer zero erros. */
export const tocadorDeliberado = (cobras, lado = 8) => {
  const deps = dependencias(cobras, lado);
  return jogar(cobras, (lista, presentes) => lista.find((i) => estaLivre(deps, i, presentes)) ?? lista[0], lado);
};

/**
 * Régua 14u. O que cada medida prova (e não prova) está na ficha; nenhuma, sozinha, prova diversão
 * ou adequação etária. Retorna null se o tabuleiro não tem solução.
 */
export function medirCobrinha14u(cobras) {
  const deps = dependencias(cobras);
  const n = cobras.length;
  const removidas = new Set();
  let profundidade = 0;
  while (removidas.size < n) {
    const camada = [...Array(n).keys()].filter((i) => !removidas.has(i) && estaLivre(deps, i, new Set(cobras.map((_, j) => j).filter((j) => !removidas.has(j)))));
    if (!camada.length) return null;
    camada.forEach((i) => removidas.add(i));
    profundidade++;
  }
  let ordens = 0;
  (function contar(restantes) {
    if (!restantes.size) return void ordens++;
    for (const i of [...restantes]) {
      if (!estaLivre(deps, i, restantes)) continue;
      restantes.delete(i);
      contar(restantes);
      restantes.add(i);
    }
  })(new Set(cobras.map((_, i) => i)));
  const ocupadas = new Set(cobras.flat());
  const curva = (corpo) => corpo.some((_, k) => k >= 2 && corpo[k] - corpo[k - 1] !== corpo[k - 1] - corpo[k - 2]);
  return {
    cobras: n,
    ocupadas: ocupadas.size,
    profundidade,
    livres: deps.filter((d) => !d.size).length,
    curvas: cobras.filter(curva).length,
    // Parece ter espaço (casa à frente vazia), mas há cobra mais adiante no caminho.
    armadilhas: cobras.filter((corpo, i) => deps[i].size && !ocupadas.has(trajeto(corpo)[0])).length,
    // Pares de cabeças cujos caminhos até a borda se cruzam (substitui "frente a frente", que não tem solução).
    convergentes: cobras.reduce((total, corpo, i) => {
      const caminho = new Set(trajeto(corpo));
      return total + cobras.slice(i + 1).filter((outra) => trajeto(outra).some((casa) => caminho.has(casa))).length;
    }, 0),
    ordens,
    aleatorio: tocadorAleatorio(cobras),
    leitura: tocadorLeitura(cobras),
    espaco: tocadorEspaco(cobras),
    deliberado: tocadorDeliberado(cobras),
  };
}

/** Alvos do parecer de Jogos por amostra: [cobras, ocupadas, profundidade, livres, curvas mín.]. */
export const ALVOS_14U = Object.freeze({
  facil: { 1: [5, [24, 28], [2, 2], [3, 3], 0], 8: [6, [30, 34], [2, 3], [3, 3], 1], 15: [6, [34, 38], [3, 3], [2, 3], 1] },
  medio: { 1: [6, [36, 40], [3, 4], [2, 2], 2], 8: [6, [40, 44], [4, 4], [2, 2], 2], 15: [6, [44, 48], [4, 5], [1, 2], 2] },
  dificil: { 1: [6, [44, 48], [5, 5], [1, 2], 3], 8: [6, [46, 50], [5, 5], [1, 1], 3], 15: [6, [48, 52], [5, 6], [1, 1], 3] },
  expert: { 1: [6, [50, 54], [6, 6], [1, 1], 4], 8: [6, [52, 56], [6, 6], [1, 1], 4], 15: [6, [54, 58], [6, 6], [1, 1], 4] },
});

/**
 * Erros médios do tocador aleatório [mín., máx.], armadilhas [mín., máx.] e cabeças convergentes (mín.) por nível
 * (parecer de Jogos; ajuste da ficha: Fácil F15 até 3 erros, convergentes no lugar de "frente a frente").
 */
export const PISOS_14U = Object.freeze({
  facil: { aleatorio: [0, 2], aleatorioF15: [0, 3], armadilhas: [0, 1], convergentes: 0 },
  medio: { aleatorio: [2, Infinity], armadilhas: [1, Infinity], convergentes: 0 },
  dificil: { aleatorio: [4, Infinity], armadilhas: [2, Infinity], convergentes: 1 },
  expert: { aleatorio: [6, Infinity], armadilhas: [3, Infinity], convergentes: 2 },
});

// Achados por busca local fora do repositório (scratch do executor), como no ticket 04; os testes fixam as medidas.
const TABULEIROS = {
  facil: {
    1: [
      [[44,45,53,54,62,61,60], [58,50,51,43], [39,31,23,15,14,22], [40,41,33], [19,11,12,13,5,4,3]],
      [[54,46,38,39,47], [40,41,49,48,56,57], [31,23,15,7,6,5], [43,44,45,53], [19,20,12,11,3]],
    ],
    8: [
      [[0,1,2,10], [54,55,63,62,61], [11,19,27,28,20], [8,16,17,18,26,25,24], [52,44,45,46,47,39,38,37], [36,35,34,33,32]],
      [[61,62,63,55,54,46,45,53], [12,20,19,27,28,29,30], [56,48,40], [14,13,5,4], [41,42,43,51,50], [35,34,26,18]],
    ],
    15: [
      [[41,40,32], [55,63,62,54,46], [56,48,49,50,42], [14,22,23,31,30,38,39,47], [2,1,0,8,9,17,25,24,16], [19,20,12,13,21,29,37,36]],
      [[60,59,58,57,56], [63,55,47,46,54], [17,16,24,32,40,48,49], [61,53,52,44,36,37,38], [15,23,22,21,29,30], [20,19,11,10,2,3,4]],
    ],
  },
  medio: {
    1: [
      [[62,61,53,52,60,59,51], [56,48,49,57], [46,54,55,63], [15,23,31,30,22,14,13,12], [41,40,32,24,25,33,34], [17,16,8,9,1,0]],
      [[43,42,41,49], [31,23,15,7,6,5,4,3,2], [28,27,19,18,26,34,33,25], [46,38,39,47], [50,58,59,51,52,60], [0,8,16,24,32,40,48,56,57]],
    ],
    8: [
      [[1,2,10,18,19,11,3,4,5], [37,45,46,38,30,31], [52,44,36,35,43,42,34,26,27,28,29], [25,33,41,49,50,51,59,58], [9,8,16,17], [61,62,54]],
      [[55,54,62,61,60,59,51], [14,22,30,38,39], [33,32,40,41,42,50,49,57], [27,19,18,26,25,17,16,24], [21,13,12,4,5,6,7,15,23,31], [45,44,36,37,29,28]],
    ],
    15: [
      [[54,62,61,60,59,58,50], [4,3,2,10,9,8,0], [21,29,37,36,28], [39,38,30,31,23,15,7,6,5,13,12,20], [35,34,33,41,49,48,56,57], [44,45,46,47,55,63]],
      [[33,34,35,27,19,11,12,13,21,29,30], [61,62,63,55,47,39,31,23,15], [57,58,50,49,48,40,41], [36,37,38,46,54,53,45,44], [32,24,25], [22,14,6,5,4,3,2,10]],
    ],
  },
  dificil: {
    1: [
      [[18,17,9,10,11,3,4,12], [50,58,59,51,52,44], [16,24,32,40,48,56,57,49,41,33], [61,62,63,55,54,53,45,46,47], [14,22,30,31,39,38,37,29,28,36], [2,1,0]],
      [[3,2,1,0,8,9,17,25,24,16], [39,38,30,31,23,22,14,13], [55,63,62,54,53,61], [37,45,44,52,51,50,58,59,60], [35,27,19,11,12,4], [10,18,26,34,33,32,40]],
    ],
    8: [
      [[7,15,14,13,5,6], [57,56,48,49,41,40], [55,63,62,61,60,59,58,50,42,34,33], [23,31,30,38,46,54,53,52,51], [21,20,12,4,3,2,1,9], [43,44,45,37,29,28,36,35]],
      [[41,49,50,42,43,44,36], [47,55,63,62,61,53,54,46,38], [59,58,57,56,48,40,32,24,25,17,16], [0,1,2,10,18], [13,21,29,28,27,26,34,35], [3,4,5,6,14,22,23,31,39]],
    ],
    15: [
      [[7,6,14,15,23,31,39], [20,12,11,10,18,26,25,17,9], [29,30,22,21,13,5], [43,35,34,33,32,24,16,8,0], [53,52,60,59,51,50,58,57,56,48,49], [47,55,54,46,38,37,45]],
      [[62,63,55,54,46,38,30,22,23,15], [13,21,29,28,20,12,4], [27,35,34,33,32,24,16,8,0,1,9], [43,51,52,53,45,44,36,37], [40,48,49,41,42,50,58,57], [3,2,10,11]],
    ],
  },
  expert: {
    1: [
      [[59,60,52,44,36,35,34], [31,23,15,7,6,14], [37,45,46,54,53,61,62,63,55], [11,10,9,8,0,1,2,3], [40,48,49,41,42,43,51,50,58,57,56], [24,32,33,25,17,18,26,27,19]],
      [[56,48,40,32,33,34,42,41,49,57], [2,3,4,12,11,10,18], [29,28,20,19,27,26,25,17], [51,59,60,61,53,54,55,63,62], [24,16,8,9,1,0], [6,7,15,23,31,39,47,46,45,37,38]],
    ],
    8: [
      [[41,49,48,40,32,24], [35,36,44,45,37,29,30,31,23,15,14,13], [50,58,57,56], [7,6,5,4,12,11,3,2,1,9,8], [20,28,27,26,25,17,18,10], [55,63,62,54,53,61,60,59,51,43,42]],
      [[7,6,5,13,14,15], [41,33,25,17,9,8,16,24,32,40], [58,57,56,48,49,50,42,43,35,34], [21,22,30,38,46,45,44,36,28,27], [12,4,3,11,10,2,1,0], [23,31,39,47,55,63,62,54,53]],
    ],
    15: [
      [[21,13,14,15,7,6,5,4,3,2], [45,37,36,35,43,42,41,40,32], [33,25,24,16,8,0,1,9,17], [12,11,10,18,26,27,19,20,28], [30,31,39,38,46,47,55,63,62], [52,60,59,51,50,58,57,49,48,56]],
      [[21,13,12,4,5,6,7,15,23,22,14], [62,63,55,54,46,47,39,38,37,45,53], [16,17,9,8,0,1,2,3,11,10], [40,48,49,57,58,50,42,34,33,41], [19,20,28,27,35,43,44,36], [26,25,24,32]],
    ],
  },
};

export const PROTOTIPO_COBRINHA_14U = Object.freeze({
  id: "cobrinha-no-saida@14u",
  base: "cobrinha-no-saida",
  nome: "Cobrinha — protótipo 14u",
  tabuleiros: TABULEIROS,
  /** Mesma forma de configuração do catálogo (`{ cenarios }`), validada pelo motor real. */
  configuracao(nivel, fase) {
    const cenarios = TABULEIROS[nivel]?.[fase];
    return cenarios ? { cenarios } : null;
  },
});
