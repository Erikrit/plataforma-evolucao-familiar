/**
 * Canais do Jardim (PILOTO-01, ticket 13; PIL-P04-01..04). Integra a revisão v1 aceita em 18/12/2026
 * (prototipo-12/PARECER.md, sha256 060e40901ac5…): montar a rede de canos, tocar na nascente para
 * soltar a água, comportas que abrem e fecham, reservatório limitado e peças fixas.
 *
 * Quatro níveis × 15 fases × 2 cenários próprios, sem deslocamento de fase. A matriz de progressão segue
 * a ordem aceita (giro → bifurcação → comportas → reservatório → três canteiros → escolha entre caminhos)
 * e está em `scripts/gerar-canais.mjs`; os cenários vêm congelados de `catalogo-jogos-canais-dados.mjs`.
 * As fases 1 e 3 do Fácil começam pelas fases da versão aprovada (giro e bifurcação), como variante 1.
 * Régua: npm run regua:niveis -w @pef/api -- --jogo canais-jardim
 */
import { CENARIOS_CANAIS_NIVEIS } from "./catalogo-jogos-canais-dados.mjs";
import { REFERENCIAS_CANAIS } from "./catalogo-jogos-canais-referencias.mjs";

const cenariosDe = (nivel, i) =>
  CENARIOS_CANAIS_NIVEIS[nivel][i].map((cenario) => cenario ?? REFERENCIAS_CANAIS[i + 1]);

const TITULOS = [
  "Girar os trechos", "Curvas no caminho", "Bifurcação", "Dois canteiros", "Comportas",
  "Abrir e fechar", "Água desviada", "Reservatório", "Caminho curto", "Gota a gota",
  "Três canteiros", "Trechos compartilhados", "Rede do jardim", "Dois caminhos", "Jardim inteiro",
];

export const CATALOGO_JOGO_CANAIS_V2 = [{
  id: "canais-jardim",
  nome: "Canais do Jardim",
  descricao: "Gire os canos e leve a água da nascente até os canteiros.",
  instrucoes: "Gire os canos e abra ou feche as comportas. Toque na nascente para soltar a água.",
  categoria: "raciocinio",
  tipoMecanica: "canais",
  versao: 1,
  faixaEtariaMin: 5,
  faixaEtariaMax: 12,
  ordemEditorial: 31,
  fases: TITULOS.map((titulo, i) => ({
    numero: i + 1,
    trilha: i < 5 ? "pequenos" : i < 10 ? "medios" : "grandes",
    titulo,
    objetivo: "Regar todos os canteiros sem vazar água.",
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
