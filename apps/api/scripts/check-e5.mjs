import assert from "node:assert/strict";
import "./check-cobrinha.mjs";
import "./check-orquestra.mjs";
import "./check-feira.mjs";
import "./check-canais.mjs";
import "./check-quebra-cabeca.mjs";
import "./check-niveis-catalogo.mjs";
import { fonteApi, fonteWeb } from "./lib-fonte-api.mjs";
import { fileURLToPath } from "node:url";
import { CATALOGO_JOGOS_PILOTO_E5 } from "../prisma/catalogo-jogos-piloto-e5.mjs";

const { montarConteudoMotor } = fonteApi("desenvolvimento/jogos/motores-jogos");
const { selecionarDestaquesJogos } = fonteApi("desenvolvimento/jogos/destaques-jogos");
const { CATEGORIAS_BIBLIOTECA } = fonteApi("desenvolvimento/constantes-desenvolvimento");
const { dicaEscolha, dicaSequencia, dicaMemoria, dicaOrdenacao, dicaContagem, dicaClassificar, dicaDiferencas, dicaTracado, dicaSudoku, dicaRobo, comandosDoCaminho } = fonteWeb("componentes/desenvolvimento/jogos/dicas-jogos");

// Valida o catálogo que a carga oficial publica (DEV-CAT-M1, ticket 01).
const CATALOGO_JOGOS = CATALOGO_JOGOS_PILOTO_E5.map((jogo) => ({
  ...jogo,
  fases: jogo.fases.map((fase) => ({
    numero: fase.numero,
    titulo: fase.titulo,
    objetivo: fase.objetivo,
    tipo: jogo.tipoMecanica,
    configuracao: fase.configuracao,
    ...fase.configuracao,
  })),
}));

function montarConteudoFase(fase, sortear) {
  return montarConteudoMotor(fase.tipo, fase.configuracao, sortear);
}

assert.equal(new Set(CATALOGO_JOGOS.map((jogo) => jogo.id)).size, CATALOGO_JOGOS.length);
assert.deepEqual(CATALOGO_JOGOS.map((jogo) => jogo.id), ["memoria", "sequencia", "labirinto"]);

function rodada(fase, indice) {
  let sorteios = 0;
  return montarConteudoFase(fase, () => sorteios++ === 0 ? indice : 0);
}

function conferirMemoria(fase) {
  assert.ok(fase.conjuntos.length >= 2);
  const variantes = new Set();
  for (const [indice, figuras] of fase.conjuntos.entries()) {
    const esperado = fase.conjuntos[0].length;
    assert.equal(figuras.length, esperado);
    assert.equal(new Set(figuras.map((figura) => figura.id)).size, esperado);
    const conteudo = rodada(fase, indice);
    assert.equal(conteudo.cartas.length, esperado * 2);
    assert.ok(figuras.every((figura) => conteudo.cartas.filter((carta) => carta.id === figura.id).length === 2));
    variantes.add(conteudo.cartas.map((figura) => figura.id).sort().join(","));
  }
  assert.equal(variantes.size, fase.conjuntos.length);
}

function conferirSequencia(fase) {
  assert.ok(fase.padroes.length >= 2);
  assert.equal(new Set(fase.padroes.map((padrao) => padrao.map((peca) => peca.id).join(","))).size, fase.padroes.length);
  for (const [indice, padrao] of fase.padroes.entries()) {
    const conteudo = rodada(fase, indice);
    assert.equal(conteudo.sequencia.length, fase.comprimento);
    assert.equal(conteudo.sequencia.filter((peca) => peca === null).length, 1);
    assert.equal(conteudo.sequencia[fase.lacuna], null);
    const evidencias = conteudo.sequencia.filter((peca, posicao) =>
      peca && posicao % padrao.length === fase.lacuna % padrao.length,
    );
    assert.ok(evidencias.length > 0, "O padrão tem de mostrar a peça em outra posição.");
    assert.equal(conteudo.alternativas.length, 3);
    assert.equal(new Set(conteudo.alternativas.map((peca) => peca.id)).size, 3);
    const corretas = conteudo.alternativas.filter((peca) => evidencias.every((item) => item.id === peca.id));
    assert.deepEqual(corretas.map((peca) => peca.id), [conteudo.resposta]);
    assert.ok(conteudo.alternativas.every((peca) => peca.forma && peca.cor && peca.nome));
    const [correta] = corretas;
    if (padrao.every((peca) => peca.forma === correta.forma)) {
      assert.ok(conteudo.alternativas.every((peca) => peca.forma === correta.forma));
    } else if (padrao.every((peca) => peca.cor === correta.cor)) {
      assert.ok(conteudo.alternativas.every((peca) => peca.cor === correta.cor));
    } else {
      const distratoras = conteudo.alternativas.filter((peca) => peca.id !== correta.id);
      assert.equal(distratoras.filter((peca) => peca.forma === correta.forma).length, 1);
      assert.equal(distratoras.filter((peca) => peca.cor === correta.cor).length, 1);
    }
  }
}

/** Menor distância do início à chegada por fase; não pode cair de uma fase para outra. */
const passosLabirinto = new Map();

