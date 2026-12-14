/**
 * Testes do qg.mjs em repositórios Git temporários, sem commits:
 * a base é a árvore vazia e os arquivos ficam não rastreados.
 */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createServer } from "node:http";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import {
  arquivosAlterados,
  calcularFingerprint,
  comandoExiste,
  executarComRecarga,
  ocultar,
  qg2NoTicket,
  recarregarBancoLocal,
  selecionarChecagens,
  sondarSaude,
  urlLocal,
  verificarRequisito,
} from "./qg.mjs";

const QG = join(dirname(fileURLToPath(import.meta.url)), "qg.mjs");
const ARVORE_VAZIA = "4b825dc642cb6eb9a060e54bf8d69288fbee4904";

const critico = {
  nome: "acesso",
  padroes: ["^src/auth/"],
  cmd: "npm run acesso",
  requer: ["docker"],
  perfis: ["qg1", "qg2", "qg3"],
};

function configBase(extra = {}) {
  return {
    estado: "estado.json",
    evidencias: "evidencias",
    fingerprint: { ignorar: ["^estado\\.json", "^evidencias/"] },
    ambiente: { docker: { cmd: 'node -e "process.exit(1)"' } },
    perfis: { qg1: [{ nome: "ok", cmd: "npm run ok" }], qg2: [], qg3: [] },
    criticos: [],
    smokesPorArea: [],
    ...extra,
  };
}

function repo(t, { config = configBase(), arquivos = {}, estado = {} } = {}) {
  const raiz = mkdtempSync(join(tmpdir(), "qg-"));
  t.after(() => rmSync(raiz, { recursive: true, force: true }));
  const gravar = (rel, conteudo) => {
    mkdirSync(dirname(join(raiz, rel)), { recursive: true });
    writeFileSync(join(raiz, rel), typeof conteudo === "string" ? conteudo : JSON.stringify(conteudo));
  };
  assert.equal(spawnSync("git", ["init", "-q"], { cwd: raiz }).status, 0);
  gravar("package.json", {
    name: "x",
    scripts: {
      ok: 'node -e "process.exit(0)"',
      falha: 'node -e "process.exit(3)"',
      acesso: 'node -e "process.exit(0)"',
      muda: "node muda.cjs",
    },
  });
  gravar("esteira.config.json", config);
  gravar("estado.json", { intocado: 1, demandasConcluidas: [{ id: "A" }], demanda: { id: "D-1", tipo: "correcao", verificacao: { nota: "x" } }, ...estado });
  for (const [rel, c] of Object.entries(arquivos)) gravar(rel, c);
  return { raiz, gravar, estado: () => JSON.parse(readFileSync(join(raiz, "estado.json"), "utf8")) };
}

function qg(raiz, ...args) {
  const r = spawnSync(process.execPath, [QG, "--raiz", raiz, "--demanda", "D-1", ...args], { encoding: "utf8" });
  let json = null;
  try {
    json = JSON.parse(r.stdout);
  } catch {
    // erro de uso não emite JSON
  }
  return { exit: r.status, json, erro: r.stderr };
}
const perfil = (raiz, p = "qg1") => qg(raiz, "--perfil", p, "--base", ARVORE_VAZIA);

test("crítico é selecionado em todo perfil quando o padrão casa", () => {
  const config = configBase({ criticos: [critico] });
  for (const p of ["qg1", "qg2", "qg3"]) {
    assert.ok(selecionarChecagens(config, p, ["src/auth/login.ts"]).some((c) => c.nome === "acesso"));
    assert.ok(!selecionarChecagens(config, p, ["src/outro.ts"]).some((c) => c.nome === "acesso"));
  }
});

test("crítico duplicado no perfil continua crítico e obrigatório", () => {
  const config = configBase({
    criticos: [{ ...critico, seExistir: true }],
    perfis: { qg1: [{ nome: "mesmo", cmd: critico.cmd, seExistir: true }] },
  });
  const [item, ...resto] = selecionarChecagens(config, "qg1", ["src/auth/a.ts"]);
  assert.equal(resto.length, 0);
  assert.equal(item.origem, "critico");
  assert.equal(item.seExistir, false);
  assert.deepEqual(item.requer, ["docker"]);
});

test("smoke de área só entra nos perfis declarados", () => {
  const config = configBase({ smokesPorArea: [{ nome: "area", padroes: ["^src/x/"], cmd: "npm run acesso", perfis: ["qg2"] }] });
  assert.ok(!selecionarChecagens(config, "qg1", ["src/x/a"]).some((c) => c.nome === "area"));
  assert.ok(selecionarChecagens(config, "qg2", ["src/x/a"]).some((c) => c.nome === "area"));
});

