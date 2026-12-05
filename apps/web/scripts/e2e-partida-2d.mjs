/**
 * Partida dos jogos 2D (V2-JOGOS-2D, tickets 01 e 02; J2D-03, J2D-04, RAP-ACE).
 * 1. Carga sob demanda: se o pedaço do tabuleiro não chega, a partida mostra uma mensagem curta,
 *    oferece "Tentar novamente" e mantém a saída. Liberada a rede, a nova tentativa abre o jogo.
 *    Vale para o Barquinho e para a Trilha das Estrelas.
 * 2. Trilha das Estrelas no fluxo comum: toque, pausa, dica em dois níveis, teclado, uma única
 *    conclusão e a comemoração depois da confirmação; com e sem movimento reduzido; saída no meio.
 *
 * Requer web (`next start`) e API locais com o seed: PEF_WEB_URL (padrão localhost:3000),
 * NEXT_PUBLIC_API_URL (padrão localhost:3001). Não grava no banco: o catálogo, o início e a
 * conclusão dos jogos inativos no catálogo oficial são respondidos no próprio navegador.
 *
 *   npm run e2e:partida-2d -w @pef/web
 */
import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { CATALOGO_JOGO_BARQUINHO_E5 } from "../../api/prisma/catalogo-jogos-barquinho-e5.mjs";
import { CATALOGO_JOGO_ESTRELAS_V2 } from "../../api/prisma/catalogo-jogos-estrelas-v2.mjs";

const WEB = process.env.PEF_WEB_URL ?? "http://localhost:3000";
const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";
const FAMILIA = "oliveira";
const PESSOA = "pessoa_laurinha_seed";
const [BARQUINHO] = CATALOGO_JOGO_BARQUINHO_E5;
const [ESTRELAS] = CATALOGO_JOGO_ESTRELAS_V2;
// Falhas de rede esperadas enquanto o pedaço do tabuleiro está bloqueado.
const ERROS_ESPERADOS = /ChunkLoadError|Loading chunk|Failed to fetch/i;
const CONSULTA_CATALOGO = "?categoria=coordenacao";

/** Fase no formato do catálogo da API, ainda não explorada. */
function faseDoCatalogo(modelo, { numero, trilha, titulo, objetivo, dificuldade }) {
  return { ...modelo, numero, trilha, titulo, objetivo, dificuldade, estado: "nao_explorada" };
}

const urlPartida = (jogo) =>
  `${WEB}/f/${FAMILIA}/pessoas/${PESSOA}/desenvolvimento/biblioteca/jogos/${jogo.id}/fases/1/jogar${CONSULTA_CATALOGO}`;

/**
 * Contexto logado com o catálogo real mais os jogos inativos, o início da fase 1 com o conteúdo
 * dado e a conclusão respondida (as conclusões ficam contadas em `conclusoes`).
 */
async function abrirContexto(navegador, jogos, opcoes = {}) {
  const contexto = await navegador.newContext({ viewport: { width: 390, height: 844 }, ...opcoes });
  const login = await contexto.request.post(`${API}/sessoes`, {
    data: {
      email: process.env.PEF_ADMIN_EMAIL ?? "admin@pef.local",
      senha: process.env.PEF_ADMIN_SENHA ?? "admin-local",
      familiaSlug: FAMILIA,
    },
  });
  assert.ok(login.ok(), `login do seed falhou (HTTP ${login.status()})`);
  await contexto.route(`${API}/pessoas/${PESSOA}/jogos`, async (rota) => {
    const resposta = await rota.fetch();
    const corpo = await resposta.json();
    const modelo = corpo.jogos[0];
    for (const { jogo } of jogos) {
      corpo.jogos.push({
        ...modelo,
        id: jogo.id,
        nome: jogo.nome,
        descricao: jogo.descricao,
        categoria: jogo.categoria,
        instrucoes: jogo.instrucoes,
        tipoMecanica: jogo.tipoMecanica,
        versao: jogo.versao,
        fases: jogo.fases.map((f) => faseDoCatalogo(modelo.fases[0], f)),
      });
    }
    await rota.fulfill({ response: resposta, json: corpo });
  });
  const conclusoes = [];
  for (const { jogo, conteudo } of jogos) {
    const fase = `${API}/pessoas/${PESSOA}/jogos/${jogo.id}/fases/1`;
    await contexto.route(`${fase}/iniciar`, (rota) =>
      rota.fulfill({ status: 201, json: { versao: jogo.versao, tipoMecanica: jogo.tipoMecanica, conteudo } }),
    );
    await contexto.route(`${fase}/concluir`, (rota) => {
      conclusoes.push(JSON.parse(rota.request().postData() ?? "{}"));
      return rota.fulfill({
        status: 201,
        json: { concluidaEm: new Date().toISOString(), versaoConclusao: jogo.versao, primeiraDescoberta: conclusoes.length === 1 },
      });
    });
  }
  return { contexto, conclusoes };
}

