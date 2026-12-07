/**
 * Tempo da tentativa e avaliação visual na partida (V2-PALCO 05, fatia 1; DIF-01 a 10, EST-01 a 05).
 * 1. Ligue os pontos: o tempo só começa no primeiro toque num ponto; a dica suspende; a conclusão
 *    manda o tempo ativo congelado e o uso de dica; a comemoração mostra a avaliação e a melhor.
 * 2. Memória: pausa própria suspende o tempo; ao esgotar, a tentativa termina com o painel do
 *    tempo, a expiração vai ao servidor com a chave da tentativa e a nova tentativa abre com o
 *    limite adaptado; a aba em segundo plano também suspende.
 * 3. Trilha das Estrelas: o indicador fica parado até o primeiro toque e durante a pausa da Trilha.
 * 4. Letra inicial: cartaz com a letra, nomes ocultos, largada na primeira escolha (mesmo errada) e
 *    conclusão com o tempo ativo; mesa com 2, 4, 6 e 8 figuras em seis telas.
 *
 * Relógio do navegador controlado (Playwright clock). Não grava no banco: início, expiração e
 * conclusão são respondidos no navegador; as regras do servidor estão no smoke:e5.
 * Requer web (`next start`) e API locais com o seed, como o e2e:partida-2d.
 *
 *   npm run e2e:tempo-jogos -w @pef/web
 */
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { CATALOGO_JOGOS_PILOTO_E5 } from "../../api/prisma/catalogo-jogos-piloto-e5.mjs";
import { CATALOGO_JOGOS_TRACADO_E5 } from "../../api/prisma/catalogo-jogos-tracado-e5.mjs";
import { CATALOGO_JOGO_ESTRELAS_V2 } from "../../api/prisma/catalogo-jogos-estrelas-v2.mjs";
import { CATALOGO_JOGOS_MEMORIA_ESCOLHA_E5 } from "../../api/prisma/catalogo-jogos-memoria-escolha-e5.mjs";

const WEB = process.env.PEF_WEB_URL ?? "http://localhost:3000";
const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";
const FAMILIA = "oliveira";
const PESSOA = "pessoa_laurinha_seed";
const [TRACADO] = CATALOGO_JOGOS_TRACADO_E5;
const [ESTRELAS] = CATALOGO_JOGO_ESTRELAS_V2;

const tempo = (baseSegundos, acrescimoPercentual = 0, expiracoesConsecutivas = 0) => ({
  baseSegundos,
  limiteMs: (baseSegundos * 1000 * (100 + acrescimoPercentual)) / 100,
  acrescimoPercentual,
  expiracoesConsecutivas,
});

async function contextoLogado(navegador) {
  const contexto = await navegador.newContext({ viewport: { width: 390, height: 844 } });
  const login = await contexto.request.post(`${API}/sessoes`, {
    data: {
      email: process.env.PEF_ADMIN_EMAIL ?? "admin@pef.local",
      senha: process.env.PEF_ADMIN_SENHA ?? "admin-local",
      familiaSlug: FAMILIA,
    },
  });
  assert.ok(login.ok(), `login do seed falhou (HTTP ${login.status()})`);
  return contexto;
}

/** Catálogo real; o jogo indicado entra (se inativo) com a fase 1 aberta. */
async function catalogoCom(contexto, jogo) {
  await contexto.route(`${API}/pessoas/${PESSOA}/jogos`, async (rota) => {
    const resposta = await rota.fetch();
    const corpo = await resposta.json();
    if (!corpo.jogos.some((item) => item.id === jogo.id)) {
      const modelo = corpo.jogos[0];
      corpo.jogos.push({
        ...modelo, id: jogo.id, nome: jogo.nome, descricao: jogo.descricao, categoria: jogo.categoria,
        instrucoes: jogo.instrucoes, tipoMecanica: jogo.tipoMecanica, versao: jogo.versao,
        fases: jogo.fases.map((f) => ({ ...modelo.fases[0], numero: f.numero, trilha: f.trilha, titulo: f.titulo,
          objetivo: f.objetivo, estado: "nao_explorada", liberada: f.numero === 1, melhorEstrelas: null })),
      });
    }
    await rota.fulfill({ response: resposta, json: corpo });
  });
}