test("PASS grava evidência e preserva os demais campos do estado", (t) => {
  const r = repo(t, { arquivos: { "src/a.ts": "a" } });
  const { exit, json } = perfil(r.raiz);
  assert.equal(exit, 0);
  assert.equal(json.status, "PASS");
  const e = r.estado();
  assert.equal(e.intocado, 1);
  assert.deepEqual(e.demandasConcluidas, [{ id: "A" }]);
  assert.equal(e.demanda.tipo, "correcao");
  assert.equal(e.demanda.verificacao.nota, "x");
  assert.equal(e.demanda.verificacao.qg1.checagens[0].exit, 0);
  assert.match(e.demanda.fingerprint, /^sha256:[0-9a-f]{64}$/);
  const ev = JSON.parse(readFileSync(join(r.raiz, json.evidencia), "utf8"));
  assert.ok(ev.arquivos["src/a.ts"]);
  assert.equal(ev.arquivos["estado.json"], undefined);
});

test("falha real vira FAIL com exit code", (t) => {
  const r = repo(t, { config: configBase({ perfis: { qg1: [{ nome: "f", cmd: "npm run falha" }] } }) });
  const { exit, json } = perfil(r.raiz);
  assert.equal(exit, 1);
  assert.equal(json.checagens[0].status, "FAIL");
  assert.equal(json.checagens[0].exit, 3);
});

test("sem Docker o crítico fica BLOCKED e não executa", (t) => {
  const r = repo(t, { config: configBase({ criticos: [critico] }), arquivos: { "src/auth/a.ts": "a" } });
  const { exit, json } = perfil(r.raiz);
  const c = json.checagens.find((x) => x.nome === "acesso");
  assert.equal(exit, 1);
  assert.equal(json.status, "BLOCKED");
  assert.equal(c.status, "BLOCKED");
  assert.equal(c.exit, null);
});

test("seExistir ausente é NOT_APPLICABLE; crítico ausente é BLOCKED", (t) => {
  const r = repo(t, {
    config: configBase({
      perfis: { qg1: [{ nome: "t", cmd: "npm run test", seExistir: true }] },
      criticos: [{ ...critico, cmd: "npm run inexistente", seExistir: true, requer: [] }],
    }),
    arquivos: { "src/auth/a.ts": "a" },
  });
  const { json } = perfil(r.raiz);
  assert.equal(json.checagens.find((c) => c.nome === "t").status, "NOT_APPLICABLE");
  assert.equal(json.checagens.find((c) => c.nome === "acesso").status, "BLOCKED");
});

test("checagem que altera arquivos reprova a execução", (t) => {
  const r = repo(t, {
    config: configBase({ perfis: { qg1: [{ nome: "m", cmd: "npm run muda" }] } }),
    arquivos: { "muda.cjs": "require('fs').writeFileSync('src.txt', 'novo')" },
  });
  const { exit, json } = perfil(r.raiz);
  assert.equal(exit, 1);
  assert.match(json.checagens.find((c) => c.nome === "arvore-estavel").motivo, /src\.txt/);
});

test("fingerprint confere; arquivo alterado, novo ou removido diverge", (t) => {
  const r = repo(t, { arquivos: { "src/a.ts": "a", "src/b.ts": "b" } });
  perfil(r.raiz);
  assert.equal(qg(r.raiz, "--verificar-fingerprint").exit, 0);

  r.gravar("src/a.ts", "mudou");
  r.gravar("src/novo.ts", "n");
  rmSync(join(r.raiz, "src/b.ts"));
  const { exit, json } = qg(r.raiz, "--verificar-fingerprint");
  assert.equal(exit, 1);
  assert.deepEqual(json.perfis[0].divergentes, ["src/a.ts", "src/b.ts", "src/novo.ts"]);
});

test("perfil antigo desatualizado reprova mesmo com outro recente", (t) => {
  const r = repo(t, { arquivos: { "src/a.ts": "a" } });
  perfil(r.raiz, "qg1");
  r.gravar("src/a.ts", "mudou");
  perfil(r.raiz, "qg2");
  const { exit, json } = qg(r.raiz, "--verificar-fingerprint");
  assert.equal(exit, 1);
  assert.deepEqual(json.perfis.map((p) => [p.perfil, p.confere]), [["qg1", false], ["qg2", true]]);
});

test("--perfil confere só o perfil pedido; sem registro dele, reprova", (t) => {
  const r = repo(t, { arquivos: { "src/a.ts": "a" } });
  perfil(r.raiz, "qg2");
  r.gravar("src/a.ts", "mudou");
  perfil(r.raiz, "qg1");
  assert.equal(qg(r.raiz, "--verificar-fingerprint", "--perfil", "qg1").exit, 0);
  assert.equal(qg(r.raiz, "--verificar-fingerprint", "--perfil", "qg2").exit, 1);
  assert.equal(qg(r.raiz, "--verificar-fingerprint", "--perfil", "qg3").exit, 1);
  assert.equal(qg(r.raiz, "--verificar-fingerprint").exit, 1);
});

