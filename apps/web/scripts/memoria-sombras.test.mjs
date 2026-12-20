/**
 * PILOTO-01, ticket 14c (GOV-JOG-19-13, opção 1): Memória com sombras — dica e textos distinguem "o par" (a mesma
 * figura ou a sombra dela) sem entregar a resposta; a carta de sombra não mostra nome e o leitor de tela ouve a
 * descrição curada do contorno. Sem sombra na mesa, os textos do Fácil aceito ficam como estavam.
 * Rodar: node --test scripts/memoria-sombras.test.mjs (em apps/web)
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const pasta = new URL("../src/", import.meta.url);
const ler = (arquivo) => readFileSync(new URL(arquivo, pasta), "utf8");
const comoModulo = (fonte) => {
  const { outputText } = ts.transpileModule(fonte, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  });
  return `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`;
};
const urlPlural = comoModulo(ler("lib/plural.ts"));
const { dicaMemoria } = await import(
  comoModulo(ler("componentes/desenvolvimento/jogos/dicas-jogos.ts").replace(/"\.\.\/\.\.\/\.\.\/lib\/plural"/g, JSON.stringify(urlPlural)))
);
const tabuleiro = ler("componentes/desenvolvimento/jogos/tabuleiro-memoria.tsx");

const comSombra = [{ id: "gato" }, { id: "sol" }, { id: "gato", face: "sombra" }, { id: "sol" }];
const semSombra = [{ id: "gato" }, { id: "sol" }, { id: "gato" }, { id: "sol" }];

test("dica de 1º nível: com sombra na mesa fala do par (figura ou sombra) sem dizer qual nem onde", () => {
  const dica = dicaMemoria({ cartas: comSombra, viradas: [], encontradas: [], nivel: 1 });
  assert.equal(dica.texto, "Comece pela carta 1 e lembre onde viu o par dela: a mesma figura ou a sombra.");
  assert.deepEqual(dica.indicar, [0], "aponta só a carta de partida, não a do par");
});

test("dica de 1º nível sem sombra: texto do Fácil aceito, sem mudança", () => {
  const dica = dicaMemoria({ cartas: semSombra, viradas: [], encontradas: [], nivel: 1 });
  assert.equal(dica.texto, "Comece pela carta 1 e lembre onde viu uma figura igual.");
});

test("dica de 2º nível resolve pela chave do par, também quando a outra carta é a sombra", () => {
  const dica = dicaMemoria({ cartas: comSombra, viradas: [0], encontradas: [], nivel: 2 });
  assert.deepEqual(dica, { texto: "Agora vire a carta 3.", indicar: [2] });
});

test("mesa: sombra sem nome visível, descrição no nome acessível, textos que distinguem o par", () => {
  assert.match(tabuleiro, /figura\.face !== "sombra" && <span className=\{estilos\.nomeFigura\}>/);
  assert.match(tabuleiro, /aria-label=\{`Carta \$\{numero\}, \$\{visivel \? figura\.nome : "virada para baixo"\}/);
  assert.match(tabuleiro, /"Encontre o par: a mesma figura ou a sombra dela\."/);
  assert.match(tabuleiro, /"Encontre a figura que tem esta sombra\."/);
  assert.match(tabuleiro, /"Essas cartas não formam par\. Escolha outra carta para continuar\."/);
  assert.match(tabuleiro, /"Encontre a figura igual\."/, "sem sombra, o texto do Fácil fica");
});
