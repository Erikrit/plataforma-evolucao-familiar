/**
 * PILOTO-01 / 14t — smoke real do laboratório sem API, DB, login ou stack Nest.
 * Sobe `lab:jogos`, joga Cobrinha, Trilha e Memória no viewport móvel, registra evidência.
 *
 *   npm run e2e:lab-jogos -w @pef/web
 */
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { MARCA_LAB_JOGOS } from "../../api/scripts/lab-jogos-montar.mjs";

const WEB = process.env.PEF_LAB_URL ?? "http://127.0.0.1:3010";
const PORTA = Number(new URL(WEB).port || 3010);
const aqui = dirname(fileURLToPath(import.meta.url));
const evidDir = process.env.PEF_LAB_EVID_DIR
  ?? join(aqui, "../../../docs/esteira/evidencias/PILOTO-01/lab-jogos");
const casos = [];
const ERROS_IGNORADOS = /Download the React DevTools|net::ERR_FAILED|Failed to load resource/i;

function errosRelevantes(erros) {
  return erros.filter((m) => !ERROS_IGNORADOS.test(m));
}

function registrar(caso) {
  casos.push({ ...caso, em: new Date().toISOString() });
  const icon = caso.resultado === "PASS" ? "ok" : caso.resultado;
  console.log(`[e2e:lab-jogos] ${icon} — ${caso.id}: ${caso.criterio}`);
}

