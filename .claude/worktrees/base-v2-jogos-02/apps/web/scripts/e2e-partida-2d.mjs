/**
 * Carga sob demanda do tabuleiro 2D na partida (V2-JOGOS-2D, ticket 01; J2D-04).
 * Se o pedaço do tabuleiro não chega, a partida mostra uma mensagem curta, oferece
 * "Tentar novamente" e mantém a saída. Liberada a rede, a nova tentativa abre o jogo.
 *
 * Requer web (`next start`) e API locais com o seed: PEF_WEB_URL (padrão localhost:3000),
 * NEXT_PUBLIC_API_URL (padrão localhost:3001). Não grava no banco: o catálogo e o início do
 * Barquinho (inativo no catálogo oficial) são respondidos no próprio navegador.
 *
 *   npm run e2e:partida-2d -w @pef/web
 */
import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { CATALOGO_JOGO_BARQUINHO_E5 } from "../../api/prisma/catalogo-jogos-barquinho-e5.mjs";

const WEB = process.env.PEF_WEB_URL ?? "http://localhost:3000";
const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";
const FAMILIA = "oliveira";
const PESSOA = "pessoa_laurinha_seed";
const [BARQUINHO] = CATALOGO_JOGO_BARQUINHO_E5;
// Falhas de rede esperadas enquanto o pedaço do tabuleiro está bloqueado.
const ERROS_ESPERADOS = /ChunkLoadError|Loading chunk|Failed to fetch/i;
const CONSULTA_CATALOGO = "?categoria=coordenacao";
const MARCA_TABULEIRO = "Leve o barquinho até a margem";
// No JS minificado o acento vem escapado: o pedaço é reconhecido pelo trecho sem acento.
const MARCA_PEDACO = "Leve o barquinho";

/** Fase no formato do catálogo da API, ainda não explorada. */
function faseDoCatalogo(modelo, { numero, trilha, titulo, objetivo, dificuldade }) {
  return { ...modelo, numero, trilha, titulo, objetivo, dificuldade, estado: "nao_explorada" };
}

const navegador = await chromium.launch();
try {
  const contexto = await navegador.newContext({ viewport: { width: 390, height: 844 } });
  const login = await contexto.request.post(`${API}/sessoes`, {
    data: {
      email: process.env.PEF_ADMIN_EMAIL ?? "admin@pef.local",
      senha: process.env.PEF_ADMIN_SENHA ?? "admin-local",
      familiaSlug: FAMILIA,
    },
  });
  assert.ok(login.ok(), `login do seed falhou (HTTP ${login.status()})`);

  // Catálogo real com o Barquinho acrescentado; início respondido com a fase 1 versionada.
  await contexto.route(`${API}/pessoas/${PESSOA}/jogos`, async (rota) => {
    const resposta = await rota.fetch();
    const corpo = await resposta.json();
    const modelo = corpo.jogos[0];
    corpo.jogos.push({
      ...modelo,
      id: BARQUINHO.id,
      nome: BARQUINHO.nome,
      descricao: BARQUINHO.descricao,
      categoria: BARQUINHO.categoria,
      instrucoes: BARQUINHO.instrucoes,
      tipoMecanica: BARQUINHO.tipoMecanica,
      versao: BARQUINHO.versao,
      fases: BARQUINHO.fases.map((f) => faseDoCatalogo(modelo.fases[0], f)),
    });
    await rota.fulfill({ response: resposta, json: corpo });
  });
  const [fase1] = BARQUINHO.fases;
  await contexto.route(`${API}/pessoas/${PESSOA}/jogos/${BARQUINHO.id}/fases/1/iniciar`, (rota) =>
    rota.fulfill({
      status: 201,
      json: {
        versao: BARQUINHO.versao,
        tipoMecanica: "barquinho",
        conteudo: { tipo: "barquinho", correnteza: fase1.configuracao.correnteza, rio: fase1.configuracao.rios[0] },
      },
    }),
  );

  // Rede caída só para o pedaço do tabuleiro, identificado pelo próprio conteúdo.
  let bloquear = true;
  let bloqueios = 0;
  await contexto.route("**/_next/static/chunks/**/*.js", async (rota) => {
    const resposta = await rota.fetch();
    const texto = await resposta.text();
    if (bloquear && texto.includes(MARCA_PEDACO)) {
      bloqueios += 1;
      return rota.abort("internetdisconnected");
    }
    return rota.fulfill({ response: resposta, body: texto });
  });

  const pagina = await contexto.newPage();
  const errosPagina = [];
  pagina.on("pageerror", (erro) => errosPagina.push(erro.message));
  await pagina.goto(`${WEB}/f/${FAMILIA}/pessoas/${PESSOA}/desenvolvimento/biblioteca/jogos/${BARQUINHO.id}/fases/1/jogar${CONSULTA_CATALOGO}`);

  const falha = pagina.getByRole("alert").filter({ hasText: "Não foi possível carregar o jogo." });
  await falha.waitFor({ timeout: 30_000 });
  assert.ok(bloqueios > 0, "o pedaço do tabuleiro não passou pela rede bloqueada");
  assert.ok(await pagina.getByRole("heading", { name: `${BARQUINHO.nome} · Fase 1` }).isVisible(), "a partida some na falha");
  const saida = pagina.getByRole("link", { name: "Sair do jogo" }).first();
  assert.ok(await saida.isVisible(), "saída indisponível na falha");
  assert.ok((await saida.getAttribute("href"))?.endsWith(CONSULTA_CATALOGO), "a saída perde os filtros do catálogo");
  console.log("ok — falha de carga: mensagem curta, título e saída com os filtros");

  bloquear = false;
  await falha.getByRole("button", { name: "Tentar novamente" }).click();
  await pagina.getByText(MARCA_TABULEIRO).waitFor({ timeout: 30_000 });
  assert.equal(await falha.count(), 0, "a mensagem de falha continua depois de carregar");
  console.log("ok — nova tentativa carrega o tabuleiro");
  assert.deepEqual(errosPagina.filter((m) => !ERROS_ESPERADOS.test(m)), [], "erros inesperados na página");
  console.log("e2e-partida-2d: 2/2");
  // Pedaços ainda em curso não devem falhar depois do fim do teste.
  await contexto.unrouteAll({ behavior: "ignoreErrors" });
} finally {
  await navegador.close();
}
