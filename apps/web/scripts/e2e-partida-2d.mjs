/**
 * Partida dos jogos 2D (V2-JOGOS-2D, tickets 01 e 02; J2D-03, J2D-04, RAP-ACE) e palco da partida
 * (V2-PALCO, ticket 01; PAL-ACE-01 e PAL-ACE-02).
 * 1. Carga sob demanda: se o pedaço do tabuleiro não chega, a partida mostra uma mensagem curta,
 *    oferece "Tentar novamente" e mantém a saída. Liberada a rede, a nova tentativa abre o jogo.
 *    Vale para o Barquinho e para a Trilha das Estrelas.
 * 2. Trilha das Estrelas no fluxo comum: toque, pausa, dica em dois níveis, teclado, uma única
 *    conclusão e a comemoração depois da confirmação; com e sem movimento reduzido; saída no meio.
 * 3. Palco: em seis telas (retrato, tablet, computador e paisagem baixa) a partida ocupa a altura
 *    dinâmica inteira, sem rolagem da página nem cabeçalho do app, com a cena e os controles do HUD
 *    visíveis; sem realce de toque; no Ligue os pontos, do `pointerdown` ao ponto ligado no máximo
 *    um quadro; a comemoração abre dentro da tela.
 * 4. Campo em pé e palco Pixi da Trilha (V2-PALCO, ticket 02; PAL-05, PAL-11, PAL-ACE-02 e 10): no
 *    celular em pé o campo vira 3:4 e ocupa pelo menos 60% da altura; o toque acha a estrela no
 *    campo trocado; o canvas cobre o palco e acompanha a rotação; do `pointerdown` ao destino
 *    desenhado, no máximo um quadro.
 * 5. Imersão (V2-PALCO, ticket 01B; PAL-IM-ACE-01 a 04): a cena cobre a tela atrás do HUD, sem
 *    faixas; nenhum controle do HUD cobre o campo; Trilha e Ligue os pontos têm tema próprio; a
 *    dica do Ligue os pontos é um balão do tema que abre e fecha pelo teclado sem perder a partida.
 *    Com PEF_CAPTURAS_DIR, guarda capturas de cada tela (pasta local, fora do Git).
 * 6. Trilha viva (V2-PALCO, ticket 04; PAL-ACE-04, 05 e 08): na fase 13, sem tocar, pelo menos três
 *    elementos se movem (raposa, estrelas, céu ou cenário); com movimento reduzido, nenhum. Abertura
 *    medida em celular simulado (rede de 10 Mbps e CPU 4× mais lenta): bytes transferidos e tempo até
 *    o controle, com cache frio e com cache quente (service worker do PAL-12), contra os tetos do
 *    PAL-10; quadros da cena por 10 s informados como referência (sem GPU, não valem pelo aparelho).
 *
 * Requer web (`next start`) e API locais com o seed: PEF_WEB_URL (padrão localhost:3000),
 * NEXT_PUBLIC_API_URL (padrão localhost:3001). Não grava no banco: o catálogo, o início e a
 * conclusão dos jogos inativos no catálogo oficial são respondidos no próprio navegador.
 *
 *   npm run e2e:partida-2d -w @pef/web
 */
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { CATALOGO_JOGO_BARQUINHO_E5 } from "../../api/prisma/catalogo-jogos-barquinho-e5.mjs";
import { CATALOGO_JOGO_ESTRELAS_V2 } from "../../api/prisma/catalogo-jogos-estrelas-v2.mjs";
import {
  CATALOGO_JOGO_COBRINHA_V2,
  COBRINHA_REFERENCIA_SEIS,
} from "../../api/prisma/catalogo-jogos-cobrinha-v2.mjs";
import { CATALOGO_JOGO_ORQUESTRA_V2 } from "../../api/prisma/catalogo-jogos-orquestra-v2.mjs";
import { CATALOGO_JOGO_FEIRA_V2 } from "../../api/prisma/catalogo-jogos-feira-v2.mjs";
import { CATALOGO_JOGO_CANAIS_V2 } from "../../api/prisma/catalogo-jogos-canais-v2.mjs";
import { CATALOGO_JOGO_QUEBRA_CABECA_V2 } from "../../api/prisma/catalogo-jogos-quebra-cabeca-v2.mjs";
import { PROTOTIPO_QUEBRA_CABECA } from "../../api/prisma/catalogo-jogos-quebra-cabeca-referencia.mjs";
import { readFileSync } from "node:fs";
import ts from "typescript";
import { CATALOGO_JOGO_CRISTAIS_V2 } from "../../api/prisma/catalogo-jogos-cristais-v2.mjs";
import { CATALOGO_JOGOS_TRACADO_E5 } from "../../api/prisma/catalogo-jogos-tracado-e5.mjs";
import { ORCAMENTO_PALCO, foraDoOrcamento } from "./orcamento-palco.mjs";

const WEB = process.env.PEF_WEB_URL ?? "http://localhost:3000";
const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";
const FAMILIA = "oliveira";
const PESSOA = "pessoa_laurinha_seed";
const [BARQUINHO] = CATALOGO_JOGO_BARQUINHO_E5;
const [ESTRELAS] = CATALOGO_JOGO_ESTRELAS_V2;
const [CRISTAIS] = CATALOGO_JOGO_CRISTAIS_V2;
// Ligue os pontos já está ativo no catálogo oficial: só o início e a conclusão são respondidos aqui.
const [TRACADO] = CATALOGO_JOGOS_TRACADO_E5;
// Falhas de rede esperadas enquanto o pedaço do tabuleiro está bloqueado.
const ERROS_ESPERADOS = /ChunkLoadError|Loading chunk|Failed to fetch/i;
const CONSULTA_CATALOGO = "?categoria=coordenacao";
const CAPTURAS = process.env.PEF_CAPTURAS_DIR ?? null;
if (CAPTURAS) mkdirSync(CAPTURAS, { recursive: true });

async function capturar(pagina, nome) {
  if (CAPTURAS) await pagina.screenshot({ path: join(CAPTURAS, `${nome}.png`) });
}

/** Duas caixas se cruzam (meio pixel de folga). */
function cruzam(a, b) {
  return a.x < b.x + b.width - 0.5 && b.x < a.x + a.width - 0.5 && a.y < b.y + b.height - 0.5 && b.y < a.y + a.height - 0.5;
}

/**
 * PAL-IM-ACE-01: HUD sem faixa (fundo transparente nas linhas de cima e de controles) e o cenário
 * (`alvoCenario`) cobrindo a tela inteira, também atrás do HUD.
 */
async function cenaAtrasDoHud(pagina, alvoCenario, janela, nome) {
  const medida = await pagina.evaluate((seletor) => {
    const palco = document.querySelector("[data-palco-partida]");
    const faixas = [...palco.querySelectorAll("header, header + div")].map((f) => getComputedStyle(f).backgroundColor);
    const caixa = document.querySelector(seletor)?.getBoundingClientRect();
    return { faixas, cenario: caixa && { x: caixa.x, y: caixa.y, width: caixa.width, height: caixa.height }, tema: palco.dataset.tema };
  }, alvoCenario);
  assert.ok(medida.faixas.length >= 2 && medida.faixas.every((cor) => cor === "rgba(0, 0, 0, 0)"), `${nome}: faixa opaca no HUD (${medida.faixas})`);
  const c = medida.cenario;
  assert.ok(c && c.x <= 0.5 && c.y <= 0.5 && c.x + c.width >= janela.width - 0.5 && c.y + c.height >= janela.height - 0.5, `${nome}: o cenário não cobre a tela (${JSON.stringify(c)})`);
  return medida.tema;
}

/** Caixas dos controles do HUD (links e botões nas linhas de cima e de controles). */
async function controlesDoHud(pagina) {
  return pagina.evaluate(() =>
    [...document.querySelectorAll("[data-palco-partida] header :is(a, button), [data-palco-partida] header + div :is(a, button)")].map((el) => {
      const c = el.getBoundingClientRect();
      return { nome: el.textContent.trim(), x: c.x, y: c.y, width: c.width, height: c.height, fundo: getComputedStyle(el).backgroundColor };
    }),
  );
}

/** Fase no formato do catálogo da API, ainda não explorada. */
function faseDoCatalogo(modelo, { numero, trilha, titulo, objetivo, dificuldade }) {
  return { ...modelo, numero, trilha, titulo, objetivo, dificuldade, estado: "nao_explorada" };
}

const urlPartida = (jogo) =>
  `${WEB}/f/${FAMILIA}/pessoas/${PESSOA}/desenvolvimento/biblioteca/jogos/${jogo.id}/fases/1/jogar${CONSULTA_CATALOGO}`;

/** Quadro do Ligue os pontos: sinal de mesa pronta, já que o enunciado mora em Como jogar (08fd0f8). */
const quadroTracado = (pagina) => pagina.getByRole("group", { name: /^Quadro com \d+ pontos numerados$/ });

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
    for (const { jogo, jaNoCatalogo } of jogos) {
      if (jaNoCatalogo) continue;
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
    // 08A: iniciar pode trazer ?nivel=; Playwright trata a query à parte do path.
    await contexto.route((url) => url.href.startsWith(`${fase}/iniciar`), (rota) =>
      rota.fulfill({
        status: 201,
        json: { versao: jogo.versao, tipoMecanica: jogo.tipoMecanica, nivel: "facil", conteudo },
      }),
    );
    await contexto.route((url) => url.href.startsWith(`${fase}/concluir`), (rota) => {
      conclusoes.push(JSON.parse(rota.request().postData() ?? "{}"));
      return rota.fulfill({
        status: 201,
        json: {
          concluidaEm: new Date().toISOString(),
          versaoConclusao: jogo.versao,
          primeiraDescoberta: conclusoes.length === 1,
          nivel: "facil",
          niveisLiberados: ["facil"],
          proximoNivel: null,
        },
      });
    });
  }
  return { contexto, conclusoes };
}

