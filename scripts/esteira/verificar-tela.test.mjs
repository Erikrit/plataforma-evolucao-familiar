import assert from "node:assert/strict";
import { mkdtempSync, rmSync, existsSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { carregarNavegador, expandirRota, nomeArquivo, prepararAmbiente, resumir, rotasDoDiff, verificarRotas } from "./verificar-tela.mjs";

test("com a API de pé, só a web sobe: banco não é preparado de novo", async (t) => {
  const raiz = mkdtempSync(join(tmpdir(), "tela-amb-"));
  const api = createServer((req, res) => res.writeHead(req.url === "/saude" ? 200 : 404).end("ok"));
  await new Promise((ok) => api.listen(0, "127.0.0.1", ok));
  t.after(() => {
    api.close();
    rmSync(raiz, { recursive: true, force: true });
  });
  const marca = `node -e "require('fs').writeFileSync('preparou.txt', 'x')"`;
  const config = {
    ambiente: { "api-local": { urlEnv: "TELA_API_TESTE_INEXISTENTE", padrao: `http://127.0.0.1:${api.address().port}`, caminho: "/saude" } },
    ambienteTela: { dirWeb: ".", buildWeb: "sem-build", dirApi: ".", subirBanco: marca, prepararBanco: [marca] },
  };
  // A web não responde e não tem build: o ambiente para aí, depois de decidir sobre a API.
  await assert.rejects(prepararAmbiente(raiz, config, "http://127.0.0.1:1"), /web sem build/);
  assert.equal(existsSync(join(raiz, "preparou.txt")), false);
});

const PAGINA = `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><title>Exemplo</title>
<style>
  .gira { width: 60px; height: 60px; background: #036; animation: gira 1s linear infinite; }
  @keyframes gira { to { transform: rotate(360deg); } }
  .calmo { width: 60px; height: 60px; background: #063; animation: gira 1s linear infinite; }
  @media (prefers-reduced-motion: reduce) { .calmo { animation: none; } }
</style></head>
<body><main>
  <h1>Página de exemplo</h1>
  <button style="width:20px;height:20px;padding:0">x</button>
  <button style="width:48px;height:48px">Ok</button>
  <div class="gira"></div><div class="calmo"></div>
  <script>console.error("falha de exemplo")</script>
</main></body></html>`;

test("rotasDoDiff escolhe rotas pelas áreas tocadas, sem repetir", () => {
  const config = {
    telasPorArea: [
      { padroes: ["^web/src/a/"], rotas: ["/a", "/comum"], perfil: "admin" },
      { padroes: ["^web/src/b/"], rotas: ["/b"], perfil: "admin" },
      { padroes: ["^web/src/"], rotas: ["/comum"], perfil: "admin" },
    ],
  };
  assert.deepEqual(rotasDoDiff(config, ["web/src/a/x.tsx"]), [
    { rota: "/a", perfil: "admin" },
    { rota: "/comum", perfil: "admin" },
  ]);
  assert.deepEqual(rotasDoDiff(config, ["api/src/x.ts"]), []);
});

test("expandirRota troca as chaves do perfil e recusa chave ausente", () => {
  assert.equal(expandirRota("/f/{familia}/pessoas/{pessoa}", { familia: "oliveira", pessoa: "p1" }), "/f/oliveira/pessoas/p1");
  assert.throws(() => expandirRota("/f/{familia}", {}), /familia/);
  assert.equal(nomeArquivo("/f/oliveira/pessoas", 390), "f_oliveira_pessoas-390.png");
  assert.equal(nomeArquivo("/", 320), "raiz-320.png");
});

test("resumir falha só com console ou axe sério/crítico", () => {
  const base = { caminho: "/x", largura: 320, console: [], axe: [], alvosPequenos: [{ alvo: "a" }], animacoes: [{ nome: "gira" }] };
  assert.equal(resumir([base]).status, "PASS");
  assert.equal(resumir([{ ...base, axe: [{ id: "region", impacto: "moderate" }] }]).status, "PASS");
  assert.equal(resumir([{ ...base, axe: [{ id: "button-name", impacto: "critical" }] }]).status, "FAIL");
  assert.equal(resumir([{ ...base, console: ["erro"] }]).status, "FAIL");
});

test("página estática: captura, console, alvo pequeno e animação sem movimento reduzido", async (t) => {
  let navegador;
  try {
    navegador = await carregarNavegador();
  } catch (erro) {
    t.skip(`sem navegador: ${erro.message}`);
    return;
  }
  const servidor = createServer((_, res) => res.writeHead(200, { "content-type": "text/html; charset=utf-8" }).end(PAGINA));
  await new Promise((r) => servidor.listen(0, "127.0.0.1", r));
  const saida = mkdtempSync(join(tmpdir(), "verificar-tela-"));
  try {
    const resumo = await verificarRotas({
      ...navegador,
      urlBase: `http://127.0.0.1:${servidor.address().port}`,
      rotas: [{ rota: "/", caminho: "/" }],
      saida,
      larguras: [320],
    });
    const [r] = resumo.resultados;
    assert.equal(resumo.status, "FAIL");
    assert.ok(existsSync(r.captura), "captura gravada");
    assert.ok(r.console.some((c) => c.includes("falha de exemplo")));
    assert.ok(r.alvosPequenos.some((a) => a.largura === 20 && !a.aviso), "botão 20×20 apontado");
    assert.ok(!r.alvosPequenos.some((a) => a.largura === 48), "botão 48×48 aceito");
    assert.equal(r.animacoes.length, 1, "só a animação sem prefers-reduced-motion");
  } finally {
    servidor.close();
    rmSync(saida, { recursive: true, force: true });
  }
});
