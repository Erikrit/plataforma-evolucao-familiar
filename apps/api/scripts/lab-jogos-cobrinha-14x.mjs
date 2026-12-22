/**
 * PILOTO-01 / 14x — revisão do conceito da Cobrinha com mais cobras, só no laboratório (GOV-JOG-22-01).
 * Direção do Presidente (22/12/2026): o teto de seis foi reprovado; mais quantidade e variedade de escolhas,
 * corpos curtos e longos misturados, espaço que abre aos poucos. Grade 8×8 mantida (alvo de toque aprovado).
 * Parecer de Jogos, Arquitetura e UX/Inclusão: ficha docs/esteira/tickets/piloto-01/jogos/cobrinha.md § Revisão 14x.
 * Não é catálogo: nada aqui entra na carga oficial nem no build normal.
 */
import { dependencias, tocadorAleatorio, tocadorDeliberado, tocadorEspaco, tocadorLeitura, trajeto } from "./lab-jogos-cobrinha-14u.mjs";

/**
 * Ordens de saída válidas em log10 (informativo, sem piso: com 20 cobras o número passa de 2^53).
 * Programação dinâmica sobre os conjuntos de cobras que já saíram; `null` se o tabuleiro não tem solução.
 * 14y: máscara em BigInt, porque `1 << i` trunca em 32 bits e o 10×10 passa de 30 cobras.
 */
export function log10Ordens(cobras, lado = 8) {
  const bit = (i) => 1n << BigInt(i);
  const deps = dependencias(cobras, lado).map((d) => [...d].reduce((m, j) => m | bit(j), 0n));
  const todas = bit(cobras.length) - 1n;
  const memo = new Map();
  const contar = (saiu) => {
    if (saiu === todas) return 1;
    let total = memo.get(saiu);
    if (total !== undefined) return total;
    total = 0;
    for (let i = 0; i < cobras.length; i++) {
      if (!(saiu & bit(i)) && (deps[i] & saiu) === deps[i]) total += contar(saiu | bit(i));
    }
    memo.set(saiu, total);
    return total;
  };
  const ordens = contar(0n);
  return ordens ? Math.log10(ordens) : null;
}

/** Camadas da solução e largura de escolha: cobras livres em cada passo, tirando uma por vez (a de menor índice). */
function solucao(cobras, lado = 8) {
  const deps = dependencias(cobras, lado);
  const presentes = new Set(cobras.map((_, i) => i));
  const livresPorPasso = [];
  while (presentes.size) {
    const livres = [...presentes].filter((i) => [...deps[i]].every((j) => !presentes.has(j)));
    if (!livres.length) return null;
    livresPorPasso.push(livres.length);
    presentes.delete(livres[0]);
  }
  const fora = new Set();
  let profundidade = 0;
  while (fora.size < cobras.length) {
    const camada = cobras.map((_, i) => i).filter((i) => !fora.has(i) && [...deps[i]].every((j) => fora.has(j)));
    camada.forEach((i) => fora.add(i));
    profundidade++;
  }
  return { profundidade, livresPorPasso };
}

/**
 * Régua 14x. Mede quantidade e mistura de comprimentos, estrutura (profundidade, livres, armadilhas, convergentes,
 * largura de escolha) e desafio por cobra, para não premiar só a quantidade. Nenhuma medida sozinha prova diversão
 * ou adequação etária. Retorna null se o tabuleiro não tem solução. `lado`: grade lado×lado (14y; padrão 8).
 */
export function medirCobrinha14x(cobras, lado = 8) {
  const caminho = solucao(cobras, lado);
  if (!caminho) return null;
  const deps = dependencias(cobras, lado);
  const ocupadas = new Set(cobras.flat());
  const comprimentos = cobras.map((c) => c.length);
  const aleatorio = tocadorAleatorio(cobras, 400, 14, lado);
  const deliberado = tocadorDeliberado(cobras, lado);
  const passos = caminho.livresPorPasso;
  return {
    cobras: cobras.length,
    ocupadas: ocupadas.size,
    comprimentos: new Set(comprimentos).size,
    curtas: comprimentos.filter((n) => n <= 3).length,
    duas: comprimentos.filter((n) => n === 2).length,
    maior: Math.max(...comprimentos),
    profundidade: caminho.profundidade,
    livres: deps.filter((d) => !d.size).length,
    // Parece ter espaço (casa à frente vazia), mas há cobra mais adiante no caminho.
    armadilhas: cobras.filter((corpo, i) => deps[i].size && !ocupadas.has(trajeto(corpo, lado)[0])).length,
    convergentes: cobras.reduce((total, corpo, i) => {
      const rota = new Set(trajeto(corpo, lado));
      return total + cobras.slice(i + 1).filter((outra) => trajeto(outra, lado).some((casa) => rota.has(casa))).length;
    }, 0),
    largura: passos.reduce((s, n) => s + n, 0) / passos.length,
    log10Ordens: log10Ordens(cobras, lado),
    aleatorio: { ...aleatorio, porCobra: aleatorio.media / cobras.length },
    distancia: aleatorio.media - deliberado,
    leitura: tocadorLeitura(cobras, lado),
    espaco: tocadorEspaco(cobras, lado),
    deliberado,
  };
}