test("perfil reprovado não valida a evidência, mesmo com fingerprint igual", (t) => {
  const r = repo(t, { config: configBase({ perfis: { qg1: [{ nome: "f", cmd: "npm run falha" }] } }) });
  perfil(r.raiz);
  const { exit, json } = qg(r.raiz, "--verificar-fingerprint");
  assert.equal(exit, 1);
  assert.equal(json.perfis[0].confere, true);
});

test("--integral seleciona críticos e áreas sem diff", (t) => {
  const config = configBase({ criticos: [critico], smokesPorArea: [{ nome: "area", padroes: ["^x/"], cmd: "npm run ok", perfis: ["qg3"] }] });
  assert.deepEqual(selecionarChecagens(config, "qg3", []), []);
  assert.deepEqual(selecionarChecagens(config, "qg3", [], true).map((c) => c.nome), ["acesso", "area"]);
  const r = repo(t, { config });
  const { json } = qg(r.raiz, "--perfil", "qg3", "--integral", "--base", ARVORE_VAZIA);
  assert.equal(json.status, "BLOCKED");
});

test("fingerprint sem registro não passa", (t) => {
  assert.equal(qg(repo(t).raiz, "--verificar-fingerprint").exit, 1);
});

test("fingerprint ignora CRLF em texto e distingue binário", (t) => {
  const r = repo(t, { arquivos: { "a.txt": "um\r\ndois\r\n" } });
  const antes = calcularFingerprint(r.raiz, ["a.txt"]).valor;
  r.gravar("a.txt", "um\ndois\n");
  assert.equal(calcularFingerprint(r.raiz, ["a.txt"]).valor, antes);
  r.gravar("a.bin", "\0um\r\n");
  const bin = calcularFingerprint(r.raiz, ["a.bin"]).valor;
  r.gravar("a.bin", "\0um\n");
  assert.notEqual(calcularFingerprint(r.raiz, ["a.bin"]).valor, bin);
});

test("caminhos com acento e espaço são listados literalmente", (t) => {
  const r = repo(t, { arquivos: { "src/ação nova.ts": "a" } });
  assert.ok(arquivosAlterados(r.raiz, ARVORE_VAZIA).includes("src/ação nova.ts"));
});

test("uso inválido sai com exit 2", (t) => {
  const r = repo(t);
  assert.equal(qg(r.raiz, "--perfil", "qg9").exit, 2);
  assert.equal(qg(r.raiz, "--perfil", "qg1", "--base", "nao-existe").exit, 2);
  assert.equal(qg(r.raiz, "--perfil").exit, 2);
  assert.equal(qg(r.raiz, "--demanda", "OUTRA", "--perfil", "qg1", "--base", ARVORE_VAZIA).exit, 2);
  assert.equal(qg(r.raiz, "--demanda", "../x", "--perfil", "qg1", "--base", ARVORE_VAZIA).exit, 2);
});

test("comandoExiste consulta o workspace certo", (t) => {
  const r = repo(t, { arquivos: { "pacotes/um/package.json": { name: "@k/um", scripts: { s: "x" } } } });
  r.gravar("package.json", { workspaces: ["pacotes/*"], scripts: { raiz: "x" } });
  assert.equal(comandoExiste(r.raiz, "npm run s -w @k/um"), true);
  assert.equal(comandoExiste(r.raiz, "npm run raiz -w @k/um"), false);
  assert.equal(comandoExiste(r.raiz, "npm run raiz"), true);
});

test("somente destinos desta máquina contam como locais", () => {
  assert.equal(urlLocal("postgresql://u:p@localhost:5433/x"), true);
  assert.equal(urlLocal("http://127.0.0.1:3001"), true);
  assert.equal(urlLocal("postgresql://u:p@banco.exemplo/x"), false);
  assert.equal(urlLocal("postgresql://u:p@localhost/x?host=banco.exemplo"), false);
  assert.equal(urlLocal("http://localhost.exemplo.com"), false);
  assert.equal(urlLocal("lixo"), false);
});

test("banco remoto em qualquer fonte bloqueia sem revelar o valor", async (t) => {
  const r = repo(t, {
    arquivos: { "a.env": "QG_URL_TESTE=postgresql://u:p@localhost/x", "b.env": 'QG_URL_TESTE="postgresql://u:segredo@remoto.exemplo/x"' },
  });
  const local = { b: { urlEnv: "QG_URL_TESTE", arquivos: ["a.env"] } };
  assert.equal(await verificarRequisito(r.raiz, "b", local), null);
  const misto = { b: { urlEnv: "QG_URL_TESTE", arquivos: ["a.env", "b.env"] } };
  const motivo = await verificarRequisito(r.raiz, "b", misto);
  assert.match(motivo, /não local/);
  assert.doesNotMatch(motivo, /segredo|remoto/);
  assert.match(await verificarRequisito(r.raiz, "nada", {}), /sem definição/);
});