function conferirLabirinto(fase) {
  assert.ok(fase.mapas.length >= 2);
  assert.equal(new Set(fase.mapas.map((mapa) => mapa.join("/"))).size, fase.mapas.length);
  for (const [indice, mapa] of fase.mapas.entries()) {
    const { inicio, chegada } = rodada(fase, indice);
    assert.ok(mapa.every((linha) => linha.length === mapa[0].length && /^[#.IF]+$/.test(linha)));
    assert.equal([...mapa.join("").matchAll(/I/g)].length, 1);
    assert.equal([...mapa.join("").matchAll(/F/g)].length, 1);
    assert.equal(mapa[inicio.linha][inicio.coluna], "I");
    assert.equal(mapa[chegada.linha][chegada.coluna], "F");
    const fila = [[inicio.linha, inicio.coluna, 0]];
    const visitados = new Set([`${inicio.linha}/${inicio.coluna}`]);
    let distancia;
    for (let i = 0; i < fila.length; i++) {
      const [linha, coluna, passos] = fila[i];
      if (linha === chegada.linha && coluna === chegada.coluna) distancia = passos;
      for (const [l, c] of [[linha - 1, coluna], [linha + 1, coluna], [linha, coluna - 1], [linha, coluna + 1]]) {
        const chave = `${l}/${c}`;
        if (!mapa[l]?.[c] || mapa[l][c] === "#" || visitados.has(chave)) continue;
        visitados.add(chave);
        fila.push([l, c, passos + 1]);
      }
    }
    assert.ok(distancia > 0, "O mapa tem de ter caminho até a chegada.");
    passosLabirinto.set(fase.numero, Math.min(passosLabirinto.get(fase.numero) ?? Infinity, distancia));
    assert.equal(visitados.size, [...mapa.join("")].filter((celula) => celula !== "#").length);
  }
}

for (const jogo of CATALOGO_JOGOS) {
  assert.ok(CATEGORIAS_BIBLIOTECA.includes(jogo.categoria));
  assert.ok(jogo.versao > 0);
  const totalFases = 15;
  assert.deepEqual(jogo.fases.map((fase) => fase.numero), Array.from({ length: totalFases }, (_, i) => i + 1));
  for (const fase of jogo.fases) {
    assert.ok(fase.objetivo && fase.titulo);
    if (fase.tipo === "memoria") conferirMemoria(fase);
    if (fase.tipo === "sequencia") conferirSequencia(fase);
    if (fase.tipo === "labirinto") conferirLabirinto(fase);
  }
}

const passos = [...passosLabirinto.values()];
assert.equal(passos.length, 15);
// A dificuldade (decisões no caminho) é medida pela régua (test:regua); aqui os passos só não caem.
assert.ok(passos.every((valor, i) => i === 0 || valor >= passos[i - 1]), `Passos do labirinto não podem cair: ${passos.join(",")}`);

// Ticket 09 (decisão de 2026-11-26): dica em dois níveis. O 1º orienta sem entregar; o 2º mostra a resposta.
{
  const escolha = {
    enunciado: "Pera",
    resposta: "pera",
    ocultarNomes: true,
    opcoes: [{ id: "maca", nome: "Maçã", simbolo: "🍎" }, { id: "pera", nome: "Pera", simbolo: "🍐" }],
  };
  const n1 = dicaEscolha(escolha, 1);
  assert.ok(n1 && !/pera/i.test(n1.texto) && n1.destacar == null, "1º nível da escolha não entrega");
  assert.deepEqual(dicaEscolha({ ...escolha, dica: "É verde e alongada." }, 1).texto, "É verde e alongada.");
  const n2 = dicaEscolha(escolha, 2);
  assert.ok(n2.destacar === "pera" && /figura 2/i.test(n2.texto), "2º nível mostra a figura certa sem depender do nome");

  const a = { id: "circulo-azul", nome: "Círculo azul" };
  const b = { id: "quadrado-azul", nome: "Quadrado azul" };
  const c = { id: "triangulo-azul", nome: "Triângulo azul" };
  const sequencia = { sequencia: [a, b, c, a, b, null], alternativas: [b, c, a], resposta: "triangulo-azul" };
  const s1 = dicaSequencia(sequencia, 1);
  assert.ok(!/tri[aâ]ngulo/i.test(s1.texto) && /3 posições antes/.test(s1.texto), `1º nível da sequência orienta pelo período: ${s1.texto}`);
  assert.match(dicaSequencia(sequencia, 2).texto, /triângulo azul/i);

  const cartas = ["gato", "sol", "gato", "lua", "sol", "lua"].map((id) => ({ id }));
  const m1 = dicaMemoria({ cartas, viradas: [0], encontradas: [], nivel: 1, sortear: () => 0 });
  assert.ok(m1.indicar.length === 3 && m1.indicar.includes(2) && !m1.indicar.includes(0), "1º nível indica três cartas, uma delas o par");
  const m2 = dicaMemoria({ cartas, viradas: [0], encontradas: [], nivel: 2, sortear: () => 0 });
  assert.deepEqual(m2.indicar, [2]);
  const m0 = dicaMemoria({ cartas, viradas: [], encontradas: [], nivel: 1, sortear: () => 0 });
  assert.equal(m0.indicar.length, 1, "sem carta virada, o 1º nível só sugere por onde começar");

  // Histórias: o 1º nível não diz a primeira cena; o 2º diz a próxima cena que falta.
  const cenas = [{ id: "a", nome: "Plantar a semente" }, { id: "b", nome: "Flor aberta" }];
  const o1 = dicaOrdenacao({ cenas, ordemCorreta: ["a", "b"] }, [], 1);
  assert.ok(!/plantar|flor/i.test(o1), `1º nível de Histórias não entrega: ${o1}`);
  assert.equal(dicaOrdenacao({ cenas, ordemCorreta: ["a", "b"], dica: "A flor vem depois." }, [], 1), "A flor vem depois.");
  assert.match(dicaOrdenacao({ cenas, ordemCorreta: ["a", "b"] }, [], 2), /plantar a semente/i);
  assert.match(dicaOrdenacao({ cenas, ordemCorreta: ["a", "b"] }, ["a"], 2), /flor aberta/i);

  // Forme a palavra e Do menor ao maior (ticket 12): dica própria de letras e números.
  const letras = [..."SOL"].map((l, i) => ({ id: `sol-${i}`, nome: l, simbolo: l }));
  assert.match(dicaOrdenacao({ cenas: letras, ordemCorreta: letras.map((c) => c.id) }, [], 1), /primeira letra/i);
  assert.match(dicaOrdenacao({ cenas: letras, ordemCorreta: letras.map((c) => c.id) }, ["sol-0"], 2), /próxima letra é O/);
  const nums = [3, 7, 12].map((v) => ({ id: `n${v}`, nome: String(v), simbolo: String(v) }));
  assert.match(dicaOrdenacao({ cenas: nums, ordemCorreta: nums.map((c) => c.id) }, [], 1), /menor número/i);
  assert.match(dicaOrdenacao({ cenas: nums, ordemCorreta: nums.map((c) => c.id) }, [], 2), /primeiro número é 3/);

  // Sudoku (ticket 12): o 1º nível aponta a linha, coluna ou bloco mais perto de completar; o 2º, uma casa.
  const simbolos = ["Maçã", "Pera", "Uva", "Banana"].map((nome, i) => ({ id: String(i), nome, simbolo: "x" }));
  const sudoku = { tamanho: 4, caixa: { linhas: 2, colunas: 2 }, simbolos, solucao: [[1, 2, 3, 4], [3, 4, 1, 2], [2, 1, 4, 3], [4, 3, 2, 1]] };
  const atual = [[1, 2, 3, 0], [0, 0, 1, 2], [0, 0, 0, 0], [0, 0, 0, 0]];
  const d1 = dicaSudoku(sudoku, atual, 1);
  assert.ok(/linha 1/i.test(d1.texto) && d1.celula == null && !/banana/i.test(d1.texto), `1º nível do sudoku: ${d1.texto}`);
  const d2 = dicaSudoku(sudoku, atual, 2);
  assert.deepEqual(d2.celula, [0, 3]);
  assert.match(d2.texto, /banana/i);

  // Robô (ticket 12): caminho em comandos; o 2º nível diz o próximo comando certo.
  const mapa = ["#####", "#I..#", "###.#", "#F..#", "#####"];
  const caminho = comandosDoCaminho(mapa, { linha: 1, coluna: 1 }, { linha: 3, coluna: 1 });
  assert.deepEqual(caminho, [{ direcao: "direita", passos: 2 }, { direcao: "baixo", passos: 2 }, { direcao: "esquerda", passos: 2 }]);
  const r1 = dicaRobo({ mapa, inicio: { linha: 1, coluna: 1 }, chegada: { linha: 3, coluna: 1 } }, [], 1);
  assert.ok(!/direita|baixo|esquerda/i.test(r1), `1º nível do robô não entrega: ${r1}`);
  assert.match(dicaRobo({ mapa, inicio: { linha: 1, coluna: 1 }, chegada: { linha: 3, coluna: 1 } }, [{ direcao: "direita", passos: 2 }], 2), /baixo.*2/i);
}

// DEV-CAT-M1-CONTEUDO, ticket 04: escolha sem rótulo que entregue.
{
  const { CATALOGO_JOGOS_MEMORIA_ESCOLHA_E5 } = await import("../prisma/catalogo-jogos-memoria-escolha-e5.mjs");
  const par = (id, faces) => ({ id, faces });
  // Mãe e filhote e Metades saíram do ticket 04 (responsável, 2026-11-27): a memória segue só com objeto e sombra.
  for (const face of ["filhote", "metade-esquerda"]) {
    assert.throws(() => montarConteudoMotor("memoria", { conjuntos: [[par("x", [{ nome: "X", simbolo: "🍎" }, { nome: "X", simbolo: "🍎", face }])]] }), face);
  }
  assert.deepEqual(CATALOGO_JOGOS_MEMORIA_ESCOLHA_E5.map((j) => j.id), ["letra-inicial", "adivinha-pista"]);
  for (const jogo of CATALOGO_JOGOS_MEMORIA_ESCOLHA_E5) {
    assert.ok(CATEGORIAS_BIBLIOTECA.includes(jogo.categoria));
    assert.deepEqual(jogo.fases.map((f) => f.numero), Array.from({ length: 15 }, (_, i) => i + 1));
    for (const fase of jogo.fases) {
      for (const indice of fase.configuracao.conjuntos.keys()) {
        let sorteios = 0;
        const conteudo = montarConteudoMotor(jogo.tipoMecanica, fase.configuracao, () => (sorteios++ === 0 ? indice : 0));
        if (jogo.tipoMecanica === "memoria") {
          assert.equal(conteudo.cartas.length, fase.configuracao.conjuntos[indice].length * 2);
          assert.equal(Boolean(conteudo.ocultarNomes), Boolean(fase.configuracao.ocultarNomes));
        } else {
          // Escolha: nomes ocultos até o acerto e dica de 1º nível curada que não aponta a figura.
          assert.equal(conteudo.ocultarNomes, true);
          const d1 = dicaEscolha(conteudo, 1);
          assert.equal(d1.texto, fase.configuracao.conjuntos[indice].dica);
          assert.equal(d1.destacar, null);
          assert.equal(dicaEscolha(conteudo, 2).destacar, conteudo.resposta);
          // Letra inicial (PALCO 05): o cartaz mostra a letra ou sílaba do catálogo.
          if (jogo.id === "letra-inicial") {
            const certa = conteudo.opcoes.find((opcao) => opcao.id === conteudo.resposta);
            assert.equal(conteudo.inicio, fase.configuracao.conjuntos[indice].inicio);
            assert.ok(certa.nome.toUpperCase().startsWith(conteudo.inicio), `${jogo.id} fase ${fase.numero}`);
          }
        }
      }
    }
  }
}

// Ticket 10 (D3, 2026-11-26): toda figura de jogo ativo tem SVG Twemoji local e origem registrada.
{
  const { readFileSync, existsSync } = await import("node:fs");
  const { ativos, CATALOGO_JOGOS_E5 } = await import("../prisma/catalogos-oficiais.mjs");
  const pasta = fileURLToPath(new URL("../../web/public/figuras/twemoji/", import.meta.url));
  const segmentador = new Intl.Segmenter("pt", { granularity: "grapheme" });
  const { codigoTwemoji, caminhoFigura } = fonteWeb("lib/figuras-twemoji");
  const figuras = new Set();
  const visitar = (x) => {
    if (Array.isArray(x)) x.forEach(visitar);
    else if (x && typeof x === "object") Object.values(x).forEach(visitar);
    else if (typeof x === "string") {
      for (const { segment } of segmentador.segment(x)) if (/\p{Extended_Pictographic}/u.test(segment)) figuras.add(segment);
    }
  };
  visitar(ativos(CATALOGO_JOGOS_E5));
  ["🤖", "🔒"].forEach((g) => figuras.add(g));
  const faltando = [...figuras].filter((g) => !existsSync(`${pasta}${codigoTwemoji(g)}.svg`));
  assert.deepEqual(faltando, [], `Figuras sem SVG local: ${faltando.join(" ")}`);
  const origem = readFileSync(`${pasta}ORIGEM.md`, "utf8");
  assert.ok(/CC-BY 4\.0/.test(origem) && /17\.0\.3/.test(origem) && existsSync(`${pasta}LICENSE-GRAPHICS.txt`));
  assert.ok([...figuras].every((g) => caminhoFigura(g) !== null), "lista de figuras do web desatualizada");
}

// Ticket 14: com nomes ocultos, toda cena (e intrusa) de Histórias tem objeto para o leitor de tela,
// e o objeto não repete o texto da ação.
{
  const { readFileSync } = await import("node:fs");
  const { CATALOGO_JOGOS_HISTORIAS_E5 } = await import("../prisma/catalogo-jogos-historias-e5.mjs");
  const mapa = readFileSync(fileURLToPath(new URL("../../web/src/lib/objetos-figuras.ts", import.meta.url)), "utf8");
  const objetos = new Map([...mapa.matchAll(/"([^"]+)": "([^"]+)"/g)].map((m) => [m[1], m[2]]));
  const semObjeto = new Set();
  const repetem = [];
  // PILOTO-01, ticket 02: vale para os quatro níveis (Médio, Difícil e Expert têm histórias próprias).
  const configuracoes = CATALOGO_JOGOS_HISTORIAS_E5[0].fases.flatMap((fase) => [fase.configuracao, ...Object.values(fase.configuracao.niveis ?? {})]);
  for (const configuracao of configuracoes) {
    for (const conjunto of configuracao.conjuntos ?? [configuracao]) {
      if (!conjunto.ocultarNomes) continue;
      for (const cena of [...conjunto.cenas, ...(conjunto.intrusas ?? [])]) {
        const objeto = objetos.get(cena.simbolo);
        if (!objeto) semObjeto.add(cena.simbolo);
        else if (objeto.toLowerCase() === cena.nome.toLowerCase()) repetem.push(cena.nome);
      }
    }
  }
  // PILOTO-01, ticket 02: a marca de intrusa plausível é curadoria; não chega à partida (entregaria a intrusa).
  const comPlausivel = configuracoes.find((c) => c.conjuntos?.some((conjunto) => conjunto.intrusas?.some((i) => i.plausivel)));
  assert.ok(comPlausivel, "há intrusa plausível no catálogo");
  for (const indice of comPlausivel.conjuntos.keys()) {
    const conteudo = montarConteudoMotor("ordenacao", comPlausivel, () => indice);
    assert.ok(!JSON.stringify(conteudo).includes("plausivel"), "partida sem a marca de intrusa plausível");
  }
  assert.deepEqual([...semObjeto], [], `Cenas sem objeto para o leitor de tela: ${[...semObjeto].join(" ")}`);
  assert.deepEqual(repetem, [], `Objeto igual ao nome da ação: ${repetem.join(", ")}`);
}

// DEV-CAT-M1-CONTEUDO, ticket 10: simulação do Barquinho no rio, sem biblioteca 2D.
// Sem tempo, sem vidas e sem perder: a pedra só desvia o barco; caminho fechado só para o barco.
{
  const sim = fonteWeb("componentes/desenvolvimento/jogos/barquinho/simulacao-barquinho");
  const { criarControladorBarquinho } = fonteWeb("componentes/desenvolvimento/jogos/barquinho/controlador-barquinho");
  const rio = {
    correnteza: 1,
    rio: ["#..B..#", "#.....#", "#..o..#", "#..f..#", "#.ooo.#", "#.....#", "#.....#"],
  };
  const inicio = sim.criarPartidaBarquinho(rio);
  assert.deepEqual([inicio.linha, inicio.coluna, inicio.concluido], [0, 3, false]);
  assert.equal(sim.existeRotaBarquinho(rio), true);

  let e = sim.avancarBarco(inicio, rio, 1);
  assert.deepEqual([e.linha, e.coluna, e.desvios], [1, 3, 0]);
  e = sim.avancarBarco(e, rio, 1);
  assert.deepEqual([e.linha, e.coluna, e.desvios], [2, 2, 1], "a pedra desvia o barco para a faixa livre");
  assert.match(e.aviso, /desvi/i);
  e = sim.avancarBarco(e, rio, 2);
  assert.deepEqual([e.linha, e.coluna, e.desvios], [4, 1, 2]);
  e = sim.avancarBarco(e, rio, 5);
  assert.deepEqual([e.linha, e.concluido], [6, true], "chegar na margem final conclui a fase");
  assert.deepEqual(sim.avancarBarco(e, rio, 3), e, "concluída, a fase não muda mais");
  const deUmaVez = sim.avancarBarco(inicio, rio, 10);
  assert.deepEqual([deUmaVez.linha, deUmaVez.coluna, deUmaVez.desvios, deUmaVez.concluido], [6, 1, 2, true]);

  let lado = sim.virarBarco(inicio, rio, 1);
  lado = sim.virarBarco(lado, rio, 1);
  assert.equal(lado.coluna, 5);
  lado = sim.virarBarco(lado, rio, 1);
  assert.equal(lado.coluna, 5, "a margem não deixa o barco sair do rio");
  assert.match(lado.aviso, /margem/i);

  const folha = { correnteza: 1, rio: ["#.B.#", "#.f.#", "#...#"] };
  const comFolha = sim.avancarBarco(sim.criarPartidaBarquinho(folha), folha, 1);
  assert.deepEqual(comFolha.folhas, ["1/2"]);
  assert.equal(sim.totalFolhas(folha), 1);

  const fechado = { correnteza: 1, rio: ["#.B..#", "#ooo.#", "#....#"] };
  assert.equal(sim.existeRotaBarquinho(fechado), true);
  const dica = sim.dicaBarquinho(sim.criarPartidaBarquinho(fechado), fechado);
  assert.equal(dica.lado, 1);
  assert.match(dica.texto, /direita/);
  let parado = sim.avancarBarco(sim.criarPartidaBarquinho(fechado), fechado, 3);
  assert.deepEqual([parado.linha, parado.coluna, parado.parado, parado.concluido], [0, 2, true, false], "sem saída à frente, o barco espera");
  assert.match(parado.aviso, /direita/);
  parado = sim.virarBarco(sim.virarBarco(parado, fechado, 1), fechado, 1);
  parado = sim.avancarBarco(parado, fechado, 2);
  assert.deepEqual([parado.coluna, parado.concluido], [4, true]);

  assert.equal(sim.existeRotaBarquinho({ correnteza: 1, rio: ["#.B.#", "#ooo#", "#...#"] }), false);
  const livre = sim.dicaBarquinho(sim.criarPartidaBarquinho(folha), folha);
  assert.equal(livre.lado, 0);
  const pausado = sim.pausarBarco(inicio, true);
  assert.deepEqual(sim.avancarBarco(pausado, rio, 5), pausado, "pausado, o barco não anda");

  // E5-ACE-10: com movimento reduzido, o barco anda por linhas inteiras, sem deslizar.
  const reduzido = criarControladorBarquinho(rio, { movimentoReduzido: true });
  for (let i = 0; i < 3; i += 1) reduzido.passo(200);
  assert.equal(reduzido.estado.linha, 0);
  for (let i = 0; i < 3; i += 1) reduzido.passo(200);
  assert.equal(reduzido.estado.linha, 1);
  const fluido = criarControladorBarquinho(rio, { movimentoReduzido: false });
  fluido.passo(200);
  assert.equal(fluido.estado.linha, 0.2);
  fluido.passo(30000);
  assert.ok(fluido.estado.linha <= 0.5, "aba escondida não faz o barco pular o rio");
  let concluidas = 0;
  fluido.aoConcluir = () => { concluidas += 1; };
  for (let i = 0; i < 60; i += 1) fluido.passo(250);
  assert.equal(concluidas, 1, "o aviso de conclusão sai uma vez");

  const { FASE_PROTOTIPO_BARQUINHO: prototipo } = fonteWeb("componentes/desenvolvimento/jogos/barquinho/fase-prototipo-barquinho");
  assert.ok(prototipo.rio.every((linha) => linha.length === prototipo.rio[0].length), "rio retangular");
  assert.equal(sim.existeRotaBarquinho(prototipo), true, "a fase do protótipo tem rota até a margem");
  const semToque = sim.avancarBarco(sim.criarPartidaBarquinho(prototipo), prototipo, 120);
  assert.equal(semToque.concluido, true, "só com os desvios das pedras, o barco chega na margem");
}

const editorial = [...CATALOGO_JOGOS, { id: "outro", categoria: "autonomia" }];
assert.deepEqual(selecionarDestaquesJogos([], []), []);
assert.deepEqual(selecionarDestaquesJogos(editorial.slice(0, 1), []), ["memoria"]);
assert.deepEqual(selecionarDestaquesJogos(editorial.slice(0, 2), []), ["memoria", "sequencia"]);
assert.deepEqual(selecionarDestaquesJogos(editorial, []), ["memoria", "sequencia", "outro"]);
const aberturas = [
  { jogoId: "labirinto", ultimaAberturaEm: new Date(5000) },
  { jogoId: "labirinto", ultimaAberturaEm: new Date(1000) },
  { jogoId: "sequencia", ultimaAberturaEm: new Date(3000) },
];
assert.deepEqual(selecionarDestaquesJogos(editorial, aberturas), ["labirinto", "memoria", "outro"]);
assert.deepEqual(selecionarDestaquesJogos(editorial, [...aberturas].reverse()), ["labirinto", "memoria", "outro"]);
const todosExplorados = editorial.map((item, indice) => ({ jogoId: item.id, ultimaAberturaEm: new Date(indice) }));
assert.deepEqual(selecionarDestaquesJogos(editorial, todosExplorados), ["outro", "memoria", "sequencia"]);
assert.deepEqual(selecionarDestaquesJogos(editorial, editorial.map((item) => ({ jogoId: item.id, ultimaAberturaEm: new Date(5000) }))), ["memoria", "sequencia", "labirinto"]);

// DEV-CAT-M1-CONTEUDO, ticket 04 (E5-ACE-10): com nomes ocultos na tela, o leitor de tela
// ainda ouve o que a figura mostra (texto equivalente), como na memória.
{
  const { readFileSync } = await import("node:fs");
  const escolha = readFileSync(fileURLToPath(new URL("../../web/src/componentes/desenvolvimento/jogos/tabuleiro-escolha.tsx", import.meta.url)), "utf8");
  const { rotuloOpcaoEscolha } = fonteWeb("componentes/desenvolvimento/jogos/rotulos-escolha");
  assert.equal(rotuloOpcaoEscolha("gato", 1, false), "Figura 2: gato", "escolha com nomes ocultos anuncia o nome da figura ao leitor de tela");
  assert.equal(rotuloOpcaoEscolha("gato", 1, true), "gato");
  assert.ok(escolha.includes("aria-label={rotuloOpcaoEscolha("), "a escolha usa o rótulo conferido");
}

// DEV-CAT-M1-CONTEUDO, ticket 11: motor do Barquinho no rio no servidor.
// O conteúdo é o rio sorteado entre as variantes e a correnteza; contratos de partida iguais.
{
  const rios = [["#..B..#", "#..o..#", "#.....#"], ["#.B...#", "#...o.#", "#.....#"]];
  const conteudo = montarConteudoMotor("barquinho", { correnteza: 1.2, rios }, () => 1);
  assert.deepEqual(conteudo, { tipo: "barquinho", correnteza: 1.2, rio: rios[1] });
  const invalidos = [
    { correnteza: 1, rios: [] },
    { correnteza: 1, rios: [["#.....#", "#.....#"]] },
    { correnteza: 1, rios: [["#..B..#", "#....#"]] },
    { correnteza: 1, rios: [["#..B..#", "#..x..#"]] },
    { correnteza: 5, rios: [["#..B..#", "#.....#"]] },
    { correnteza: 1, rios: [["#..B..#", "#..B..#"]] },
  ];
  for (const config of invalidos) assert.throws(() => montarConteudoMotor("barquinho", config), JSON.stringify(config));
}

// DEV-CAT-M1-CONTEUDO, ticket 11 (E5-F04): em todos os rios do catálogo, seguir só a dica leva
// o barco à margem final, e a dica nunca falta antes da chegada (simulação da web, sem 2D).
{
  const sim = fonteWeb("componentes/desenvolvimento/jogos/barquinho/simulacao-barquinho");
  const { CATALOGO_JOGO_BARQUINHO_E5 } = await import("../prisma/catalogo-jogos-barquinho-e5.mjs");
  const [barquinho] = CATALOGO_JOGO_BARQUINHO_E5;
  assert.equal(barquinho.fases.length, 15);
  for (const fase of barquinho.fases) {
    for (const rio of fase.configuracao.rios) {
      const partida = { rio, correnteza: fase.configuracao.correnteza };
      let estado = sim.criarPartidaBarquinho(partida);
      for (let passo = 0; passo < 2000 && !estado.concluido; passo += 1) {
        const dica = sim.dicaBarquinho(estado, partida);
        assert.ok(dica, `fase ${fase.numero}: sem dica antes da chegada`);
        estado = estado.parado && dica.lado !== 0 ? sim.virarBarco(estado, partida, dica.lado) : sim.avancarBarco(estado, partida, 0.25);
      }
      assert.equal(estado.concluido, true, `fase ${fase.numero}: seguindo a dica, o barco não chegou`);
    }
  }
}

// V2-JOGOS-2D, ticket 02 (RAP-02, RAP-03, RAP-ACE): simulação da Trilha das Estrelas, sem biblioteca 2D.
// Sem relógio e sem perder (E5-F04): a pedra só bloqueia; a raposa anda, contorna e recolhe cada estrela uma vez.
{
  const sim = fonteWeb("componentes/desenvolvimento/jogos/estrelas/simulacao-estrelas");
  const { criarControladorEstrelas } = fonteWeb("componentes/desenvolvimento/jogos/estrelas/controlador-estrelas");
  const { ASPECTO, RAIO_RAPOSA, VELOCIDADE, PASSO_PEDRA_REDUZIDO } = sim;
  const distancia = (a, b) => Math.hypot((b[0] - a[0]) * ASPECTO, b[1] - a[1]);
  const fase = {
    raposa: [0.1, 0.5],
    estrelas: [[0.3, 0.5], [0.9, 0.1], [0.9, 0.9], [0.1, 0.1], [0.1, 0.9]],
    pedras: [[0.6, 0.5, 0.08]],
  };
  const rodar = (estado, segundos, f = fase, reduzido = false) => sim.avancarEstrelas(estado, f, segundos, reduzido);

  const pronta = sim.criarPartidaEstrelas(fase);
  assert.deepEqual([pronta.situacao, pronta.posicao, pronta.coletadas], ["pronta", [0.1, 0.5], []]);
  assert.deepEqual(rodar(pronta, 5), pronta, "pronta: nada anda antes da ação da criança");

  // Toque define o destino e a raposa percorre o trajeto, sem teletransporte; outro toque muda o destino.
  let e = sim.tocarEstrelas(pronta, fase, [0.4, 0.5]);
  assert.equal(e.situacao, "jogando", "o primeiro toque começa a partida");
  e = rodar(e, 0.1);
  assert.ok(Math.abs(distancia([0.1, 0.5], e.posicao) - VELOCIDADE * 0.1) < 1e-6, "anda na velocidade, sem pular");
  assert.equal(e.olhar, 1, "vira para o lado do movimento");
  e = rodar(e, 2);
  assert.deepEqual(e.coletadas, [0], "passou pela estrela: conta uma");
  assert.ok(distancia(e.posicao, [0.4, 0.5]) < 1e-6 && e.destino === null, "chega ao destino e para");
  assert.match(e.aviso, /1 de 5/);
  e = rodar(sim.tocarEstrelas(e, fase, [0.2, 0.5]), 2);
  assert.deepEqual(e.coletadas, [0], "a mesma estrela nunca conta duas vezes");
  assert.equal(e.olhar, -1);

  // Toque do outro lado da pedra, bem atrás dela: a raposa encosta, não atravessa e pede contorno ou novo destino.
  const centro = [0.6, 0.5];
  let frente = rodar(sim.tocarEstrelas(e, fase, [0.85, 0.5]), 0.05);
  let menor = Infinity;
  for (let i = 0; i < 200 && frente.destino; i += 1) {
    frente = rodar(frente, 0.05);
    menor = Math.min(menor, distancia(frente.posicao, centro));
  }
  assert.ok(menor >= 0.08 + RAIO_RAPOSA - 1e-6, "a pedra bloqueia a travessia");
  assert.ok(frente.posicao[0] < 0.6, "parou do lado de cá");
  assert.equal(frente.destino, null);
  assert.match(frente.aviso, /pedra/i);
  // Toque um pouco fora da linha da pedra: a raposa não contorna sozinha (14a); a criança escolhe o lado
  // com um toque ao lado da pedra e depois chega do outro lado.
  const fora = rodar(sim.tocarEstrelas(frente, fase, [0.85, 0.6]), 6);
  assert.ok(fora.posicao[0] < 0.6 && fora.destino === null, "não contorna a pedra sozinha");
  let borda = rodar(sim.tocarEstrelas(fora, fase, [0.6, 0.75]), 6);
  borda = rodar(sim.tocarEstrelas(borda, fase, [0.85, 0.6]), 6);
  assert.ok(distancia(borda.posicao, [0.85, 0.6]) < 1e-6, "contorna pela borda com a escolha da criança");
  // Toque dentro da pedra: mantém a posição segura e permite novo destino.
  const naPedra = sim.tocarEstrelas(borda, fase, centro);
  assert.deepEqual([naPedra.posicao, naPedra.destino], [borda.posicao, null]);
  assert.match(naPedra.aviso, /pedra/i);

  // Setas ou WASD dão a direção e substituem o destino; a área jogável limita o passo.
  // Linha livre da pedra: a seta segurada leva até a borda da área.
  const livre = rodar(sim.tocarEstrelas(borda, fase, [0.85, 0.75]), 6);
  let tecla = sim.direcionarEstrelas(sim.tocarEstrelas(livre, fase, [0.85, 0.9]), [-1, 0]);
  assert.equal(tecla.destino, null, "a tecla substitui o destino");
  tecla = rodar(tecla, 10);
  assert.ok(Math.abs(tecla.posicao[0] - RAIO_RAPOSA / ASPECTO) < 1e-6, "para na borda da área");
  assert.equal(tecla.olhar, -1);
  const solta = sim.direcionarEstrelas(tecla, null);
  assert.deepEqual(rodar(solta, 1).posicao, solta.posicao, "sem tecla nem destino, a raposa fica");

  // Pausa congela posição, coleta e pedra móvel; retomar exige ação da criança.
  const movel = { ...fase, pedras: [], pedraMovel: { centro: 0.55, y: 0.77, alcance: 0.22, raio: 0.046, velocidade: 1.2 } };
  let andando = rodar(sim.tocarEstrelas(sim.criarPartidaEstrelas(movel), movel, [0.5, 0.5]), 0.5, movel);
  const pausada = sim.pausarEstrelas(andando);
  assert.equal(pausada.situacao, "pausada");
  assert.deepEqual(rodar(pausada, 5, movel), pausada, "pausada: posição, coleta e tempo da pedra parados");
  const retomada = sim.iniciarEstrelas(pausada);
  assert.equal(retomada.situacao, "jogando");
  assert.ok(distancia(rodar(retomada, 0.2, movel).posicao, pausada.posicao) > 0, "retomada segue o destino guardado");
  assert.equal(sim.pausarEstrelas(sim.direcionarEstrelas(andando, [1, 0])).direcao, null, "pausar limpa as teclas");

  // Pedra móvel: x = centro + sin(t·velocidade)·alcance; com movimento reduzido, muda em passos e mostra o próximo trecho.
  const pm = movel.pedraMovel;
  const [x1] = sim.pedraMovelEm(pm, 1, false);
  assert.ok(Math.abs(x1 - (0.55 + Math.sin(1.2) * 0.22)) < 1e-9);
  const [r0] = sim.pedraMovelEm(pm, 0.1, true);
  const [r1] = sim.pedraMovelEm(pm, PASSO_PEDRA_REDUZIDO - 0.01, true);
  const [r2] = sim.pedraMovelEm(pm, PASSO_PEDRA_REDUZIDO + 0.01, true);
  assert.equal(r0, r1, "reduzido: a pedra fica parada dentro do passo, sem deslizar");
  assert.notEqual(r1, r2, "reduzido: a pedra muda de posição em passos");
  assert.deepEqual(sim.proximaPedraMovel(pm, 0.1), sim.pedraMovelEm(pm, PASSO_PEDRA_REDUZIDO + 0.01, true), "indica o próximo trecho ocupado");
  // A pedra móvel nunca deixa a raposa dentro dela quando há espaço para sair.
  let espera = sim.tocarEstrelas(sim.criarPartidaEstrelas({ ...movel, raposa: [0.55, 0.9] }), movel, [0.55, 0.9]);
  for (let i = 0; i < 200; i += 1) {
    espera = rodar(espera, 0.05, { ...movel, raposa: [0.55, 0.9] });
    const [px, py, pr] = sim.pedraMovelEm(pm, espera.tempo, false);
    assert.ok(distancia(espera.posicao, [px, py]) >= pr + RAIO_RAPOSA - 0.01, "a pedra empurra a raposa para o lado livre");
  }

  // A quinta estrela conclui a fase; o controlador avisa uma vez.
  const perto = { raposa: [0.5, 0.5], estrelas: [[0.5, 0.5], [0.52, 0.5], [0.54, 0.5], [0.56, 0.5], [0.6, 0.5]], pedras: [] };
  const controlador = criarControladorEstrelas(perto, { movimentoReduzido: false });
  let avisos = 0;
  controlador.aoConcluir = () => { avisos += 1; };
  controlador.tocar([0.7, 0.5]);
  for (let i = 0; i < 40; i += 1) controlador.passo(100);
  assert.equal(controlador.estado.situacao, "concluida");
  assert.equal(controlador.estado.coletadas.length, 5);
  controlador.tocar([0.2, 0.5]);
  for (let i = 0; i < 20; i += 1) controlador.passo(100);
  assert.equal(avisos, 1, "a vitória sai uma vez");
  // Quadro longo (aba escondida) não faz a raposa pular o cenário.
  const salto = criarControladorEstrelas(fase, { movimentoReduzido: false });
  salto.tocar([0.4, 0.5]);
  salto.passo(30000);
  assert.ok(distancia(salto.estado.posicao, [0.1, 0.5]) <= VELOCIDADE * 0.25 + 1e-6);
  salto.reiniciar();
  assert.deepEqual([salto.estado.situacao, salto.estado.posicao, salto.estado.coletadas], ["pronta", [0.1, 0.5], []], "reiniciar volta ao ponto inicial com cinco estrelas");

  // Dica 1 orienta a contornar e observar; dica 2 indica uma estrela disponível.
  const d1 = sim.dicaEstrelas(e, fase, 1);
  assert.match(d1.texto, /contorn/i);
  assert.equal(d1.estrela, null);
  const d2 = sim.dicaEstrelas(e, fase, 2);
  assert.ok(!e.coletadas.includes(d2.estrela), "a dica 2 aponta uma estrela ainda disponível");
  assert.match(d2.texto, /estrela/i);
  assert.equal(sim.dicaEstrelas({ ...e, situacao: "concluida" }, fase, 2), null);

  // V2-PALCO 02 (PAL-11): no campo em pé (x e y trocados), a dica e a descrição falam da tela.
  const umaADireita = { raposa: [0.1, 0.5], estrelas: [[0.5, 0.5], [0.9, 0.1], [0.9, 0.9], [0.1, 0.1], [0.1, 0.9]], pedras: [] };
  const soUma = { ...sim.criarPartidaEstrelas(umaADireita), coletadas: [1, 2, 3, 4] };
  assert.match(sim.dicaEstrelas(soUma, umaADireita, 2).texto, /estrela à direita da raposa/);
  assert.match(sim.dicaEstrelas(soUma, umaADireita, 2, "retrato").texto, /estrela abaixo da raposa/);
  assert.match(sim.descreverCena(soUma, umaADireita), /Estrela mais perto: à direita\./);
  assert.match(sim.descreverCena(soUma, umaADireita, "retrato"), /Estrela mais perto: abaixo\./);
}

// V2-JOGOS-2D, ticket 02: motor da Trilha das Estrelas no servidor. O conteúdo é o cenário sorteado
// entre as variantes; contratos de início, versão e conclusão iguais aos dos outros jogos.
{
  const cenarios = [
    { raposa: [0.1, 0.5], estrelas: [[0.2, 0.5], [0.3, 0.5], [0.4, 0.5], [0.5, 0.5], [0.6, 0.5]], pedras: [] },
    { raposa: [0.1, 0.3], estrelas: [[0.2, 0.3], [0.3, 0.3], [0.4, 0.3], [0.5, 0.3], [0.6, 0.3]], pedras: [[0.45, 0.6, 0.05]], pedraMovel: { centro: 0.5, y: 0.85, alcance: 0.2, raio: 0.04, velocidade: 1.2 } },
  ];
  assert.deepEqual(montarConteudoMotor("estrelas", { cenarios }, () => 1), { tipo: "estrelas", ...cenarios[1] });
  assert.deepEqual(montarConteudoMotor("estrelas", { cenarios }, () => 0), { tipo: "estrelas", ...cenarios[0] });
  const [base] = cenarios;
  const invalidos = [
    { cenarios: [] },
    { cenarios: [{ ...base, estrelas: base.estrelas.slice(0, 4) }] },
    { cenarios: [{ ...base, raposa: [1.2, 0.5] }] },
    { cenarios: [{ ...base, estrelas: [...base.estrelas.slice(0, 4), [0.5, "x"]] }] },
    { cenarios: [{ ...base, pedras: [[0.5, 0.5, 0.5]] }] },
    { cenarios: [{ ...base, pedras: [[0.5, 0.5]] }] },
    { cenarios: [{ ...base, pedraMovel: { centro: 0.9, y: 0.5, alcance: 0.3, raio: 0.04, velocidade: 1 } }] },
    { cenarios: [{ ...base, pedraMovel: { centro: 0.5, y: 0.5, alcance: 0.2, raio: 0.04, velocidade: 0 } }] },
  ];
  for (const config of invalidos) assert.throws(() => montarConteudoMotor("estrelas", config), JSON.stringify(config));
}

// V2-JOGOS-2D, ticket 02 (RAP-ACE): em todas as variantes das 15 fases, com e sem movimento reduzido,
// a simulação da web recolhe as cinco estrelas indo por toques à rota da régua (que desvia das pedras
// fixas) e esperando a pedra móvel passar; cada estrela conta uma vez e a vitória sai uma vez.
// V2-PALCO 02 (PAL-11): o mesmo vale nos dois formatos do campo. O toque nasce em px da tela
// (em pé, o x da fase desce e o y vai para a direita) e volta à fase pela conversão do jogo.
{
  const sim = fonteWeb("componentes/desenvolvimento/jogos/estrelas/simulacao-estrelas");
  const { criarControladorEstrelas } = fonteWeb("componentes/desenvolvimento/jogos/estrelas/controlador-estrelas");
  const cena = fonteWeb("componentes/desenvolvimento/jogos/estrelas/cena-estrelas");
  const { rotaEstrelas, MEDIDAS_ESTRELAS } = await import("./lib-regua-jogos.mjs");
  const FORMATOS = [
    { formato: "paisagem", campo: cena.campoNoPalco(800, 600), naTela: (c, [x, y]) => [c.x + x * c.largura, c.y + y * c.altura] },
    { formato: "retrato", campo: cena.campoNoPalco(390, 600), naTela: (c, [x, y]) => [c.x + y * c.largura, c.y + x * c.altura] },
  ];
  for (const { formato, campo } of FORMATOS) assert.equal(campo.formato, formato, `palco de teste em ${formato}`);
  assert.deepEqual(
    [sim.ASPECTO, sim.RAIO_RAPOSA, sim.RAIO_COLETA, sim.TOTAL_ESTRELAS],
    [MEDIDAS_ESTRELAS.aspecto, MEDIDAS_ESTRELAS.raioRaposa, MEDIDAS_ESTRELAS.raioColeta, MEDIDAS_ESTRELAS.totalEstrelas],
    "régua e simulação usam as mesmas medidas",
  );
  const { CATALOGO_JOGO_ESTRELAS_V2 } = await import("../prisma/catalogo-jogos-estrelas-v2.mjs");
  const [estrelas] = CATALOGO_JOGO_ESTRELAS_V2;
  assert.equal(estrelas.fases.length, 15);
  assert.notEqual(estrelas.ativo, false, "lote 2D ativo no ticket 07");
  const pertoDe = (a, b, raio) => Math.hypot((b[0] - a[0]) * sim.ASPECTO, b[1] - a[1]) <= raio;
  // PILOTO-01, ticket 03 (PIL-P03-04): o mesmo vale nos quatro níveis, cada um com cenários próprios.
  const { NIVEIS_JOGO, configDoNivel } = fonteApi("desenvolvimento/jogos/regras-niveis");
  const porNivel = estrelas.fases.flatMap((fase) => NIVEIS_JOGO.map((nivel) => [fase, nivel, configDoNivel(fase.configuracao, nivel)]));
  for (const [fase, nivel, configuracao] of porNivel) {
    assert.ok(configuracao?.cenarios?.length >= 2, `${nivel} fase ${fase.numero}: cenários do nível`);
    for (const [variante, cenario] of configuracao.cenarios.entries()) {
      // O servidor aceita o cenário do catálogo e o entrega igual à partida.
      assert.deepEqual(montarConteudoMotor("estrelas", configuracao, () => variante), { tipo: "estrelas", ...cenario });
      for (const [movimentoReduzido, { formato, campo, naTela }] of [false, true].flatMap((m) => FORMATOS.map((f) => [m, f]))) {
        const onde = `${nivel}, fase ${fase.numero}, variante ${variante + 1}, ${formato}${movimentoReduzido ? ", movimento reduzido" : ""}`;
        const controlador = criarControladorEstrelas(cenario, { movimentoReduzido });
        let vitorias = 0;
        controlador.aoConcluir = () => { vitorias += 1; };
        let segundos = 0;
        while (controlador.estado.situacao !== "concluida" && segundos < 600) {
          const { estado } = controlador;
          const dica = sim.dicaEstrelas(estado, cenario, 2, formato);
          assert.ok(dica && dica.estrela !== null, `${onde}: sem dica antes da quinta estrela`);
          const rota = rotaEstrelas(cenario, estado.posicao, cenario.estrelas[dica.estrela]);
          assert.ok(rota, `${onde}: estrela ${dica.estrela + 1} sem rota a partir de ${estado.posicao}`);
          // Toca alguns passos à frente na rota; se a pedra móvel bloquear, espera e toca de novo.
          const alvo = rota[Math.min(rota.length - 1, 6)];
          controlador.tocar(cena.naArea(campo, ...naTela(campo, alvo)));
          for (let quadro = 0; quadro < 30 && controlador.estado.destino && controlador.estado.situacao !== "concluida"; quadro += 1) {
            controlador.passo(1000 / 30);
            segundos += 1 / 30;
          }
          if (!controlador.estado.destino && !pertoDe(controlador.estado.posicao, alvo, 0.02)) {
            for (let quadro = 0; quadro < 15; quadro += 1) controlador.passo(1000 / 30);
            segundos += 0.5;
          }
        }
        assert.equal(controlador.estado.situacao, "concluida", `${onde}: não recolheu as cinco estrelas em ${Math.round(segundos)} s`);
        assert.deepEqual([...controlador.estado.coletadas].sort(), [0, 1, 2, 3, 4], `${onde}: cada estrela conta uma vez`);
        assert.equal(vitorias, 1, `${onde}: a vitória sai uma vez`);
      }
    }
  }
}

// V2-JOGOS-2D, ticket 03 (CRI-ACE): 15 fases × 2 variantes — percurso guloso até a meta;
// motor monta o conteúdo; lote ativo no ticket 07.
{
  const sim = fonteWeb("componentes/desenvolvimento/jogos/cristais/simulacao-cristais");
  const { criarControladorCristais } = fonteWeb("componentes/desenvolvimento/jogos/cristais/controlador-cristais");
  const { CATALOGO_JOGO_CRISTAIS_V2 } = await import("../prisma/catalogo-jogos-cristais-v2.mjs");
  const [cristais] = CATALOGO_JOGO_CRISTAIS_V2;
  assert.equal(cristais.fases.length, 15);
  assert.notEqual(cristais.ativo, false, "lote 2D ativo no ticket 07");
  assert.equal(cristais.tipoMecanica, "cristais");
  assert.equal(cristais.categoria, "raciocinio");
  for (const fase of cristais.fases) {
    const { tamanho, tipos, meta, cenarios } = fase.configuracao;
    assert.ok(cenarios.length >= 2, `fase ${fase.numero}: menos de duas variantes`);
    for (const [variante, cenario] of cenarios.entries()) {
      const conteudo = montarConteudoMotor("cristais", fase.configuracao, () => variante);
      assert.deepEqual(conteudo, { tipo: "cristais", tamanho, tipos, meta, celulas: cenario.celulas, semente: cenario.semente });
      const partida = { tamanho, tipos, meta, celulas: cenario.celulas, semente: cenario.semente };
      const percurso = sim.percursoAteMeta(partida);
      assert.ok(percurso, `fase ${fase.numero} variante ${variante + 1}: sem percurso até a meta`);
      let estado = sim.criarPartidaCristais(partida);
      let vitorias = 0;
      const controlador = criarControladorCristais(partida, { movimentoReduzido: true });
      controlador.aoConcluir = () => { vitorias += 1; };
      for (const [a, b] of percurso) {
        estado = sim.jogarTroca(estado, partida, a, b);
        controlador.selecionar(a);
        controlador.selecionar(b);
        assert.deepEqual(controlador.estado.celulas, estado.celulas, `fase ${fase.numero} v${variante + 1}: controlador fora da simulação`);
      }
      assert.equal(estado.situacao, "concluida", `fase ${fase.numero} v${variante + 1}: simulação não concluiu`);
      assert.ok(estado.coletados >= meta);
      assert.equal(controlador.estado.situacao, "concluida", `fase ${fase.numero} v${variante + 1}: controlador não concluiu`);
      assert.equal(vitorias, 1);
    }
  }
  {
    // Durante a resolução (sem movimento reduzido) um segundo toque não muda o tabuleiro.
    const fase1 = cristais.fases[0].configuracao;
    const partida = { ...fase1, ...fase1.cenarios[0] };
    const lento = criarControladorCristais(partida, { movimentoReduzido: false });
    const par = sim.encontrarTrocaValida(partida.celulas);
    lento.selecionar(par[0]);
    lento.selecionar(par[1]);
    assert.equal(lento.estado.situacao, "resolvendo");
    const congelado = lento.estado.celulas;
    lento.selecionar([0, 0]);
    assert.deepEqual(lento.estado.celulas, congelado);
  }
  const invalidos = [
    { tamanho: 4, tipos: 4, meta: 6, cenarios: [{ celulas: [[0]], semente: 1 }] },
    { tamanho: 5, tipos: 4, meta: 6, cenarios: [] },
    { tamanho: 5, tipos: 4, meta: 0, cenarios: [{ celulas: Array.from({ length: 5 }, () => [0, 1, 2, 3, 0]), semente: 1 }] },
  ];
  for (const config of invalidos) assert.throws(() => montarConteudoMotor("cristais", config), JSON.stringify(config));
}

// DEV-CAT-M1-CONTEUDO, ticket 05: motor do Caminho de cores no servidor.
{
  const mapas = [{ cor: "a", linhas: ["IaaV", "mmmv", "Fvvv"] }, { cor: "v", linhas: ["Ivva", "mmva", "Fvva"] }];
  const conteudo = montarConteudoMotor("cores", { mapas }, () => 0);
  assert.deepEqual(conteudo, { tipo: "cores", mapa: mapas[0].linhas, cor: "a", inicio: { linha: 0, coluna: 0 }, chegada: { linha: 2, coluna: 0 } });
  const invalidos = [
    { mapas: [] },
    { mapas: [{ cor: "x", linhas: ["IaaF"] }] },
    { mapas: [{ cor: "a", linhas: ["aaaF"] }] },
    { mapas: [{ cor: "a", linhas: ["IaqF"] }] },
    { mapas: [{ cor: "a", linhas: ["IaaF", "aa"] }] },
  ];
  for (const config of invalidos) assert.throws(() => montarConteudoMotor("cores", config), JSON.stringify(config));
}

// DEV-CAT-M1-CONTEUDO, ticket 05 (E5-F04 e E5-ACE-10): regras da web do Caminho de cores.
// Seguir só a dica leva à chegada em todos os mapas; a cor indicada é respeitada; cada cor tem
// nome e símbolo distintos.
{
  const cc = fonteWeb("componentes/desenvolvimento/jogos/caminho-cores");
  const { andar } = fonteWeb("componentes/desenvolvimento/jogos/direcoes-grade");
  const mapa = ["IaaV", "mmmv", "Fvvv"];
  assert.equal(cc.pisar(mapa, { linha: 1, coluna: 0 }, "a"), null, "casa amarela com azul indicado");
  assert.equal(cc.pisar(mapa, { linha: 0, coluna: 3 }, "a"), "v", "a casa de troca muda a cor");
  assert.equal(cc.dicaCores(mapa, { linha: 0, coluna: 0 }, "a").id, "direita");
  assert.match(cc.descreverArredores(mapa, { linha: 0, coluna: 2 }), /direita: troca para verde/);
  const simbolos = Object.values(cc.CORES_CAMINHO).map((c) => c.simbolo);
  assert.equal(new Set(simbolos).size, 4, "um símbolo por cor");
  const { CATALOGO_JOGOS_CORES_E5 } = await import("../prisma/catalogo-jogos-cores-e5.mjs");
  const [jogoCores] = CATALOGO_JOGOS_CORES_E5;
  assert.equal(jogoCores.fases.length, 15);
  for (const fase of jogoCores.fases) assert.doesNotThrow(() => montarConteudoMotor("cores", fase.configuracao, () => 0), `fase ${fase.numero}`);
  for (const fase of jogoCores.fases) {
    for (const { cor: corInicial, linhas } of fase.configuracao.mapas) {
      let posicao = null;
      linhas.forEach((linha, l) => { const c = linha.indexOf("I"); if (c >= 0) posicao = { linha: l, coluna: c }; });
      let cor = corInicial;
      for (let passo = 0; passo < 200 && linhas[posicao.linha][posicao.coluna] !== "F"; passo += 1) {
        const direcao = cc.dicaCores(linhas, posicao, cor);
        assert.ok(direcao, `fase ${fase.numero}: sem dica antes da chegada`);
        const destino = andar(posicao, direcao);
        cor = cc.pisar(linhas, destino, cor);
        assert.ok(cor, `fase ${fase.numero}: a dica mandou pisar fora da cor`);
        posicao = destino;
      }
      assert.equal(linhas[posicao.linha][posicao.coluna], "F", `fase ${fase.numero}: seguindo a dica, não chegou`);
    }
  }
}

// DEV-CAT-M1-CONTEUDO, ticket 06: Conte e toque e Qual tem mais? (motor contagem).
{
  const { CATALOGO_JOGOS_CONTAGEM_E5 } = await import("../prisma/catalogo-jogos-contagem-e5.mjs");
  assert.deepEqual(CATALOGO_JOGOS_CONTAGEM_E5.map((j) => j.id), ["conte-toque", "qual-tem-mais"]);
  for (const jogo of CATALOGO_JOGOS_CONTAGEM_E5) {
    assert.equal(jogo.fases.length, 15);
    assert.equal(jogo.categoria, "numeros");
    assert.equal(jogo.tipoMecanica, "contagem");
    for (const fase of jogo.fases) {
      assert.doesNotThrow(() => montarConteudoMotor("contagem", fase.configuracao, () => 0), `${jogo.id} fase ${fase.numero}`);
    }
  }
  const tocar = montarConteudoMotor("contagem", CATALOGO_JOGOS_CONTAGEM_E5[0].fases[0].configuracao, () => 0);
  assert.equal(tocar.modo, "tocar");
  // Homologação de 2026-11-27: sobram figuras do tipo pedido em toda fase; é preciso contar e parar.
  for (const fase of CATALOGO_JOGOS_CONTAGEM_E5[0].fases) {
    const c = montarConteudoMotor("contagem", fase.configuracao, () => 0);
    assert.ok(c.corretas.length > c.alvo, `conte-toque fase ${fase.numero}: o tipo pedido precisa ter mais figuras que o alvo`);
  }
  assert.throws(
    () => montarConteudoMotor("contagem", { conjuntos: [{ modo: "tocar", enunciado: "Toque em 3.", alvo: 3, figuras: [
      { id: "a1", nome: "Maçã", simbolo: "🍎", conta: true },
      { id: "a2", nome: "Maçã", simbolo: "🍎", conta: true },
      { id: "p1", nome: "Pera", simbolo: "🍐", conta: false },
    ] }] }, () => 0),
    /Alvo maior/,
  );
  assert.ok(tocar.figuras.every((f) => !("conta" in f)), "partida não revela quais figuras contam");
  const dicaTocar1 = dicaContagem(tocar, 1);
  assert.ok(!new RegExp(String(tocar.alvo)).test(dicaTocar1), "1º nível tocar não entrega a quantidade");
  assert.match(dicaContagem(tocar, 2), new RegExp(String(tocar.alvo)));
  assert.equal(dicaContagem({ ...tocar, dica: "Conte só as maçãs." }, 1), "Conte só as maçãs.");
  const comparar = montarConteudoMotor("contagem", CATALOGO_JOGOS_CONTAGEM_E5[1].fases[0].configuracao, () => 0);
  assert.equal(comparar.modo, "comparar");
  assert.ok(comparar.grupos.some((g) => g.id === comparar.resposta));
  const grupoCerto = comparar.grupos.find((g) => g.id === comparar.resposta);
  assert.ok(grupoCerto && !new RegExp(grupoCerto.nome, "i").test(dicaContagem(comparar, 1)), "1º nível comparar não entrega o grupo");
  assert.match(dicaContagem(comparar, 2), new RegExp(grupoCerto.nome, "i"));
}

// DEV-CAT-M1-CONTEUDO, ticket 07: Separar o lixo e Animais por habitat (motor classificar).
{
  const { CATALOGO_JOGOS_CLASSIFICAR_E5 } = await import("../prisma/catalogo-jogos-classificar-e5.mjs");
  assert.deepEqual(CATALOGO_JOGOS_CLASSIFICAR_E5.map((j) => j.id), ["separar-lixo", "animais-habitat"]);
  for (const jogo of CATALOGO_JOGOS_CLASSIFICAR_E5) {
    assert.equal(jogo.fases.length, 15);
    assert.equal(jogo.categoria, "autonomia");
    assert.equal(jogo.tipoMecanica, "classificar");
    for (const fase of jogo.fases) {
      assert.doesNotThrow(() => montarConteudoMotor("classificar", fase.configuracao, () => 0), `${jogo.id} fase ${fase.numero}`);
    }
  }
  const lixo = montarConteudoMotor("classificar", CATALOGO_JOGOS_CLASSIFICAR_E5[0].fases[14].configuracao, () => 0);
  assert.equal(lixo.tipo, "classificar");
  assert.equal(lixo.caixas.length, 6);
  assert.ok(lixo.caixas.every((c) => typeof c.cor === "string"), "lixeiras com a cor da coleta seletiva");
  assert.ok(lixo.itens.every((i) => lixo.caixas.some((c) => c.id === i.caixa)), "todo item tem caixa na fase");
  const base = { tema: "lixo", enunciado: "Separe.", caixas: [{ id: "papel", nome: "Papel", cor: "azul" }, { id: "organico", nome: "Orgânico", cor: "marrom" }] };
  assert.throws(
    () => montarConteudoMotor("classificar", { conjuntos: [{ ...base, itens: [{ id: "j", nome: "Jornal", simbolo: "📰", caixa: "vidro" }] }] }, () => 0),
    /caixa que não está/,
  );
  assert.throws(
    () => montarConteudoMotor("classificar", { conjuntos: [{ ...base, caixas: [base.caixas[0]], itens: [{ id: "j", nome: "Jornal", simbolo: "📰", caixa: "papel" }] }] }, () => 0),
    /duas caixas/,
  );
  // Dica: 1º nível não cita item nem caixa; 2º leva um item ainda solto à caixa dele.
  const soltos = lixo.itens.map((i) => i.id);
  const d1 = dicaClassificar(lixo, soltos, 1);
  assert.ok(lixo.itens.every((i) => !d1.includes(i.nome)), "1º nível não entrega a caixa");
  const d2 = dicaClassificar(lixo, soltos, 2);
  const primeiro = lixo.itens[0];
  assert.ok(d2.includes(primeiro.nome) && d2.includes(lixo.caixas.find((c) => c.id === primeiro.caixa).nome));
  assert.match(dicaClassificar(lixo, [], 2), /Tudo/);
}

// DEV-CAT-M1-CONTEUDO, ticket 08: Encontre as diferenças e Ache o objeto escondido (motor diferencas).
{
  const { CATALOGO_JOGOS_DIFERENCAS_E5 } = await import("../prisma/catalogo-jogos-diferencas-e5.mjs");
  assert.deepEqual(CATALOGO_JOGOS_DIFERENCAS_E5.map((j) => j.id), ["encontre-diferencas", "ache-escondido"]);
  for (const jogo of CATALOGO_JOGOS_DIFERENCAS_E5) {
    assert.equal(jogo.fases.length, 15);
    assert.equal(jogo.categoria, "memoria_atencao");
    assert.equal(jogo.tipoMecanica, "diferencas");
    for (const fase of jogo.fases) {
      assert.doesNotThrow(() => montarConteudoMotor("diferencas", fase.configuracao, () => 0), `${jogo.id} fase ${fase.numero}`);
      // Celular de 320 px: no máximo 5 colunas, para a casa ter ao menos 44 px.
      assert.ok(fase.configuracao.conjuntos.every((c) => c.colunas <= 5), `${jogo.id} fase ${fase.numero}: colunas`);
    }
  }
  // Determinístico por variante: o catálogo gera as mesmas cenas a cada carga.
  const denovo = await import(`../prisma/catalogo-jogos-diferencas-e5.mjs?denovo=${Date.now()}`);
  assert.deepEqual(denovo.CATALOGO_JOGOS_DIFERENCAS_E5, CATALOGO_JOGOS_DIFERENCAS_E5);

  const difs = montarConteudoMotor("diferencas", CATALOGO_JOGOS_DIFERENCAS_E5[0].fases[14].configuracao, () => 0);
  assert.equal(difs.tipo, "diferencas");
  assert.equal(difs.modo, "diferencas");
  assert.equal(difs.diferencas.length, 7, "o servidor entrega as casas que mudaram");
  assert.ok(difs.diferencas.every((i) => difs.cenaA[i] !== difs.cenaB[i]));
  assert.equal(difs.cenaA.filter((s, i) => s !== difs.cenaB[i]).length, 7);
  const esc = montarConteudoMotor("diferencas", CATALOGO_JOGOS_DIFERENCAS_E5[1].fases[14].configuracao, () => 1);
  assert.equal(esc.modo, "escondido");
  assert.equal(esc.cena[esc.resposta], esc.alvo);
  assert.equal(esc.cena.filter((s) => s === esc.alvo).length, 1);
  assert.ok(esc.nomes[esc.alvo]);

  const nomes = { "🍎": "Maçã", "🍐": "Pera", "🐄": "Vaca", "🚗": "Carro" };
  const base = { modo: "diferencas", enunciado: "Ache.", colunas: 2, cenaA: ["🍎", "🐄", "🚗", null], cenaB: ["🍐", null, "🚗", "🐄"], diferencas: 3, nomes };
  assert.doesNotThrow(() => montarConteudoMotor("diferencas", { conjuntos: [base] }, () => 0));
  assert.throws(() => montarConteudoMotor("diferencas", { conjuntos: [{ ...base, diferencas: 2 }] }, () => 0), /declara 2 diferenças/);
  assert.throws(() => montarConteudoMotor("diferencas", { conjuntos: [{ ...base, cenaB: ["🍐", "🐄"] }] }, () => 0), /mesmo tamanho/);
  assert.throws(() => montarConteudoMotor("diferencas", { conjuntos: [{ ...base, colunas: 3 }] }, () => 0), /grade/);
  assert.throws(() => montarConteudoMotor("diferencas", { conjuntos: [{ ...base, nomes: { "🍎": "Maçã" } }] }, () => 0), /sem nome/);
  const escBase = { modo: "escondido", enunciado: "Ache.", colunas: 2, cena: ["🍎", "🍐", "🐄", null], alvo: "🍎", nomes };
  assert.doesNotThrow(() => montarConteudoMotor("diferencas", { conjuntos: [escBase] }, () => 0));
  assert.throws(() => montarConteudoMotor("diferencas", { conjuntos: [{ ...escBase, cena: ["🍎", "🍎", "🐄", null] }] }, () => 0), /uma só vez/);
  assert.throws(() => montarConteudoMotor("diferencas", { conjuntos: [{ ...escBase, modo: "outro" }] }, () => 0), /Modo/);

  // Dica: 1º nível orienta sem apontar; 2º aponta a linha de uma diferença ainda não achada (ou do objeto).
  assert.equal(dicaDiferencas(difs, [], 1), CATALOGO_JOGOS_DIFERENCAS_E5[0].fases[14].configuracao.conjuntos[0].dica);
  const linha = (casa, colunas) => `linha ${Math.floor(casa / colunas) + 1},`;
  assert.ok(dicaDiferencas(difs, [], 2).includes(linha(difs.diferencas[0], difs.colunas)));
  const quaseTodas = difs.diferencas.slice(0, -1);
  assert.ok(dicaDiferencas(difs, quaseTodas, 2).includes(linha(difs.diferencas.at(-1), difs.colunas)));
  assert.match(dicaDiferencas(difs, difs.diferencas, 2), /Todas/);
  assert.ok(dicaDiferencas(esc, [], 2).includes(linha(esc.resposta, esc.colunas)));
  assert.doesNotMatch(dicaDiferencas(esc, [], 1), /linha \d/, "1º nível não aponta a linha");
}

// DEV-CAT-M1-CONTEUDO, ticket 09: Ligue os pontos (motor tracado).
{
  const { CATALOGO_JOGOS_TRACADO_E5 } = await import("../prisma/catalogo-jogos-tracado-e5.mjs");
  assert.deepEqual(CATALOGO_JOGOS_TRACADO_E5.map((j) => j.id), ["ligue-pontos"]);
  const [ligue] = CATALOGO_JOGOS_TRACADO_E5;
  assert.equal(ligue.fases.length, 15);
  assert.equal(ligue.categoria, "coordenacao");
  assert.equal(ligue.tipoMecanica, "tracado");
  for (const fase of ligue.fases) {
    assert.doesNotThrow(() => montarConteudoMotor("tracado", fase.configuracao, () => 0), `fase ${fase.numero}`);
    // De 1 em 1 até os Médios; de 2 em 2 (começando no 2) nos Grandes.
    const passo = fase.numero >= 11 ? 2 : 1;
    assert.ok(fase.configuracao.conjuntos.every((c) => c.passo === passo && c.inicio === passo), `fase ${fase.numero}: passo`);
  }
  const quantidades = ligue.fases.map((f) => f.configuracao.conjuntos[0].pontos.length);
  assert.equal(quantidades[0], 5);
  assert.equal(quantidades[14], 30);
  // Determinístico: o catálogo gera os mesmos pontos a cada carga.
  const denovo = await import(`../prisma/catalogo-jogos-tracado-e5.mjs?denovo=${Date.now()}`);
  assert.deepEqual(denovo.CATALOGO_JOGOS_TRACADO_E5, CATALOGO_JOGOS_TRACADO_E5);

  const ultima = montarConteudoMotor("tracado", ligue.fases[14].configuracao, () => 1);
  assert.equal(ultima.tipo, "tracado");
  assert.equal(ultima.passo, 2);
  assert.equal(ultima.pontos.length, 30);
  assert.ok(ultima.nome && ultima.simbolo, "a figura revelada vai no conteúdo");
  assert.doesNotMatch(ultima.enunciado, new RegExp(ultima.nome, "i"), "o enunciado não entrega a figura");

  const base = { enunciado: "Ligue.", nome: "Casa", simbolo: "🏠", inicio: 1, passo: 1, pontos: [[10, 10], [90, 10], [90, 90], [10, 90]] };
  assert.doesNotThrow(() => montarConteudoMotor("tracado", { conjuntos: [base] }, () => 0));
  assert.throws(() => montarConteudoMotor("tracado", { conjuntos: [{ ...base, pontos: [[10, 10], [90, 10]] }] }, () => 0), /ao menos 3 pontos/);
  assert.throws(() => montarConteudoMotor("tracado", { conjuntos: [{ ...base, pontos: [[10, 10], [90, 10], [120, 90]] }] }, () => 0), /fora do quadro/);
  assert.throws(() => montarConteudoMotor("tracado", { conjuntos: [{ ...base, pontos: [[10, 10], [90, 10], [10, 10]] }] }, () => 0), /repetido/);
  assert.throws(() => montarConteudoMotor("tracado", { conjuntos: [{ ...base, passo: 0 }] }, () => 0), /Passo/);
  assert.throws(() => montarConteudoMotor("tracado", { conjuntos: [{ ...base, nome: "" }] }, () => 0), /Figura/);

  // Dica: 1º nível orienta pelo número sem apontar o lugar; 2º diz para que lado fica o próximo ponto.
  const pequena = montarConteudoMotor("tracado", { conjuntos: [base] }, () => 0);
  assert.match(dicaTracado(pequena, 0, 1), /menor número|Comece/);
  assert.match(dicaTracado(pequena, 0, 2), /1/);
  assert.match(dicaTracado(pequena, 1, 1), /depois do 1/);
  assert.doesNotMatch(dicaTracado(pequena, 1, 1), /direita|esquerda|acima|abaixo/, "1º nível não aponta o lugar");
  assert.equal(dicaTracado(pequena, 1, 2), "O próximo é o 2: fica à direita do 1.");
  assert.equal(dicaTracado(pequena, 2, 2), "O próximo é o 3: fica abaixo do 2.");
  assert.match(dicaTracado(pequena, 4, 2), /completa/);
  const deDois = { ...pequena, inicio: 2, passo: 2 };
  assert.match(dicaTracado(deDois, 1, 1), /2 em 2/);
  assert.equal(dicaTracado(deDois, 2, 2), "O próximo é o 6: fica abaixo do 4.");
  assert.equal(dicaTracado(deDois, 3, 2), "O próximo é o 8: fica à esquerda do 6.");
}

console.log("check-e5: jogos piloto, dicas em dois níveis, variantes, destaques e motores do Marco 1 (contagem, classificar, diferencas e tracado) validados");