/**
 * Alvos por amostra (parecer de Jogos 14x, ajustado após medição): [cobras, ocupadas mín., profundidade [mín., máx.]].
 * Contagem cresce +2 no Fácil e no Médio e +4 ou mais no Difícil e no Expert entre F1 e F15.
 */
export const ALVOS_14X = Object.freeze({
  facil: { 1: [6, 26, [3, 3]], 8: [7, 30, [3, 4]], 15: [8, 35, [3, 4]] },
  medio: { 1: [8, 38, [4, 5]], 8: [10, 42, [5, 5]], 15: [12, 45, [5, 6]] },
  dificil: { 1: [10, 45, [7, 7]], 8: [13, 48, [7, 8]], 15: [16, 52, [8, 9]] },
  expert: { 1: [12, 48, [8, 8]], 8: [16, 52, [9, 9]], 15: [20, 55, [10, 11]] },
});

/** Pisos por nível: livres [mín., máx.], armadilhas [mín., máx.], convergentes mín., largura mín., erros do aleatório por cobra [mín., máx.]. */
export const PISOS_14X = Object.freeze({
  facil: { livres: [3, 4], armadilhas: [0, 2], convergentes: 0, largura: 1.5, porCobra: [0, 0.6] },
  medio: { livres: [2, 3], armadilhas: [2, 5], convergentes: 1, largura: 2.0, porCobra: [0.6, 1.5] },
  dificil: { livres: [1, 2], armadilhas: [3, 6], convergentes: 2, largura: 2.0, porCobra: [1.5, Infinity] },
  expert: { livres: [1, 2], armadilhas: [4, 8], convergentes: 3, largura: 2.0, porCobra: [1.65, Infinity] },
});