async function fecharContexto(contexto) {
  await contexto.unrouteAll({ behavior: "wait" });
  await contexto.close();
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
    await pagina
      .getByRole("button", { name: marcaTabuleiro })
      .or(pagina.getByText(marcaTabuleiro))
      .first()
      .waitFor({ timeout: 30_000 });
    assert.equal(await falha.count(), 0, `${jogo.id}: a mensagem de falha continua depois de carregar`);
    semErrosInesperados(erros, jogo.id);
    console.log(`ok — ${jogo.id}: nova tentativa carrega o tabuleiro`);
  } finally {
    // Pedaços ainda em curso não devem falhar depois do fim do teste.
    await fecharContexto(contexto);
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
// Pronto quando o HUD e o canvas da Trilha estão no palco (sem texto de instrução na tela).
const MARCA_ESTRELAS = "Pausar";

async function contagem(pagina) {
  const texto = await pagina.getByText(/^Estrelas: \d de 5\./).textContent();
  return Number(texto.match(/Estrelas: (\d)/)[1]);
}

async function esperarContagem(pagina, valor) {
  await pagina.getByText(new RegExp(`^Estrelas: ${valor} de 5\\.`)).waitFor({ timeout: 15_000 });
}

/**
 * Campo da Trilha na tela: o palco publica o retângulo do campo (`data-campo`, em px do palco) e o
 * formato. Em pé, x e y da fase trocam (PAL-11).
 */
async function lerCampo(pagina) {
  return pagina.locator("[data-campo]").evaluate((cena) => {
    const caixa = cena.getBoundingClientRect();
    const [x, y, largura, altura] = cena.dataset.campo.split(" ").map(Number);
    return { formato: cena.dataset.formato, x: caixa.x + x, y: caixa.y + y, largura, altura, palco: { width: caixa.width, height: caixa.height } };
  });
}

function naTelaDoCampo(campo, [x, y]) {
  const [u, v] = campo.formato === "retrato" ? [y, x] : [x, y];
  return [campo.x + u * campo.largura, campo.y + v * campo.altura];
}

/** Toque na área jogável em coordenadas normalizadas da fase. */
async function tocarNaArea(pagina, ponto) {
  await pagina.mouse.click(...naTelaDoCampo(await lerCampo(pagina), ponto));
}

async function jogarEstrelas(navegador, { movimentoReduzido }) {
  const modo = movimentoReduzido ? "movimento reduzido" : "movimento normal";
  // Deitado (computador): as setas da tela coincidem com os eixos da fase.
  const { contexto, conclusoes } = await abrirContexto(navegador, [{ jogo: ESTRELAS, conteudo: FILA }], {
    reducedMotion: movimentoReduzido ? "reduce" : "no-preference",
    viewport: { width: 1280, height: 800 },
  });
  try {
    const { pagina, erros } = await novaPagina(contexto);
    await pagina.goto(urlPartida(ESTRELAS));
    await pagina.getByRole("button", { name: MARCA_ESTRELAS }).first().waitFor({ timeout: 30_000 });
    await pagina.locator("[data-palco-pixi] canvas").first().waitFor({ timeout: 15_000 });
    await pagina.locator("canvas").first().waitFor({ timeout: 30_000 });
    // Sem botão Começar (protótipo aprovado): o primeiro gesto inicia sem texto de instrução.
    assert.equal(await pagina.getByRole("button", { name: "Começar", exact: true }).count(), 0, `${modo}: Começar ainda aparece`);
    assert.equal(await contagem(pagina), 0);

    // Toque no chão: a raposa vai até a primeira estrela e ela conta uma vez.
    await tocarNaArea(pagina, FILA.estrelas[0]);
    await esperarContagem(pagina, 1);
    console.log(`ok — ${modo}: toque leva a raposa até a estrela`);

    // Pausar congela; Continuar retoma (ação da criança).
    await tocarNaArea(pagina, [0.4, 0.2]);
    await pagina.getByRole("button", { name: "Pausar" }).click();
    // DEC-06: a pausa é um painel do mundo da Trilha com continuar, recomeçar, como jogar e sair.
    const painelPausa = pagina.getByRole("dialog", { name: "Pausa" });
    await painelPausa.waitFor();
    for (const acao of ["Continuar", "Recomeçar", "Como jogar"]) {
      assert.ok(await painelPausa.getByRole("button", { name: acao }).isVisible(), `${modo}: pausa sem ${acao}`);
    }
    assert.ok((await painelPausa.getByRole("link", { name: "Sair" }).getAttribute("href"))?.endsWith(CONSULTA_CATALOGO), `${modo}: Sair da pausa perde os filtros`);
    await painelPausa.getByRole("button", { name: "Como jogar" }).click();
    assert.match(await painelPausa.textContent(), /recolha as cinco estrelas/, `${modo}: Como jogar sem a explicação`);
    const pausada = await pagina.getByText(/^Estrelas: /).textContent();
    await pagina.waitForTimeout(700);
    assert.equal(await pagina.getByText(/^Estrelas: /).textContent(), pausada, `${modo}: a pausa não congelou a cena`);
    await painelPausa.getByRole("button", { name: "Continuar" }).click();
    await painelPausa.waitFor({ state: "hidden" });
    console.log(`ok — ${modo}: painel de pausa (continuar, recomeçar, como jogar, sair) e retomada`);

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

    // Teclado com foco no jogo: na fila, segurar a seta para a direita recolhe o resto. Sem relógio:
    // o toque leva a raposa à segunda estrela e a cena tira o destino quando ela chega (quadros
    // lentos no navegador sem tela não mudam o caminho).
    await tocarNaArea(pagina, FILA.estrelas[1]);
    await esperarContagem(pagina, 2);
    await pagina.locator("[data-campo]:not([data-destino])").waitFor({ timeout: 10_000 });
    const grupo = pagina.getByRole("group", { name: /Trilha das Estrelas/ });
    await grupo.focus();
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
    await fecharContexto(contexto);
  }
}

/** Sair durante a partida volta ao catálogo com os filtros e não registra conclusão. */
async function sairNoMeio(navegador) {
  const { contexto, conclusoes } = await abrirContexto(navegador, [{ jogo: ESTRELAS, conteudo: FILA }]);
  try {
    const { pagina, erros } = await novaPagina(contexto);
    await pagina.goto(urlPartida(ESTRELAS));
    await pagina.getByRole("button", { name: MARCA_ESTRELAS }).first().waitFor({ timeout: 30_000 });
    await pagina.locator("[data-palco-pixi] canvas").first().waitFor({ timeout: 15_000 });
    await pagina.locator("canvas").first().waitFor({ timeout: 30_000 });
    // Recomeçar pela pausa: volta ao ponto inicial (contador zerado).
    await tocarNaArea(pagina, FILA.estrelas[0]);
    await esperarContagem(pagina, 1);
    await pagina.getByRole("button", { name: "Pausar" }).click();
    await pagina.getByRole("dialog", { name: "Pausa" }).getByRole("button", { name: "Recomeçar" }).click();
    await pagina.getByRole("dialog", { name: "Pausa" }).waitFor({ state: "hidden" });
    await esperarContagem(pagina, 0);
    assert.ok(await pagina.getByRole("button", { name: "Pausar" }).first().isVisible(), "Recomeçar não voltou ao início");
    await tocarNaArea(pagina, [0.9, 0.2]);
    await pagina.waitForTimeout(300);
    // Sair também pela pausa (DEC-06), com os filtros do catálogo.
    await pagina.getByRole("button", { name: "Pausar" }).click();
    await pagina.getByRole("dialog", { name: "Pausa" }).getByRole("link", { name: "Sair" }).click();
    await pagina.waitForURL((url) => url.pathname.endsWith("/biblioteca/jogos") && url.search === CONSULTA_CATALOGO, { timeout: 15_000 });
    await pagina.waitForTimeout(500);
    assert.equal(conclusoes.length, 0, "sair no meio não conclui a fase");
    semErrosInesperados(erros, "saída");
    console.log("ok — Recomeçar pela pausa volta ao início; Sair da pausa volta ao catálogo com os filtros, sem conclusão");
  } finally {
    await fecharContexto(contexto);
  }
}

/** PAL-ACE-01: celular em pé, tablet, computador e celular deitado. */
const TELAS = [
  [320, 568],
  [390, 844],
  [412, 915],
  [768, 1024],
  [1280, 800],
  [844, 390],
];

/** Caixa inteira na janela (meio pixel de folga de arredondamento). */
function dentroDaTela(caixa, { width, height }) {
  return Boolean(caixa) && caixa.x >= -0.5 && caixa.y >= -0.5 && caixa.x + caixa.width <= width + 0.5 && caixa.y + caixa.height <= height + 0.5;
}

/** PAL-ACE-01: o palco cobre a tela, a página não rola, não há casca do app; HUD e cena visíveis. */
async function provarPalcoNaTela(navegador, [width, height]) {
  const nome = `${width}×${height}`;
  const janela = { width, height };
  const { contexto } = await abrirContexto(navegador, [{ jogo: ESTRELAS, conteudo: FILA }], { viewport: janela });
  try {
    const { pagina, erros } = await novaPagina(contexto);
    await pagina.goto(urlPartida(ESTRELAS));
    await pagina.getByRole("button", { name: MARCA_ESTRELAS }).first().waitFor({ timeout: 30_000 });
    await pagina.locator("[data-palco-pixi] canvas").first().waitFor({ timeout: 15_000 });
    await pagina.locator("canvas").first().waitFor({ timeout: 30_000 });
    const medida = await pagina.evaluate(() => {
      const palco = document.querySelector("[data-palco-partida]");
      const caixa = palco?.getBoundingClientRect();
      const raiz = document.scrollingElement;
      // Faixas e área presas à largura do palco (nada transborda para o lado).
      const transbordo = palco ? Math.max(...[...palco.children].map((filho) => filho.getBoundingClientRect().right)) - caixa.right : 0;
      return {
        palco: caixa ? { x: caixa.x, y: caixa.y, width: caixa.width, height: caixa.height } : null,
        transbordo,
        rolagem: raiz.scrollHeight - raiz.clientHeight,
        casca: document.querySelectorAll(".mantine-AppShell-header, .mantine-AppShell-navbar").length,
      };
    });
    assert.ok(medida.palco, `${nome}: sem palco`);
    assert.ok(
      Math.abs(medida.palco.width - width) <= 1 && Math.abs(medida.palco.height - height) <= 1,
      `${nome}: o palco não cobre a tela (${JSON.stringify(medida.palco)})`,
    );
    assert.ok(medida.transbordo <= 0.5, `${nome}: faixa ou área passa ${medida.transbordo} px da largura do palco`);
    assert.ok(medida.rolagem <= 0, `${nome}: a página rola ${medida.rolagem} px`);
    assert.equal(medida.casca, 0, `${nome}: cabeçalho ou menu do app na partida`);
    const alvos = {
      sair: pagina.getByRole("link", { name: "Sair do jogo" }),
      titulo: pagina.getByRole("heading", { level: 1, name: `${ESTRELAS.nome} · Fase 1` }),
      dica: pagina.getByRole("button", { name: "Dica" }),
      pausar: pagina.getByRole("button", { name: "Pausar" }),
      cena: pagina.locator("canvas"),
    };
    for (const [qual, alvo] of Object.entries(alvos)) {
      assert.equal(await alvo.count(), 1, `${nome}: ${qual} deveria aparecer uma vez`);
      const caixa = await alvo.boundingBox();
      assert.ok(dentroDaTela(caixa, janela), `${nome}: ${qual} fora da tela (${JSON.stringify(caixa)})`);
      if (qual !== "titulo" && qual !== "cena") {
        assert.ok(caixa.height >= 44 && caixa.width >= 44, `${nome}: ${qual} com alvo menor que 44 px`);
      }
    }
    // 01B: a cena cobre a tela atrás do HUD, sem faixas; nenhum controle cobre o campo.
    const tema = await cenaAtrasDoHud(pagina, "[data-campo] canvas", janela, nome);
    assert.equal(tema, "estrelas", `${nome}: a Trilha sem o tema próprio`);
    const campo = await lerCampo(pagina);
    const caixaCampo = { x: campo.x, y: campo.y, width: campo.largura, height: campo.altura };
    for (const controle of await controlesDoHud(pagina)) {
      assert.ok(!cruzam(controle, caixaCampo), `${nome}: ${controle.nome} cobre o campo (${JSON.stringify({ controle, caixaCampo })})`);
    }
    await capturar(pagina, `trilha-${width}x${height}`);
    semErrosInesperados(erros, nome);
    console.log(`ok — palco ${nome}: altura inteira, sem rolagem nem cabeçalho; cena atrás do HUD sem faixas, controles fora do campo`);
  } finally {
    await fecharContexto(contexto);
  }
}

/** Celulares em pé (PAL-ACE-10). */
const TELAS_EM_PE = [
  [320, 568],
  [390, 844],
  [412, 915],
];

/** O canvas cobre a área da cena inteira: sem barras, o cenário se estende nas sobras (PAL-05). */
async function canvasCobreOPalco(pagina, nome) {
  await pagina.waitForFunction(() => {
    const cena = document.querySelector("[data-campo]");
    const canvas = cena?.querySelector("canvas");
    if (!canvas) return false;
    const [a, b] = [cena.getBoundingClientRect(), canvas.getBoundingClientRect()];
    return Math.abs(a.width - b.width) <= 1 && Math.abs(a.height - b.height) <= 1;
  }, null, { timeout: 5_000 }).catch(() => assert.fail(`${nome}: o canvas não cobre a área da cena`));
}

/**
 * PAL-11 e PAL-ACE-10: em pé, campo 3:4 com pelo menos 60% da altura útil; tocar na estrela do campo
 * trocado a recolhe. PAL-05: o canvas cobre a cena e acompanha a rotação.
 */
async function provarCampoEmPe(navegador, [width, height]) {
  const nome = `${width}×${height}`;
  const { contexto } = await abrirContexto(navegador, [{ jogo: ESTRELAS, conteudo: FILA }], { viewport: { width, height } });
  try {
    const { pagina, erros } = await novaPagina(contexto);
    await pagina.goto(urlPartida(ESTRELAS));
    await pagina.locator("[data-campo] canvas").waitFor({ timeout: 30_000 });
    const campo = await lerCampo(pagina);
    assert.equal(campo.formato, "retrato", `${nome}: em pé, o campo deveria ficar em pé`);
    assert.ok(Math.abs(campo.altura / campo.largura - 4 / 3) < 0.01, `${nome}: o campo em pé não é 3:4`);
    assert.ok(campo.altura >= 0.6 * height, `${nome}: o campo ocupa ${Math.round((campo.altura / height) * 100)}% da altura`);
    await canvasCobreOPalco(pagina, nome);
    await tocarNaArea(pagina, FILA.estrelas[0]);
    await esperarContagem(pagina, 1);

    // Girar o aparelho: o campo deita, o canvas acompanha e o toque continua acertando.
    await pagina.setViewportSize({ width: height, height: width });
    await pagina.waitForFunction(() => document.querySelector("[data-campo]")?.dataset.formato === "paisagem", null, { timeout: 5_000 });
    await canvasCobreOPalco(pagina, `${nome} deitado`);
    await tocarNaArea(pagina, FILA.estrelas[1]);
    await esperarContagem(pagina, 2);
    semErrosInesperados(erros, nome);
    console.log(`ok — campo em pé ${nome}: 3:4 com ${Math.round((campo.altura / height) * 100)}% da altura; toque e rotação`);
  } finally {
    await fecharContexto(contexto);
  }
}

/** PAL-ACE-02 na Trilha: sem realce de toque; do pointerdown ao destino desenhado no máximo um quadro. */
async function provarToqueNaTrilha(navegador) {
  const { contexto } = await abrirContexto(navegador, [{ jogo: ESTRELAS, conteudo: FILA }], { hasTouch: true });
  try {
    const { pagina, erros } = await novaPagina(contexto);
    await pagina.goto(urlPartida(ESTRELAS));
    await pagina.locator("[data-campo] canvas").waitFor({ timeout: 30_000 });
    const realce = await pagina.evaluate(() => getComputedStyle(document.querySelector("[data-palco-partida]")).getPropertyValue("-webkit-tap-highlight-color"));
    assert.equal(realce, "rgba(0, 0, 0, 0)", "Trilha: realce de toque não está transparente");
    await pagina.evaluate(() => {
      window.__quadros = 0;
      const contar = () => {
        window.__quadros += 1;
        requestAnimationFrame(contar);
      };
      requestAnimationFrame(contar);
      window.__atraso = null;
      const cena = document.querySelector("[data-campo]");
      window.addEventListener(
        "pointerdown",
        () => {
          const inicio = window.__quadros;
          const observador = new MutationObserver(() => {
            if (!("destino" in cena.dataset)) return;
            window.__atraso = window.__quadros - inicio;
            observador.disconnect();
          });
          observador.observe(cena, { attributes: true, attributeFilter: ["data-destino"] });
        },
        { capture: true, once: true },
      );
    });
    const [x, y] = naTelaDoCampo(await lerCampo(pagina), [0.5, 0.2]);
    await pagina.mouse.move(x, y);
    await pagina.mouse.down();
    await pagina.mouse.up();
    await pagina.waitForFunction(() => window.__atraso !== null, null, { timeout: 5_000 });
    const atraso = await pagina.evaluate(() => window.__atraso);
    assert.ok(atraso <= 1, `Trilha: do toque ao destino desenhado passaram ${atraso} quadros`);

    // PAL-05: a página saindo (pagehide) pausa a partida; retomar é ação da criança.
    assert.ok(await pagina.getByRole("button", { name: "Pausar" }).isEnabled(), "Trilha: o toque não começou a partida");
    await pagina.evaluate(() => window.dispatchEvent(new PageTransitionEvent("pagehide", { persisted: true })));
    await pagina.getByRole("dialog", { name: "Pausa" }).waitFor({ timeout: 5_000 });
    assert.ok(await pagina.getByRole("button", { name: "Continuar" }).isVisible(), "Trilha: pausada sem Continuar");
    semErrosInesperados(erros, "toque na Trilha");
    console.log(`ok — Trilha: sem realce de toque; destino desenhado ${atraso} quadro(s) depois do pointerdown; pagehide pausa`);
  } finally {
    await fecharContexto(contexto);
  }
}

/** PAL-03 e PAL-ACE-02 no Ligue os pontos: sem realce de toque; o ponto liga no máximo um quadro depois do toque. */
async function provarToqueNoTracado(navegador) {
  const [fase1] = TRACADO.fases;
  const conteudo = { tipo: "tracado", ...fase1.configuracao.conjuntos[0] };
  const { contexto, conclusoes } = await abrirContexto(navegador, [{ jogo: TRACADO, conteudo, jaNoCatalogo: true }], { hasTouch: true });
  try {
    const { pagina, erros } = await novaPagina(contexto);
    await pagina.goto(urlPartida(TRACADO));
    await quadroTracado(pagina).waitFor({ timeout: 30_000 });
    const estilo = await pagina.evaluate(() => {
      const palco = getComputedStyle(document.querySelector("[data-palco-partida]"));
      const quadro = getComputedStyle(document.querySelector("svg[viewBox]"));
      return {
        realce: palco.getPropertyValue("-webkit-tap-highlight-color"),
        selecao: palco.userSelect || palco.getPropertyValue("-webkit-user-select"),
        quadro: quadro.touchAction,
      };
    });
    assert.equal(estilo.realce, "rgba(0, 0, 0, 0)", "realce de toque não está transparente");
    assert.equal(estilo.selecao, "none", "a partida ainda seleciona texto");
    assert.equal(estilo.quadro, "none", "o quadro do Ligue os pontos ainda deixa o navegador tratar o toque");

    // Conta quadros do pointerdown até o contador mostrar o primeiro ponto ligado.
    await pagina.evaluate(() => {
      window.__quadros = 0;
      const contar = () => {
        window.__quadros += 1;
        requestAnimationFrame(contar);
      };
      requestAnimationFrame(contar);
      window.__atraso = null;
      const contador = [...document.querySelectorAll("p")].find((p) => /^Ligados: 0 de/.test(p.textContent ?? ""));
      window.addEventListener(
        "pointerdown",
        () => {
          const inicio = window.__quadros;
          const observador = new MutationObserver(() => {
            if (!/^Ligados: 1 de/.test(contador.textContent ?? "")) return;
            window.__atraso = window.__quadros - inicio;
            observador.disconnect();
          });
          observador.observe(contador, { subtree: true, childList: true, characterData: true });
        },
        { capture: true, once: true },
      );
    });
    const tocarPonto = async (indice) => {
      const [x, y] = await pagina.evaluate((i) => {
        const grupos = [...document.querySelectorAll("svg[viewBox] g[role=button]")];
        const circulo = grupos.find((g) => g.getAttribute("aria-label")?.startsWith(`Ponto ${i + 1}`)).querySelector("circle:last-of-type");
        const caixa = circulo.getBoundingClientRect();
        return [caixa.x + caixa.width / 2, caixa.y + caixa.height / 2];
      }, indice);
      await pagina.mouse.move(x, y);
      await pagina.mouse.down();
      await pagina.mouse.up();
    };
    await tocarPonto(0);
    await pagina.waitForFunction(() => window.__atraso !== null, null, { timeout: 5_000 });
    const atraso = await pagina.evaluate(() => window.__atraso);
    assert.ok(atraso <= 1, `do toque ao ponto ligado passaram ${atraso} quadros`);
    console.log(`ok — Ligue os pontos: sem realce de toque; ponto ligado ${atraso} quadro(s) depois do pointerdown`);

    for (let i = 1; i < conteudo.pontos.length; i += 1) await tocarPonto(i);
    const comemoracao = pagina.getByRole("dialog", { name: "Muito bem!" });
    await comemoracao.waitFor({ timeout: 15_000 });
    assert.ok(dentroDaTela(await comemoracao.boundingBox(), { width: 390, height: 844 }), "comemoração fora da tela");
    assert.ok(await comemoracao.getByRole("link").or(comemoracao.getByRole("button")).first().isVisible(), "comemoração sem ação visível");
    assert.equal(conclusoes.length, 1, `o Ligue os pontos deveria concluir uma vez (houve ${conclusoes.length})`);
    semErrosInesperados(erros, "Ligue os pontos");
    console.log("ok — Ligue os pontos: comemoração e Continuar dentro do palco, uma conclusão");
  } finally {
    await fecharContexto(contexto);
  }
}

/** Telas da imersão no jogo DOM (PAL-IM-ACE-01 e 03): celulares em pé, deitado e computador. */
const TELAS_IMERSAO_DOM = [
  [320, 568],
  [390, 844],
  [412, 915],
  [844, 390],
  [1280, 800],
];

/**
 * PAL-IM-ACE-01 a 03 + HOM-08F-05: Ligue os pontos com clareira noturna (linguagem da Trilha),
 * sem faixas; quadro livre do HUD; chrome de madeira igual ao da Trilha.
 */
async function provarImersaoNoTracado(navegador, [width, height], fundoTrilha) {
  const nome = `Ligue os pontos ${width}×${height}`;
  const janela = { width, height };
  const [fase1] = TRACADO.fases;
  const conteudo = { tipo: "tracado", ...fase1.configuracao.conjuntos[0] };
  const { contexto } = await abrirContexto(navegador, [{ jogo: TRACADO, conteudo, jaNoCatalogo: true }], { viewport: janela });
  try {
    const { pagina, erros } = await novaPagina(contexto);
    await pagina.goto(urlPartida(TRACADO));
    await quadroTracado(pagina).waitFor({ timeout: 30_000 });
    const tema = await cenaAtrasDoHud(pagina, "[data-palco-partida] main > div", janela, nome);
    assert.equal(tema, "tracado", `${nome}: sem o tema próprio`);
    assert.ok(await pagina.evaluate(() => !document.querySelector("canvas")), `${nome}: PixiJS num jogo DOM`);
    const controles = await controlesDoHud(pagina);
    for (const controle of controles) {
      assert.ok(dentroDaTela(controle, janela) && controle.width >= 44 && controle.height >= 44, `${nome}: ${controle.nome} fora da tela ou menor que 44 px`);
    }
    const sair = controles.find((c) => c.nome === "Sair");
    // HOM-08F-05: chrome compartilhado com a Trilha (madeira), não o caderno antigo.
    assert.equal(sair.fundo, fundoTrilha, `${nome}: Sair sem o chrome de madeira da Trilha`);
    const quadro = await quadroTracado(pagina).boundingBox();
    for (const controle of controles) {
      assert.ok(!cruzam(controle, quadro), `${nome}: ${controle.nome} cobre o quadro`);
    }
    await capturar(pagina, `ligue-os-pontos-${width}x${height}`);
    semErrosInesperados(erros, nome);
    console.log(`ok — ${nome}: clareira atrás do HUD sem faixas; quadro livre; chrome Trilha`);
  } finally {
    await fecharContexto(contexto);
  }
}

/**
 * PAL-IM-ACE-04 + HOM-08F-05: dica em balão do tema noturno; Esc fecha e a partida segue.
 */
async function provarDicaTematica(navegador) {
  const [fase1] = TRACADO.fases;
  const conteudo = { tipo: "tracado", ...fase1.configuracao.conjuntos[0] };
  const { contexto } = await abrirContexto(navegador, [{ jogo: TRACADO, conteudo, jaNoCatalogo: true }]);
  try {
    const { pagina, erros } = await novaPagina(contexto);
    await pagina.goto(urlPartida(TRACADO));
    await quadroTracado(pagina).waitFor({ timeout: 30_000 });
    const dica = pagina.getByRole("button", { name: "Dica" });
    await dica.focus();
    await pagina.keyboard.press("Enter");
    const balao = pagina.getByRole("dialog", { name: TRACADO.nome });
    await balao.waitFor();
    const visual = await balao.evaluate((el) => {
      const estilo = getComputedStyle(el);
      return { fundo: estilo.backgroundColor, borda: estilo.borderTopStyle, focoDentro: el.contains(document.activeElement), noPalco: Boolean(el.closest("[data-palco-partida]")) };
    });
    assert.equal(visual.fundo, "rgb(8, 57, 56)", "dica sem a superfície noturna da Trilha");
    assert.equal(visual.borda, "solid", "dica sem a borda sólida do tema");
    assert.ok(visual.focoDentro, "foco fora da dica aberta");
    assert.ok(visual.noPalco, "dica fora do palco (sem o tema)");
    const textoBalao = await balao.textContent();
    assert.match(textoBalao, /Como jogar/);
    // 08fd0f8: o enunciado do traçado saiu do tabuleiro e mora em Como jogar.
    assert.ok(textoBalao.includes(conteudo.enunciado), "o enunciado do traçado não está em Como jogar");
    if (CAPTURAS) await pagina.waitForTimeout(300);
    await capturar(pagina, "ligue-os-pontos-dica-390x844");
    await pagina.keyboard.press("Escape");
    await balao.waitFor({ state: "hidden" });
    await pagina.waitForFunction(() => document.activeElement?.textContent?.trim() === "Dica", null, { timeout: 2_000 }).catch(() => assert.fail("o foco não voltou à Dica"));
    assert.ok(await pagina.getByText(/^Ligados: 0 de/).isVisible(), "a partida se perdeu ao fechar a dica");
    semErrosInesperados(erros, "dica temática");
    console.log("ok — Ligue os pontos: dica no tema noturno pelo teclado; Esc fecha, foco volta, partida segue");
  } finally {
    await fecharContexto(contexto);
  }
}

/** Fundo do Sair da Trilha, para provar que o Ligue os pontos não usa o mesmo controle. */
async function fundoDoSairNaTrilha(navegador) {
  const { contexto } = await abrirContexto(navegador, [{ jogo: ESTRELAS, conteudo: FILA }]);
  try {
    const { pagina } = await novaPagina(contexto);
    await pagina.goto(urlPartida(ESTRELAS));
    await pagina.locator("[data-campo] canvas").waitFor({ timeout: 30_000 });
    return await pagina.getByRole("link", { name: "Sair do jogo" }).evaluate((el) => getComputedStyle(el).backgroundColor);
  } finally {
    await fecharContexto(contexto);
  }
}

/**
 * PAL-04: no navegador comum de toque, o primeiro toque já põe a partida em tela cheia.
 * Limite: o Chromium headless concede ativação ao toque emulado já no pointerdown; o Android real
 * só no pointerup. Este passo prova o caminho com `pointer: coarse`; o primeiro gesto no aparelho é
 * conferido na homologação.
 */
async function provarTelaCheiaNoPrimeiroToque(navegador) {
  const [fase1] = TRACADO.fases;
  const conteudo = { tipo: "tracado", ...fase1.configuracao.conjuntos[0] };
  const { contexto } = await abrirContexto(navegador, [{ jogo: TRACADO, conteudo, jaNoCatalogo: true }], { isMobile: true, hasTouch: true });
  try {
    const { pagina, erros } = await novaPagina(contexto);
    await pagina.goto(urlPartida(TRACADO));
    await quadroTracado(pagina).waitFor({ timeout: 30_000 });
    assert.ok(await pagina.evaluate(() => matchMedia("(pointer: coarse)").matches), "contexto sem toque grosso");
    const caixa = await quadroTracado(pagina).boundingBox();
    await pagina.touchscreen.tap(caixa.x + caixa.width / 2, caixa.y + caixa.height / 2);
    await pagina.waitForFunction(() => document.fullscreenElement !== null, null, { timeout: 5_000 });
    semErrosInesperados(erros, "tela cheia");
    console.log("ok — toque: tela cheia já no primeiro gesto");
  } finally {
    await fecharContexto(contexto);
  }
}

// Fase 13 da Trilha (PAL-ACE-06 e 08): a mais pesada das medições pedidas.
const FASE_13 = { tipo: "estrelas", ...ESTRELAS.fases[12].configuracao.cenarios[0] };
const elementosVivos = (pagina) => pagina.evaluate(() => (document.querySelector("[data-campo]").dataset.vida ?? "").split(" ").filter(Boolean));

/** PAL-ACE-04 e 05: sem tocar, a cena vive; com movimento reduzido, fica parada e legível. */
async function provarTrilhaViva(navegador, { movimentoReduzido }) {
  const { contexto } = await abrirContexto(navegador, [{ jogo: ESTRELAS, conteudo: FASE_13 }], {
    reducedMotion: movimentoReduzido ? "reduce" : "no-preference",
  });
  try {
    const { pagina, erros } = await novaPagina(contexto);
    await pagina.goto(urlPartida(ESTRELAS));
    await pagina.locator("[data-campo] canvas").waitFor({ timeout: 30_000 });
    await pagina.getByRole("button", { name: MARCA_ESTRELAS }).first().waitFor();
    await pagina.waitForTimeout(1500);
    const vivos = await elementosVivos(pagina);
    if (movimentoReduzido) {
      assert.deepEqual(vivos, [], "movimento reduzido: elementos ainda se movem");
    } else {
      const principais = vivos.filter((e) => ["raposa", "estrelas", "vagalumes"].includes(e));
      assert.ok(principais.length >= 3 && vivos.includes("raposa"), "sem tocar, menos de três elementos se movem: " + vivos.join(", "));
    }
    await capturar(pagina, "trilha-viva" + (movimentoReduzido ? "-reduzido" : ""));
    semErrosInesperados(erros, "Trilha viva");
    const modo = movimentoReduzido ? "movimento reduzido: cena parada" : "sem tocar, se movem: " + vivos.join(", ");
    console.log("ok — Trilha viva, fase 13, " + modo);
  } finally {
    await fecharContexto(contexto);
  }
}

// PAL-10: tetos da primeira abertura (bytes transferidos) e do tempo até o controle.
// DEC-07 (06/12/2026): teto experimental de 2,5 MB transferidos na abertura fria; memória das
// texturas medida à parte (64 MB). Tetos em orcamento-palco.mjs.
const TETO_FRIO_MS = 3000;
const TETO_QUENTE_MS = 1000;
/** Quantas vezes a CPU do celular simulado é mais lenta que a desta máquina. */
const LENTIDAO_CPU = Number(process.env.PEF_LENTIDAO_CPU ?? 4);

/** Abre a fase e mede bytes do próprio site que vieram da rede e o tempo até o controle (instrução e cena). */
async function abrirMedindo(contexto) {
  const pagina = await contexto.newPage();
  const cdp = await contexto.newCDPSession(pagina);
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 40, downloadThroughput: (10e6 / 8), uploadThroughput: (5e6 / 8) });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: LENTIDAO_CPU });
  const doSite = new Map();
  let bytes = 0;
  let doCache = 0;
  cdp.on("Network.responseReceived", ({ requestId, response }) => {
    if (!response.url.startsWith(WEB)) return;
    if (response.fromServiceWorker || response.fromDiskCache) doCache += 1;
    else doSite.set(requestId, true);
  });
  cdp.on("Network.loadingFinished", ({ requestId, encodedDataLength }) => {
    if (doSite.has(requestId)) bytes += encodedDataLength;
  });
  const inicio = Date.now();
  await pagina.goto(urlPartida(ESTRELAS), { waitUntil: "commit" });
  await pagina.locator("[data-campo] canvas").waitFor({ timeout: 30_000 });
  await pagina.getByRole("button", { name: MARCA_ESTRELAS }).first().waitFor({ timeout: 30_000 });
  const ms = Date.now() - inicio;
  return { pagina, cdp, ms, bytes: () => bytes, doCache: () => doCache };
}

