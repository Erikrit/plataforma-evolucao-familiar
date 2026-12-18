/**
 * Canais do Jardim — fases da versão aprovada em 08/12/2026 mantidas idênticas na revisão v1
 * (aceite de 18/12/2026, prototipo-12/PARECER.md). Entram como variante 1 das fases 1 e 3 do Fácil:
 * giro dos trechos e bifurcação para dois canteiros.
 * Peça: `cano` gira ao toque; `fixo` não gira; `comporta` abre e fecha. Máscara: N=1, E=2, S=4, W=8.
 */
const [N, E, S, W] = [1, 2, 4, 8];
const cano = (x, y, m, giro) => ({ tipo: "cano", x, y, m, giro });

export const REFERENCIAS_CANAIS = {
  1: {
    fonte: [0, 2, E], reservatorio: 8, canteiros: [[5, 1, W]],
    pecas: [cano(1, 2, W | N, 1), cano(1, 1, S | E, 2), cano(2, 1, W | E, 1), cano(3, 1, W | E, 0), cano(4, 1, W | E, 1)],
  },
  3: {
    fonte: [0, 2, E], reservatorio: 12, canteiros: [[5, 1, W], [5, 3, W]],
    pecas: [
      cano(1, 2, W | E, 1), cano(2, 2, W | N | S, 1), cano(2, 1, S | E, 0), cano(3, 1, W | E, 1), cano(4, 1, W | E, 0),
      cano(2, 3, N | E, 1), cano(3, 3, W | E, 0), cano(4, 3, W | E, 1),
    ],
  },
};