async function novaPagina(contexto) {
  const pagina = await contexto.newPage();
  const erros = [];
  pagina.on("pageerror", (erro) => erros.push(erro.message));
  return { pagina, erros };
}

function semErrosInesperados(erros, onde) {
  assert.deepEqual(erros.filter((m) => !ERROS_ESPERADOS.test(m)), [], `${onde}: erros inesperados na página`);
}

/** J2D-04: rede caída só para o pedaço do tabuleiro (reconhecido pelo próprio texto); nova tentativa abre. */
async function provarFalhaDeCarga(navegador, { jogo, conteudo, marcaTabuleiro, marcaPedaco }) {
  const { contexto } = await abrirContexto(navegador, [{ jogo, conteudo }]);
  try {
    let bloquear = true;
    let bloqueios = 0;
    await contexto.route("**/_next/static/chunks/**/*.js", async (rota) => {
      const resposta = await rota.fetch();
      const texto = await resposta.text();
      if (bloquear && texto.includes(marcaPedaco)) {
        bloqueios += 1;
        return rota.abort("internetdisconnected");
      }
      return rota.fulfill({ response: resposta, body: texto });
    });
    const { pagina, erros } = await novaPagina(contexto);
    await pagina.goto(urlPartida(jogo));
    const falha = pagina.getByRole("alert").filter({ hasText: "Não foi possível carregar o jogo." });
    await falha.waitFor({ timeout: 30_000 });
    assert.ok(bloqueios > 0, `${jogo.id}: o pedaço do tabuleiro não passou pela rede bloqueada`);
    assert.ok(await pagina.getByRole("heading", { name: `${jogo.nome} · Fase 1` }).isVisible(), `${jogo.id}: a partida some na falha`);
    const saida = pagina.getByRole("link", { name: "Sair do jogo" }).first();
    assert.ok(await saida.isVisible(), `${jogo.id}: saída indisponível na falha`);
    assert.ok((await saida.getAttribute("href"))?.endsWith(CONSULTA_CATALOGO), `${jogo.id}: a saída perde os filtros do catálogo`);
    console.log(`ok — ${jogo.id}: falha de carga com mensagem curta, título e saída com os filtros`);

    bloquear = false;
    await falha.getByRole("button", { name: "Tentar novamente" }).click();
    await pagina.getByText(marcaTabuleiro).waitFor({ timeout: 30_000 });
    assert.equal(await falha.count(), 0, `${jogo.id}: a mensagem de falha continua depois de carregar`);
    semErrosInesperados(erros, jogo.id);
    console.log(`ok — ${jogo.id}: nova tentativa carrega o tabuleiro`);
  } finally {
    // Pedaços ainda em curso não devem falhar depois do fim do teste.
    await contexto.unrouteAll({ behavior: "ignoreErrors" });
    await contexto.close();
  }
}