test("saúde tolera conexão derrubada e bloqueia quando persiste", async (t) => {
  let pedidos = 0;
  const servidor = createServer((req, res) => {
    pedidos += 1;
    if (pedidos === 1) return req.socket.destroy();
    res.writeHead(req.url === "/saude" ? 200 : 503).end("ok");
  });
  await new Promise((ok) => servidor.listen(0, "127.0.0.1", ok));
  t.after(() => servidor.close());
  const base = `http://127.0.0.1:${servidor.address().port}`;
  assert.equal(await sondarSaude("api", new URL("/saude", base), { intervaloMs: 10 }), null);
  assert.equal(pedidos, 2);
  assert.match(await sondarSaude("api", new URL("/outra", base), { intervaloMs: 10 }), /respondeu 503/);
  assert.match(await sondarSaude("api", new URL("http://127.0.0.1:1/saude"), { intervaloMs: 10 }), /sem resposta \(/);
});

// --- QG-2 por entrega ---------------------------------------------------------

const NO_TICKET = ["^db/(schema[.]sql|migracoes/)", "^src/auth/"];

test("qg2NoTicket devolve só os arquivos do ticket que casam com os padrões", () => {
  const config = configBase({ qg2NoTicket: NO_TICKET });
  assert.deepEqual(qg2NoTicket(config, ["src/tela.ts", "db/migracoes/1.sql", "src/auth/a.ts"]), ["db/migracoes/1.sql", "src/auth/a.ts"]);
  assert.deepEqual(qg2NoTicket(config, ["src/tela.ts", "db/carga.mjs"]), []);
  assert.deepEqual(qg2NoTicket(configBase(), ["src/auth/a.ts"]), []);
});

test("--gatilho-qg2 olha só o diff desde a base do ticket", (t) => {
  const r = repo(t, { config: configBase({ qg2NoTicket: NO_TICKET }), arquivos: { "src/tela.ts": "a" } });
  const semGatilho = qg(r.raiz, "--gatilho-qg2", "--base-ticket", ARVORE_VAZIA);
  assert.equal(semGatilho.exit, 0);
  assert.deepEqual(semGatilho.json, { qg2NoTicket: false, arquivos: [] });

  r.gravar("db/schema.sql", "x");
  const comGatilho = qg(r.raiz, "--gatilho-qg2", "--base-ticket", ARVORE_VAZIA);
  assert.deepEqual(comGatilho.json, { qg2NoTicket: true, arquivos: ["db/schema.sql"] });
  assert.equal(qg(r.raiz, "--gatilho-qg2", "--base-ticket", "nao-existe").exit, 2);
});

const configEntrega = (extra = {}) => configBase({ referenciaBase: ARVORE_VAZIA, perfis: { qg1: [], qg2: [{ nome: "ok", cmd: "npm run ok" }], qg3: [] }, ...extra });

test("--entrega marca o QG-2 da demanda e --verificar-entrega confere", (t) => {
  const r = repo(t, { config: configEntrega(), arquivos: { "src/a.ts": "a" } });
  const sem = qg(r.raiz, "--verificar-entrega");
  assert.equal(sem.exit, 1);
  assert.match(sem.json.motivo, /sem QG-2 de entrega/);

  perfil(r.raiz, "qg2");
  assert.equal(qg(r.raiz, "--verificar-entrega").exit, 1, "QG-2 de ticket não vale como entrega");

  const { exit, json } = qg(r.raiz, "--perfil", "qg2", "--entrega");
  assert.equal(exit, 0);
  assert.equal(r.estado().demanda.verificacao.qg2.entrega, true);
  assert.equal(JSON.parse(readFileSync(join(r.raiz, json.evidencia), "utf8")).entrega, true);
  const ok = qg(r.raiz, "--verificar-entrega");
  assert.equal(ok.exit, 0);
  assert.equal(ok.json.fingerprint, json.fingerprint);

  r.gravar("src/a.ts", "mudou");
  const divergente = qg(r.raiz, "--verificar-entrega");
  assert.equal(divergente.exit, 1);
  assert.deepEqual(divergente.json.divergentes, ["src/a.ts"]);
});

test("QG-2 de entrega reprovado não libera a homologação", (t) => {
  const r = repo(t, { config: configEntrega({ perfis: { qg2: [{ nome: "f", cmd: "npm run falha" }] } }), arquivos: { "src/a.ts": "a" } });
  assert.equal(qg(r.raiz, "--perfil", "qg2", "--entrega").exit, 1);
  const { exit, json } = qg(r.raiz, "--verificar-entrega");
  assert.equal(exit, 1);
  assert.match(json.motivo, /FAIL/);
});

test("--entrega exige o diff inteiro desde referenciaBase e perfil qg2 ou qg3", (t) => {
  const r = repo(t, { config: configEntrega({ referenciaBase: "HEAD" }), arquivos: { "src/a.ts": "a" } });
  const git = (...a) => assert.equal(spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", ...a], { cwd: r.raiz }).status, 0);
  git("add", "-A");
  git("commit", "-qm", "base");
  r.gravar("src/b.ts", "b");
  assert.equal(qg(r.raiz, "--perfil", "qg2", "--entrega", "--base", ARVORE_VAZIA).exit, 2);
  assert.equal(qg(r.raiz, "--perfil", "qg2", "--entrega", "--base", "HEAD").exit, 0);
  assert.equal(qg(r.raiz, "--perfil", "qg1", "--entrega").exit, 2);
});

test("demanda sem código fora dos ignorados dispensa o QG-2 de entrega", (t) => {
  const ignorar = ["^estado\\.json", "^evidencias/", "^package\\.json$", "^esteira\\.config\\.json$"];
  const r = repo(t, { config: configEntrega({ fingerprint: { ignorar } }) });
  const { exit, json } = qg(r.raiz, "--verificar-entrega");
  assert.equal(exit, 0);
  assert.match(json.motivo, /sem código/);
});

// --- Base imutável da demanda -------------------------------------------------

function gitRepo(raiz, ...a) {
  const r = spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", ...a], { cwd: raiz, encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout.trim();
}

function repoBaseFixa(t) {
  const r = repo(t, { config: configEntrega({ referenciaBase: "origin/develop" }), arquivos: { "src/a.ts": "a" } });
  gitRepo(r.raiz, "add", "-A");
  gitRepo(r.raiz, "commit", "-qm", "base");
  const base = gitRepo(r.raiz, "rev-parse", "HEAD");
  gitRepo(r.raiz, "update-ref", "refs/remotes/origin/develop", base);
  return { ...r, base, fixar: () => {
    const estado = r.estado();
    estado.demanda.referenciaBase = base;
    r.gravar("estado.json", estado);
  }, avancar: () => {
    gitRepo(r.raiz, "add", "-A");
    gitRepo(r.raiz, "commit", "-qm", "avanço");
    const head = gitRepo(r.raiz, "rev-parse", "HEAD");
    gitRepo(r.raiz, "update-ref", "refs/remotes/origin/develop", head);
    return head;
  } };
}

test("a base fixa da demanda cobre commits mesmo quando origin/develop avança; base explícita vale só no ticket", (t) => {
  const r = repoBaseFixa(t);
  r.fixar();
  r.gravar("src/b.ts", "b");
  const head = r.avancar();
  assert.notEqual(head, r.base);
  const entrega = qg(r.raiz, "--perfil", "qg2", "--entrega");
  assert.equal(entrega.exit, 0, entrega.erro);
  assert.equal(entrega.json.base.sha, r.base);
  const ev = JSON.parse(readFileSync(join(r.raiz, entrega.json.evidencia), "utf8"));
  assert.ok(ev.arquivos["src/b.ts"]);
  assert.equal(qg(r.raiz, "--verificar-entrega").json.fingerprint, entrega.json.fingerprint);
  assert.equal(qg(r.raiz, "--perfil", "qg2", "--entrega", "--base", head).exit, 2);
  const ticket = qg(r.raiz, "--perfil", "qg1", "--base", head);
  assert.equal(ticket.exit, 0);
  assert.equal(ticket.json.base.sha, head);
  assert.equal(r.estado().demanda.referenciaBase, r.base);
  const avulsa = qg(r.raiz, "--checagem", "ok");
  assert.equal(avulsa.exit, 0);
  assert.equal(avulsa.json.base.sha, r.base);
  const avulsaTicket = qg(r.raiz, "--checagem", "ok", "--base", head);
  assert.equal(avulsaTicket.json.base.sha, head);
  r.gravar("src/b.ts", "mudou");
  assert.equal(qg(r.raiz, "--verificar-entrega").exit, 1);
});

test("legado sem referenciaBase adota base da evidência de entrega e não o origin/develop avançado", (t) => {
  const r = repoBaseFixa(t);
  r.gravar("src/b.ts", "b");
  const entrega = qg(r.raiz, "--perfil", "qg2", "--entrega");
  assert.equal(entrega.exit, 0);
  assert.equal(r.estado().demanda.referenciaBase, r.base, "primeira entrega fixa o fallback");
  const estado = r.estado();
  delete estado.demanda.referenciaBase;
  r.gravar("estado.json", estado);
  r.avancar();
  const verificacao = qg(r.raiz, "--verificar-entrega");
  assert.equal(verificacao.exit, 0);
  assert.equal(verificacao.json.fingerprint, entrega.json.fingerprint);
  const nova = qg(r.raiz, "--perfil", "qg2", "--entrega");
  assert.equal(nova.json.base.sha, r.base);
  assert.equal(r.estado().demanda.referenciaBase, r.base);
});

test("diff vazio não dispensa entrega com evidência divergente ou de outra base", (t) => {
  const r = repoBaseFixa(t);
  r.fixar();
  r.gravar("src/b.ts", "b");
  assert.equal(qg(r.raiz, "--perfil", "qg2", "--entrega").exit, 0);
  rmSync(join(r.raiz, "src/b.ts"));
  const divergente = qg(r.raiz, "--verificar-entrega");
  assert.equal(divergente.exit, 1);
  assert.match(divergente.json.motivo, /fingerprint divergente/);
  const estado = r.estado();
  estado.demanda.verificacao.qg2.base = ARVORE_VAZIA;
  r.gravar("estado.json", estado);
  const outraBase = qg(r.raiz, "--verificar-entrega");
  assert.equal(outraBase.exit, 1);
  assert.match(outraBase.json.motivo, /com base .* esperada/);
});

test("referenciaBase de demanda não pode ser ref móvel, SHA ausente ou commit não ancestral", (t) => {
  const r = repoBaseFixa(t);
  for (const base of ["origin/develop", "0".repeat(40)]) {
    const estado = r.estado();
    estado.demanda.referenciaBase = base;
    r.gravar("estado.json", estado);
    assert.equal(qg(r.raiz, "--perfil", "qg2", "--entrega").exit, 2);
  }
  r.gravar("src/b.ts", "b");
  const outroHead = r.avancar();
  gitRepo(r.raiz, "checkout", "--detach", r.base);
  const estado = r.estado();
  estado.demanda.referenciaBase = outroHead;
  r.gravar("estado.json", estado);
  const invalida = qg(r.raiz, "--verificar-entrega");
  assert.equal(invalida.exit, 2);
  assert.match(invalida.erro, /não é ancestral/);
});

test("verificar-fingerprint expõe cobertura integral e entrega para decidir reuso do QG-3", (t) => {
  const r = repoBaseFixa(t);
  r.fixar();
  r.gravar("src/b.ts", "b");
  assert.equal(qg(r.raiz, "--perfil", "qg3", "--entrega", "--integral").exit, 0);
  const validado = qg(r.raiz, "--verificar-fingerprint", "--perfil", "qg3");
  assert.equal(validado.exit, 0);
  assert.equal(validado.json.perfis[0].integral, true);
  assert.equal(validado.json.perfis[0].entrega, true);
  assert.equal(validado.json.perfis[0].base, r.base);
  assert.equal(validado.json.perfis[0].head, gitRepo(r.raiz, "rev-parse", "HEAD"));
  r.gravar("src/b.ts", "mudou");
  assert.equal(qg(r.raiz, "--verificar-fingerprint", "--perfil", "qg3").exit, 1);
});

// --- Build reaproveitado ------------------------------------------------------

function repoBuild(t, cmd = "npm run conta") {
  const contador = join(mkdtempSync(join(tmpdir(), "qg-contador-")), "n.txt");
  writeFileSync(contador, "");
  const anterior = process.env.QG_CONTADOR;
  process.env.QG_CONTADOR = contador;
  t.after(() => {
    if (anterior === undefined) delete process.env.QG_CONTADOR;
    else process.env.QG_CONTADOR = anterior;
    rmSync(dirname(contador), { recursive: true, force: true });
  });
  const build = { nome: "build", cmd, reaproveitavel: true };
  const r = repo(t, {
    config: configBase({ referenciaBase: ARVORE_VAZIA, perfis: { qg1: [], qg2: [build], qg3: [build] } }),
    arquivos: { "src/a.ts": "a" },
  });
  r.gravar("package.json", {
    name: "x",
    scripts: { conta: "node -e \"require('fs').appendFileSync(process.env.QG_CONTADOR, 'x')\"", falha: 'node -e "process.exit(3)"' },
  });
  return { ...r, execucoes: () => readFileSync(contador, "utf8").length };
}

test("--construir registra o build e o QG-2 o reaproveita com o mesmo fingerprint", (t) => {
  const r = repoBuild(t);
  const construir = qg(r.raiz, "--construir", "--base", ARVORE_VAZIA);
  assert.equal(construir.exit, 0);
  assert.equal(construir.json.status, "PASS");
  assert.equal(r.execucoes(), 1);

  const { exit, json } = perfil(r.raiz, "qg2");
  assert.equal(exit, 0, "o registro local não altera a árvore");
  const build = json.checagens.find((c) => c.nome === "build");
  assert.equal(build.status, "PASS");
  assert.match(build.motivo, /^reaproveitado/);
  assert.equal(r.execucoes(), 1);
  const ev = JSON.parse(readFileSync(join(r.raiz, json.evidencia), "utf8"));
  assert.equal(ev.checagens.find((c) => c.nome === "build").reaproveitado, true);

  r.gravar("src/a.ts", "mudou");
  const depois = perfil(r.raiz, "qg2").json.checagens.find((c) => c.nome === "build");
  assert.equal(depois.motivo, undefined);
  assert.equal(r.execucoes(), 2);
});

test("build PASS do QG-2 vale para o QG-3 seguinte", (t) => {
  const r = repoBuild(t);
  perfil(r.raiz, "qg2");
  const build = perfil(r.raiz, "qg3").json.checagens.find((c) => c.nome === "build");
  assert.match(build.motivo, /^reaproveitado/);
  assert.equal(r.execucoes(), 1);
});

test("build reprovado não é reaproveitado", (t) => {
  const r = repoBuild(t, "npm run falha");
  assert.equal(qg(r.raiz, "--construir", "--base", ARVORE_VAZIA).exit, 1);
  const build = perfil(r.raiz, "qg2").json.checagens.find((c) => c.nome === "build");
  assert.equal(build.status, "FAIL");
  assert.equal(build.exit, 3);
});

// --- Checagem avulsa e recarga do banco local -----------------------------------

const BANCO_LOCAL = { urlEnv: "QG_BANCO_TESTE_INEXISTENTE", padrao: "postgresql://u:p@localhost:5433/x" };

function repoRecarga(t, extra = {}) {
  const smoke = (nome, cmd = "npm run sonda") => ({ nome, padroes: ["^src/"], cmd, requer: ["banco"], perfis: ["qg2"] });
  const r = repo(t, {
    config: configBase({
      fingerprint: { ignorar: ["^estado\\.json", "^evidencias/", "^carga\\.(ok|log)$"] },
      ambiente: { banco: BANCO_LOCAL },
      perfis: { qg1: [], qg2: [], qg3: [] },
      smokesPorArea: [smoke("smoke-a"), smoke("smoke-b", "npm run smoke-b"), { nome: "e2e-x", padroes: ["^outra/"], cmd: "npm run ok", perfis: ["qg2"] }],
      recargaLocal: { requisito: "banco", cmds: ["npm run recarga"] },
      ...extra,
    }),
    arquivos: { "src/a.ts": "a" },
  });
  r.gravar("package.json", {
    name: "x",
    scripts: {
      ok: 'node -e "process.exit(0)"',
      sonda: "node -e \"process.exit(require('fs').existsSync('carga.ok') ? 0 : 4)\"",
      "smoke-b": 'node -e "process.exit(5)"',
      recarga: "node -e \"if (process.env.ESTEIRA_PREPARAR_BANCO === '1') { require('fs').writeFileSync('carga.ok', ''); require('fs').appendFileSync('carga.log', 'x'); }\"",
    },
  });
  return { ...r, recargas: () => { try { return readFileSync(join(r.raiz, "carga.log"), "utf8").length; } catch { return 0; } } };
}

test("--checagem roda só a checagem pedida, mesmo sem casar padrões, e grava evidência", (t) => {
  const r = repoRecarga(t);
  const { exit, json } = qg(r.raiz, "--checagem", "e2e-x", "--base", ARVORE_VAZIA);
  assert.equal(exit, 0);
  assert.equal(json.status, "PASS");
  assert.deepEqual(json.checagens.map((c) => c.nome), ["e2e-x"]);
  assert.match(json.fingerprint, /^sha256:/);
  const ev = JSON.parse(readFileSync(join(r.raiz, json.evidencia), "utf8"));
  assert.equal(ev.checagem, "e2e-x");
  assert.ok(ev.arquivos["src/a.ts"]);
  const e = r.estado();
  assert.equal(e.demanda.verificacao.avulsas["e2e-x"].status, "PASS");
  assert.equal(e.demanda.verificacao.avulsas["e2e-x"].fingerprint, json.fingerprint);
  assert.equal(e.demanda.verificacao.nota, "x");
  assert.equal(e.demanda.fingerprint, undefined, "checagem avulsa não substitui o fingerprint do perfil");
  assert.equal(qg(r.raiz, "--checagem", "nao-existe", "--base", ARVORE_VAZIA).exit, 2);
  assert.equal(qg(r.raiz, "--checagem", "e2e-x", "--perfil", "qg1").exit, 2);
});

test("smoke que falha recarrega o banco local uma vez e repete só ele", (t) => {
  const r = repoRecarga(t);
  const { exit, json } = perfil(r.raiz, "qg2");
  const a = json.checagens.find((c) => c.nome === "smoke-a");
  const b = json.checagens.find((c) => c.nome === "smoke-b");
  assert.equal(a.status, "PASS");
  assert.equal(b.status, "FAIL", "falha depois da recarga é real");
  assert.equal(r.recargas(), 1, "uma recarga por execução");
  assert.equal(exit, 1);
  const ev = JSON.parse(readFileSync(join(r.raiz, json.evidencia), "utf8"));
  const evA = ev.checagens.find((c) => c.nome === "smoke-a");
  assert.equal(evA.recarga.reaplicada, true);
  assert.equal(evA.recarga.primeiraTentativa.status, "FAIL");
  assert.equal(evA.recarga.primeiraTentativa.exit, 4);
  assert.equal(ev.checagens.find((c) => c.nome === "smoke-b").recarga, undefined);
  assert.equal(r.estado().demanda.verificacao.qg2.checagens.find((c) => c.nome === "smoke-a").recarga, "reaplicada");
});

test("--checagem também recarrega o banco local antes de declarar FAIL", (t) => {
  const r = repoRecarga(t);
  const { exit, json } = qg(r.raiz, "--checagem", "smoke-a", "--base", ARVORE_VAZIA);
  assert.equal(exit, 0);
  assert.equal(json.checagens[0].recarga.reaplicada, true);
  assert.equal(r.recargas(), 1);
});

test("sem recargaLocal, ou com o smoke em exceto, a falha não recarrega", (t) => {
  const sem = repoRecarga(t, { recargaLocal: undefined });
  assert.equal(perfil(sem.raiz, "qg2").json.checagens.find((c) => c.nome === "smoke-a").status, "FAIL");
  assert.equal(sem.recargas(), 0);
  const exceto = repoRecarga(t, { recargaLocal: { requisito: "banco", cmds: ["npm run recarga"], exceto: ["smoke-a", "smoke-b"] } });
  assert.equal(perfil(exceto.raiz, "qg2").json.checagens.find((c) => c.nome === "smoke-a").status, "FAIL");
  assert.equal(exceto.recargas(), 0);
});

test("servidores locais: conferidos antes da checagem, API parada antes da recarga e conferida de novo", async (t) => {
  const r = repoRecarga(t);
  const config = JSON.parse(readFileSync(join(r.raiz, "esteira.config.json"), "utf8"));
  const passos = [];
  const servidores = {
    garantir: async (requer) => (passos.push(`garantir ${requer.join(",")}`), { motivo: null, acoes: ["api-local: reiniciada"] }),
    parar: async (req) => (passos.push(`parar ${req} carga=${r.recargas()}`), null),
  };
  const item = { ...config.smokesPorArea[0], origem: "area" };
  const c = await executarComRecarga(r.raiz, item, config, {}, { recarregado: false, servidores });
  assert.equal(c.status, "PASS");
  assert.deepEqual(passos, ["garantir banco", "parar api-local carga=0", "garantir banco"]);
  assert.equal(r.recargas(), 1);
  assert.deepEqual(c.servidores, ["api-local: reiniciada", "api-local: reiniciada"], "ações das duas tentativas");
});

test("servidor local que não fica no build do disco bloqueia a checagem sem rodá-la", async (t) => {
  const r = repoRecarga(t);
  const config = JSON.parse(readFileSync(join(r.raiz, "esteira.config.json"), "utf8"));
  const servidores = { garantir: async () => ({ motivo: "web-local: sem build", acoes: [] }), parar: async () => null };
  const item = { ...config.smokesPorArea[0], origem: "area" };
  const c = await executarComRecarga(r.raiz, item, config, {}, { recarregado: false, servidores });
  assert.equal(c.status, "BLOCKED");
  assert.equal(c.motivo, "web-local: sem build");
  assert.equal(r.recargas(), 0);
});

test("recarga nunca roda contra banco fora desta máquina", async (t) => {
  const r = repoRecarga(t);
  const remoto = { ...configBase(), ambiente: { banco: { urlEnv: "QG_BANCO_TESTE_INEXISTENTE", padrao: "postgresql://u:segredo@banco.exemplo/x" } }, recargaLocal: { requisito: "banco", cmds: ["npm run recarga"] } };
  const res = await recarregarBancoLocal(r.raiz, remoto);
  assert.equal(res.ok, false);
  assert.match(res.motivo, /não é local/);
  assert.doesNotMatch(res.motivo, /segredo|exemplo/);
  assert.equal(r.recargas(), 0);
});

test("segredos são ocultados na saída", () => {
  const s = ocultar("postgresql://u:abc@h/x TOKEN=def senha: ghi\nCookie: sid=jkl");
  assert.doesNotMatch(s, /abc|def|ghi|jkl/);
});