/** PAL-ACE-08 (cache frio e quente) e quadros de referência para o PAL-ACE-06. */
async function medirAbertura(navegador) {
  // Cache frio sem o service worker: com ele, já a primeira abertura busca a arte pelo worker, e
  // a página só vê "do worker, 0 bytes" (V2-PALCO 04B). Assim todo byte baixado conta na página.
  const semWorker = await abrirContexto(navegador, [{ jogo: ESTRELAS, conteudo: FASE_13 }], { serviceWorkers: "block" });
  const { contexto } = await abrirContexto(navegador, [{ jogo: ESTRELAS, conteudo: FASE_13 }]);
  const kb = (b) => (b / 1024).toFixed(1) + " kB";
  try {
    const frio = await abrirMedindo(semWorker.contexto);
    await frio.pagina.waitForTimeout(6000);
    const bytesFrio = frio.bytes();
    await fecharContexto(semWorker.contexto);

    // Cache quente: uma abertura para o worker guardar o palco (de novo depois de 5 s, com o
    // PixiJS e a cena), depois a abertura medida.
    const preparo = await abrirMedindo(contexto);
    await preparo.pagina.waitForFunction(() => navigator.serviceWorker?.controller != null, null, { timeout: 15_000 });
    await preparo.pagina.waitForTimeout(6000);
    await preparo.pagina.close();

    const quente = await abrirMedindo(contexto);
    // Quadros da cena viva por 10 s, com a CPU 4× mais lenta: referência, não o aparelho.
    await quente.pagina.waitForTimeout(10_000);
    const quadros = await quente.pagina.evaluate(() => JSON.parse(document.querySelector("[data-campo]").dataset.quadros ?? "{}"));
    const bytesQuente = quente.bytes();
    console.log("medida — abertura fria: " + kb(bytesFrio) + " em " + frio.ms + " ms (teto DEC-07 " + kb(ORCAMENTO_PALCO.aberturaFria) + "; tempo teto " + TETO_FRIO_MS + " ms)");
    console.log("medida — abertura quente: " + kb(bytesQuente) + " da rede, " + quente.doCache() + " arquivos do cache, em " + quente.ms + " ms (teto " + TETO_QUENTE_MS + " ms)");
    console.log("medida — quadros (referência sem GPU, CPU 4×): " + JSON.stringify(quadros));
    console.log("medida — memória decodificada das texturas: " + kb(quadros.texturas ?? Number.NaN) + " (teto " + kb(ORCAMENTO_PALCO.texturas) + ")");
    assert.deepEqual(foraDoOrcamento({ aberturaFria: bytesFrio, texturas: quadros.texturas }), [], "fora dos tetos do DEC-07");
    assert.ok(quente.doCache() > 0 && bytesQuente < bytesFrio / 4, "cache quente não serviu a arte: " + kb(bytesQuente) + " da rede");
    // PAL-ACE-08 (decisão do responsável, 2026-12-06): o tempo vale só medido no aparelho. Aqui é
    // comparado ao teto e informado, sem reprovar: nesta emulação (WebGL por software, sem GPU) a
    // própria base do ticket 04 levou 3,9 s a frio com CPU 4×.
    const veredito = (ms, teto) => (ms <= teto ? "dentro do teto" : "ACIMA do teto nesta emulação");
    console.log("medida — tempo até o controle: frio " + veredito(frio.ms, TETO_FRIO_MS) + ", quente " + veredito(quente.ms, TETO_QUENTE_MS));
    console.log("ok — abertura da Trilha: peso e texturas dentro dos tetos do DEC-07 e segunda abertura servida do cache");
  } finally {
    await fecharContexto(contexto);
  }
}