// Trilha das Estrelas com as cinco estrelas em fila à direita da raposa (sem pedras fixas, para
// o teclado bastar) e a pedra móvel abaixo da fila.
const FILA = {
  tipo: "estrelas",
  raposa: [0.1, 0.5],
  estrelas: [[0.25, 0.5], [0.4, 0.5], [0.55, 0.5], [0.7, 0.5], [0.85, 0.5]],
  pedras: [],
  pedraMovel: { centro: 0.5, y: 0.85, alcance: 0.2, raio: 0.045, velocidade: 1.2 },
};
const MARCA_ESTRELAS = "Guie a raposa e recolha as cinco estrelas.";

async function contagem(pagina) {
  const texto = await pagina.getByText(/^Estrelas: \d de 5\./).textContent();
  return Number(texto.match(/Estrelas: (\d)/)[1]);
}

async function esperarContagem(pagina, valor) {
  await pagina.getByText(new RegExp(`^Estrelas: ${valor} de 5\\.`)).waitFor({ timeout: 15_000 });
}

/** Toque na área jogável em coordenadas normalizadas (a faixa de céu fica acima, como na cena). */
async function tocarNaArea(pagina, [x, y]) {
  const cena = pagina.locator("canvas").first();
  const caixa = await cena.boundingBox();
  const faixaCeu = 44 / 344;
  await pagina.mouse.click(caixa.x + x * caixa.width, caixa.y + (faixaCeu + y * (1 - faixaCeu)) * caixa.height);
}

async function jogarEstrelas(navegador, { movimentoReduzido }) {
  const modo = movimentoReduzido ? "movimento reduzido" : "movimento normal";
  const { contexto, conclusoes } = await abrirContexto(navegador, [{ jogo: ESTRELAS, conteudo: FILA }], {
    reducedMotion: movimentoReduzido ? "reduce" : "no-preference",
  });
  try {
    const { pagina, erros } = await novaPagina(contexto);
    await pagina.goto(urlPartida(ESTRELAS));
    await pagina.getByText(MARCA_ESTRELAS).waitFor({ timeout: 30_000 });
    await pagina.locator("canvas").first().waitFor({ timeout: 30_000 });
    // Começa em repouso: nada anda antes da ação da criança.
    assert.ok(await pagina.getByRole("button", { name: "Começar", exact: true }).isVisible(), `${modo}: sem Começar na abertura`);
    assert.equal(await contagem(pagina), 0);

    // Toque no chão: a raposa vai até a primeira estrela e ela conta uma vez.
    await tocarNaArea(pagina, FILA.estrelas[0]);
    await esperarContagem(pagina, 1);
    console.log(`ok — ${modo}: toque leva a raposa até a estrela`);

    // Pausar congela; Continuar retoma (ação da criança).
    await tocarNaArea(pagina, [0.4, 0.2]);
    await pagina.getByRole("button", { name: "Pausar" }).click();
    await pagina.getByText("Pausado").waitFor();
    const pausada = await pagina.getByText(/^Estrelas: /).textContent();
    await pagina.waitForTimeout(700);
    assert.equal(await pagina.getByText(/^Estrelas: /).textContent(), pausada, `${modo}: a pausa não congelou a cena`);
    await pagina.getByRole("button", { name: "Continuar" }).click();
    assert.equal(await pagina.getByText("Pausado").count(), 0);
    console.log(`ok — ${modo}: pausa e retomada`);

    // Dica em dois níveis: orientação primeiro, depois a estrela indicada.
    const dica = pagina.getByRole("button", { name: "Dica" }).first();
    await dica.click();
    const modal = pagina.getByRole("dialog");
    await modal.waitFor();
    assert.match(await modal.textContent(), /contorne|caminho/i, `${modo}: dica 1 sem orientação`);
    await pagina.keyboard.press("Escape");
    await modal.waitFor({ state: "hidden" });
    await dica.click();
    await modal.waitFor();
    assert.match(await modal.textContent(), /Vá até a estrela/, `${modo}: dica 2 não indica a estrela`);
    await pagina.keyboard.press("Escape");
    await modal.waitFor({ state: "hidden" });
    console.log(`ok — ${modo}: dica em dois níveis`);

    // Teclado com foco no jogo: segurar a seta para baixo e depois para a direita recolhe o resto.
    const grupo = pagina.getByRole("group", { name: /Trilha das Estrelas/ });
    await grupo.focus();
    await pagina.keyboard.down("ArrowDown");
    await pagina.waitForTimeout(800);
    await pagina.keyboard.up("ArrowDown");
    await pagina.keyboard.down("ArrowRight");
    const comemoracao = pagina.getByRole("dialog", { name: "Muito bem!" });
    await comemoracao.waitFor({ timeout: 20_000 });
    await pagina.keyboard.up("ArrowRight");
    await pagina.waitForTimeout(500);
    assert.equal(conclusoes.length, 1, `${modo}: a vitória precisa de uma única conclusão (houve ${conclusoes.length})`);
    assert.equal(conclusoes[0].versao, ESTRELAS.versao, `${modo}: a conclusão leva a versão da fase`);
    semErrosInesperados(erros, modo);
    console.log(`ok — ${modo}: teclado recolhe as estrelas; uma conclusão e a comemoração após a confirmação`);
  } finally {
    await contexto.close();
  }
}