// Achados por busca local fora do repositório (scratch do executor), como no 14u; os testes fixam as medidas.
const TABULEIROS = {
  facil: {
    1: [
      [[54,53,61,60], [33,41,42,50,51,52], [35,36,37,38,46,47,39], [8,0], [28,29], [14,6,7,15,23,31]],
      [[11,12,13,5,6], [9,17,25,33,34,42,43], [48,40], [19,27], [46,45,37,36,44], [63,55,54,53,52,60,61]],
    ],
    8: [
      [[54,55,63], [1,2,3,4,12], [32,33,34], [61,60,59,58,57], [10,18,19], [23,31,39,38,30], [37,29,21,22,14,6]],
      [[30,22,23,15,14,13,5], [57,49,50,51,59,60], [27,28,29,21,20,19], [36,44,43], [25,33,34], [40,41,42], [62,61,53,45,46,47]],
    ],
    15: [
      [[14,6,5,13,21,20], [63,55,47,39], [62,61,60,59], [50,51,43,35,27,28,29], [53,52,44], [3,11,12,4], [16,24,25,26,18,17], [8,9,1]],
      [[39,47,55,54,62,61], [7,15,23,31,30,22,14], [44,36,28], [59,58,57,56,48,40], [25,26], [11,10,2,1,9], [43,42], [16,17,18,19,20,21]],
    ],
  },
  medio: {
    1: [
      [[20,28,27,19,18,17], [3,4,12,13,5,6], [49,50,51,52,53,54,55], [48,56,57], [9,8,16,24,32,33], [39,38,46,47], [62,63], [45,37,36,35,34,26,25]],
      [[59,60,61,62,54,55], [56,48,40,32,33,41,49], [19,11,3,4,5,13,12], [36,44], [29,37,45,46,47], [2,1,9,17,25], [53,52,51,50,42,34], [22,30,31]],
    ],
    8: [
      [[21,22,30,38,39,47,55], [58,57,56,48,40,32,24], [44,52,60,59], [62,61,53,54,46,45], [18,10,11,3,2,1,9], [51,43,42,50], [7,6,5], [14,15], [25,17,16,8,0], [34,35]],
      [[62,61,53,52,44], [20,19,18,26,25], [34,33,41,42,50,51,43], [48,56,57,58,59,60], [45,37,36,35,27,28], [13,5,6,14,15,23], [9,8,16], [46,38,30,22,21], [47,55], [3,4]],
    ],
    15: [
      [[45,53,52], [57,56,48,40,41,33,32], [46,54,62,61,60], [59,51,50], [9,8,0], [47,39,31,30], [13,12,4,3,11,10], [28,29,21,22,23,15], [34,26,25,24,16], [37,36,35,27], [17,18,19,20], [6,5]],
      [[6,7], [30,22,21,13], [50,58], [28,36], [40,48,49,41,42], [26,34,33,32,24,16,17], [43,51,52], [39,47,55], [45,46,54], [2,3,4,12,11], [63,62,61,60,59], [1,9,10,18,19,20]],
    ],
  },
  dificil: {
    1: [
      [[1,2,10,9,17,25,24], [39,47,46,54,55,63,62], [33,41,49,48], [22,14,13], [36,35,34,42,50,58,57], [37,45,44,43,51,59,60], [30,31], [7,6,5], [40,32], [19,11,12,20]],
      [[42,50,51,43,44,45,53], [62,54,55,47,46], [20,19,27], [16,8,0,1], [34,33,41,40,32,24], [10,11,3,4,5,13,12], [39,31,30], [60,59,58,57], [17,25], [6,7,15,23,22]],
    ],
    8: [
      [[58,57,49,50], [11,12,20,19,27,28], [45,37,29,30,31,23], [54,55,47,39,38,46], [33,41,42], [18,17,25,24,16], [48,56], [35,43,44,36], [52,60,59,51], [13,5,6,14,15,7], [4,3,2,10,9,1], [26,34], [63,62]],
      [[40,48,49,41], [50,51], [12,4,3], [11,10,9,8,16,24], [28,20,21,22,14,13], [30,31,23], [60,59,58,57], [37,38,46,45,44], [26,27,19,18,17], [5,6,7,15], [32,33,34,42], [63,62,54,53,52], [47,39]],
    ],
    15: [
      [[25,33,32,40], [38,37,29,21,13,12], [49,48,56], [10,11,3], [43,44,52], [15,7,6,5], [14,22], [18,26,27], [35,34], [59,58,50], [16,17,9,1,0,8], [45,46,54,55], [39,31], [53,61,60], [20,28,36], [63,62]],
      [[28,27,19], [35,43,51,59], [23,31], [10,11], [22,30,38,37], [25,33,41,42,50,58], [36,44,52,60], [13,14], [49,57,56], [45,46,47], [6,5], [7,15], [26,18], [61,62,54,55,63], [4,3,2,1,0,8], [24,32,40,48]],
    ],
  },
  expert: {
    1: [
      [[17,16], [34,26,18,10,11], [20,12,4,5,6,7], [23,31,30,29,21,22], [27,35,43,51], [46,47,55], [58,50,42,41,33], [48,56,57,49], [54,53,61,62], [36,37,45,44,52,60], [2,1,0,8,9], [14,13]],
      [[22,30,38,46,47,39], [45,44,52,53], [58,59,60,61,62], [28,29,21,20,19,11], [8,0,1,9,10], [12,13], [4,5,6], [48,40,41], [43,51,50,49,57,56], [16,17,25,24,32,33], [37,36], [7,15,23]],
    ],
    8: [
      [[49,57,58,59], [14,13], [51,52,53,54,62], [33,34,35,36,28], [38,39,47], [22,30], [15,7,6,5,4], [41,40,48,56], [24,32], [31,23], [20,12], [2,3], [21,29], [19,11,10], [0,1,9,17,25], [46,45,44,43,42]],
      [[46,54,53], [34,35,36], [2,1,0], [47,55,63], [23,31,39,38], [61,62], [51,50,58,57,56], [33,25,26,18,19], [28,20,12,4], [37,29], [59,60], [43,42,41,49], [13,5], [24,16,17], [7,6], [8,9,10,11,3]],
    ],
    15: [
      [[48,56], [13,12,20,19], [5,6,14,15], [29,30,22], [26,34], [35,36,37], [59,60], [61,62], [50,42,43], [32,40], [33,25,17], [51,52], [8,16], [46,54,55,63], [10,11,3,4], [23,31,39,47], [9,1,2], [27,28], [53,45,44], [57,58]],
      [[12,13,21,22], [30,38,39], [4,5,6,7], [57,58], [20,28,27], [17,25,33], [60,59], [53,54,62,63], [34,42], [10,11,3], [56,48,40], [36,44,45], [14,15], [55,47], [29,37], [41,49], [8,0,1], [35,43,51], [19,18,26], [24,16]],
    ],
  },
};

export const PROTOTIPO_COBRINHA_14X = Object.freeze({
  id: "cobrinha-no-saida@14x",
  base: "cobrinha-no-saida",
  nome: "Cobrinha — revisão 14x (mais cobras)",
  tabuleiros: TABULEIROS,
  /** Mesma forma de configuração do catálogo (`{ cenarios }`), validada pelo motor real. */
  configuracao(nivel, fase) {
    const cenarios = TABULEIROS[nivel]?.[fase];
    return cenarios ? { cenarios } : null;
  },
});