/** Tabuleiro curto do Jardim: uma troca válida basta para a meta 3 (CRI-ACE no fluxo comum). */
const CRISTAIS_CURTO = {
  tipo: "cristais",
  tamanho: 5,
  tipos: 4,
  meta: 3,
  celulas: [
    [0, 0, 1, 2, 3],
    [2, 3, 1, 0, 2],
    [1, 2, 3, 1, 0],
    [3, 0, 2, 3, 1],
    [2, 1, 0, 2, 3],
  ],
  semente: 1,
};
const MARCA_CRISTAIS = "Pausar";

/** Centro da célula em coords da página, espelhando `gradeNoPalco` + janela do HUD (03A). */
async function pontoCelulaCristais(pagina, linha, coluna, tamanho = 5) {
  const ponto = await pagina.evaluate(
    ({ linha, coluna, tamanho }) => {
      const alvo = document.querySelector("[data-tabuleiro-cristais]");
      if (!alvo) return null;
      const caixa = alvo.getBoundingClientRect();
      const janela = alvo.closest("[data-palco-partida]")?.querySelector("[data-janela-jogo]")?.getBoundingClientRect();
      const area = janela
        ? { x: janela.left - caixa.left, y: janela.top - caixa.top, largura: janela.width, altura: janela.height }
        : { x: 0, y: 0, largura: caixa.width, altura: caixa.height };
      const lado = Math.min(area.largura, area.altura) * 0.92;
      const celula = lado / tamanho;
      const ox = area.x + (area.largura - lado) / 2;
      const oy = area.y + (area.altura - lado) / 2;
      return {
        x: caixa.x + ox + (coluna + 0.5) * celula,
        y: caixa.y + oy + (linha + 0.5) * celula,
        localX: ox + (coluna + 0.5) * celula,
        localY: oy + (linha + 0.5) * celula,
      };
    },
    { linha, coluna, tamanho },
  );
  assert.ok(ponto, "área do Jardim ausente");
  return ponto;
}

/** Clique no centro da célula. */
async function clicarCelulaCristais(pagina, linha, coluna, tamanho = 5) {
  const ponto = await pontoCelulaCristais(pagina, linha, coluna, tamanho);
  await pagina.locator("[data-tabuleiro-cristais]").click({ position: { x: ponto.localX, y: ponto.localY } });
}

