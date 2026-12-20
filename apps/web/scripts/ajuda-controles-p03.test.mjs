/**
 * PILOTO-01, ticket 06 (PIL-P03-07 e PIL-P03-08): ajuda sob demanda e controles da grade.
 * Regras puras do Labirinto/Entrega no jardim e contratos de fonte da partida e dos tabuleiros.
 * Rodar: node --test scripts/ajuda-controles-p03.test.mjs (em apps/web)
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";
import { CATALOGO_JOGOS_E5 } from "../../api/prisma/catalogos-oficiais.mjs";

const pasta = new URL("../src/componentes/desenvolvimento/jogos/", import.meta.url);
const ler = (arquivo) => readFileSync(new URL(arquivo, pasta), "utf8");
const comoModulo = (fonte) => {
  const { outputText } = ts.transpileModule(fonte, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  });
  return `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`;
};
const urlDirecoes = comoModulo(ler("direcoes-grade.ts"));
const regras = await import(
  comoModulo(ler("regras-labirinto.ts").replace(/"\.\/direcoes-grade"/g, JSON.stringify(urlDirecoes)))
);
const { passoLabirinto, dicaLabirinto, estadoInicialLabirinto } = regras;

// S = início, # = sebe, F = chegada. Entregas em (1,3) e (3,1).
const entrega = {
  tipo: "labirinto",
  mapa: ["#####", "#S..#", "#.#.#", "#..F#", "#####"],
  inicio: { linha: 1, coluna: 1 },
  chegada: { linha: 3, coluna: 3 },
  pontos: [{ linha: 1, coluna: 3 }, { linha: 3, coluna: 1 }],
};
const labirinto = { ...entrega, pontos: undefined };

function jogar(conteudo, direcoes) {
  let estado = estadoInicialLabirinto(conteudo);
  const eventos = [];
  for (const direcao of direcoes) {
    const passo = passoLabirinto(conteudo, estado, direcao);
    estado = passo.estado;
    eventos.push(passo.evento);
  }
  return { estado, eventos };
}

test("PIL-P03-08: sequência rápida válida não perde passo nem entrega", () => {
  const { estado, eventos } = jogar(entrega, ["direita", "direita", "baixo", "baixo", "esquerda", "esquerda", "cima", "cima", "baixo", "baixo", "direita", "direita"]);
  assert.deepEqual(eventos.slice(0, 2), ["andou", "entregou"]);
  assert.equal(eventos.filter((e) => e === "entregou").length, 2);
  assert.equal(eventos.at(-1), "concluiu");
  assert.equal(estado.concluiu, true);
});

test("PIL-P03-08: parede não atravessa nem sai do palco; estado não muda", () => {
  const inicio = estadoInicialLabirinto(entrega);
  for (const direcao of ["cima", "esquerda"]) {
    const passo = passoLabirinto(entrega, inicio, direcao);
    assert.equal(passo.evento, "parede");
    assert.deepEqual(passo.estado, inicio);
  }
  const borda = { ...labirinto, mapa: ["S.F"], inicio: { linha: 0, coluna: 0 }, chegada: { linha: 0, coluna: 2 } };
  assert.equal(passoLabirinto(borda, estadoInicialLabirinto(borda), "cima").evento, "parede");
  assert.equal(passoLabirinto(borda, estadoInicialLabirinto(borda), "esquerda").evento, "parede");
});

test("PIL-P03-08: chegada antes das entregas não conclui; conclusão acontece uma vez", () => {
  const cedo = jogar(entrega, ["direita", "direita", "baixo", "baixo"]);
  assert.equal(cedo.eventos.at(-1), "cedo");
  assert.equal(cedo.estado.concluiu, false);
  const fim = jogar(labirinto, ["direita", "direita", "baixo", "baixo", "cima", "baixo", "esquerda"]);
  assert.equal(fim.eventos.filter((e) => e === "concluiu").length, 1);
  assert.deepEqual(fim.eventos.slice(4), ["ignorado", "ignorado", "ignorado"]);
});

test("PIL-P03-07: 1º pedido de dica orienta sem revelar o passo; 2º aponta o passo", () => {
  const inicio = estadoInicialLabirinto(entrega);
  const primeira = dicaLabirinto(entrega, inicio, 1);
  assert.equal(primeira.direcao, null, "1º pedido não destaca seta");
  assert.match(primeira.texto, /entrega/);
  assert.doesNotMatch(primeira.texto, /^Vá para/);
  const segunda = dicaLabirinto(entrega, inicio, 2);
  assert.ok(["direita", "baixo"].includes(segunda.direcao));
  assert.match(segunda.texto, /^Vá para/);
});

test("PIL-P03-07: dica acompanha o estado atual (entrega pendente, depois a chegada)", () => {
  const { estado } = jogar(entrega, ["direita", "direita", "baixo", "baixo", "esquerda", "esquerda"]);
  const dica = dicaLabirinto(entrega, estado, 1);
  assert.match(dica.texto, /caixa postal/);
  assert.match(dica.texto, /direita/);
  assert.equal(dicaLabirinto(entrega, estado, 2).direcao, "direita");
  assert.match(dicaLabirinto(labirinto, estadoInicialLabirinto(labirinto), 1).texto, /portão/);
});

// PILOTO-01, ticket 14d: os mapas próprios de cada nível se resolvem com as regras reais da partida.
test("Labirinto e Entrega: seguir a dica conclui os 2 mapas das 15 fases nos 4 níveis, sem bater na sebe", () => {
  let partidas = 0;
  for (const id of ["labirinto", "entrega-jardim"]) {
    for (const { numero, configuracao } of CATALOGO_JOGOS_E5.find((jogo) => jogo.id === id).fases) {
      for (const [nivel, { mapas }] of Object.entries({ facil: configuracao, ...configuracao.niveis })) {
        for (const mapa of mapas) {
          const onde = `${id} ${nivel} fase ${numero}`;
          const achar = (marco) => mapa.flatMap((linha, l) => [...linha].flatMap((celula, c) => (celula === marco ? [{ linha: l, coluna: c }] : [])));
          const conteudo = { tipo: "labirinto", mapa, inicio: achar("I")[0], chegada: achar("F")[0], pontos: achar("P") };
          let estado = estadoInicialLabirinto(conteudo);
          let entregas = 0;
          for (let passos = 0; !estado.concluiu; passos += 1) {
            assert.ok(passos < 500, `${onde}: a dica não leva à chegada`);
            const passo = passoLabirinto(conteudo, estado, dicaLabirinto(conteudo, estado, 2).direcao);
            assert.notEqual(passo.evento, "parede", onde);
            if (passo.evento === "entregou") entregas += 1;
            estado = passo.estado;
          }
          assert.equal(entregas, conteudo.pontos.length, onde);
          partidas += 1;
        }
      }
    }
  }
  assert.equal(partidas, 2 * 15 * 4 * 2);
});

// PILOTO-01, ticket 14e: Forme a palavra e Do menor ao maior com conteúdo próprio por nível.
const { dicaOrdenacao } = await import(comoModulo(ler("dicas-jogos.ts")));
const { caminhoFigura } = await import(comoModulo(ler("../../../lib/figuras-twemoji.ts")));
const conjuntosOrdenacao = ["forme-palavra", "menor-maior"].flatMap((id) =>
  CATALOGO_JOGOS_E5.find((jogo) => jogo.id === id).fases.flatMap(({ numero, configuracao }) =>
    Object.entries({ facil: configuracao, ...configuracao.niveis }).flatMap(([nivel, { conjuntos }]) =>
      conjuntos.map((conjunto) => ({ id, onde: `${id} ${nivel} fase ${numero}`, conjunto })))));

test("Forme a palavra: a figura de toda palavra dos 4 níveis é ilustração servida pela plataforma (E5-F03)", () => {
  const palavras = conjuntosOrdenacao.filter(({ id }) => id === "forme-palavra");
  assert.equal(palavras.length, 120);
  for (const { onde, conjunto } of palavras) {
    const figura = conjunto.enunciado.split(" ").at(-1);
    const caminho = caminhoFigura(figura);
    assert.ok(caminho, `${onde}: ${figura} sem ilustração local`);
    assert.match(readFileSync(new URL(`../public${caminho}`, import.meta.url), "utf8"), /^<svg/, onde);
  }
});

test("Forme a palavra e Do menor ao maior: seguir a dica conclui toda variante dos 4 níveis, sem usar a peça que sobra", () => {
  for (const { onde, conjunto } of conjuntosOrdenacao) {
    const conteudo = { cenas: [...(conjunto.intrusas ?? []), ...conjunto.cenas], ordemCorreta: conjunto.cenas.map((c) => c.id), dica: conjunto.dica, intrusas: conjunto.intrusas?.length };
    const colocadas = [];
    while (colocadas.length < conteudo.ordemCorreta.length) {
      const nome = dicaOrdenacao(conteudo, colocadas, 2).match(/(?:é|com) (\S+)\.$/)?.[1];
      colocadas.push(conteudo.cenas.find((c) => c.nome === nome)?.id);
      assert.equal(colocadas.at(-1), conteudo.ordemCorreta[colocadas.length - 1], onde);
    }
  }
});

test("Do menor ao maior: com número que sobra e sem pista, o 1º nível da dica manda ler o limite, não começar pelo menor", () => {
  const pecas = [287, 294, 767].map((v) => ({ id: `n${v}`, nome: String(v), simbolo: String(v) }));
  const ordemCorreta = ["n294", "n767"];
  assert.equal(dicaOrdenacao({ cenas: pecas, ordemCorreta, intrusas: 1 }, [], 1), "Leia o limite do pedido e separe o que fica de fora. Depois, comece pelo menor dos outros.");
  assert.equal(dicaOrdenacao({ cenas: pecas.slice(1), ordemCorreta }, [], 1), "Comece pelo menor número e vá aumentando.");
});

const partida = ler("partida-jogo.tsx");
test("PIL-P03-07: Como jogar da pausa não pede dica nem marca uso de dica", () => {
  const pausa = partida.slice(partida.indexOf("Pausa dos jogos DOM"));
  const botao = pausa.slice(0, pausa.indexOf("Como jogar"));
  const onClick = botao.slice(botao.lastIndexOf("<BotaoHud"));
  assert.doesNotMatch(onClick, /abrirDica/, "Como jogar não pode consumir a dica");
  assert.match(onClick, /abrirComoJogar/);
  const abrir = partida.slice(partida.indexOf("function abrirComoJogar"), partida.indexOf("function abrirComoJogar") + 300);
  assert.doesNotMatch(abrir, /obterDica|usouDica/);
});

const tabuleiroLabirinto = ler("tabuleiro-labirinto.tsx");
test("PIL-P03-08: setas do jardim em ícone desenhado no traço do HUD, não em caractere solto", () => {
  assert.doesNotMatch(tabuleiroLabirinto, /\{item\.icone\}/);
  assert.match(tabuleiroLabirinto, /<svg[^>]*stroke="currentColor"/);
  assert.match(tabuleiroLabirinto, /passoLabirinto/, "o tabuleiro usa a regra pura e o estado de referência");
});

test("PIL-P03-07: palco sem instrução procedimental fixa no início", () => {
  assert.doesNotMatch(tabuleiroLabirinto, /Passe pelas entregas e chegue/);
  assert.doesNotMatch(tabuleiroLabirinto, /`Encontre o \$\{final\.nome\}\.`/);
  assert.doesNotMatch(ler("tabuleiro-memoria.tsx"), /"Vire duas cartas e encontre os pares\."/);
  assert.doesNotMatch(ler("tabuleiro-escolha.tsx"), /"Escolha uma figura\."/);
  assert.doesNotMatch(ler("tabuleiro-sudoku.tsx"), /"Complete o mosaico sem repetir/);
});
