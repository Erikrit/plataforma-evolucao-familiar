/**
 * Quebra-cabeça da Clareira (PILOTO-01, ticket 14; PIL-P04-01..04). Integra o protótipo aprovado em
 * 08/12/2026 (Quebra-Cabeca-da-Clareira-8-Pecas.html): juntar as duas peças de cada figura na silhueta
 * com o mesmo contorno, por arraste ou toque.
 *
 * Quatro níveis × 15 fases × 2 variantes próprias, sem deslocamento de fase. A matriz de progressão
 * (figuras, encaixes errados plausíveis e pares confundíveis, medidos pela geometria de contorno e corte) está em
 * `scripts/gerar-quebra-cabeca.mjs`; as fases vêm congeladas de `catalogo-jogos-quebra-cabeca-dados.mjs`.
 * Reexecução de 18/12: o protótipo (cortes no meio, nenhum encaixe errado plausível) segue como referência da
 * mecânica e da arte, fora da trilha (`catalogo-jogos-quebra-cabeca-referencia.mjs`).
 * Régua: npm run regua:niveis -w @pef/api -- --jogo quebra-cabeca-clareira
 */
import { FASES_QUEBRA_CABECA_NIVEIS } from "./catalogo-jogos-quebra-cabeca-dados.mjs";
const cenariosDe = (nivel, i) => FASES_QUEBRA_CABECA_NIVEIS[nivel][i];

const TITULOS = [
  "Primeiros encaixes", "Bichos e frutas", "Contornos parecidos", "Mais figuras", "Cortes fora do meio",
  "Encaixe virado", "Olhar com calma", "Clareira inteira", "Bandeja cheia", "Frutas da clareira",
  "Bichos da clareira", "Muitas silhuetas", "Primos de contorno", "Peças trocadas", "Grande clareira",
];

export const CATALOGO_JOGO_QUEBRA_CABECA_V2 = [{
  id: "quebra-cabeca-clareira",
  nome: "Quebra-cabeça da Clareira",
  descricao: "Junte as duas peças de cada figura na silhueta certa.",
  instrucoes: "Arraste cada peça até a silhueta com o mesmo contorno, ou toque na peça e depois na silhueta.",
  categoria: "raciocinio",
  tipoMecanica: "quebra-cabeca",
  versao: 1,
  faixaEtariaMin: 5,
  faixaEtariaMax: 12,
  ordemEditorial: 32,
  fases: TITULOS.map((titulo, i) => ({
    numero: i + 1,
    trilha: i < 5 ? "pequenos" : i < 10 ? "medios" : "grandes",
    titulo,
    objetivo: "Juntar as duas peças de todas as figuras.",
    dificuldade: i < 5 ? "simples" : i < 10 ? "media" : "avancada",
    configuracao: {
      cenarios: cenariosDe("facil", i),
      niveis: {
        medio: { cenarios: cenariosDe("medio", i) },
        dificil: { cenarios: cenariosDe("dificil", i) },
        expert: { cenarios: cenariosDe("expert", i) },
      },
    },
  })),
}];