/** Arraste ortogonal entre duas células (Pointer Events do ticket 03A). */
async function arrastarCelulaCristais(pagina, de, para, tamanho = 5) {
  const a = await pontoCelulaCristais(pagina, de[0], de[1], tamanho);
  const b = await pontoCelulaCristais(pagina, para[0], para[1], tamanho);
  await pagina.mouse.move(a.x, a.y);
  await pagina.mouse.down();
  await pagina.mouse.move(b.x, b.y, { steps: 8 });
  await pagina.mouse.up();
}

async function jogarCristais(navegador, { movimentoReduzido }) {
  const modo = movimentoReduzido ? "movimento reduzido" : "movimento completo";
  const { contexto, conclusoes } = await abrirContexto(navegador, [{ jogo: CRISTAIS, conteudo: CRISTAIS_CURTO }], {
    reducedMotion: movimentoReduzido ? "reduce" : "no-preference",
  });
  try {
    const { pagina, erros } = await novaPagina(contexto);
    await pagina.goto(urlPartida(CRISTAIS).replace("coordenacao", "raciocinio"));
    await pagina.getByRole("button", { name: MARCA_CRISTAIS }).first().waitFor({ timeout: 30_000 });
    await pagina.locator("[data-tabuleiro-cristais] canvas").waitFor({ timeout: 15_000 });
    // Contador na placa superior (03A): coletados / meta, legível e anunciado.
    const contador = pagina.getByText("✦ 0 / 3", { exact: true });
    await contador.waitFor();
    const caixaContador = await contador.boundingBox();
    assert.ok(caixaContador && caixaContador.y < 120, `${modo}: contador fora da placa superior`);
    await pagina.getByRole("button", { name: "Pausar" }).first().waitFor();
    // Dica em dois níveis (CRI-03) no fluxo comum; Esc fecha o painel (como na Trilha).
    const dica = pagina.getByRole("button", { name: "Dica" }).first();
    await dica.click();
    const painelDica = pagina.getByRole("dialog");
    await painelDica.waitFor({ timeout: 5_000 });
    assert.match(await painelDica.textContent(), /dois cristais iguais/i, `${modo}: dica 1`);
    await pagina.keyboard.press("Escape");
    await painelDica.waitFor({ state: "hidden" });
    await dica.click();
    await painelDica.waitFor({ timeout: 5_000 });
    assert.match(await painelDica.textContent(), /destacados|Troque os dois/i, `${modo}: dica 2`);
    await pagina.keyboard.press("Escape");
    await painelDica.waitFor({ state: "hidden" });
    // Teclado move o foco (CRI-01); o anúncio fica em VisuallyHidden (attached, não visible).
    const tabuleiro = pagina.getByRole("application", { name: /Jardim dos Cristais/ });
    await tabuleiro.focus();
    await pagina.keyboard.press("ArrowDown");
    await pagina.waitForFunction(
      () => /Foco na linha 2/i.test(document.querySelector('[aria-live="polite"]')?.textContent ?? ""),
      null,
      { timeout: 5_000 },
    );
    // Um modo prova toque em dois passos; o outro prova arraste ortogonal (03A).
    if (movimentoReduzido) {
      await arrastarCelulaCristais(pagina, [2, 2], [2, 3]);
    } else {
      await clicarCelulaCristais(pagina, 2, 2);
      await clicarCelulaCristais(pagina, 2, 3);
    }
    await pagina.getByText(/Muito bem|Parabéns|De novo|Próxima/i).first().waitFor({ timeout: 15_000 });
    assert.equal(conclusoes.length, 1, `${modo}: uma única conclusão`);
    semErrosInesperados(erros, `cristais ${modo}`);
    console.log(`ok — jardim-cristais: ${modo}: HUD, dica, teclado, ${movimentoReduzido ? "arraste" : "toque"} e uma conclusão`);
  } finally {
    await fecharContexto(contexto);
  }
}

/** HOM-08F-02: alvos e solução derivados do cenário carregado (não de literais soltos). */
function analiseCobrinha(cobras) {
  const ponto = (casa) => [casa % 8, Math.floor(casa / 8)];
  const direcao = ([cabeca, pescoco]) => [
    cabeca % 8 - pescoco % 8,
    (cabeca >> 3) - (pescoco >> 3),
  ];
  function obstaculo(presentes, id) {
    const [dx, dy] = direcao(cobras[id]);
    const [coluna, linha] = ponto(cobras[id][0]);
    for (let x = coluna + dx, y = linha + dy; x >= 0 && x < 8 && y >= 0 && y < 8; x += dx, y += dy) {
      const outro = presentes.find((i) => cobras[i].includes(y * 8 + x));
      if (outro !== undefined) return outro;
    }
    return null;
  }
  const presentes = cobras.map((_, i) => i);
  const bloqueada = presentes.find((id) => obstaculo(presentes, id) !== null);
  assert.ok(bloqueada !== undefined, "cenário de referência precisa de cobra bloqueada");
  const bloqueador = obstaculo(presentes, bloqueada);
  const livre = presentes.find((id) => obstaculo(presentes, id) === null);
  assert.ok(livre !== undefined, "cenário de referência precisa de saída livre");
  // Ordem de liberação da referência COB-03 (cabeças livres em sequência).
  const solucao = [17, 34, 19, 56, 43, 15];
  for (const casa of solucao) {
    assert.ok(cobras.some((corpo) => corpo.includes(casa)), `solução: casa ${casa} no cenário`);
  }
  // PIL-P03-08: A e B livres com rotas que não se cruzam; com as duas saindo, `espera` só tem A no caminho
  // (aceita, espera A sair) e, com ela também saindo, `bloqueada` ainda tem cobra parada no caminho.
  const trajeto = (id) => {
    const [dx, dy] = direcao(cobras[id]);
    const [coluna, linha] = ponto(cobras[id][0]);
    const casas = [];
    for (let x = coluna + dx, y = linha + dy; x >= 0 && x < 8 && y >= 0 && y < 8; x += dx, y += dy) casas.push(y * 8 + x);
    return casas;
  };
  const cruza = (id, outra) => [...cobras[outra], ...trajeto(outra)].some((casa) => trajeto(id).includes(casa));
  const livres = presentes.filter((id) => obstaculo(presentes, id) === null);
  const simultanea = livres.flatMap((a) => livres.filter((b) => b !== a && !cruza(b, a)).map((b) => {
    const paradas = presentes.filter((id) => id !== a && id !== b);
    const espera = paradas.find((id) => obstaculo(paradas, id) === null && obstaculo(presentes, id) === a);
    // A que espera já está saindo quando a bloqueada é tocada: o bloqueio real vem das que ficaram paradas.
    const restantes = paradas.filter((id) => id !== espera);
    return { a, b, espera, bloqueada: restantes.find((id) => obstaculo(restantes, id) !== null) };
  })).find(({ bloqueada: x, espera: y }) => x !== undefined && y !== undefined && x !== y);
  assert.ok(simultanea, "cenário precisa de duas saídas independentes, um bloqueio real e uma espera");
  return {
    casaBloqueada: cobras[bloqueada][cobras[bloqueada].length - 1],
    casaBloqueador: cobras[bloqueador][1] ?? cobras[bloqueador][0],
    casaLivre: cobras[livre][1] ?? cobras[livre][0],
    cabecaTeclado: cobras[livre][0],
    vizinhaTeclado: cobras[livre][1],
    solucao,
    simultanea: Object.fromEntries(Object.entries(simultanea).map(([nome, id]) => [nome, cobras[id][0]])),
    ordem(restantes) {
      // Ordem que resolve o que sobrou: sempre uma cobra sem obstáculo entre as restantes.
      const ids = cobras.map((_, id) => id).filter((id) => restantes.includes(cobras[id][0]));
      const casas = [];
      while (ids.length) {
        const proxima = ids.find((id) => obstaculo(ids, id) === null);
        casas.push(cobras[proxima][0]);
        ids.splice(ids.indexOf(proxima), 1);
      }
      return casas;
    },
  };
}

async function jogarCobrinha(navegador, reduzido) {
  const [jogo] = CATALOGO_JOGO_COBRINHA_V2;
  const cobras = COBRINHA_REFERENCIA_SEIS;
  const alvos = analiseCobrinha(cobras);
  const conteudo = { tipo: "cobrinha", cobras };
  // Cobrinha já está ativa no catálogo oficial (piloto 08A); só intercepta início/conclusão.
  const { contexto, conclusoes } = await abrirContexto(navegador, [{ jogo, conteudo, jaNoCatalogo: true }], {
    reducedMotion: reduzido ? "reduce" : "no-preference", hasTouch: true,
  });
  try {
    const { pagina, erros } = await novaPagina(contexto);
    const url = urlPartida(jogo);
    const casa = (n) => pagina.locator(`[data-casa="${n}"]`);
    await pagina.goto(url);
    await pagina.locator(`[data-casa="${alvos.casaBloqueada}"]:enabled`).waitFor({ timeout: 45_000 });
    await casa(alvos.casaBloqueada).tap();
    await pagina.locator(`[data-casa="${alvos.casaBloqueada}"][data-realce="1"]`).waitFor({ timeout: 5_000 });
    await pagina.locator(`[data-casa="${alvos.casaBloqueador}"][data-realce="1"]`).waitFor({ timeout: 5_000 });
    await pagina.locator('[data-bloqueio="1"]').waitFor({ timeout: 5_000 });
    assert.match(await pagina.locator('[data-bloqueio="1"]').innerText(), /caminho/i);
    assert.ok(await casa(alvos.casaBloqueada).isEnabled());
    assert.ok(await pagina.getByText(`0 / ${cobras.length} cobras saíram`).isVisible());
    await capturar(pagina, "cobrinha-bloqueio");
    const dica = pagina.getByRole("button", { name: "Dica" }).first();
    for (const texto of [/direção da cabeça/, /passagem livre/]) {
      await dica.click();
      assert.match(await pagina.getByRole("dialog").innerText(), texto);
      await pagina.keyboard.press("Escape");
    }
    await casa(alvos.casaLivre).tap();
    await pagina.getByRole("button", { name: "Pausar" }).first().click();
    await pagina.getByRole("button", { name: "Recomeçar" }).click();
    await pagina.getByText(`0 / ${cobras.length} cobras saíram`).waitFor();
    await casa(alvos.cabecaTeclado).focus();
    await pagina.keyboard.press("ArrowDown");
    assert.equal(await pagina.locator(":focus").getAttribute("data-casa"), String(alvos.vizinhaTeclado));
    await pagina.keyboard.press("Enter");
    await casa(alvos.cabecaTeclado).waitFor({ state: "detached" });
    await pagina.getByRole("link", { name: "Sair do jogo" }).first().click();
    await pagina.waitForURL((u) => u.pathname.endsWith("/biblioteca/jogos"));
    assert.equal(conclusoes.length, 0);
    await pagina.goto(url);
    await pagina.locator(`[data-casa="${alvos.solucao[0]}"]:enabled`).waitFor({ timeout: 45_000 });
    if (reduzido) {
      for (const n of alvos.solucao) {
        await casa(n).tap();
        await casa(n).waitFor({ state: "detached" });
      }
    } else {
      // PIL-P03-08: B sai sem esperar a animação de A; toque repetido em A não conta duas vezes; a cobra
      // com cobra parada no caminho recebe o aviso; a que só tem A no caminho é aceita e espera A sair, com
      // aviso de espera que some quando ela começa a andar (Presidente, 16/12/2026).
      const { a, b, bloqueada, espera } = alvos.simultanea;
      // O aviso de espera dura só o resto da saída de A (menos de 1 s): um observador guarda cada texto exibido.
      // Também registra se A e B chegaram a sair juntas (B aceita sem esperar a animação de A).
      await pagina.evaluate(([casaA, casaB]) => {
        window.__avisosEspera = [];
        window.__abJuntas = false;
        new MutationObserver(() => {
          const aviso = document.querySelector('[data-espera="1"]');
          if (aviso && window.__avisosEspera.at(-1) !== aviso.textContent) window.__avisosEspera.push(aviso.textContent);
          const saindo = (n) => document.querySelector(`[data-casa="${n}"][data-saindo="1"]`);
          if (saindo(casaA) && saindo(casaB)) window.__abJuntas = true;
        }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["data-saindo"] });
      }, [a, b]);
      // A saída de A dura menos de 1 s e cada locator.tap() leva ~0,5 s de espera de ação: os quatro toques
      // vão direto à tela, no centro de cada casa medida antes, para caberem na saída de A.
      const centro = async (n) => {
        const caixa = await casa(n).boundingBox();
        return [caixa.x + caixa.width / 2, caixa.y + caixa.height / 2];
      };
      const [pA, pEspera, pB] = [await centro(a), await centro(espera), await centro(b)];
      const inicio = Date.now();
      for (const [x, y] of [pA, pEspera, pA, pB]) await pagina.touchscreen.tap(x, y);
      const tocouEm = Date.now() - inicio;
      await pagina.locator(`[data-casa="${b}"][data-saindo="1"]`).waitFor({ timeout: 2_000 });
      await pagina.locator(`[data-casa="${espera}"][data-saindo="1"]`).waitFor({ timeout: 2_000 });
      await pagina.locator('[data-espera="1"]').waitFor({ state: "detached", timeout: 10_000 });
      assert.ok(await pagina.evaluate(() => window.__abJuntas), `A ainda sai enquanto B já foi aceita (4 toques em ${tocouEm} ms)`);
      const avisos = await pagina.evaluate(() => window.__avisosEspera);
      assert.equal(avisos.length, 1, `um aviso de espera (4 toques em ${tocouEm} ms): ${JSON.stringify(avisos)}`);
      assert.match(avisos[0], /espera a .+ sair/i);
      await casa(bloqueada).tap();
      await pagina.locator('[data-bloqueio="1"]').waitFor({ timeout: 2_000 });
      assert.equal(await pagina.locator(`[data-casa="${bloqueada}"][data-saindo="1"]`).count(), 0, "bloqueio real não sai");
      for (const n of [a, b, espera]) await casa(n).waitFor({ state: "detached", timeout: 10_000 });
      await pagina.getByText(`3 / ${cobras.length} cobras saíram`).waitFor();
      const restantes = await pagina.locator("[data-casa]").evaluateAll((botoes) => botoes.map((botao) => Number(botao.dataset.casa)));
      for (const n of alvos.ordem(restantes)) {
        await casa(n).tap();
        await casa(n).waitFor({ state: "detached" });
      }
    }
    await pagina.getByText(/Muito bem|Parabéns|De novo|Próxima/i).first().waitFor();
    assert.equal(conclusoes.length, 1);
    semErrosInesperados(erros, "cobrinha");
    console.log(`ok — cobrinha: referência, toque, teclado, dica, reinício, ${reduzido ? "saída" : "saídas simultâneas, espera, bloqueio"} e conclusão (reduzido=${reduzido})`);
  } finally {
    await fecharContexto(contexto);
  }
}

