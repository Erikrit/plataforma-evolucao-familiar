/**
 * Árvore do rig da raposa (V2-PALCO, ticket 04; PAL-06): cada peça vira uma articulação no pivô,
 * dentro da articulação do pai, e a ordem de desenho do rig (de trás para frente) se mantém.
 * Rodar: npm run test -w @pef/web
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const comoUrl = (js) => `data:text/javascript;base64,${Buffer.from(js).toString("base64")}`;
function transpilar(caminho) {
  const fonte = readFileSync(new URL(caminho, import.meta.url), "utf8");
  return ts.transpileModule(fonte, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
}
const urlPincel = comoUrl(transpilar("../src/componentes/desenvolvimento/jogos/arte/pincel.ts"));
const { RIG_RAPOSA } = await import(
  comoUrl(transpilar("../src/componentes/desenvolvimento/jogos/arte/raposa.ts").replaceAll('from "./pincel"', `from "${urlPincel}"`)),
);
const { arvoreDoRig } = await import(comoUrl(transpilar("../src/componentes/desenvolvimento/jogos/vida/arvore-rig.ts")));

/** Percorre a árvore como o Pixi desenha: filhos em ordem, cada um com sua subárvore. */
function ordemDeDesenho(no) {
  return no.filhos.flatMap((filho) => (filho.desenho ? [filho.peca] : ordemDeDesenho(filho)));
}

test("a raiz é o corpo e a ordem de desenho é a do rig", () => {
  const raiz = arvoreDoRig(RIG_RAPOSA);
  assert.equal(raiz.peca, "corpo");
  assert.deepEqual(ordemDeDesenho(raiz), RIG_RAPOSA.map((p) => p.peca));
});

test("cada articulação fica dentro da articulação do pai declarado no rig", () => {
  const pais = new Map();
  const visitar = (no, pai) => {
    pais.set(no.peca, pai);
    for (const filho of no.filhos) if (!filho.desenho) visitar(filho, no.peca);
  };
  visitar(arvoreDoRig(RIG_RAPOSA), null);
  for (const peca of RIG_RAPOSA) assert.equal(pais.get(peca.peca), peca.pai, peca.peca);
});

test("rig cuja ordem não cabe em articulações aninhadas é recusado", () => {
  const pecaFalsa = (peca, pai) => ({ peca, pai, pivo: [0, 0], giroMax: 0, raioEmenda: 0, desenhar() {} });
  // A orelha (filha da cabeça) entre o corpo e a pata: a cabeça teria de estar em dois lugares.
  const rig = [pecaFalsa("orelha", "cabeca"), pecaFalsa("corpo", null), pecaFalsa("cabeca", "corpo"), pecaFalsa("pata", "corpo"), pecaFalsa("olho", "cabeca")];
  assert.throws(() => arvoreDoRig(rig), /ordem/);
});