/** Sair durante a partida volta ao catálogo com os filtros e não registra conclusão. */
async function sairNoMeio(navegador) {
  const { contexto, conclusoes } = await abrirContexto(navegador, [{ jogo: ESTRELAS, conteudo: FILA }]);
  try {
    const { pagina, erros } = await novaPagina(contexto);
    await pagina.goto(urlPartida(ESTRELAS));
    await pagina.getByText(MARCA_ESTRELAS).waitFor({ timeout: 30_000 });
    await pagina.locator("canvas").first().waitFor({ timeout: 30_000 });
    // Começar pelo botão sobre a cena (não pode ficar coberto pelo canvas).
    await pagina.getByRole("button", { name: "Começar", exact: true }).click({ timeout: 5_000 });
    assert.ok(await pagina.getByRole("button", { name: "Pausar" }).isEnabled(), "Começar não iniciou a partida");
    await tocarNaArea(pagina, [0.9, 0.2]);
    await pagina.waitForTimeout(300);
    await pagina.getByRole("link", { name: "Sair do jogo" }).first().click();
    await pagina.waitForURL((url) => url.pathname.endsWith("/biblioteca/jogos") && url.search === CONSULTA_CATALOGO, { timeout: 15_000 });
    await pagina.waitForTimeout(500);
    assert.equal(conclusoes.length, 0, "sair no meio não conclui a fase");
    semErrosInesperados(erros, "saída");
    console.log("ok — Começar sobre a cena; saída durante a partida volta ao catálogo com os filtros, sem conclusão");
  } finally {
    await contexto.close();
  }
}

const navegador = await chromium.launch();
try {
  const [fase1Barquinho] = BARQUINHO.fases;
  await provarFalhaDeCarga(navegador, {
    jogo: BARQUINHO,
    conteudo: { tipo: "barquinho", correnteza: fase1Barquinho.configuracao.correnteza, rio: fase1Barquinho.configuracao.rios[0] },
    marcaTabuleiro: "Leve o barquinho até a margem",
    // No JS minificado o acento vem escapado: o pedaço é reconhecido pelo trecho sem acento.
    marcaPedaco: "Leve o barquinho",
  });
  await provarFalhaDeCarga(navegador, {
    jogo: ESTRELAS,
    conteudo: { tipo: "estrelas", ...ESTRELAS.fases[0].configuracao.cenarios[0] },
    marcaTabuleiro: MARCA_ESTRELAS,
    marcaPedaco: "Guie a raposa e recolha",
  });
  await jogarEstrelas(navegador, { movimentoReduzido: false });
  await jogarEstrelas(navegador, { movimentoReduzido: true });
  await sairNoMeio(navegador);
  console.log("e2e-partida-2d: 5/5");
} finally {
  await navegador.close();
}