async function jogarOrquestra(navegador, reduzido) {
  const [jogo] = CATALOGO_JOGO_ORQUESTRA_V2;
  const sequencias = jogo.fases[2].configuracao.cenarios[0];
  const conteudo = { tipo: "orquestra", sequencias };
  const { contexto, conclusoes } = await abrirContexto(navegador, [{ jogo, conteudo }], {
    reducedMotion: reduzido ? "reduce" : "no-preference",
    hasTouch: true,
  });
  try {
    const { pagina, erros } = await novaPagina(contexto);
    const url = urlPartida(jogo);
    const musico = (codigo) => pagina.locator(`[data-musico="${codigo}"]`);
    const mostrar = () => pagina.getByRole("button", { name: /Mostrar sequência|Tentar de novo|Próxima rodada|Repetir sequência/ });
    await pagina.goto(url);
    await pagina.getByText("Rodada 1 / 3").waitFor();
    await pagina.locator("[data-palco-pixi] canvas").first().waitFor({ timeout: 15_000 });
    await capturar(pagina, "orquestra-pronta");
    assert.equal(await musico("S").isDisabled(), true);
    await mostrar().click();
    assert.equal(await musico("S").isDisabled(), true, "toque durante apresentação descartado");
    await musico("S").waitFor({ state: "attached" });
    await pagina.waitForFunction(() => {
      const b = document.querySelector('[data-musico="S"]');
      return b instanceof HTMLButtonElement && !b.disabled;
    }, null, { timeout: 15_000 });
    await musico("S").tap();
    await musico("C").tap();
    await pagina.getByRole("button", { name: "Tentar de novo" }).waitFor();
    await capturar(pagina, "orquestra-erro");
    const dica = pagina.getByRole("button", { name: "Dica" }).first();
    await dica.click();
    assert.match(await pagina.getByRole("dialog").innerText(), /instrumento|nota|Mostrar sequência|Repetir/);
    await pagina.keyboard.press("Escape");
    await dica.click();
    assert.match(await pagina.getByRole("dialog").innerText(), /Este botão mostra/);
    await pagina.keyboard.press("Escape");
    await mostrar().click();
    await pagina.waitForFunction(() => {
      const b = document.querySelector('[data-musico="S"]');
      return b instanceof HTMLButtonElement && !b.disabled;
    }, null, { timeout: 15_000 });
    await musico("S").focus();
    await pagina.keyboard.press("Enter");
    await musico("O").focus();
    await pagina.keyboard.press("Enter");
    await pagina.getByRole("button", { name: "Próxima rodada" }).waitFor();
    await pagina.getByRole("button", { name: "Pausar" }).first().click();
    await pagina.getByRole("button", { name: "Recomeçar" }).click();
    await pagina.getByText("Rodada 1 / 3 · 0 /").waitFor();
    await pagina.getByRole("link", { name: "Sair do jogo" }).first().click();
    await pagina.waitForURL((u) => u.pathname.endsWith("/biblioteca/jogos"));
    assert.equal(conclusoes.length, 0);
    await pagina.goto(url);
    for (const [i, seq] of sequencias.entries()) {
      await mostrar().click();
      await pagina.waitForFunction(() => {
        const b = document.querySelector('[data-musico="S"]');
        return b instanceof HTMLButtonElement && !b.disabled;
      }, null, { timeout: 15_000 });
      for (const codigo of seq) await musico(codigo).tap();
      if (i < 2) await pagina.getByRole("button", { name: "Próxima rodada" }).waitFor();
    }
    await pagina.getByText(/Muito bem|Parabéns|De novo|Próxima/i).first().waitFor();
    assert.equal(conclusoes.length, 1);
    semErrosInesperados(erros, "orquestra");
    console.log(`ok — orquestra: referência, erro, dica, reinício, saída e conclusão (reduzido=${reduzido})`);
  } finally {
    await fecharContexto(contexto);
  }
}

async function jogarFeira(navegador, reduzido) {
  const [jogo] = CATALOGO_JOGO_FEIRA_V2;
  const pedidos = jogo.fases[2].configuracao.cenarios[0];
  const conteudo = { tipo: "feira", pedidos };
  const { contexto, conclusoes } = await abrirContexto(navegador, [{ jogo, conteudo }], {
    reducedMotion: reduzido ? "reduce" : "no-preference",
    hasTouch: true,
  });
  try {
    const { pagina, erros } = await novaPagina(contexto);
    const url = urlPartida(jogo);
    const produto = (nome) => pagina.getByRole("button", { name: `Acrescentar ${nome}` });
    const conferir = () => pagina.getByRole("button", { name: "Conferir pedido" });
    // HOM-08E-04: pedido certo avança num toque só, sem segundo Conferir.
    const pedidoCerto = async (seguinte) => {
      await pagina.getByText("Pedido certo! Novo pedido.").waitFor();
      await pagina.getByText(`Pedido ${seguinte} / 3`).waitFor();
    };
    await pagina.goto(url);
    await pagina.getByText("Pedido 1 / 3").waitFor();
    await capturar(pagina, "feira-pronta");
    // FEI-ACE: total igual com tipos errados falha (4 maçãs ≠ 3M).
    for (let i = 0; i < 4; i += 1) await produto("maçã").tap();
    await conferir().click();
    await pagina.getByText(/Retire 1 maçã/).waitFor();
    await capturar(pagina, "feira-erro");
    await pagina.getByRole("button", { name: "Retirar maçã" }).first().tap();
    await conferir().click();
    await pedidoCerto(2);
    const dica = pagina.getByRole("button", { name: "Dica" }).first();
    await dica.click();
    assert.match(await pagina.getByRole("dialog").innerText(), /Compare cada figura|pedido/);
    await pagina.keyboard.press("Escape");
    await pagina.getByRole("dialog").waitFor({ state: "hidden" });
    await pagina.getByRole("button", { name: "Pausar" }).first().click();
    await pagina.getByRole("button", { name: "Recomeçar" }).click();
    await pagina.getByText("Pedido 1 / 3").waitFor();
    await pagina.getByRole("link", { name: "Sair do jogo" }).first().click();
    await pagina.waitForURL((u) => u.pathname.endsWith("/biblioteca/jogos"));
    assert.equal(conclusoes.length, 0);
    await pagina.goto(url);
    // Três pedidos da referência: 3M / 4C / 2M+2P (toque + teclado no último).
    for (let i = 0; i < 3; i += 1) await produto("maçã").tap();
    await conferir().click();
    await pedidoCerto(2);
    for (let i = 0; i < 4; i += 1) await produto("cenoura").tap();
    await conferir().click();
    await pedidoCerto(3);
    await produto("maçã").focus();
    await pagina.keyboard.press("Enter");
    await produto("maçã").focus();
    await pagina.keyboard.press("Enter");
    await produto("pera").focus();
    await pagina.keyboard.press("Enter");
    await produto("pera").focus();
    await pagina.keyboard.press("Enter");
    await conferir().click();
    await pagina.getByText(/Muito bem|Parabéns|De novo|Próxima|Feira concluída/i).first().waitFor();
    assert.equal(conclusoes.length, 1);
    semErrosInesperados(erros, "feira");
    console.log(`ok — feira: referência, erro, dica, reinício, saída e conclusão (reduzido=${reduzido})`);
  } finally {
    await fecharContexto(contexto);
  }
}

/** Motor de Canais (o mesmo do tabuleiro), para calcular os toques que resolvem a fase. */
async function motorCanais() {
  const fonte = readFileSync(new URL("../src/componentes/desenvolvimento/jogos/canais/motor.ts", import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(fonte, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } });
  return import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);
}

/**
 * J2D-VIS-01 (correção do 13): em cada tamanho, o jardim ao luar cobre o palco; peças e nascente com
 * 44 px ou mais; reservatório, Soltar água e resultado na tela sem rolagem; em paisagem baixa os
 * controles ficam ao lado do jardim. Antes da correção o jardim tinha 300 px em qualquer tela (coluna
 * da grade do tamanho do conteúdo); a largura mínima por tamanho prova a ampliação proporcional.
 * Paisagem a partir de 667 × 375 (menor celular comum deitado); em 640 × 320 as casas ficam com 42 px.
 * Termina de volta em 320 × 640.
 */
async function verificarCenaCanais(pagina, reduzido) {
  const TAMANHOS = [
    { nome: "320", width: 320, height: 640, larguraMin: 304 },
    { nome: "390", width: 390, height: 844, larguraMin: 370 },
    { nome: "768", width: 768, height: 1024, larguraMin: 640 },
    { nome: "1280", width: 1280, height: 900, larguraMin: 640 },
    { nome: "paisagem-667", width: 667, height: 375, larguraMin: 0, lateral: true },
    { nome: "paisagem-844", width: 844, height: 390, larguraMin: 0, lateral: true },
  ];
  for (const t of TAMANHOS) {
    await pagina.setViewportSize({ width: t.width, height: t.height });
    await capturar(pagina, `canais-${t.nome}-${reduzido ? "reduzido" : "animado"}`);
    const m = await pagina.evaluate(() => {
      const svg = document.querySelector('svg[aria-label^="Jardim com a nascente"]');
      const caixa = svg.getBoundingClientRect();
      const raiz = svg.closest('[class*="raiz"]');
      const dentro = (el) => {
        const c = el.getBoundingClientRect();
        return c.top >= 0 && c.left >= 0 && c.bottom <= window.innerHeight + 0.5 && c.right <= window.innerWidth + 0.5;
      };
      const soltar = [...raiz.querySelectorAll("button")].find((b) => b.textContent?.includes("Soltar água"));
      return {
        largura: caixa.width,
        direitaJardim: caixa.right,
        fundo: getComputedStyle(raiz).backgroundImage,
        palcoInteiro: raiz.getBoundingClientRect().height >= window.innerHeight - 1,
        rolagem: raiz.scrollHeight - raiz.clientHeight,
        alvos: [...document.querySelectorAll("[data-peca], [data-nascente]")].map((g) => g.getBoundingClientRect()).map((c) => Math.min(c.width, c.height)),
        controles: [raiz.querySelector('[aria-label^="Reservatório"]'), soltar, raiz.querySelector('[role="status"]')].map(dentro),
        esquerdaSoltar: soltar.getBoundingClientRect().left,
      };
    });
    const r = `canais ${t.nome}:`;
    assert.match(m.fundo, /jardim-lunar/, `${r} palco sem o cenário do jardim ao luar`);
    assert.ok(m.palcoInteiro, `${r} cenário não preenche o palco`);
    assert.ok(m.largura >= t.larguraMin, `${r} jardim com ${Math.round(m.largura)} px (mínimo ${t.larguraMin})`);
    assert.ok(m.alvos.every((a) => a >= 44), `${r} alvo menor que 44 px (${m.alvos.map(Math.round)})`);
    assert.ok(m.rolagem <= 1, `${r} palco rola ${m.rolagem} px`);
    assert.deepEqual(m.controles, [true, true, true], `${r} reservatório, Soltar água e resultado fora da tela`);
    if (t.lateral) assert.ok(m.esquerdaSoltar >= m.direitaJardim, `${r} controles não estão ao lado do jardim`);
  }
  await pagina.setViewportSize({ width: 320, height: 640 });
}

