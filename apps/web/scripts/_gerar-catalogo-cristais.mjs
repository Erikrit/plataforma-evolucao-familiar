import { readFileSync, writeFileSync } from "node:fs";

const fases = JSON.parse(readFileSync(new URL("./_cristais-gerado.json", import.meta.url), "utf8"));

const fmtGrade = (g) => g.map((l) => `[${l.join(", ")}]`).join(",\n            ");
const fmtCenario = (c) => `{
              celulas: [
            ${fmtGrade(c.celulas)}
              ],
              semente: ${c.semente},
            }`;
const fmtFase = (f) => `    {
      numero: ${f.numero},
      trilha: "${f.trilha}",
      titulo: "${f.titulo}",
      objetivo: "${f.objetivo}",
      dificuldade: "${f.dificuldade}",
      configuracao: {
        tamanho: ${f.configuracao.tamanho},
        tipos: ${f.configuracao.tipos},
        meta: ${f.configuracao.meta},
        cenarios: [
          ${f.configuracao.cenarios.map(fmtCenario).join(",\n          ")},
        ],
      },
    }`;

const out = `/**
 * Jardim dos Cristais, jogo 2D da V2 (V2-JOGOS-2D, ticket 03; CRI-01 a CRI-03; PixiJS pela ADR-018).
 * Troca de vizinhos, combinações, gravidade, reposição e dica. 15 fases: 1–5 em 5×5/4 tipos;
 * 6–10 em 6×6/5 tipos; 11–15 em 6×6/6 tipos. Tabuleiros gerados de forma determinística e
 * congelados; a régua e o check:e5 provam percurso até a meta.
 *
 * INATIVO (ativo: false): a ativação do lote é do ticket 07, após a homologação humana.
 */
export const CATALOGO_JOGO_CRISTAIS_V2 = [{
  id: "jardim-cristais",
  ativo: false,
  nome: "Jardim dos Cristais",
  descricao: "Troque cristais vizinhos e junte três ou mais iguais.",
  categoria: "raciocinio",
  instrucoes: "Toque em dois cristais vizinhos. Junte três ou mais iguais. Use as setas e Enter no teclado. A dica aponta uma troca quando você pedir de novo.",
  tipoMecanica: "cristais",
  versao: 1,
  faixaEtariaMin: 5,
  faixaEtariaMax: 12,
  ordemEditorial: 27,
  fases: [
${fases.map(fmtFase).join(",\n")}
  ],
}];
`;

writeFileSync(new URL("../../api/prisma/catalogo-jogos-cristais-v2.mjs", import.meta.url), out);
console.log("escrito", fases.length, "fases");
