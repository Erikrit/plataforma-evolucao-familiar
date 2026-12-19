import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { provisionarFamiliaComAdmin } from "./lib-provisionar-familia.mjs";

const prisma = new PrismaClient();
const base = process.env.API_URL ?? "http://localhost:3001";
const referencia = Date.now();
const novaChave = () => randomBytes(16).toString("hex");
let checagens = 0;

function conferir(nome, condicao) {
  assert.ok(condicao, nome);
  checagens += 1;
  console.log(`PASS ${nome}`);
}

async function chamar(caminho, { metodo = "GET", token, corpo } = {}) {
  const headers = {};
  if (token) headers["x-sessao-token"] = token;
  if (corpo) headers["content-type"] = "application/json";
  const resposta = await fetch(base + caminho, {
    method: metodo,
    headers,
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  return { status: resposta.status, dados: await resposta.json(), cache: resposta.headers.get("cache-control") };
}

async function entrar(familia) {
  const { slug, email, senha } = familia;
  const resposta = await chamar("/sessoes", {
    metodo: "POST",
    corpo: { familiaSlug: slug, email, senha },
  });
  assert.equal(resposta.status, 201);
  return resposta.dados;
}

async function criarFamilia(rotulo) {
  const slug = `e5-${rotulo}-${referencia}`;
  const email = `e5-${rotulo}-${referencia}@pef.example`;
  const senha = `Fixtura-E5-${rotulo}-${referencia}`;
  const { familia } = await provisionarFamiliaComAdmin(prisma, {
    slug, nomeFamilia: `Família de teste ${rotulo}`,
    nomeAdmin: "Conta de teste", emailAdmin: email, senhaAdmin: senha,
  });
  const credenciais = { slug, email, senha, familiaId: familia.id };
  const sessao = await entrar(credenciais);
  return { ...credenciais, token: sessao.token, usuarioId: sessao.usuario.id };
}

async function autorizar(familia, pessoaId, responsabilidade) {
  const resposta = await chamar(`/familias/${familia.familiaId}/autorizacoes`, {
    metodo: "POST", token: familia.token,
    corpo: {
      usuarioId: familia.usuarioId, pessoaAlvoId: pessoaId, responsabilidade,
      // M01 §16: data fictícia exigida para Desenvolvimento.
      ...(responsabilidade === "responsavel_desenvolvimento" ? { dataNascimentoAlvo: "2018-05-10" } : {}),
    },
  });
  assert.equal(resposta.status, 201);
  return resposta.dados.id;
}

try {
  const familia = await criarFamilia("a");
  const outra = await criarFamilia("b");
  const criarPessoa = await chamar(`/familias/${familia.familiaId}/pessoas`, {
    metodo: "POST", token: familia.token, corpo: { nome: "Pessoa fictícia para jogos" },
  });
  const pessoaId = criarPessoa.dados.id;
  assert.equal(criarPessoa.status, 201);
  const catalogo = `/pessoas/${pessoaId}/jogos`;
  // Ticket 15: trilha em ordem — antes de concluir a trilha, só a próxima fase pendente abre.
  const fase = `${catalogo}/memoria/fases/1`;
  const iniciar = (token = familia.token, caminho = fase) =>
    chamar(caminho + "/iniciar", { metodo: "POST", token });
  // V2-PALCO 05: fases com tempo pedem o tempo ativo e o uso de dica; sem tempo, os campos são ignorados.
  const concluir = (chave, versao, token = familia.token, caminho = fase, tentativa = { tempoAtivoMs: 1_000, usouDica: false }) =>
    chamar(caminho + "/concluir", { metodo: "POST", token, corpo: { chave, versao, ...tentativa } });
  const lerCatalogo = (token = familia.token) => chamar(catalogo, { token });
  const saldo = () => chamar(`/pessoas/${pessoaId}/estrelas`, { token: familia.token });

  conferir("Sessão necessária para catálogo", (await chamar(catalogo)).status === 401);
  // M1-CORR-01A: admin acessa Desenvolvimento sem autoconcessão.
  conferir(
    "Administrador acessa Desenvolvimento sem concessão",
    (await lerCatalogo()).status === 200,
  );
  // Integrante só de Cuidados sem Desenvolvimento: smoke:authz (integrante-comum-limites).
  await autorizar(familia, pessoaId, "responsavel_cuidados");
  conferir("Outra família sem leitura ou escrita direta", (await lerCatalogo(outra.token)).status === 404
    && (await iniciar(outra.token)).status === 404 && (await concluir(novaChave(), 1, outra.token)).status === 404);
  const acesso = await autorizar(familia, pessoaId, "responsavel_desenvolvimento");
  // E5-ACE-08 segue vigente até o ticket 05: simula pessoa anterior à regra do M01 §16, sem data.
  await prisma.pessoa.update({ where: { id: pessoaId }, data: { dataNascimento: null } });

  const antes = await lerCatalogo();
  const memoria = antes.dados.jogos?.find((jogo) => jogo.id === "memoria");
  conferir("Catálogo privado e quinze fases abertas sem nascimento", antes.status === 200 && antes.cache === "private, no-store"
    && memoria?.fases.length === 15 && memoria.fases.every((item) => item.estado === "nao_explorada"));
  conferir("Catálogo completo e destaques distintos na primeira visita", antes.dados.jogos.length === 16
    && new Set(antes.dados.destaques).size === 3 && antes.dados.destaques[0] === "memoria");
  conferir("Conclusão exige início persistido", (await concluir(novaChave(), memoria.versao)).status === 409);
  conferir("Acesso direto a fase inexistente falha", (await iniciar(familia.token, `${catalogo}/memoria/fases/16`)).status === 404);
  const antesSaldo = (await saldo()).dados.saldoDisponivel;

  const sessoes = await entrar(familia);
  const iniciadas = await Promise.all([iniciar(), iniciar(sessoes.token), iniciar()]);
  const primeira = iniciadas[0];
  conferir("Início concorrente da fase 1 fornece rodada íntegra", iniciadas.every((r) => r.status === 201)
    && primeira.dados.conteudo.tipo === "memoria" && primeira.dados.conteudo.cartas.length === 4);
  const linha = { familiaId: familia.familiaId, pessoaId, jogoId: "memoria", fase: 1, nivel: "facil" };
  conferir("Aberturas simultâneas geram um progresso experimentado",
    await prisma.progressoFaseJogo.count({ where: linha }) === 1
    && (await lerCatalogo()).dados.jogos.find((item) => item.id === "memoria").fases[0].estado === "experimentada");
  conferir("Validação de versão e confirmação", (await concluir(novaChave(), memoria.versao + 1)).status === 409
    && (await concluir("invalida", memoria.versao)).status === 400);

  const chaves = [novaChave(), novaChave()];
  const conclusoes = await Promise.all([
    concluir(chaves[0], memoria.versao),
    concluir(chaves[1], memoria.versao, sessoes.token),
  ]);
  const indicePrimeira = conclusoes.findIndex((item) => item.dados.primeiraDescoberta);
  conferir("Conclusões paralelas elegem uma primeira descoberta", conclusoes.every((r) => r.status === 201)
    && conclusoes.filter((r) => r.dados.primeiraDescoberta).length === 1
    && conclusoes[0].dados.concluidaEm === conclusoes[1].dados.concluidaEm);
  const dataPrimeira = conclusoes[indicePrimeira].dados.concluidaEm;
  const retry = await concluir(chaves[indicePrimeira], memoria.versao);
  conferir("Reenvio recupera a confirmação original", retry.status === 201 && retry.dados.primeiraDescoberta
    && retry.dados.concluidaEm === dataPrimeira);
  // Ticket 15: fase concluída não reabre antes do fim da trilha; a confirmação original continua.
  const reabertura = await iniciar();
  const repetida = await concluir(novaChave(), memoria.versao);
  conferir("Fase concluída não reabre antes do fim da trilha e preserva a conclusão",
    reabertura.status === 409 && reabertura.dados?.codigo === "FASE_BLOQUEADA"
    && repetida.status === 201 && !repetida.dados.primeiraDescoberta
    && repetida.dados.concluidaEm === dataPrimeira
    && (await lerCatalogo()).dados.jogos.find((item) => item.id === "memoria").fases[0].estado === "concluida");
  // Ticket 12: Sudoku de figuras no lugar de Complete a sequência (arquivado).
  const sudoku = antes.dados.jogos.find((jogo) => jogo.id === "sudoku-figuras");
  const faseSudoku = `${catalogo}/sudoku-figuras/fases/1`;
  const inicioSudoku = await iniciar(familia.token, faseSudoku);
  const gradeSudoku = inicioSudoku.dados.conteudo;
  conferir("Sudoku abre a fase 1 com grade, casas vazias e solução coerente", sudoku?.fases.length === 15
    && inicioSudoku.status === 201 && gradeSudoku.tipo === "sudoku" && gradeSudoku.tamanho === 4
    && gradeSudoku.inicial.flat().filter((v) => v === 0).length === 4
    && gradeSudoku.inicial.every((linha, l) => linha.every((v, c) => v === 0 || v === gradeSudoku.solucao[l][c])));
  const fimSudoku = await concluir(novaChave(), sudoku.versao, familia.token, faseSudoku);
  conferir("Conclusão do Sudoku usa progresso separado da Memória",
    fimSudoku.status === 201 && fimSudoku.dados.primeiraDescoberta
    && await prisma.progressoFaseJogo.count({ where: { pessoaId, concluidaEm: { not: null } } }) === 2);
  conferir("Jogo arquivado sai do catálogo e não abre",
    !antes.dados.jogos.some((jogo) => ["sequencia", "pares-sombras", "ache-intruso", "palavra-figura"].includes(jogo.id))
    && (await iniciar(familia.token, `${catalogo}/sequencia/fases/1`)).status === 404);
  const labirinto = antes.dados.jogos.find((jogo) => jogo.id === "labirinto");
  // DEV-CAT-P03: 15 fases em três trilhas; a última abre já na primeira visita.
  const trilhas = labirinto?.fases.map((fase) => fase.trilha).join(",");
  conferir("Labirinto devolve 15 fases com a trilha de cada uma",
    labirinto?.fases.length === 15
    && trilhas === [...Array(5).fill("pequenos"), ...Array(5).fill("medios"), ...Array(5).fill("grandes")].join(",")
    && antes.dados.jogos.every((jogo) => jogo.fases.every((fase) => typeof fase.trilha === "string")));
  conferir("Trilha em ordem: a fase 15 não abre antes das anteriores",
    (await iniciar(familia.token, `${catalogo}/labirinto/fases/15`)).status === 409);
  const faseLabirinto = `${catalogo}/labirinto/fases/1`;
  const inicioLabirinto = await iniciar(familia.token, faseLabirinto);
  const grade = inicioLabirinto.dados.conteudo;
  conferir("Labirinto abre a fase 1 com início e chegada válidos",
    inicioLabirinto.status === 201 && grade.tipo === "labirinto"
    && grade.mapa[grade.inicio.linha][grade.inicio.coluna] === "I"
    && grade.mapa[grade.chegada.linha][grade.chegada.coluna] === "F");
  const fimLabirinto = await concluir(novaChave(), labirinto.versao, familia.token, faseLabirinto);
  conferir("Labirinto conclui uma única fase em registro próprio",
    fimLabirinto.status === 201 && fimLabirinto.dados.primeiraDescoberta
    && await prisma.progressoFaseJogo.count({ where: { pessoaId, concluidaEm: { not: null } } }) === 3);
  const depois = await lerCatalogo();
  const recente = depois.dados.destaques[0];
  conferir("Último jogo aberto ganha destaque estável com acesso a todos",
    recente === "labirinto" && depois.dados.jogos.length === 16
    && JSON.stringify(depois.dados.destaques) === JSON.stringify((await lerCatalogo()).dados.destaques));

  const forme = antes.dados.jogos.find((jogo) => jogo.id === "forme-palavra");
  const inicioForme = await iniciar(familia.token, `${catalogo}/forme-palavra/fases/1`);
  const letras = inicioForme.dados.conteudo;
  conferir("Forme a palavra abre letras embaralhadas da palavra",
    forme?.fases.length === 15 && inicioForme.status === 201 && letras.tipo === "ordenacao"
    && letras.cenas.length === 3 && letras.cenas.every((peca) => peca.nome === peca.simbolo));
  const fimForme = await concluir(novaChave(), forme.versao, familia.token, `${catalogo}/forme-palavra/fases/1`);
  conferir("Forme a palavra conclui em progresso próprio", fimForme.status === 201 && fimForme.dados.primeiraDescoberta);

  const menor = antes.dados.jogos.find((jogo) => jogo.id === "menor-maior");
  const inicioMenor = await iniciar(familia.token, `${catalogo}/menor-maior/fases/1`);
  const numeros = inicioMenor.dados.conteudo;
  const ordem = numeros.ordemCorreta.map((id) => Number(numeros.cenas.find((c) => c.id === id).simbolo));
  conferir("Do menor ao maior abre números com ordem crescente",
    menor?.fases.length === 15 && menor.categoria === "numeros" && inicioMenor.status === 201
    && numeros.cenas.length === 3 && ordem.every((v, i) => i === 0 || v > ordem[i - 1]));
  const fimMenor = await concluir(novaChave(), menor.versao, familia.token, `${catalogo}/menor-maior/fases/1`);
  conferir("Do menor ao maior conclui com descoberta", fimMenor.status === 201 && fimMenor.dados.primeiraDescoberta);

  const jardim = antes.dados.jogos.find((jogo) => jogo.id === "entrega-jardim");
  const inicioJardim = await iniciar(familia.token, `${catalogo}/entrega-jardim/fases/1`);
  const gradeJardim = inicioJardim.dados.conteudo;
  conferir("Entrega no jardim abre com pontos de passagem",
    jardim?.fases.length === 15 && inicioJardim.status === 201 && gradeJardim.tipo === "labirinto"
    && Array.isArray(gradeJardim.pontos) && gradeJardim.pontos.length === 1
    && gradeJardim.mapa.join("").includes("P"));
  const fimJardim = await concluir(novaChave(), jardim.versao, familia.token, `${catalogo}/entrega-jardim/fases/1`);
  conferir("Entrega no jardim conclui com descoberta",
    fimJardim.status === 201 && fimJardim.dados.primeiraDescoberta);

  const historias = antes.dados.jogos.find((jogo) => jogo.id === "historias-cenas");
  const inicioHistorias = await iniciar(familia.token, `${catalogo}/historias-cenas/fases/1`);
  const cenas = inicioHistorias.dados.conteudo;
  conferir("Histórias em cenas abre ordenação embaralhada",
    historias?.fases.length === 15 && inicioHistorias.status === 201 && cenas.tipo === "ordenacao"
    && cenas.cenas.length === 2 && cenas.ordemCorreta.length === 2
    && !cenas.cenas.every((cena, indice) => cena.id === cenas.ordemCorreta[indice]));
  const fimHistorias = await concluir(novaChave(), historias.versao, familia.token, `${catalogo}/historias-cenas/fases/1`);
  conferir("Histórias em cenas conclui com descoberta",
    fimHistorias.status === 201 && fimHistorias.dados.primeiraDescoberta);

  // DEV-CAT-M1-CONTEUDO, ticket 04: escolha sem rótulo que entregue.
  const abrirFase1 = async (id) => {
    const jogo = antes.dados.jogos.find((item) => item.id === id);
    const inicio = await iniciar(familia.token, `${catalogo}/${id}/fases/1`);
    return { jogo, inicio, conteudo: inicio.dados.conteudo };
  };
  const concluirFase1 = async ({ jogo }) => concluir(novaChave(), jogo.versao, familia.token, `${catalogo}/${jogo.id}/fases/1`);
  const letra = await abrirFase1("letra-inicial");
  conferir("Letra inicial abre escolha com nomes ocultos, letra do cartaz e dica",
    letra.jogo?.fases.length === 15 && letra.jogo.categoria === "linguagem"
      && letra.inicio.status === 201 && letra.conteudo.tipo === "escolha" && letra.conteudo.ocultarNomes === true
      && typeof letra.conteudo.dica === "string" && /^\p{Lu}{1,3}$/u.test(letra.conteudo.inicio ?? "")
      && letra.conteudo.opcoes.some((opcao) => opcao.id === letra.conteudo.resposta));
  // V2-PALCO 05A (CAT-01 A) e 05B (Robô com setas): títulos arquivados saem do catálogo e não abrem novas partidas.
  const arquivados = ["adivinha-pista", "caminho-cores", "conte-toque", "qual-tem-mais", "separar-lixo",
    "animais-habitat", "encontre-diferencas", "ache-escondido", "robo-setas"];
  const iniciosArquivados = await Promise.all(arquivados.map((id) => iniciar(familia.token, `${catalogo}/${id}/fases/1`)));
  conferir("Títulos arquivados ficam fora do catálogo e recusam nova partida por acesso direto",
    arquivados.every((id) => !antes.dados.jogos.some((item) => item.id === id))
    && iniciosArquivados.every((inicio) => inicio.status === 404));
  // Conclusões anteriores à retirada (fixture): o registro continua; a retomada não oferece o título.
  const editoriaisArquivados = await prisma.jogoDigital.findMany({
    where: { id: { in: arquivados } }, select: { id: true, nome: true, categoria: true, versao: true },
  });
  const quandoArquivado = new Date();
  for (const jogo of editoriaisArquivados) {
    await prisma.progressoFaseJogo.create({
      data: {
        familiaId: familia.familiaId, pessoaId, jogoId: jogo.id, fase: 1,
        primeiraExploracaoEm: quandoArquivado, versaoPrimeiraExploracao: jogo.versao,
        ultimaAberturaEm: quandoArquivado, versaoUltimaAbertura: jogo.versao,
        concluidaEm: quandoArquivado, versaoConclusao: jogo.versao, chaveConclusao: `05a-${jogo.id}`.padEnd(32, "0"),
        nomeNaConclusao: jogo.nome, categoriaNaConclusao: jogo.categoria, melhorEstrelas: 2,
      },
    });
  }
  const aposArquivados = await lerCatalogo();
  conferir("Retomada e destaques ignoram título arquivado aberto por último",
    editoriaisArquivados.length === arquivados.length && aposArquivados.dados.jogos.length === 16
    && !aposArquivados.dados.destaques.some((id) => arquivados.includes(id))
    && (await iniciar(familia.token, `${catalogo}/adivinha-pista/fases/2`)).status === 404);
  // DEV-CAT-M1-CONTEUDO, ticket 11: o Barquinho no rio está desativado e não aparece no catálogo.
  conferir("Barquinho no rio desativado fica fora do catálogo da família",
    !antes.dados.jogos.some((item) => item.id === "barquinho-rio"));
  // V2-JOGOS-2D ticket 07: lote 2D ativo na Biblioteca da família.
  const idsLote2d = ["trilha-estrelas", "jardim-cristais", "cobrinha-no-saida", "orquestra-bosque", "feira-quintal"];
  conferir("Lote 2D ativo aparece no catálogo da família",
    idsLote2d.every((id) => antes.dados.jogos.some((item) => item.id === id)));
  // DEV-CAT-M1-CONTEUDO, ticket 09: motor tracado.
  const ligue = await abrirFase1("ligue-pontos");
  conferir("Ligue os pontos abre tracado em Coordenação, de 1 em 1, com a figura escondida no enunciado",
    ligue.jogo?.fases.length === 15 && ligue.jogo.categoria === "coordenacao" && ligue.inicio.status === 201
    && ligue.conteudo.tipo === "tracado" && ligue.conteudo.pontos.length === 5
    && ligue.conteudo.inicio === 1 && ligue.conteudo.passo === 1
    && !ligue.conteudo.enunciado.toLowerCase().includes(ligue.conteudo.nome.toLowerCase()));
  const fimNovos = await Promise.all([letra, ligue].map(concluirFase1));
  conferir("Letra inicial e Ligue os pontos concluem com descoberta",
    fimNovos.every((fim) => fim.status === 201 && fim.dados.primeiraDescoberta));

  // Fixture de uma descoberta gravada com outra versão do catálogo.
  const versaoHistorica = memoria.versao + 1;
  await prisma.progressoFaseJogo.update({
    where: { familiaId_pessoaId_jogoId_fase_nivel: linha },
    data: { versaoConclusao: versaoHistorica, nomeNaConclusao: "Memória de uma edição anterior" },
  });
  await iniciar();
  const aposMudanca = await concluir(novaChave(), memoria.versao);
  conferir("Versão diferente preserva a data e a edição da primeira descoberta",
    aposMudanca.status === 201 && !aposMudanca.dados.primeiraDescoberta
    && aposMudanca.dados.concluidaEm === dataPrimeira && aposMudanca.dados.versaoConclusao === versaoHistorica);
  const caminhoPessoa = `/pessoas/${pessoaId}`;
  const historico = (token = familia.token, filtro = "") =>
    chamar(caminhoPessoa + "/historico?dominio=desenvolvimento" + filtro, { token });
  const resumo = (token = familia.token, filtro = "") =>
    chamar(caminhoPessoa + "/resumo-desenvolvimento" + filtro, { token });
  const eventosResposta = await historico();
  const eventos = eventosResposta.dados.eventos.filter((item) => item.tipo === "conclusao_fase_jogo");
  conferir("Histórico deriva uma descoberta por fase com versão da origem", eventosResposta.status === 200
    && eventos.length === 18 && eventos.some((item) => item.origemId === "labirinto/1")
    && eventos.some((item) => item.origemId === "memoria/1"
      && item.resumo.includes("Memória de uma edição anterior") && item.detalhe.includes(String(versaoHistorica))));
  const resumoAtual = await resumo();
  conferir("Histórico e Resumo proíbem cache de dados privados",
    eventosResposta.cache === "private, no-store" && resumoAtual.cache === "private, no-store");
  const jogosResumo = resumoAtual.dados.jogos;
  conferir("Resumo deriva jogos e contagens sem misturar participações", resumoAtual.status === 200
    && jogosResumo.length === 18
    && jogosResumo.every((jogo) => jogo.totalFases === 15
      && jogo.concluidasAte === 1 && jogo.concluidasNoPeriodo === 1)
    && resumoAtual.dados.experiencias.length === 0);
  // V2-PALCO 05A: histórico e resumo dos títulos arquivados seguem acessíveis, com o nome da conclusão.
  conferir("Títulos arquivados conservam histórico e resumo",
    arquivados.every((id) => eventos.some((item) => item.origemId === `${id}/1`)
      && jogosResumo.some((jogo) => jogo.id === id && jogo.totalFases === 15)));
  const passado = "de=2000-01-01&ate=2000-01-02";
  conferir("Período anterior exclui descobertas futuras",
    (await historico(familia.token, "&" + passado)).dados.eventos.length === 0
    && (await resumo(familia.token, "?" + passado)).dados.jogos.length === 0);
  conferir("Histórico e Resumo isolam famílias", (await historico(outra.token)).status === 404
    && (await resumo(outra.token)).status === 404);
  const previa = await chamar(caminhoPessoa + "/resumo-previa", { token: familia.token });
  conferir("Prévia conserva o recorte de exportação", previa.status === 200 && previa.dados.desenvolvimento
    && !Object.hasOwn(previa.dados.desenvolvimento, "jogos"));

  // V2-PALCO 05, fatia 1 (DIF-01 a 10, EST-01 a 05): pessoa própria, para não misturar com o progresso acima.
  const criarOutra = await chamar(`/familias/${familia.familiaId}/pessoas`, {
    metodo: "POST", token: familia.token, corpo: { nome: "Pessoa fictícia para tempo" },
  });
  const pessoaTempo = criarOutra.dados.id;
  const jogosTempo = `/pessoas/${pessoaTempo}/jogos`;
  const saldoTempo = async () => (await chamar(`/pessoas/${pessoaTempo}/estrelas`, { token: familia.token })).dados.saldoDisponivel;
  const saldoTempoAntes = await saldoTempo();
  const memoria1 = `${jogosTempo}/memoria/fases/1`;
  const expirar = (chave, caminho = memoria1, token = familia.token) =>
    chamar(caminho + "/expirar", { metodo: "POST", token, corpo: { chave } });
  const concluirTempo = (caminho, chave, tempoAtivoMs, usouDica = false) =>
    concluir(chave, memoria.versao, familia.token, caminho, { tempoAtivoMs, usouDica });
  const linhaTempo = (jogoId, numero) => prisma.progressoFaseJogo.findUniqueOrThrow({
    where: {
      familiaId_pessoaId_jogoId_fase_nivel: {
        familiaId: familia.familiaId, pessoaId: pessoaTempo, jogoId, fase: numero, nivel: "facil",
      },
    },
  });

  conferir("Expiração exige início persistido", (await expirar(novaChave())).status === 409);
  const inicioTempo = await iniciar(familia.token, memoria1);
  conferir("Início informa tempo-base, limite sem acréscimo e fase ainda sem avaliação", inicioTempo.status === 201
    && inicioTempo.dados.tempo?.baseSegundos === 44 && inicioTempo.dados.tempo.limiteMs === 44_000
    && inicioTempo.dados.tempo.acrescimoPercentual === 0 && inicioTempo.dados.melhorEstrelas === null);
  conferir("Fase com tempo recusa conclusão sem tempo ativo ou uso de dica",
    (await concluir(novaChave(), memoria.versao, familia.token, memoria1, {})).status === 400
    && (await concluir(novaChave(), memoria.versao, familia.token, memoria1, { tempoAtivoMs: -1, usouDica: false })).status === 400
    && (await concluir(novaChave(), memoria.versao, familia.token, memoria1, { tempoAtivoMs: 1_000, usouDica: "nao" })).status === 400);
  conferir("Expiração recusa chave inválida", (await expirar("invalida")).status === 400);

  const chaveExpirada = novaChave();
  const expiracoesParalelas = await Promise.all([expirar(chaveExpirada), expirar(chaveExpirada)]);
  conferir("Reenvio da mesma expiração conta uma vez, sem acréscimo na 1ª",
    expiracoesParalelas.every((r) => r.status === 201)
    && (await linhaTempo("memoria", 1)).expiracoesConsecutivas === 1
    && expiracoesParalelas[0].dados.acrescimoPercentual === 0);
  const segunda = await expirar(novaChave());
  conferir("Duas expirações somam 20% do tempo-base", segunda.dados.expiracoesConsecutivas === 2
    && segunda.dados.acrescimoPercentual === 20 && segunda.dados.limiteMs === 52_800);
  const reabertaComAcrescimo = await iniciar(familia.token, memoria1);
  conferir("Nova tentativa abre com o limite adaptado", reabertaComAcrescimo.dados.tempo.limiteMs === 52_800);
  await expirar(novaChave());
  const quarta = await expirar(novaChave());
  await expirar(novaChave());
  const sexta = await expirar(novaChave());
  await expirar(novaChave());
  const oitava = await expirar(novaChave());
  conferir("Quatro, seis e oito expirações dão 40%, 60% e no máximo 60%",
    quarta.dados.acrescimoPercentual === 40 && sexta.dados.acrescimoPercentual === 60
    && oitava.dados.acrescimoPercentual === 60 && oitava.dados.limiteMs === 70_400);

  const comAcrescimoMaximo = await iniciar(familia.token, memoria1);
  conferir("A tentativa aberta depois de oito expirações tem o limite máximo", comAcrescimoMaximo.dados.tempo.limiteMs === 70_400);
  const esgotada = await concluirTempo(memoria1, novaChave(), 70_401);
  conferir("Tempo além do limite adaptado não conclui a fase", esgotada.status === 409
    && esgotada.dados.codigo === "TEMPO_ESGOTADO" && (await linhaTempo("memoria", 1)).concluidaEm === null);
  const chaveTempoExtra = novaChave();
  const comTempoExtra = await concluirTempo(memoria1, chaveTempoExtra, 70_400);
  const aposSucesso = await linhaTempo("memoria", 1);
  conferir("Acima do tempo-base e dentro do limite adaptado: uma estrela, e a ajuda zera no sucesso",
    comTempoExtra.status === 201 && comTempoExtra.dados.primeiraDescoberta
    && comTempoExtra.dados.estrelas === 1 && comTempoExtra.dados.melhorEstrelas === 1
    && aposSucesso.expiracoesConsecutivas === 0 && aposSucesso.melhorEstrelas === 1);
  const dataTempo = comTempoExtra.dados.concluidaEm;
  const tres = await concluirTempo(memoria1, novaChave(), 22_000);
  conferir("Repetir melhor eleva a avaliação e preserva a primeira descoberta",
    tres.status === 201 && !tres.dados.primeiraDescoberta && tres.dados.estrelas === 3
    && tres.dados.melhorEstrelas === 3 && tres.dados.concluidaEm === dataTempo);
  const comDica = await concluirTempo(memoria1, novaChave(), 1_000, true);
  const reenvioPrimeira = await concluirTempo(memoria1, chaveTempoExtra, 70_400);
  conferir("Repetir pior com dica dá uma estrela e mantém a melhor; o reenvio não rebaixa",
    comDica.dados.estrelas === 1 && comDica.dados.melhorEstrelas === 3
    && reenvioPrimeira.status === 201 && reenvioPrimeira.dados.primeiraDescoberta
    && reenvioPrimeira.dados.melhorEstrelas === 3 && (await linhaTempo("memoria", 1)).melhorEstrelas === 3);

  // Confirmação tardia: a fase foi reaberta depois (limite de volta ao tempo-base) e o reenvio da
  // primeira conclusão chega com o tempo extra daquela tentativa.
  await prisma.progressoFaseJogo.update({
    where: {
      familiaId_pessoaId_jogoId_fase_nivel: {
        familiaId: familia.familiaId, pessoaId: pessoaTempo, jogoId: "memoria", fase: 1, nivel: "facil",
      },
    },
    data: { limiteTentativaMs: 44_000 },
  });
  const tardia = await concluirTempo(memoria1, chaveTempoExtra, 70_400);
  conferir("Reenvio tardio da primeira conclusão confirma mesmo com o limite já reaberto",
    tardia.status === 201 && tardia.dados.primeiraDescoberta && tardia.dados.concluidaEm === dataTempo
    && tardia.dados.melhorEstrelas === 3);

  const memoria2 = `${jogosTempo}/memoria/fases/2`;
  await iniciar(familia.token, memoria2);
  const concorrentes = await Promise.all([
    concluirTempo(memoria2, novaChave(), 42_001),
    concluirTempo(memoria2, novaChave(), 28_000),
    concluirTempo(memoria2, novaChave(), 42_000),
  ]);
  conferir("Conclusões concorrentes: limiares de 50% e 75% e a maior avaliação vence",
    concorrentes.every((r) => r.status === 201)
    && concorrentes.map((r) => r.dados.estrelas).join() === "1,3,2"
    && concorrentes.filter((r) => r.dados.primeiraDescoberta).length === 1
    && (await linhaTempo("memoria", 2)).melhorEstrelas === 3);

  // Fase concluída antes da migração: sem avaliação até a próxima conclusão.
  const antigo = new Date("2026-11-30T12:00:00.000Z");
  const jogoLigue = antes.dados.jogos.find((jogo) => jogo.id === "ligue-pontos");
  await prisma.progressoFaseJogo.create({
    data: {
      familiaId: familia.familiaId, pessoaId: pessoaTempo, jogoId: "ligue-pontos", fase: 1,
      primeiraExploracaoEm: antigo, versaoPrimeiraExploracao: jogoLigue.versao, ultimaAberturaEm: antigo, versaoUltimaAbertura: jogoLigue.versao,
      concluidaEm: antigo, versaoConclusao: jogoLigue.versao, chaveConclusao: "c".repeat(32),
      nomeNaConclusao: "Ligue os pontos", categoriaNaConclusao: jogoLigue.categoria,
    },
  });
  const catalogoTempo = (await chamar(jogosTempo, { token: familia.token })).dados.jogos;
  const ligueAntes = catalogoTempo.find((jogo) => jogo.id === "ligue-pontos").fases[0];
  conferir("Catálogo traz a melhor avaliação por fase; concluída antes da migração fica sem avaliação",
    ligueAntes.estado === "concluida" && ligueAntes.melhorEstrelas === null
    && catalogoTempo.find((jogo) => jogo.id === "memoria").fases[0].melhorEstrelas === 3);
  const ligue1 = `${jogosTempo}/ligue-pontos/fases/1`;
  const ligueAvaliada = await concluir(novaChave(), jogoLigue.versao, familia.token, ligue1, { tempoAtivoMs: 20_000, usouDica: false });
  conferir("Nova conclusão da fase antiga avalia e preserva a data original",
    ligueAvaliada.status === 201 && ligueAvaliada.dados.estrelas === 3 && !ligueAvaliada.dados.primeiraDescoberta
    && new Date(ligueAvaliada.dados.concluidaEm).getTime() === antigo.getTime());

  // PALCO 05B: Robô com setas, o último jogo sem tempo, foi arquivado; todo jogo ativo tem tempo-base.
  conferir("Todo jogo ativo tem tempo-base em todas as fases e o arquivado sem tempo não abre partida",
    await prisma.faseJogoDigital.count({ where: { jogo: { ativo: true }, tempoBaseSegundos: null } }) === 0
    && (await iniciar(familia.token, `${jogosTempo}/robo-setas/fases/1`)).status === 404);
  // Lote Labirinto (PALCO 05): 20 s + 1 s por casa livre do maior mapa, nos dois títulos.
  const temposLabirinto = await prisma.faseJogoDigital.findMany({
    where: { jogoId: { in: ["labirinto", "entrega-jardim"] } }, orderBy: [{ jogoId: "asc" }, { numero: "asc" }],
  });
  const labirintoTempo = await iniciar(familia.token, `${jogosTempo}/labirinto/fases/1`);
  conferir("Caminhos e labirintos e Entrega no jardim têm tempo-base de 31 s a 173 s e abrem a partida com tempo",
    temposLabirinto.length === 30
    && ["entrega-jardim", "labirinto"].every((id) => {
      const fases = temposLabirinto.filter((item) => item.jogoId === id);
      return fases[0].tempoBaseSegundos === 31 && fases[14].tempoBaseSegundos === 173;
    })
    && labirintoTempo.dados.tempo?.baseSegundos === 31);
  const fasesTrilha = await prisma.faseJogoDigital.findMany({ where: { jogoId: "trilha-estrelas" }, orderBy: { numero: "asc" } });
  conferir("Trilha das Estrelas tem tempo-base nas 15 fases, da 1ª à última",
    fasesTrilha.length === 15 && fasesTrilha[0].tempoBaseSegundos === 43 && fasesTrilha[14].tempoBaseSegundos === 100);
  const fasesLetra = await prisma.faseJogoDigital.findMany({ where: { jogoId: "letra-inicial" }, orderBy: { numero: "asc" } });
  conferir("Letra inicial tem tempo-base nas 15 fases, de 35 s a 65 s, e abre a partida com tempo",
    fasesLetra.length === 15 && fasesLetra[0].tempoBaseSegundos === 35 && fasesLetra[14].tempoBaseSegundos === 65
    && letra.inicio.dados.tempo?.baseSegundos === 35);
  // Lote Ordenação (PALCO 05): 20 s + 10 s por peça do maior conjunto.
  const temposOrdenacao = await prisma.faseJogoDigital.findMany({
    where: { jogoId: { in: ["historias-cenas", "forme-palavra"] } }, orderBy: [{ jogoId: "asc" }, { numero: "asc" }],
  });
  const historiasTempo = await iniciar(familia.token, `${jogosTempo}/historias-cenas/fases/1`);
  const formeTempo = await iniciar(familia.token, `${jogosTempo}/forme-palavra/fases/1`);
  conferir("Histórias em cenas e Forme a palavra têm tempo-base e abrem a partida com tempo",
    temposOrdenacao.length === 30
    && temposOrdenacao.filter((item) => item.jogoId === "historias-cenas")[0].tempoBaseSegundos === 40
    && temposOrdenacao.filter((item) => item.jogoId === "historias-cenas")[14].tempoBaseSegundos === 100
    && temposOrdenacao.filter((item) => item.jogoId === "forme-palavra")[0].tempoBaseSegundos === 50
    && temposOrdenacao.filter((item) => item.jogoId === "forme-palavra")[14].tempoBaseSegundos === 110
    && historiasTempo.dados.tempo?.baseSegundos === 40
    && formeTempo.dados.tempo?.baseSegundos === 50);
  // Dupla Do menor ao maior + Sudoku de figuras (PALCO 05): 50–120 s e 52–220 s.
  const temposDupla = await prisma.faseJogoDigital.findMany({
    where: { jogoId: { in: ["menor-maior", "sudoku-figuras"] } }, orderBy: [{ jogoId: "asc" }, { numero: "asc" }],
  });
  const temposDe = (id) => temposDupla.filter((item) => item.jogoId === id).map((item) => item.tempoBaseSegundos);
  const menorTempo = await iniciar(familia.token, `${jogosTempo}/menor-maior/fases/1`);
  const sudokuTempo = await iniciar(familia.token, `${jogosTempo}/sudoku-figuras/fases/1`);
  conferir("Do menor ao maior e Sudoku de figuras têm tempo-base e abrem a partida com tempo",
    temposDupla.length === 30
    && temposDe("menor-maior")[0] === 50 && temposDe("menor-maior")[14] === 120
    && temposDe("sudoku-figuras")[0] === 52 && temposDe("sudoku-figuras")[14] === 220
    && menorTempo.dados.tempo?.baseSegundos === 50
    && sudokuTempo.dados.tempo?.baseSegundos === 52);
  conferir("Avaliação visual não movimenta o saldo resgatável", saldoTempoAntes === await saldoTempo()
    && await prisma.movimentoEstrelas.count({ where: { pessoaId: pessoaTempo } }) === 0);

  conferir("Jogo não movimenta estrelas", antesSaldo === (await saldo()).dados.saldoDisponivel
    && await prisma.movimentoEstrelas.count({ where: { pessoaId } }) === 0);

  // Ticket 15: concluída a fase 1 da Memória, a fase 2 abre e a 3 não; com a trilha toda concluída, qualquer fase abre.
  const catalogoTrava = (await lerCatalogo()).dados.jogos.find((jogo) => jogo.id === "memoria");
  conferir("Catálogo marca só a próxima fase pendente como liberada",
    catalogoTrava.fases[0].liberada === false && catalogoTrava.fases[1].liberada === true
    && catalogoTrava.fases.slice(2).every((f) => f.liberada === false));
  conferir("Concluída a fase 1, a fase 2 abre e a fase 3 continua bloqueada",
    (await iniciar(familia.token, `${catalogo}/memoria/fases/2`)).status === 201
    && (await iniciar(familia.token, `${catalogo}/memoria/fases/3`)).status === 409);
  const momento = new Date();
  await prisma.progressoFaseJogo.createMany({
    data: Array.from({ length: 15 }, (_, i) => ({
      familiaId: familia.familiaId, pessoaId, jogoId: "menor-maior", fase: i + 1,
      primeiraExploracaoEm: momento, versaoPrimeiraExploracao: menor.versao, ultimaAberturaEm: momento,
      versaoUltimaAbertura: menor.versao, concluidaEm: momento, versaoConclusao: menor.versao,
      chaveConclusao: String(i).padStart(32, "b"), nomeNaConclusao: menor.nome, categoriaNaConclusao: menor.categoria,
    })),
    skipDuplicates: true,
  });
  await prisma.progressoFaseJogo.updateMany({
    where: { familiaId: familia.familiaId, pessoaId, jogoId: "menor-maior" },
    data: { concluidaEm: momento },
  });
  const menorCompleto = (await lerCatalogo()).dados.jogos.find((jogo) => jogo.id === "menor-maior");
  conferir("Com a trilha do Fácil concluída, qualquer fase desse nível abre e os quatro níveis seguem livres",
    menorCompleto.fasesPorNivel?.facil?.every((f) => f.liberada === true)
    && menorCompleto.niveisLiberados?.join(",") === "facil,medio,dificil,expert"
    && (await iniciar(familia.token, `${catalogo}/menor-maior/fases/9`)).status === 201
    && (await chamar(`${catalogo}/menor-maior/fases/1/iniciar?nivel=medio`, {
      metodo: "POST", token: familia.token,
    })).status === 201);

  // PIL-P03-09 (14a): quatro níveis livres desde o início; fases em ordem dentro de cada nível.
  const pessoaNivel = (await chamar(`/familias/${familia.familiaId}/pessoas`, {
    metodo: "POST", token: familia.token, corpo: { nome: "Pessoa fictícia níveis" },
  })).dados.id;
  const jogosNivel = `/pessoas/${pessoaNivel}/jogos`;
  const cobrinha = `${jogosNivel}/cobrinha-no-saida`;
  const catalogoNivel = async () => {
    const resposta = await chamar(jogosNivel, { token: familia.token });
    assert.equal(resposta.status, 200, "catálogo de níveis");
    return resposta.dados.jogos;
  };
  const jogosAntes = await catalogoNivel();
  const cobrinhaAntes = jogosAntes.find((jogo) => jogo.id === "cobrinha-no-saida");
  conferir("Ativos expõem os quatro níveis no catálogo",
    jogosAntes.length >= 14
    && jogosAntes.every((jogo) =>
      Array.isArray(jogo.niveisComConteudo)
      && jogo.niveisComConteudo.join(",") === "facil,medio,dificil,expert"));
  conferir("Usuário novo: os quatro níveis liberados em todos os ativos, continuar no Fácil",
    jogosAntes.every((jogo) => jogo.niveisLiberados?.join(",") === "facil,medio,dificil,expert")
    && cobrinhaAntes?.nivelContinuar === "facil");
  const iniciarNivel = (fase, nivel, token = familia.token) =>
    chamar(`${cobrinha}/fases/${fase}/iniciar?nivel=${nivel}`, { metodo: "POST", token });
  const inicios = {};
  for (const nivel of ["facil", "medio", "dificil", "expert"]) inicios[nivel] = await iniciarNivel(1, nivel);
  conferir("Usuário novo inicia a fase 1 dos quatro níveis, cada um com conteúdo próprio",
    Object.entries(inicios).every(([nivel, r]) => r.status === 201 && r.dados.nivel === nivel && r.dados.conteudo?.tipo === "cobrinha"));
  conferir("Fase 2 de qualquer nível segue bloqueada pela própria trilha, também pela API",
    (await iniciarNivel(2, "medio")).status === 409 && (await iniciarNivel(2, "expert")).status === 409);
  conferir("Nível inválido é rejeitado", (await iniciarNivel(1, "lenda")).status === 400);
  conferir("Outra família não abre nível desta pessoa", (await iniciarNivel(1, "expert", outra.token)).status === 404);
  const agoraNivel = new Date();
  const gravarNivel = async (nivel, prefixo) => {
    await prisma.progressoFaseJogo.createMany({
      data: Array.from({ length: 15 }, (_, i) => ({
        familiaId: familia.familiaId, pessoaId: pessoaNivel, jogoId: "cobrinha-no-saida",
        fase: i + 1, nivel,
        primeiraExploracaoEm: agoraNivel, versaoPrimeiraExploracao: 1,
        ultimaAberturaEm: agoraNivel, versaoUltimaAbertura: 1,
        concluidaEm: agoraNivel, versaoConclusao: 1, chaveConclusao: `${prefixo}${i + 1}`.padEnd(32, "0"),
        nomeNaConclusao: "Cobrinha · Nó de Saída", categoriaNaConclusao: "raciocinio",
      })),
      skipDuplicates: true,
    });
    await prisma.progressoFaseJogo.updateMany({
      where: { familiaId: familia.familiaId, pessoaId: pessoaNivel, jogoId: "cobrinha-no-saida", nivel },
      data: { concluidaEm: agoraNivel, versaoConclusao: 1 },
    });
  };
  await gravarNivel("facil", "n");
  conferir("Concluir o Fácil inteiro não libera a fase 2 do Expert",
    (await iniciarNivel(2, "expert")).status === 409);
  const versaoCobrinha = cobrinhaAntes.versao;
  const aberturaExpert = await iniciarNivel(1, "expert");
  const chaveExpert = novaChave();
  const tentativaExpert = { tempoAtivoMs: 1_000, usouDica: false, nivel: "expert" };
  const fimExpert = await concluir(chaveExpert, versaoCobrinha, familia.token, `${cobrinha}/fases/1`, tentativaExpert);
  conferir("Concluir a fase 1 do Expert: sem convite de próximo nível e níveis seguem livres",
    aberturaExpert.status === 201 && fimExpert.status === 201
    && fimExpert.dados.proximoNivel === null
    && fimExpert.dados.niveisLiberados?.join(",") === "facil,medio,dificil,expert");
  const reenvioExpert = await concluir(chaveExpert, versaoCobrinha, familia.token, `${cobrinha}/fases/1`, tentativaExpert);
  conferir("Reenvio da mesma conclusão é idempotente",
    reenvioExpert.status === 201 && reenvioExpert.dados.primeiraDescoberta === true
    && await prisma.progressoFaseJogo.count({
      where: { familiaId: familia.familiaId, pessoaId: pessoaNivel, jogoId: "cobrinha-no-saida", nivel: "expert", concluidaEm: { not: null } },
    }) === 1);
  conferir("Fase 2 do Expert liberada após a fase 1 do próprio nível",
    (await iniciarNivel(2, "expert")).status === 201);
  const aposExpert = (await catalogoNivel()).find((jogo) => jogo.id === "cobrinha-no-saida");
  conferir("Continuar retoma o nível aberto por último, com progresso independente por nível",
    aposExpert?.nivelContinuar === "expert"
    && aposExpert.fasesPorNivel?.facil?.every((f) => f.estado === "concluida")
    && aposExpert.fasesPorNivel?.expert?.[0]?.estado === "concluida"
    && aposExpert.fasesPorNivel?.expert?.[2]?.liberada === false
    && aposExpert.fasesPorNivel?.medio?.[1]?.liberada === false);
  const replayFacil = await iniciarNivel(15, "facil");
  const fimReplay = await concluir(novaChave(), versaoCobrinha, familia.token, `${cobrinha}/fases/15`, { tempoAtivoMs: 1_000, usouDica: false, nivel: "facil" });
  conferir("Replay da fase 15 com a trilha do Fácil completa convida ao Médio",
    replayFacil.status === 201 && fimReplay.status === 201 && fimReplay.dados.proximoNivel === "medio");
  conferir("Progresso do Fácil permanece sem duplicar ao abrir outros níveis",
    await prisma.progressoFaseJogo.count({
      where: {
        familiaId: familia.familiaId, pessoaId: pessoaNivel, jogoId: "cobrinha-no-saida",
        nivel: "facil", concluidaEm: { not: null },
      },
    }) === 15);

  // E5-ACE-12 (ticket 12): conquista de jogo arquivado continua no Histórico e no Resumo.
  const quando = new Date();
  await prisma.progressoFaseJogo.create({
    data: {
      familiaId: familia.familiaId, pessoaId, jogoId: "pares-sombras", fase: 1,
      primeiraExploracaoEm: quando, versaoPrimeiraExploracao: 1, ultimaAberturaEm: quando, versaoUltimaAbertura: 1,
      concluidaEm: quando, versaoConclusao: 1, chaveConclusao: "a".repeat(32),
      nomeNaConclusao: "Pares de sombras", categoriaNaConclusao: "memoria_atencao",
    },
  });
  const historicoArquivado = await historico();
  const resumoArquivado = await resumo();
  conferir("Conquista de jogo arquivado continua no Histórico e no Resumo",
    historicoArquivado.dados.eventos.some((e) => e.origemId === "pares-sombras/1" && e.resumo.includes("Pares de sombras"))
    && resumoArquivado.dados.jogos.some((jogo) => jogo.id === "pares-sombras" && jogo.concluidasAte === 1));

  const revogacao = await chamar(`/familias/${familia.familiaId}/autorizacoes/${acesso}`, {
    metodo: "DELETE", token: familia.token,
  });
  assert.equal(revogacao.status, 200);
  const renovada = await entrar(familia);
  // 1A: admin continua com Desenvolvimento após revogar a concessão explícita.
  conferir(
    "Admin mantém catálogo após revogar concessão explícita (1A)",
    (await lerCatalogo(renovada.token)).status === 200,
  );
  const visaoAdmin = await historico(renovada.token);
  conferir(
    "Admin mantém domínio Desenvolvimento no Histórico após revogar concessão",
    visaoAdmin.status === 200 && Boolean(visaoAdmin.dados.dominios.desenvolvimento),
  );
  conferir("Revogação preserva o registro confirmado", await prisma.progressoFaseJogo.count({ where: { ...linha, concluidaEm: { not: null } } }) === 1);

  console.log(`smoke-e5: ${checagens} checagens OK`);
} finally {
  await prisma.$disconnect();
}