async function esperarLab(timeoutMs = 120_000) {
  const inicio = Date.now();
  let ultimo = "";
  while (Date.now() - inicio < timeoutMs) {
    try {
      const r = await fetch(`${WEB}/laboratorio/jogos/amostras`, { cache: "no-store" });
      if (r.ok) {
        const corpo = await r.json();
        assert.equal(corpo.marca, MARCA_LAB_JOGOS);
        return corpo;
      }
      ultimo = `HTTP ${r.status}`;
    } catch (e) {
      ultimo = e instanceof Error ? e.message : String(e);
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(`Laboratório não subiu em ${timeoutMs} ms (${ultimo})`);
}

async function comPagina(navegador, fn) {
  const contexto = await navegador.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  // Lab não usa API: evita polling de sessão pendente (networkidle/erros de CORS).
  await contexto.route(/localhost:3001|127\.0\.0\.1:3001/, (rota) => rota.abort());
  const pagina = await contexto.newPage();
  const erros = [];
  const acoes = [];
  pagina.on("pageerror", (e) => erros.push(e.message));
  pagina.on("console", (msg) => {
    if (msg.type() === "error") erros.push(msg.text());
  });
  try {
    await fn({ pagina, erros, acoes, registrarAcao: (a) => acoes.push({ ...a, t: Date.now() }) });
  } finally {
    await contexto.close();
  }
}

async function main() {
  mkdirSync(evidDir, { recursive: true });
  const t0 = Date.now();

  // Garante fixtures antes do servidor.
  await new Promise((resolve, reject) => {
    const g = spawn(
      process.execPath,
      [join(aqui, "lab-jogos.mjs"), "--gerar"],
      { cwd: join(aqui, ".."), stdio: "inherit" },
    );
    g.on("exit", (c) => (c === 0 ? resolve() : reject(new Error(`gerar exit ${c}`))));
  });

  const lab = spawn(
    process.execPath,
    [join(aqui, "lab-jogos.mjs"), "--porta", String(PORTA)],
    { cwd: join(aqui, ".."), stdio: "pipe", env: { ...process.env } },
  );
  lab.stdout.on("data", (b) => process.stdout.write(b));
  lab.stderr.on("data", (b) => process.stderr.write(b));

  const matar = () => {
    if (lab.exitCode != null || lab.killed) return;
    try {
      if (process.platform === "win32" && lab.pid) {
        spawn("taskkill", ["/pid", String(lab.pid), "/t", "/f"], { stdio: "ignore" });
      } else {
        lab.kill("SIGTERM");
      }
    } catch {
      /* ignore */
    }
  };
  process.on("exit", matar);
  process.on("SIGINT", () => {
    matar();
    process.exit(130);
  });

  try {
    const pacote = await esperarLab();
    const fixturePath = join(aqui, "../.lab-jogos/amostras.json");
    const fixtureHash = existsSync(fixturePath)
      ? `sha256:${createHash("sha256").update(readFileSync(fixturePath)).digest("hex")}`
      : null;
    const navegador = await chromium.launch({ headless: true });
    try {
      await comPagina(navegador, async ({ pagina, erros, registrarAcao }) => {
        const inicio = Date.now();
        await pagina.goto(`${WEB}/laboratorio/jogos`, { waitUntil: "domcontentloaded", timeout: 120_000 });
        registrarAcao({ tipo: "goto", url: "/laboratorio/jogos" });
        await pagina.locator('[data-lab-jogos="indice"]').waitFor({ timeout: 30_000 });
        const marca = await pagina.locator("[data-lab-marca]").getAttribute("data-lab-marca");
        assert.equal(marca, MARCA_LAB_JOGOS);
        for (const nome of ["Cobrinha", "Trilha", "Memória"]) {
          assert.ok(await pagina.getByRole("heading", { name: new RegExp(nome, "i") }).count() >= 1);
        }
        registrar({
          id: "indice",
          jogo: null,
          nivel: null,
          fase: null,
          variante: null,
          viewport: "390x844",
          criterio: "índice com marca e três jogos",
          resultado: "PASS",
          acoes: ["goto índice", "ler marca"],
          duracaoMs: Date.now() - inicio,
          seed: fixtureHash ?? pacote.geradoEm,
        });
        assert.deepEqual(errosRelevantes(erros), []);
      });

      // Cobrinha: dica, pausa, reinício e toque com efeito observável; variante 0→1.
      await comPagina(navegador, async ({ pagina, erros, registrarAcao }) => {
        const inicio = Date.now();
        const href = "/laboratorio/jogos?jogo=cobrinha-no-saida&nivel=facil&fase=1&variante=0";
        await pagina.goto(`${WEB}${href}`, { waitUntil: "domcontentloaded", timeout: 120_000 });
        registrarAcao({ tipo: "goto", url: href });
        await pagina.locator('[data-lab-jogos="partida"]').waitFor({ timeout: 90_000 });
        await pagina.locator("[data-casa]").first().waitFor({ timeout: 90_000 });
        await pagina.getByText(/0 \/ \d+ cobras saíram/i).waitFor({ timeout: 15_000 });
        const casasIniciais = await pagina.locator("[data-casa]").count();

        const dica = pagina.getByRole("button", { name: "Dica" }).first();
        await dica.click({ timeout: 10_000 });
        registrarAcao({ tipo: "click", alvo: "Dica" });
        await pagina.getByRole("dialog").waitFor({ timeout: 5_000 });
        assert.match(await pagina.getByRole("dialog").innerText(), /cabeça|cobra|caminho|dica/i);
        await pagina.keyboard.press("Escape");

        await pagina.getByRole("button", { name: "Pausar" }).first().click();
        registrarAcao({ tipo: "click", alvo: "Pausar" });
        await pagina.getByRole("button", { name: "Recomeçar" }).click();
        registrarAcao({ tipo: "click", alvo: "Recomeçar" });
        await pagina.getByText(/0 \/ \d+ cobras saíram/i).waitFor({ timeout: 10_000 });

        const antes = await pagina.locator("[data-casa]").count();
        await pagina.locator("[data-casa]").first().tap();
        registrarAcao({ tipo: "tap", alvo: "data-casa" });
        let efeito = null;
        try {
          await pagina.locator("[data-bloqueio='1'], [data-realce='1'], [data-espera='1'], [data-saindo='1']").first()
            .waitFor({ timeout: 5_000 });
          efeito = "feedback";
        } catch {
          const depois = await pagina.locator("[data-casa]").count();
          if (depois !== antes) efeito = "contagem";
        }
        assert.ok(efeito, "toque na Cobrinha sem feedback nem mudança de casas");
        await pagina.getByRole("button", { name: "Pausar" }).first().click();
        registrarAcao({ tipo: "click", alvo: "Pausar após jogada" });
        await pagina.getByRole("button", { name: "Recomeçar" }).click();
        registrarAcao({ tipo: "click", alvo: "Recomeçar após jogada" });
        await pagina.locator("[data-casa]").first().waitFor({ timeout: 10_000 });
        assert.equal(await pagina.locator("[data-casa]").count(), casasIniciais, "reinício restaura as cobras");
        await pagina.getByText(/0 \/ \d+ cobras saíram/i).waitFor({ timeout: 10_000 });

        await pagina.locator("[data-lab-variante]").click();
        registrarAcao({ tipo: "click", alvo: "variante" });
        await pagina.waitForURL(/variante=1/, { timeout: 15_000 });
        await pagina.locator("[data-casa]").first().waitFor({ timeout: 45_000 });

        await pagina.getByRole("link", { name: "Sair do jogo" }).first().click();
        registrarAcao({ tipo: "click", alvo: "Sair" });
        await pagina.waitForURL((u) => u.pathname === "/laboratorio/jogos" && u.search === "", { timeout: 15_000 });
        await pagina.locator('[data-lab-jogos="indice"]').waitFor({ timeout: 15_000 });

        registrar({
          id: "cobrinha-f1",
          jogo: "cobrinha-no-saida",
          nivel: "facil",
          fase: 1,
          variante: 0,
          viewport: "390x844",
          criterio: "dica+pausa+reinício+toque com efeito+variante 1+Sair ao índice",
          resultado: "PASS",
          acoes: ["goto", "dica", "pausa", "reinício", "tap", "variante", "sair"],
          duracaoMs: Date.now() - inicio,
          seed: fixtureHash ?? pacote.geradoEm,
        });
        assert.deepEqual(errosRelevantes(erros), []);
      });

      // Trilha: canvas real + toque.
      await comPagina(navegador, async ({ pagina, erros, registrarAcao }) => {
        const inicio = Date.now();
        const href = "/laboratorio/jogos?jogo=trilha-estrelas&nivel=facil&fase=1&variante=0";
        await pagina.goto(`${WEB}${href}`, { waitUntil: "domcontentloaded", timeout: 120_000 });
        registrarAcao({ tipo: "goto", url: href });
        await pagina.locator('[data-lab-jogos="partida"]').waitFor({ timeout: 90_000 });
        await pagina.locator("[data-palco-partida]").waitFor({ timeout: 90_000 });
        await pagina.locator("canvas").first().waitFor({ timeout: 90_000 });
        const canvas = pagina.locator("canvas").first();
        const caixa = await canvas.boundingBox();
        assert.ok(caixa && caixa.width > 200 && caixa.height > 200, `canvas colapsou: ${JSON.stringify(caixa)}`);
        const grupo = pagina.getByRole("group", { name: /Trilha das Estrelas/ });
        await grupo.waitFor({ timeout: 15_000 });
        await grupo.focus();
        const descricao = pagina.getByText(/Estrelas: \d+ de \d+/);
        await descricao.first().waitFor({ timeout: 10_000 });
        const antes = await descricao.first().innerText();
        await pagina.touchscreen.tap(caixa.x + caixa.width * 0.7, caixa.y + caixa.height * 0.55);
        registrarAcao({ tipo: "tap", alvo: "canvas" });
        let depois = antes;
        const limiteEfeito = Date.now() + 8_000;
        while (Date.now() < limiteEfeito) {
          depois = await descricao.first().innerText();
          const aviso = (await pagina.locator("[role='status']").innerText().catch(() => "")).trim();
          if (depois !== antes || aviso) break;
          await new Promise((r) => setTimeout(r, 200));
        }
        if (depois === antes) {
          await pagina.keyboard.press("ArrowRight");
          registrarAcao({ tipo: "tecla", alvo: "ArrowRight" });
          const limiteTecla = Date.now() + 5_000;
          while (Date.now() < limiteTecla) {
            depois = await descricao.first().innerText();
            const aviso = (await pagina.locator("[role='status']").innerText().catch(() => "")).trim();
            if (depois !== antes || aviso) break;
            await new Promise((r) => setTimeout(r, 200));
          }
        }
        assert.notEqual(depois, antes, `Trilha sem efeito observável após toque/tecla: ${depois}`);
        await pagina.getByRole("button", { name: "Pausar" }).first().click();
        registrarAcao({ tipo: "click", alvo: "Pausar" });
        await pagina.getByRole("button", { name: "Recomeçar" }).click();
        registrarAcao({ tipo: "click", alvo: "Recomeçar" });
        await pagina.getByText(/Estrelas: 0 de \d+/).first().waitFor({ timeout: 10_000 });
        registrar({
          id: "trilha-f1",
          jogo: "trilha-estrelas",
          nivel: "facil",
          fase: 1,
          variante: 0,
          viewport: "390x844",
          criterio: "canvas Pixi, toque/tecla com efeito na descrição e reinício em 0 estrelas",
          resultado: "PASS",
          acoes: ["goto", "aguardar canvas", "tap canvas", "pausa", "reinício"],
          duracaoMs: Date.now() - inicio,
          seed: fixtureHash ?? pacote.geradoEm,
        });
        assert.deepEqual(errosRelevantes(erros), []);
      });

      // Memória: virar duas cartas.
      await comPagina(navegador, async ({ pagina, erros, registrarAcao }) => {
        const inicio = Date.now();
        const href = "/laboratorio/jogos?jogo=memoria&nivel=facil&fase=1&variante=0";
        await pagina.goto(`${WEB}${href}`, { waitUntil: "domcontentloaded", timeout: 120_000 });
        registrarAcao({ tipo: "goto", url: href });
        await pagina.locator('[data-lab-jogos="partida"]').waitFor({ timeout: 90_000 });
        await pagina.locator("[data-palco-partida]").waitFor({ timeout: 90_000 });
        const cartas = pagina.locator('[aria-label^="Carta "]');
        await cartas.first().waitFor({ timeout: 30_000 });
        const total = await cartas.count();
        assert.ok(total >= 4, `cartas insuficientes: ${total}`);
        await cartas.nth(0).click();
        registrarAcao({ tipo: "click", alvo: "carta-0" });
        const depois = await cartas.nth(0).getAttribute("aria-label");
        assert.match(depois ?? "", /Carta 1, (?!virada para baixo)/, `carta não abriu: ${depois}`);
        await cartas.nth(1).click();
        registrarAcao({ tipo: "click", alvo: "carta-1" });
        await pagina.getByRole("button", { name: "Pausar" }).first().click();
        registrarAcao({ tipo: "click", alvo: "Pausar" });
        await pagina.getByRole("button", { name: "Recomeçar" }).click();
        registrarAcao({ tipo: "click", alvo: "Recomeçar" });
        await cartas.first().waitFor({ timeout: 10_000 });
        assert.match(
          (await cartas.nth(0).getAttribute("aria-label")) ?? "",
          /virada para baixo/,
          "reinício da Memória devolve as cartas fechadas",
        );
        await new Promise((r) => setTimeout(r, 400));
        registrar({
          id: "memoria-f1",
          jogo: "memoria",
          nivel: "facil",
          fase: 1,
          variante: 0,
          viewport: "390x844",
          criterio: "virar carta (efeito no aria) e reinício na pausa",
          resultado: "PASS",
          acoes: ["goto", "click carta", "pausa", "reinício"],
          duracaoMs: Date.now() - inicio,
          seed: fixtureHash ?? pacote.geradoEm,
        });
        assert.deepEqual(errosRelevantes(erros), []);
      });

      // Viewport 320.
      {
        const contexto = await navegador.newContext({
          viewport: { width: 320, height: 568 },
          hasTouch: true,
          reducedMotion: "reduce",
        });
        await contexto.route(/localhost:3001|127\.0\.0\.1:3001/, (rota) => rota.abort());
        const pagina = await contexto.newPage();
        const inicio = Date.now();
        await pagina.goto(`${WEB}/laboratorio/jogos`, { waitUntil: "domcontentloaded", timeout: 120_000 });
        await pagina.locator('[data-lab-jogos="indice"]').waitFor({ timeout: 30_000 });
        registrar({
          id: "indice-320",
          jogo: null,
          nivel: null,
          fase: null,
          variante: null,
          viewport: "320x568",
          criterio: "índice legível em 320 px",
          resultado: "PASS",
          acoes: ["goto índice 320"],
          duracaoMs: Date.now() - inicio,
          seed: fixtureHash ?? pacote.geradoEm,
        });
        await contexto.close();
      }
    } finally {
      await navegador.close();
    }

    // Prova no build normal: next build sem a flag, dist separado, 404 e marca ausente.
    matar();
    await new Promise((r) => setTimeout(r, 2000));
    const porta404 = PORTA + 1;
    const webRaiz = join(aqui, "..");
    const dist404 = join(webRaiz, ".next-lab-404");
    await new Promise((resolve, reject) => {
      const build = spawn(
        "npx",
        ["next", "build"],
        {
          cwd: webRaiz,
          env: {
            ...process.env,
            PEF_LABORATORIO_JOGOS: "",
            PEF_NEXT_DIST_DIR: ".next-lab-404",
          },
          stdio: "inherit",
          shell: true,
        },
      );
      build.on("exit", (c) => (c === 0 ? resolve() : reject(new Error(`next build sem flag exit ${c}`))));
    });
    function distContemMarca(dir) {
      if (!existsSync(dir)) return false;
      for (const nome of readdirSync(dir)) {
        const caminho = join(dir, nome);
        const st = statSync(caminho);
        if (st.isDirectory()) {
          if (nome === "node_modules") continue;
          if (distContemMarca(caminho)) return true;
        } else if (/\.(js|json|html|txt|map)$/i.test(nome)) {
          if (readFileSync(caminho, "utf8").includes(MARCA_LAB_JOGOS)) return true;
        }
      }
      return false;
    }
    assert.equal(distContemMarca(dist404), false, "marca do laboratório presente no build normal");
    assert.equal(
      existsSync(join(dist404, "standalone", "apps", "web", ".lab-jogos", "amostras.json")),
      false,
      "fixtures copiadas para o standalone do build normal",
    );
    const semLab = spawn(
      "npx",
      ["next", "start", "--hostname", "127.0.0.1", "--port", String(porta404)],
      {
        cwd: webRaiz,
        env: {
          ...process.env,
          PEF_LABORATORIO_JOGOS: "",
          PEF_NEXT_DIST_DIR: ".next-lab-404",
          PORT: String(porta404),
        },
        stdio: "pipe",
        shell: true,
      },
    );
    const matar404 = () => {
      if (semLab.exitCode != null || semLab.killed) return;
      try {
        if (process.platform === "win32" && semLab.pid) {
          spawn("taskkill", ["/pid", String(semLab.pid), "/t", "/f"], { stdio: "ignore" });
        } else semLab.kill("SIGTERM");
      } catch { /* ignore */ }
    };
    try {
      const inicio404 = Date.now();
      let pronto = false;
      while (Date.now() - inicio404 < 120_000) {
        try {
          const r = await fetch(`http://127.0.0.1:${porta404}/laboratorio/jogos`);
          // next pode demorar a compilar; qualquer resposta HTTP conta como up
          if (r.status === 404 || r.status === 200) {
            pronto = true;
            assert.equal(r.status, 404, `lab sem flag deveria 404, veio ${r.status}`);
            const a = await fetch(`http://127.0.0.1:${porta404}/laboratorio/jogos/amostras`);
            assert.equal(a.status, 404, `amostras sem flag deveria 404, veio ${a.status}`);
            break;
          }
        } catch {
          /* ainda subindo */
        }
        await new Promise((r) => setTimeout(r, 1500));
      }
      assert.ok(pronto, "servidor sem flag não respondeu a tempo");
      registrar({
        id: "isolamento-http-404",
        jogo: null,
        nivel: null,
        fase: null,
        variante: null,
        viewport: null,
        criterio: "build normal sem flag: 404 em /laboratorio/jogos e /amostras, marca ausente do dist",
        resultado: "PASS",
        acoes: [`fetch :${porta404}`],
        duracaoMs: Date.now() - inicio404,
        seed: fixtureHash ?? pacote.geradoEm,
      });
    } finally {
      matar404();
      await new Promise((r) => setTimeout(r, 1500));
    }

    const { execSync } = await import("node:child_process");
    let baseSha = "desconhecido";
    try {
      baseSha = execSync("git rev-parse HEAD", { encoding: "utf8" }).trim();
    } catch { /* ignore */ }

    const relatorio = {
      ticket: "14t-laboratorio-jogos",
      comando: "npm run e2e:lab-jogos -w @pef/web",
      marca: MARCA_LAB_JOGOS,
      baseUrl: WEB,
      baseSha,
      fixtureHash,
      fixtureGeradoEm: pacote.geradoEm,
      duracaoTotalMs: Date.now() - t0,
      casos,
      falhas: casos.filter((c) => c.resultado !== "PASS"),
    };
    const json = JSON.stringify(relatorio, null, 2);
    const hash = createHash("sha256").update(json).digest("hex");
    relatorio.hash = `sha256:${hash}`;
    const saida = join(evidDir, `e2e-lab-jogos-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
    writeFileSync(saida, JSON.stringify(relatorio, null, 2));
    console.log(`[e2e:lab-jogos] evidência ${saida} · ${relatorio.hash}`);
    if (relatorio.falhas.length) process.exit(1);
  } finally {
    matar();
    await new Promise((r) => setTimeout(r, 500));
  }
  process.exit(0);
}

main().catch((erro) => {
  console.error(erro);
  process.exit(1);
});