const urlPartida = (jogoId, numero = 1) => `${WEB}/f/${FAMILIA}/pessoas/${PESSOA}/desenvolvimento/biblioteca/jogos/${jogoId}/fases/${numero}/jogar`;
const rotuloTempo = (pagina) => pagina.getByRole("timer").getAttribute("aria-label");

async function provarLigueOsPontos(navegador) {
  const contexto = await contextoLogado(navegador);
  try {
    const conteudo = { tipo: "tracado", ...TRACADO.fases[0].configuracao.conjuntos[0] };
    const fase = `${API}/pessoas/${PESSOA}/jogos/${TRACADO.id}/fases/1`;
    const conclusoes = [];
    await contexto.route(`${fase}/iniciar`, (rota) => rota.fulfill({
      status: 201, json: { versao: TRACADO.versao, tipoMecanica: "tracado", conteudo, tempo: tempo(40), melhorEstrelas: 3 },
    }));
    await contexto.route(`${fase}/concluir`, (rota) => {
      conclusoes.push(JSON.parse(rota.request().postData() ?? "{}"));
      return rota.fulfill({ status: 201, json: {
        concluidaEm: new Date().toISOString(), versaoConclusao: TRACADO.versao, primeiraDescoberta: false, estrelas: 1, melhorEstrelas: 3,
      } });
    });
    const pagina = await contexto.newPage();
    const erros = [];
    pagina.on("pageerror", (erro) => erros.push(erro.message));
    await pagina.clock.install();
    await pagina.goto(urlPartida(TRACADO.id));
    await pagina.getByRole("timer").waitFor();
    assert.equal(await rotuloTempo(pagina), "Tempo restante: 40 segundos, parado", "o tempo não espera a largada");
    await pagina.clock.runFor(5_000);
    assert.equal(await rotuloTempo(pagina), "Tempo restante: 40 segundos, parado", "contou antes da primeira ação");

    const pontos = conteudo.pontos.length;
    await pagina.getByRole("button", { name: "Ponto 1", exact: true }).click();
    await pagina.clock.runFor(3_000);
    assert.equal(await rotuloTempo(pagina), "Tempo restante: 37 segundos", "não começou no primeiro toque");

    await pagina.getByRole("button", { name: "Dica" }).click();
    await pagina.getByRole("dialog").waitFor();
    await pagina.clock.runFor(10_000);
    assert.match(await rotuloTempo(pagina), /^Tempo restante: 37 segundos, parado$/, "a dica não suspendeu");
    await pagina.getByRole("button", { name: "Fechar" }).click();

    for (let i = 2; i <= pontos; i += 1) await pagina.getByRole("button", { name: `Ponto ${i}`, exact: true }).click();
    await pagina.getByText("Avaliação da fase: 1 de 3 estrelas", { exact: false }).first().waitFor({ timeout: 5_000 }).catch(() => undefined);
    assert.equal(conclusoes.length, 1, "a conclusão não foi enviada uma vez");
    const [enviada] = conclusoes;
    assert.equal(enviada.usouDica, true, "a dica não ficou marcada na tentativa");
    assert.ok(enviada.tempoAtivoMs >= 3_000 && enviada.tempoAtivoMs < 4_000, `tempo ativo fora do esperado: ${enviada.tempoAtivoMs}`);
    assert.ok(await pagina.getByRole("img", { name: "Avaliação da fase: 1 de 3 estrelas" }).isVisible(), "avaliação ausente na comemoração");
    assert.ok(await pagina.getByText("Sua melhor avaliação nesta fase: 3 de 3.").isVisible(), "melhor avaliação ausente");
    assert.deepEqual(erros, [], "erros na página");
    console.log("PASS Ligue os pontos: largada no 1º toque, dica suspende, conclusão com tempo congelado e avaliação");
  } finally {
    await contexto.close();
  }
}

