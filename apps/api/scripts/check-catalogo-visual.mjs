import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const web = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../web/src");
const biblioteca = "app/f/[slug]/pessoas/[pessoaId]/desenvolvimento/biblioteca";
const desenvolvimento = "componentes/desenvolvimento";

const ARQUIVOS = {
  visual: "lib/catalogo-visual-jogos.ts",
  abertura: "lib/mapa-fases.ts",
  regraComemoracao: "lib/comemoracao-jogo.ts",
  paginaJogos: `${biblioteca}/jogos/page.tsx`,
  paginaAtividades: `${biblioteca}/page.tsx`,
  atividades: `${desenvolvimento}/biblioteca-atividades.tsx`,
  cabecalho: `${desenvolvimento}/cabecalho-biblioteca.tsx`,
  saldo: `${desenvolvimento}/saldo-estrelas.tsx`,
  estilos: `${desenvolvimento}/jogos/jogos.module.css`,
  capa: `${desenvolvimento}/jogos/capa-jogo.tsx`,
  partida: `${desenvolvimento}/jogos/partida-jogo.tsx`,
  mapa: `${desenvolvimento}/jogos/mapa-fases.tsx`,
  palco: `${desenvolvimento}/jogos/palco-partida.tsx`,
};

/** Item citado só em comentário não está na tela. */
const semComentarios = (texto) =>
  texto.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

const tela = Object.fromEntries(
  Object.entries(ARQUIVOS).map(([nome, arquivo]) => [
    nome,
    semComentarios(readFileSync(path.join(web, arquivo), "utf8")),
  ]),
);