/**
 * PILOTO-01, ticket 13 (PIL-P04-03): Canais do Jardim no fluxo comum. Toque na nascente e nas peças,
 * resultado anunciado, mexer seca a água, dica em dois níveis com uma peça destacada, Como jogar e
 * Recomeçar na pausa, teclado (setas e Enter), alvos de 44 px e sem rolagem lateral em 320 px, saída
 * sem conclusão e uma única conclusão; com e sem movimento reduzido.
 */
async function jogarCanais(navegador, reduzido) {
  const [jogo] = CATALOGO_JOGO_CANAIS_V2;
  const fase = jogo.fases[0].configuracao.cenarios[0];
  const M = await motorCanais();
  const { contexto, conclusoes } = await abrirContexto(navegador, [{ jogo, conteudo: { tipo: "canais", fase } }], {
    reducedMotion: reduzido ? "reduce" : "no-preference",
    hasTouch: true,
    viewport: { width: 320, height: 640 },
  });
  try {
    const { pagina, erros } = await novaPagina(contexto);
    const url = urlPartida(jogo);
    const nascente = () => pagina.getByRole("button", { name: /^Nascente: soltar a água/ });
    const status = () => pagina.getByRole("status").filter({ hasText: /canteiro|correndo/ });
    const peca = (i) => pagina.locator(`[data-peca="${i}"]`);
    const gotas = () => pagina.getByRole("img", { name: /^Reservatório: / });
    await pagina.goto(url);
    await nascente().waitFor();
    await pagina.getByText("Regue o canteiro.").first().waitFor();
    await capturar(pagina, `canais-pronta-${reduzido ? "reduzido" : "animado"}`);

    // 320 px: casas e Soltar água com pelo menos 44 px; nada rola para o lado.
    const medidas = await pagina.evaluate(() => ({
      alvos: [...document.querySelectorAll("[data-peca], [data-nascente]")].map((g) => g.getBoundingClientRect()).map((c) => Math.min(c.width, c.height)),
      lateral: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    }));
    assert.ok(medidas.alvos.every((m) => m >= 44), `canais: alvo menor que 44 px (${medidas.alvos.map(Math.round)})`);
    assert.ok(medidas.lateral <= 0, "canais: rolagem lateral em 320 px");
    const soltarBotao = await pagina.getByRole("button", { name: "Soltar água" }).boundingBox();
    assert.ok(soltarBotao.height >= 44 && soltarBotao.width >= 44, "canais: Soltar água menor que 44 px");

    await verificarCenaCanais(pagina, reduzido);

    // Teste sem vitória: a água vaza; o resultado aparece e é anunciado.
    await nascente().tap();
    await status().filter({ hasText: /0 de 1 canteiro regado\. A água vazou\./ }).waitFor();
    assert.match(await gotas().getAttribute("aria-label"), new RegExp(`Reservatório: \\d+ de ${fase.reservatorio} gotas`));
    assert.notEqual(await gotas().getAttribute("aria-label"), `Reservatório: ${fase.reservatorio} de ${fase.reservatorio} gotas`);
    // Mexer numa peça seca a água e devolve as gotas.
    await peca(0).tap();
    assert.equal(await gotas().getAttribute("aria-label"), `Reservatório: ${fase.reservatorio} de ${fase.reservatorio} gotas`);

    // Dica: 1º pedido orienta sem destacar; 2º destaca uma peça.
    const dica = pagina.getByRole("button", { name: "Dica" }).first();
    await dica.click();
    const primeira = await pagina.getByRole("dialog").innerText();
    assert.doesNotMatch(primeira, /destacad/);
    await pagina.keyboard.press("Escape");
    await pagina.getByRole("dialog").waitFor({ state: "hidden" });
    assert.equal(await pagina.locator("[data-peca][class*=destaque]").count(), 0);
    await dica.click();
    assert.match(await pagina.getByRole("dialog").innerText(), /destacad/);
    await pagina.keyboard.press("Escape");
    await pagina.getByRole("dialog").waitFor({ state: "hidden" });
    assert.equal(await pagina.locator("[data-peca][class*=destaque]").count(), 1);

    // Pausa: Como jogar e Recomeçar.
    await pagina.getByRole("button", { name: "Pausar" }).first().click();
    await pagina.getByRole("button", { name: "Como jogar" }).click();
    await pagina.getByText("Toque num cano para girar.").waitFor();
    await pagina.getByRole("button", { name: "Recomeçar" }).click();
    await pagina.getByRole("dialog").waitFor({ state: "hidden" });

    // Teclado: Enter gira a peça em foco; seta leva o foco à peça vizinha.
    await peca(1).focus();
    const antes = await peca(1).getAttribute("aria-label");
    await pagina.keyboard.press("Enter");
    const girada = await peca(1).getAttribute("aria-label");
    assert.notEqual(girada, antes, "Enter não girou o cano");
    // Girar o aparelho não perde a montagem (o Chromium só redimensiona fora da tela cheia).
    await pagina.evaluate(() => (document.fullscreenElement ? document.exitFullscreen() : null));
    await pagina.setViewportSize({ width: 640, height: 320 });
    assert.equal(await peca(1).getAttribute("aria-label"), girada, "canais: rotação perdeu o giro");
    await pagina.setViewportSize({ width: 320, height: 640 });
    await peca(1).focus();
    await pagina.keyboard.press("ArrowRight");
    assert.equal(await pagina.evaluate(() => document.activeElement?.getAttribute("data-peca")), "2");

    // Sair no meio não conclui.
    await pagina.getByRole("link", { name: "Sair do jogo" }).first().click();
    await pagina.waitForURL((u) => u.pathname.endsWith("/biblioteca/jogos"));
    assert.equal(conclusoes.length, 0);

    // Resolver só por toques, a partir do início, e soltar a água: uma conclusão.
    await pagina.goto(url);
    await nascente().waitFor();
    for (const i of M.toquesParaResolver(fase, M.estadoInicial(fase))) await peca(i).tap();
    await nascente().tap();
    await pagina.getByText(/Muito bem|Parabéns|De novo|Próxima/i).first().waitFor();
    await capturar(pagina, `canais-concluida-${reduzido ? "reduzido" : "animado"}`);
    assert.equal(conclusoes.length, 1);
    semErrosInesperados(erros, "canais");
    console.log(`ok — canais: alvos 320 px, teste, secar, dica 2 níveis, pausa, teclado, saída e conclusão (reduzido=${reduzido})`);
  } finally {
    await fecharContexto(contexto);
  }
}

/**
 * J2D-VIS-01 (ticket 14): em cada tamanho, a clareira da Trilha cobre o palco; peças da bandeja e
 * silhuetas com 44 px ou mais; contagem e aviso na tela sem rolagem; em paisagem baixa, ao lado do quadro.
 * Ampliação proporcional: o quadro passa do protótipo (640 px no máximo) só até onde a contagem cabe.
 * Paisagem baixa (14o): quadro pela altura da tela e áreas de toque das vagas com 44 px ou mais também em
 * 667 × 375 e 844 × 390, sem sobreposição entre peças. Termina de volta em 320 × 640.
 */
async function verificarCenaQuebraCabeca(pagina, reduzido, rotulo) {
  const TAMANHOS = [
    { nome: "320", width: 320, height: 640, larguraMin: 300 },
    { nome: "390", width: 390, height: 844, larguraMin: 370 },
    { nome: "768", width: 768, height: 1024, larguraMin: 640 },
    { nome: "1280", width: 1280, height: 900, larguraMin: 640 },
    { nome: "paisagem-667", width: 667, height: 375, larguraMin: 0, lateral: true },
    { nome: "paisagem-844", width: 844, height: 390, larguraMin: 0, lateral: true },
  ];
  const medidas = {};
  for (const t of TAMANHOS) {
    await pagina.setViewportSize({ width: t.width, height: t.height });
    await capturar(pagina, `quebra-cabeca-${rotulo}-${t.nome}-${reduzido ? "reduzido" : "animado"}`);
    const m = await pagina.evaluate(() => {
      const svg = document.querySelector('svg[aria-label^="Clareira com"]');
      const caixa = svg.getBoundingClientRect();
      const raiz = svg.closest('[class*="raiz"]');
      const dentro = (el) => {
        const c = el.getBoundingClientRect();
        return c.top >= 0 && c.left >= 0 && c.bottom <= window.innerHeight + 0.5 && c.right <= window.innerWidth + 0.5;
      };
      const contagem = [...raiz.querySelectorAll("strong")].find((el) => /de \d+ peças/.test(el.textContent ?? ""));
      const caixas = (sel) => [...document.querySelectorAll(sel)].map((g) => g.querySelector("rect").getBoundingClientRect());
      const lado = (sel) => caixas(sel).map((c) => Math.min(c.width, c.height));
      const areas = caixas("[data-peca]").map((c) => ({ x: c.x, y: c.y, width: c.width, height: c.height }));
      return {
        largura: caixa.width,
        direitaQuadro: caixa.right,
        fundo: getComputedStyle(raiz).backgroundImage,
        palcoInteiro: raiz.getBoundingClientRect().height >= window.innerHeight - 1,
        rolagem: raiz.scrollHeight - raiz.clientHeight,
        pecas: lado("[data-peca]"),
        areas,
        silhuetas: lado("[data-silhueta]"),
        controles: [contagem, raiz.querySelector('[role="status"]')].map(dentro),
        esquerdaContagem: contagem.getBoundingClientRect().left,
      };
    });
    const r = `quebra-cabeça ${rotulo} ${t.nome}:`;
    assert.match(m.fundo, /trilha\/clareira|clareira/, `${r} palco sem o cenário da clareira`);
    assert.ok(m.palcoInteiro, `${r} cenário não preenche o palco`);
    assert.ok(m.largura >= t.larguraMin, `${r} quadro com ${Math.round(m.largura)} px (mínimo ${t.larguraMin})`);
    assert.ok([...m.pecas, ...m.silhuetas].every((a) => a >= 44), `${r} alvo menor que 44 px (${[...m.pecas, ...m.silhuetas].map((a) => a.toFixed(1))})`);
    m.areas.forEach((a, i) => m.areas.slice(i + 1).forEach((b) => assert.ok(!cruzam(a, b), `${r} áreas de toque de peças sobrepostas`)));
    assert.ok(m.rolagem <= 1, `${r} palco rola ${m.rolagem} px`);
    assert.deepEqual(m.controles, [true, true], `${r} contagem e aviso fora da tela`);
    if (t.lateral) assert.ok(m.esquerdaContagem >= m.direitaQuadro, `${r} contagem não está ao lado do quadro`);
    medidas[t.nome] = { quadro: Math.round(m.largura), menorPeca: +Math.min(...m.pecas).toFixed(1), menorSilhueta: Math.round(Math.min(...m.silhuetas)) };
  }
  await pagina.setViewportSize({ width: 320, height: 640 });
  console.log(`  quebra-cabeça ${rotulo} (${reduzido ? "reduzido" : "animado"}): ${JSON.stringify(medidas)}`);
}

/** Ponto do SVG (unidades 500 × 520) na tela. */
async function pontoNaTela(pagina, [x, y]) {
  return pagina.evaluate(([px, py]) => {
    const svg = document.querySelector('svg[aria-label^="Clareira com"]');
    const p = new DOMPoint(px, py).matrixTransform(svg.getScreenCTM());
    return { x: p.x, y: p.y };
  }, [x, y]);
}