async function provarMemoria(navegador) {
  const contexto = await contextoLogado(navegador);
  try {
    const cartas = [
      { id: "chave", nome: "Chave", simbolo: "🔑" }, { id: "trem", nome: "Trem", simbolo: "🚂" },
      { id: "chave", nome: "Chave", simbolo: "🔑" }, { id: "trem", nome: "Trem", simbolo: "🚂" },
    ];
    const fase = `${API}/pessoas/${PESSOA}/jogos/memoria/fases/1`;
    const inicios = [];
    const expiracoes = [];
    await contexto.route(`${fase}/iniciar`, (rota) => {
      inicios.push(Date.now());
      const t = inicios.length === 1 ? tempo(44) : tempo(44, 20, 2);
      return rota.fulfill({ status: 201, json: { versao: 2, tipoMecanica: "memoria", conteudo: { tipo: "memoria", cartas }, tempo: t, melhorEstrelas: null } });
    });
    await contexto.route(`${fase}/expirar`, (rota) => {
      expiracoes.push(JSON.parse(rota.request().postData() ?? "{}"));
      return rota.fulfill({ status: 201, json: tempo(44, 20, 2) });
    });
    const pagina = await contexto.newPage();
    await pagina.clock.install();
    await pagina.goto(urlPartida("memoria"));
    await pagina.getByRole("timer").waitFor();
    await pagina.getByRole("button", { name: /^Carta 1,/ }).click();
    await pagina.clock.runFor(4_000);
    assert.equal(await rotuloTempo(pagina), "Tempo restante: 40 segundos");

    await pagina.getByRole("button", { name: "Pausar" }).click();
    await pagina.getByRole("dialog", { name: "Pausa" }).waitFor();
    await pagina.clock.runFor(120_000);
    assert.equal(await rotuloTempo(pagina), "Tempo restante: 40 segundos, parado", "a pausa não suspendeu");
    await pagina.getByRole("button", { name: "Como jogar" }).click();
    await pagina.getByRole("dialog", { name: "Memória de figuras" }).waitFor();
    await pagina.keyboard.press("Escape");
    await pagina.getByRole("dialog", { name: "Pausa" }).waitFor();
    assert.equal(await rotuloTempo(pagina), "Tempo restante: 40 segundos, parado");
    await pagina.getByRole("button", { name: "Continuar" }).click();

    // Segundo plano: a aba escondida suspende; a volta retoma.
    await pagina.evaluate(() => {
      Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await pagina.clock.runFor(30_000);
    assert.equal(await rotuloTempo(pagina), "Tempo restante: 40 segundos, parado", "o segundo plano não suspendeu");
    await pagina.evaluate(() => {
      Object.defineProperty(document, "hidden", { configurable: true, get: () => false });
      document.dispatchEvent(new Event("visibilitychange"));
    });

    await pagina.clock.runFor(40_500);
    await pagina.getByRole("heading", { name: "O tempo acabou" }).waitFor({ timeout: 5_000 });
    assert.equal(expiracoes.length, 1, "a expiração não foi enviada uma vez");
    assert.match(expiracoes[0].chave ?? "", /^[a-f0-9]{32}$/, "expiração sem a chave da tentativa");
    assert.equal(await pagina.getByRole("button", { name: /^Carta/ }).count(), 0, "o tabuleiro continuou depois do tempo");

    await pagina.getByRole("button", { name: "Tentar de novo" }).click();
    await pagina.getByRole("timer").waitFor();
    assert.equal(inicios.length, 2, "a nova tentativa não abriu outra partida");
    assert.equal(await rotuloTempo(pagina), "Tempo restante: 53 segundos, parado", "a nova tentativa não trouxe o limite adaptado");
    console.log("PASS Memória: pausa e segundo plano suspendem; esgotar encerra, avisa o servidor e reabre com +20%");
  } finally {
    await contexto.close();
  }
}

async function provarMesaDeMemoria(navegador, numero, quantidade) {
  const contexto = await contextoLogado(navegador);
  try {
    const jogo = CATALOGO_JOGOS_PILOTO_E5.find((item) => item.id === "memoria");
    const figuras = jogo.fases[numero - 1].configuracao.conjuntos[0];
    const cartas = [...figuras, ...figuras];
    const base = numero === 1 ? 44 : 140;
    await contexto.route(`${API}/pessoas/${PESSOA}/jogos/memoria/fases/${numero}/iniciar`, (rota) =>
      rota.fulfill({ status: 201, json: { versao: jogo.versao, conteudo: { tipo: "memoria", cartas }, tempo: tempo(base) } }),
    );
    const pagina = await contexto.newPage();
    await pagina.emulateMedia({ reducedMotion: "reduce" });
    const cenario = pagina.waitForResponse((r) => r.url().includes("mesa-memoria") && r.ok(), { timeout: 10000 });
    await Promise.all([cenario, pagina.goto(urlPartida(jogo.id, numero))]);
    const grade = pagina.getByRole("group", { name: "Cartas da memória" });
    const botoes = grade.getByRole("button");
    await botoes.last().waitFor();
    assert.equal(await botoes.count(), quantidade);
    await botoes.first().focus();
    await pagina.keyboard.press("Enter");
    await botoes.nth(figuras.length).focus();
    await pagina.keyboard.press("Space");
    await pagina.getByRole("button", { name: /Carta 1, .+, par encontrado/ }).waitFor();
    await botoes.nth(1).focus();
    await pagina.keyboard.press("Enter");

    for (const [width, height] of [[320, 568], [390, 844], [412, 915], [768, 1024], [1280, 800], [844, 390]]) {
      await pagina.setViewportSize({ width, height });
      await pagina.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      const tabuleiro = await grade.boundingBox();
      const janela = await pagina.locator("[data-janela-jogo]").evaluate((el) => el.getBoundingClientRect().toJSON());
      assert.ok(Math.abs(tabuleiro.x + tabuleiro.width / 2 - width / 2) < 2, "cartas fora do centro da mesa");
      assert.ok(Math.abs(tabuleiro.y + tabuleiro.height / 2 - janela.y - janela.height / 2) < 28, "cartas fora da mesa entre as placas");
      const caixas = await botoes.evaluateAll((elementos) => elementos.map((el) => {
        const { x, y, width, height } = el.getBoundingClientRect();
        const livre = el.contains(document.elementFromPoint(x + width / 2, y + height / 2));
        return { x, y, width, height, livre };
      }));
      for (const c of caixas) {
        assert.ok(c.width >= 44 && c.height >= 44 && c.x >= 0 && c.y >= 0 &&
          c.x + c.width <= width + 0.5 && c.y + c.height <= height + 0.5 && c.livre,
        `carta inacessível em ${width}×${height}: ${JSON.stringify(c)}`);
      }
      assert.equal(await botoes.first().getByText("✓", { exact: true }).isVisible(), true, "par sem marca persistente");
      assert.ok(await botoes.nth(1).evaluate((el) => el.matches(":focus-visible") && getComputedStyle(el).outlineStyle !== "none"), "carta sem foco visível");
      assert.equal(await botoes.nth(1).evaluate((el) => el.getAnimations({ subtree: true }).length), 0, "virada com movimento reduzido");
      if (process.env.PEF_CAPTURAS_DIR) {
        mkdirSync(process.env.PEF_CAPTURAS_DIR, { recursive: true });
        await pagina.screenshot({ path: join(process.env.PEF_CAPTURAS_DIR, `memoria-${quantidade}-${width}x${height}.png`) });
      }
    }
    console.log(`PASS Memória: ${quantidade} cartas em seis telas, cenário, par persistente, alvos, teclado e movimento reduzido`);
  } finally {
    await contexto.close();
  }
}

const LETRA = CATALOGO_JOGOS_MEMORIA_ESCOLHA_E5.find((jogo) => jogo.id === "letra-inicial");

async function provarLetraInicial(navegador) {
  const contexto = await contextoLogado(navegador);
  try {
    const conteudo = { tipo: "escolha", ...LETRA.fases[0].configuracao.conjuntos[0] };
    const errada = conteudo.opcoes.find((opcao) => opcao.id !== conteudo.resposta);
    const certa = conteudo.opcoes.find((opcao) => opcao.id === conteudo.resposta);
    const fase = `${API}/pessoas/${PESSOA}/jogos/${LETRA.id}/fases/1`;
    const conclusoes = [];
    await contexto.route(`${fase}/iniciar`, (rota) => rota.fulfill({
      status: 201, json: { versao: LETRA.versao, tipoMecanica: "escolha", conteudo, tempo: tempo(35), melhorEstrelas: null },
    }));
    await contexto.route(`${fase}/concluir`, (rota) => {
      conclusoes.push(JSON.parse(rota.request().postData() ?? "{}"));
      return rota.fulfill({ status: 201, json: {
        concluidaEm: new Date().toISOString(), versaoConclusao: LETRA.versao, primeiraDescoberta: true, estrelas: 3, melhorEstrelas: 3,
      } });
    });
    const pagina = await contexto.newPage();
    const erros = [];
    pagina.on("pageerror", (erro) => erros.push(erro.message));
    await pagina.clock.install();
    await pagina.goto(urlPartida(LETRA.id));
    await pagina.getByRole("timer").waitFor();
    const cartaz = pagina.getByTestId("cartaz-letra");
    assert.equal(await cartaz.locator("strong").textContent(), conteudo.inicio, "cartaz sem a letra pedida");
    assert.equal(await pagina.getByText(errada.nome, { exact: true }).count(), 0, "nome visível antes do acerto");
    await pagina.clock.runFor(5_000);
    assert.equal(await rotuloTempo(pagina), "Tempo restante: 35 segundos, parado", "contou antes da primeira escolha");

    await pagina.getByRole("button", { name: `Figura 2: ${errada.nome}` }).or(pagina.getByRole("button", { name: `Figura 1: ${errada.nome}` })).click();
    await pagina.getByRole("status").filter({ hasText: "Tente outra figura." }).waitFor();
    await pagina.clock.runFor(4_000);
    assert.equal(await rotuloTempo(pagina), "Tempo restante: 31 segundos", "a escolha errada não deu a largada");

    await pagina.getByRole("button", { name: new RegExp(`: ${certa.nome}$`) }).click();
    await pagina.getByRole("img", { name: "Avaliação da fase: 3 de 3 estrelas" }).waitFor({ timeout: 5_000 });
    assert.equal(conclusoes.length, 1, "a conclusão não foi enviada uma vez");
    assert.equal(conclusoes[0].usouDica, false);
    assert.ok(conclusoes[0].tempoAtivoMs >= 4_000 && conclusoes[0].tempoAtivoMs < 5_000, `tempo ativo: ${conclusoes[0].tempoAtivoMs}`);
    assert.deepEqual(erros, [], "erros na página");
    console.log("PASS Letra inicial: cartaz com a letra, nomes ocultos, largada na 1ª escolha e conclusão com tempo");
  } finally {
    await contexto.close();
  }
}

async function provarMesaDeLetra(navegador, numero, quantidade) {
  const contexto = await contextoLogado(navegador);
  try {
    const conteudo = { tipo: "escolha", ...LETRA.fases[numero - 1].configuracao.conjuntos[0] };
    await contexto.route(`${API}/pessoas/${PESSOA}/jogos/${LETRA.id}/fases/${numero}/iniciar`, (rota) =>
      rota.fulfill({ status: 201, json: { versao: LETRA.versao, conteudo, tempo: tempo(25 + 5 * quantidade) } }),
    );
    const pagina = await contexto.newPage();
    await pagina.emulateMedia({ reducedMotion: "reduce" });
    const cenario = pagina.waitForResponse((r) => r.url().includes("grafica") && r.ok(), { timeout: 10000 });
    await Promise.all([cenario, pagina.goto(urlPartida(LETRA.id, numero))]);
    const grade = pagina.getByRole("group", { name: "Figuras para escolher" });
    const botoes = grade.getByRole("button");
    await botoes.last().waitFor();
    assert.equal(await botoes.count(), quantidade);
    const errada = conteudo.opcoes.findIndex((opcao) => opcao.id !== conteudo.resposta);
    await botoes.nth(errada).focus();
    await pagina.keyboard.press("Enter");

    for (const [width, height] of [[320, 568], [390, 844], [412, 915], [768, 1024], [1280, 800], [844, 390]]) {
      await pagina.setViewportSize({ width, height });
      await pagina.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      const cartaz = await pagina.getByTestId("cartaz-letra").boundingBox();
      const caixas = await botoes.evaluateAll((elementos) => elementos.map((el) => {
        const { x, y, width, height } = el.getBoundingClientRect();
        const livre = el.contains(document.elementFromPoint(x + width / 2, y + height / 2));
        return { x, y, width, height, livre };
      }));
      for (const c of [...caixas, { ...cartaz, livre: true }]) {
        assert.ok(c.width >= 44 && c.height >= 44 && c.x >= 0 && c.y >= 0 &&
          c.x + c.width <= width + 0.5 && c.y + c.height <= height + 0.5 && c.livre,
        `alvo inacessível em ${width}×${height}: ${JSON.stringify(c)}`);
      }
      assert.ok(await botoes.nth(errada).evaluate((el) => el.matches(":focus-visible") && getComputedStyle(el).outlineStyle !== "none"), "figura sem foco visível");
      assert.equal(await botoes.nth(errada).getAttribute("data-errada"), "true", "escolha errada sem marca");
      if (process.env.PEF_CAPTURAS_DIR) {
        mkdirSync(process.env.PEF_CAPTURAS_DIR, { recursive: true });
        await pagina.screenshot({ path: join(process.env.PEF_CAPTURAS_DIR, `letra-${quantidade}-${width}x${height}.png`) });
      }
    }
    console.log(`PASS Letra inicial: ${quantidade} figuras em seis telas, cenário, cartaz, alvos, teclado e marca da escolha errada`);
  } finally {
    await contexto.close();
  }
}

async function provarTrilha(navegador) {
  const contexto = await contextoLogado(navegador);
  try {
    await catalogoCom(contexto, ESTRELAS);
    const [fase1] = ESTRELAS.fases;
    const conteudo = { tipo: "estrelas", ...fase1.configuracao.cenarios[0] };
    await contexto.route(`${API}/pessoas/${PESSOA}/jogos/${ESTRELAS.id}/fases/1/iniciar`, (rota) => rota.fulfill({
      status: 201, json: { versao: ESTRELAS.versao, tipoMecanica: "estrelas", conteudo, tempo: tempo(43), melhorEstrelas: null },
    }));
    const pagina = await contexto.newPage();
    await pagina.goto(urlPartida(ESTRELAS.id));
    await pagina.getByRole("timer").waitFor();
    await pagina.locator("[data-palco-pixi] canvas").waitFor({ timeout: 15_000 });
    assert.equal(await rotuloTempo(pagina), "Tempo restante: 43 segundos, parado", "a Trilha contou antes do primeiro toque");
    const caixa = await pagina.locator("[data-palco-pixi]").boundingBox();
    await pagina.mouse.click(caixa.x + caixa.width / 2, caixa.y + caixa.height / 2);
    await pagina.waitForFunction(() => !document.querySelector("[role=timer]")?.getAttribute("aria-label")?.includes("parado"));
    await pagina.getByRole("button", { name: "Pausar" }).click();
    await pagina.getByRole("dialog", { name: "Pausa" }).waitFor();
    await pagina.waitForFunction(() => document.querySelector("[role=timer]")?.getAttribute("aria-label")?.includes("parado"));
    const parado = await rotuloTempo(pagina);
    await pagina.waitForTimeout(2_000);
    assert.equal(await rotuloTempo(pagina), parado, "a pausa da Trilha não suspendeu o tempo");
    console.log("PASS Trilha: parado até o primeiro toque e durante a pausa");
  } finally {
    await contexto.close();
  }
}

const navegador = await chromium.launch();
try {
  await provarLigueOsPontos(navegador);
  await provarMemoria(navegador);
  await provarTrilha(navegador);
  await provarMesaDeMemoria(navegador, 1, 4);
  await provarMesaDeMemoria(navegador, 15, 20);
  await provarLetraInicial(navegador);
  await provarMesaDeLetra(navegador, 1, 2);
  await provarMesaDeLetra(navegador, 4, 4);
  await provarMesaDeLetra(navegador, 8, 6);
  await provarMesaDeLetra(navegador, 13, 8);
  console.log("e2e-tempo-jogos: 10 cenários OK");
} finally {
  await navegador.close();
}