function conferir(t) {
  // UX-03: filtro de Atividades Reais (DEV-F01) e estados (DEV-F03).
  assert.match(t.paginaAtividades, /<BibliotecaAtividades\b/);
  assert.match(t.atividades, /<Select\s+label="Categoria"[^<]*data=\{OPCOES_CATEGORIA\}/);
  assert.match(t.atividades, /label: "Todas"/);
  assert.doesNotMatch(t.atividades, /Chip\.Group/);
  assert.match(t.atividades, /<SegmentedControl\b/);
  assert.match(t.atividades, /label: "Ativas", value: "explorar"/);
  assert.match(t.atividades, /label: "Executadas", value: "executadas"/);
  assert.match(t.atividades, />\s*Disponibilizar novamente\s*</);

  // UX-04: cabeçalho compartilhado (DEV-F01) e saldo (DEV-F06).
  assert.match(t.paginaJogos, /<CabecalhoBiblioteca\b/);
  assert.match(t.paginaAtividades, /<CabecalhoBiblioteca\b/);
  assert.match(t.cabecalho, /titulo=\{tituloDaPessoa\("Biblioteca", nomePessoa\)\}/);
  assert.match(t.cabecalho, /<SaldoEstrelas saldo=\{saldo\}/);
  assert.match(t.saldo, /"estrela disponível", "estrelas disponíveis"/);
  assert.match(t.saldo, /\{saldo == null \? "—" : saldo\}/);
  assert.match(t.saldo, />\s*\{palavra\}\s*</);

  // UX-05, catálogo: nomes, filtros, grade e cartão.
  assert.match(t.visual, /NOMES_CURTOS_JOGOS/);
  assert.match(t.visual, /memoria: "Memória"/);
  assert.match(t.visual, /labirinto: "Labirintos"/);
  assert.match(t.visual, /"historias-cenas": "Histórias"/);
  assert.match(t.paginaJogos, /value: TODAS_CATEGORIAS_JOGOS, label: "Todas"/);
  assert.match(t.paginaJogos, /<Select\s+label="Categoria"[^<]*data=\{CATEGORIAS\}/);
  assert.match(t.paginaJogos, /<Select\s+label="Situação"[^<]*data=\{SITUACOES\}/);
  assert.match(t.paginaJogos, /<NavegacaoBiblioteca atual="jogos"/);
  assert.match(t.paginaJogos, /<CartaoContinuar\b/);
  assert.match(t.paginaJogos, /nomeCurtoJogo\(jogo\.id, jogo\.nome\)/);
  assert.match(t.paginaJogos, />\s*\{nomeCurto\}\s*</);
  assert.match(t.paginaJogos, /<ul className=\{estilosJogos\.gradeCatalogo\}/);
  assert.match(t.estilos, /^\.gradeCatalogo \{[^}]*repeat\(2, minmax\(0, 1fr\)\)/m);
  assert.match(
    t.estilos,
    /@container \(min-width: 600px\) \{\s*\.gradeCatalogo \{[^}]*repeat\(3, minmax\(0, 1fr\)\)/,
  );
  assert.match(t.paginaJogos, /<CartaoJogo\b/);
  assert.match(t.paginaJogos, /<CapaJogo jogoId=\{jogo\.id\}/);
  assert.match(t.capa, /<img\b[^>]*src=\{enderecoDe\(capa\)\}/);
  assert.match(t.paginaJogos, /className=\{estilosJogos\.nomeJogo\}>\s*\{jogo\.nome\}/);

  // UX-05, entrada: primeira fase pendente, ou o mapa com o jogo completo (E5-F04).
  assert.match(t.visual, /primeiraFasePendente/);
  assert.match(t.visual, /jogoComTodasFasesConcluidas/);
  assert.match(t.paginaJogos, /href=\{destinoDoCartao\(/);
  assert.match(t.paginaJogos, /destinoAberturaDoJogo\(jogo\.fases\)/);
  assert.match(t.paginaJogos, /\/fases\/\$\{destino\.numero\}\/jogar/);
  assert.match(t.abertura, /fases\.find\(\(fase\) => fase\.estado !== "concluida"\)/);
  assert.match(t.abertura, /if \(!pendente\) return \{ tipo: "mapa" \}/);

  // UX-05, retorno: a ida leva os filtros do catálogo e Sair os devolve (E5-ACE-13).
  assert.match(t.paginaJogos, /const consultaNivel = consultaDoJogo\(consulta, jogo\);\s*if \(destino/);
  assert.match(t.paginaJogos, /categoria: busca\.get\("categoria"\),\s*fases: busca\.get\("fases"\)/);
  assert.match(t.palco, /<SaidaComFiltros\b/);
  assert.match(t.palco, /<BotaoSair href=\{preservarConsulta && busca\.size \? destino \+ "\?" \+ busca\.toString\(\)/);

  // UX-05, escolha de fase dentro do jogo e conclusão só com todas as fases (E5-ACE-13).
  assert.match(t.partida, /onClick=\{abrirMapa\}>\s*Ver trilha\s*</);
  assert.match(t.partida, /<MapaFases\b[^<]*aoEscolherFase=\{irParaFaseDoMapa\}/);
  assert.match(t.mapa, /titulo: "Escolha uma fase"/);
  assert.match(t.partida, /primeiraFasePendente\(fasesMapa\)/);
  assert.match(t.partida, /const comemoracao = tipoComemoracao\(fasesMapa, fase\.numero\)/);
  assert.match(t.partida, /<ComemoracaoJogo\b[^<]*tipo=\{comemoracao\}/);
  assert.match(
    t.regraComemoracao,
    /trilha\.every\(\(fase\) => fase\.numero === numero \|\| fase\.estado === "concluida"\)/,
  );
}

conferir(tela);

// Prova em memória: tirar da tela um item conferido tem de derrubar a checagem.
const REMOCOES = [
  ["UX-03 filtro de categoria", "atividades", 'label="Categoria"'],
  ["UX-03 estado Executadas", "atividades", '{ label: "Executadas", value: "executadas" },'],
  ["UX-04 cabeçalho em Jogos", "paginaJogos", "<CabecalhoBiblioteca />"],
  ["UX-04 saldo no cabeçalho", "cabecalho", "<SaldoEstrelas saldo={saldo}"],
  ["UX-05 capa do cartão", "paginaJogos", "<CapaJogo jogoId={jogo.id}"],
  ["UX-05 escolha de fase", "partida", "aoEscolherFase={irParaFaseDoMapa}"],
  ["UX-05 saída com filtros", "palco", "<SaidaComFiltros"],
];
for (const [item, arquivo, trecho] of REMOCOES) {
  const semItem = tela[arquivo].replace(trecho, "");
  assert.notEqual(semItem, tela[arquivo], `Prova sem efeito: ${item}`);
  assert.throws(
    () => conferir({ ...tela, [arquivo]: semItem }),
    { code: "ERR_ASSERTION" },
    `A checagem não percebeu a falta de: ${item}`,
  );
}

console.log(`check-catalogo-visual: UX-03/04/05 ok; ${REMOCOES.length} remoções detectadas`);