/** Centro da área de toque da peça, na tela, depois que ela para de voltar à bandeja (transição de .2 s). */
async function centroDaPeca(pagina, peca) {
  const rect = pagina.locator(`[data-peca="${peca}"] rect`).first();
  let antes = await rect.boundingBox();
  for (let i = 0; i < 20; i += 1) {
    await pagina.waitForTimeout(60);
    const agora = await rect.boundingBox();
    if (Math.abs(agora.x - antes.x) < 0.5 && Math.abs(agora.y - antes.y) < 0.5) break;
    antes = agora;
  }
  return { x: antes.x + antes.width / 2, y: antes.y + antes.height / 2 };
}

async function arrastar(pagina, de, para) {
  await pagina.mouse.move(de.x, de.y);
  await pagina.mouse.down();
  for (let i = 1; i <= 8; i += 1) await pagina.mouse.move(de.x + ((para.x - de.x) * i) / 8, de.y + ((para.y - de.y) * i) / 8);
  await pagina.mouse.up();
}

/**
 * PILOTO-01, ticket 14 (PIL-P04-03): Quebra-cabeça da Clareira no fluxo comum, com o protótipo aprovado
 * (referência da mecânica, fora da trilha desde a reexecução). Toque na peça e na silhueta (errada e certa), arraste até o encaixe e para fora, dica em dois
 * níveis com peça e silhueta destacadas, Como jogar e Recomeçar na pausa, teclado (Enter), rotação sem
 * perder o progresso, saída sem conclusão e uma única conclusão; tamanhos e arraste com corte assimétrico na
 * fase de 12 peças (Expert f15); com e sem movimento reduzido.
 */
async function jogarQuebraCabeca(navegador, reduzido) {
  const [jogo] = CATALOGO_JOGO_QUEBRA_CABECA_V2;
  const fase = PROTOTIPO_QUEBRA_CABECA;
  const maior = jogo.fases[14].configuracao.niveis.expert.cenarios[0];
  const opcoes = { reducedMotion: reduzido ? "reduce" : "no-preference", hasTouch: true, viewport: { width: 320, height: 640 } };
  const url = urlPartida(jogo);

  // Fase de 12 peças: tamanhos, alvos e paisagem.
  {
    const { contexto } = await abrirContexto(navegador, [{ jogo, conteudo: { tipo: "quebra-cabeca", fase: maior } }], opcoes);
    try {
      const { pagina, erros } = await novaPagina(contexto);
      await pagina.goto(url);
      await pagina.locator("[data-peca]").first().waitFor();
      assert.equal(await pagina.locator("[data-peca]").count(), 12);
      await verificarCenaQuebraCabeca(pagina, reduzido, "12-pecas");
      // Arraste com corte fora do meio: a âncora da parte segue o desvio (-17/+19 + desvio/2, dedo 12 abaixo).
      const pecaArrastada = maior.ordem[0];
      const f = maior.figuras[Math.floor(pecaArrastada / 2)];
      const ancora = (pecaArrastada % 2 === 0 ? -17 : 19) + (f.desvio ?? 0) / 2;
      const [dx, dy] = f.corte === "v" ? [ancora, 0] : [0, ancora];
      await arrastar(pagina, await centroDaPeca(pagina, pecaArrastada), await pontoNaTela(pagina, [f.alvo[0] + dx, f.alvo[1] + dy + 12]));
      await pagina.getByText("1 de 12 peças").waitFor();
      assert.equal(await pagina.locator(`[data-encaixada="${pecaArrastada}"]`).count(), 1, "peça com corte assimétrico encaixada pelo arraste");
      semErrosInesperados(erros, "quebra-cabeça 12 peças");
    } finally {
      await fecharContexto(contexto);
    }
  }

  const { contexto, conclusoes } = await abrirContexto(navegador, [{ jogo, conteudo: { tipo: "quebra-cabeca", fase } }], opcoes);
  try {
    const { pagina, erros } = await novaPagina(contexto);
    const peca = (i) => pagina.locator(`[data-peca="${i}"]`);
    const silhueta = (i) => pagina.locator(`[data-silhueta="${i}"]`);
    const contagem = (n) => pagina.getByText(`${n} de 8 peças`);
    const aviso = (texto) => pagina.getByRole("status").filter({ hasText: texto });
    await pagina.goto(url);
    await peca(0).waitFor();
    await pagina.getByText("Junte as 4 figuras.").first().waitFor();
    await contagem(0).waitFor();
    await capturar(pagina, `quebra-cabeca-pronta-${reduzido ? "reduzido" : "animado"}`);
    const lateral = await pagina.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert.ok(lateral <= 0, "quebra-cabeça: rolagem lateral em 320 px");
    await verificarCenaQuebraCabeca(pagina, reduzido, "prototipo");

    // Toque: escolher a peça, silhueta errada (volta e segue escolhida), silhueta certa.
    await peca(3).tap();
    await aviso(/Pássaro, metade direita: procure a silhueta/).waitFor();
    assert.equal(await peca(3).getAttribute("aria-pressed"), "true");
    await silhueta(0).tap();
    await aviso("Esse contorno é diferente").waitFor();
    await contagem(0).waitFor();
    await silhueta(1).tap();
    await aviso("Peça encaixada: Pássaro, metade direita.").waitFor();
    await contagem(1).waitFor();
    assert.equal(await peca(3).count(), 0, "peça encaixada deixa de ser botão");

    // Arraste para fora de toda silhueta: volta à bandeja com orientação.
    await arrastar(pagina, await centroDaPeca(pagina, 2), await pontoNaTela(pagina, [250, 40]));
    await aviso("Solte a peça em cima da silhueta").waitFor();
    await contagem(1).waitFor();
    // Arraste até a metade esquerda do pássaro (o dedo fica 12 unidades abaixo da peça): figura completa.
    const [ax, ay] = fase.figuras[1].alvo;
    await arrastar(pagina, await centroDaPeca(pagina, 2), await pontoNaTela(pagina, [ax - 17, ay + 12]));
    await aviso("Figura completa: Pássaro!").waitFor();
    await contagem(2).waitFor();

    // Dica: 1º pedido orienta sem destacar; 2º destaca uma peça e a silhueta dela.
    const dica = pagina.getByRole("button", { name: "Dica" }).first();
    await dica.click();
    assert.match(await pagina.getByRole("dialog").innerText(), /Compare o contorno/);
    await pagina.keyboard.press("Escape");
    await pagina.getByRole("dialog").waitFor({ state: "hidden" });
    assert.equal(await pagina.locator("[class*=destaque]").count(), 0);
    await dica.click();
    assert.match(await pagina.getByRole("dialog").innerText(), /brilha/);
    await pagina.keyboard.press("Escape");
    await pagina.getByRole("dialog").waitFor({ state: "hidden" });
    assert.equal(await pagina.locator("[data-peca][class*=destaque]").count(), 1);
    assert.equal(await pagina.locator("[data-silhueta][class*=destaque]").count(), 1);

    // Pausa: Como jogar e Recomeçar.
    await pagina.getByRole("button", { name: "Pausar" }).first().click();
    await pagina.getByRole("button", { name: "Como jogar" }).click();
    await pagina.getByText("Cada figura foi cortada em duas peças.").waitFor();
    await pagina.getByRole("button", { name: "Recomeçar" }).click();
    await pagina.getByRole("dialog").waitFor({ state: "hidden" });
    await contagem(0).waitFor();

    // Teclado: Enter escolhe a peça em foco e encaixa na silhueta em foco.
    await peca(0).focus();
    await pagina.keyboard.press("Enter");
    assert.equal(await peca(0).getAttribute("aria-pressed"), "true");
    await silhueta(0).focus();
    await pagina.keyboard.press(" ");
    await contagem(1).waitFor();
    // Girar o aparelho não perde o que foi encaixado (o Chromium só redimensiona fora da tela cheia).
    await pagina.evaluate(() => (document.fullscreenElement ? document.exitFullscreen() : null));
    await pagina.setViewportSize({ width: 640, height: 320 });
    await contagem(1).waitFor();
    await pagina.setViewportSize({ width: 320, height: 640 });

    // Sair no meio não conclui.
    await pagina.getByRole("link", { name: "Sair do jogo" }).first().click();
    await pagina.waitForURL((u) => u.pathname.endsWith("/biblioteca/jogos"));
    assert.equal(conclusoes.length, 0);

    // Resolver só por toques, do início: uma conclusão.
    await pagina.goto(url);
    await peca(0).waitFor();
    for (const p of fase.ordem) {
      await peca(p).tap();
      await silhueta(Math.floor(p / 2)).tap();
    }
    await pagina.getByText(/Muito bem|Parabéns|De novo|Próxima/i).first().waitFor();
    await capturar(pagina, `quebra-cabeca-concluida-${reduzido ? "reduzido" : "animado"}`);
    assert.equal(conclusoes.length, 1);
    semErrosInesperados(erros, "quebra-cabeça");
    console.log(`ok — quebra-cabeça: toque, arraste, dica 2 níveis, pausa, teclado, rotação, saída e conclusão (reduzido=${reduzido})`);
  } finally {
    await fecharContexto(contexto);
  }
}

const navegador = await chromium.launch();
try {
  if (process.argv.includes("--cobrinha")) {
    await jogarCobrinha(navegador, false);
    await jogarCobrinha(navegador, true);
    console.log("e2e-partida-2d: Cobrinha 2/2");
  } else if (process.argv.includes("--orquestra")) {
    await jogarOrquestra(navegador, false);
    await jogarOrquestra(navegador, true);
    console.log("e2e-partida-2d: Orquestra 2/2");
  } else if (process.argv.includes("--canais")) {
    await jogarCanais(navegador, false);
    await jogarCanais(navegador, true);
    console.log("e2e-partida-2d: Canais 2/2");
  } else if (process.argv.includes("--quebra-cabeca")) {
    await jogarQuebraCabeca(navegador, false);
    await jogarQuebraCabeca(navegador, true);
    console.log("e2e-partida-2d: Quebra-cabeça 2/2");
  } else if (process.argv.includes("--feira")) {
    await jogarFeira(navegador, false);
    await jogarFeira(navegador, true);
    console.log("e2e-partida-2d: Feira 2/2");
  } else {
  await jogarCobrinha(navegador, false);
  await jogarCobrinha(navegador, true);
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
    marcaPedaco: "recolha as cinco estrelas",
  });
  await provarFalhaDeCarga(navegador, {
    jogo: CRISTAIS,
    conteudo: CRISTAIS_CURTO,
    marcaTabuleiro: MARCA_CRISTAIS,
    marcaPedaco: "Toque em dois cristais vizinhos",
  });
  await jogarOrquestra(navegador, false);
  await jogarOrquestra(navegador, true);
  await jogarFeira(navegador, false);
  await jogarFeira(navegador, true);
  await jogarCanais(navegador, false);
  await jogarCanais(navegador, true);
  await jogarQuebraCabeca(navegador, false);
  await jogarQuebraCabeca(navegador, true);
  await jogarEstrelas(navegador, { movimentoReduzido: false });
  await jogarEstrelas(navegador, { movimentoReduzido: true });
  await jogarCristais(navegador, { movimentoReduzido: false });
  await jogarCristais(navegador, { movimentoReduzido: true });
  await sairNoMeio(navegador);
  for (const tela of TELAS) await provarPalcoNaTela(navegador, tela);
  for (const tela of TELAS_EM_PE) await provarCampoEmPe(navegador, tela);
  await provarToqueNaTrilha(navegador);
  await provarToqueNoTracado(navegador);
  await provarTelaCheiaNoPrimeiroToque(navegador);
  const fundoTrilha = await fundoDoSairNaTrilha(navegador);
  for (const tela of TELAS_IMERSAO_DOM) await provarImersaoNoTracado(navegador, tela, fundoTrilha);
  await provarDicaTematica(navegador);
  await provarTrilhaViva(navegador, { movimentoReduzido: false });
  await provarTrilhaViva(navegador, { movimentoReduzido: true });
  await medirAbertura(navegador);
  // +3: falha de carga cristais + duas jogadas (completo / reduzido).
  const total = 5 + 5 + TELAS.length + TELAS_EM_PE.length + 3 + TELAS_IMERSAO_DOM.length + 1 + 3;
  console.log(`e2e-partida-2d: ${total}/${total}`);
  }
} finally {
  await navegador.close();
}
