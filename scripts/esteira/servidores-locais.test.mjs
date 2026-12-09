/**
 * Servidores locais do portão (ticket 18 do V2-EXPERIENCIA): web e API que servem um build
 * mais velho que o do disco são reiniciadas antes da checagem; a API para antes da recarga.
 * Processos, portas e relógio são falsos: nenhum servidor real sobe aqui.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { criarServidoresLocais, desatualizado, urlLocal } from "./servidores-locais.mjs";

const CONFIG = {
  ambiente: {
    "api-local": { urlEnv: "QG_TESTE_API_INEXISTENTE", padrao: "http://localhost:3001", caminho: "/saude" },
    "web-local": { urlEnv: "QG_TESTE_WEB_INEXISTENTE", padrao: "http://localhost:3000", caminho: "/" },
  },
  ambienteTela: {
    dirWeb: "web",
    buildWeb: ".next/BUILD_ID",
    iniciarWeb: { modulo: "next/dist/bin/next", args: ["start", "--port", "{porta}"] },
    dirApi: "api",
    buildApi: "dist/main.js",
    portaApiEnv: "API_PORT",
    envApi: { OPERADORES_TESTE: "operador@exemplo.local" },
  },
};

const T = (h) => new Date(`2026-12-09T${h}:00Z`);

/** Máquina falsa: processos por porta, builds por caminho e o registro do que aconteceu. */
function maquina({ processos = {}, builds = {} } = {}) {
  const portas = { ...processos };
  const log = [];
  let proximoPid = 900;
  const deps = {
    processoNaPorta: (porta) => portas[porta] ?? null,
    encerrarProcesso: (pid) => {
      log.push(`encerrar ${pid}`);
      for (const [p, proc] of Object.entries(portas)) if (proc.pid === pid) delete portas[p];
    },
    iniciar: ({ requisito, porta, comando, args, env }) => {
      const pid = proximoPid++;
      log.push(`iniciar ${requisito}`);
      portas[porta] = { pid, inicio: T("23:00") };
      return { pid, comando, args, env, exitCode: null };
    },
    responde: async (url) => Object.keys(portas).includes(new URL(url).port),
    mtime: (caminho) => {
      const chave = Object.keys(builds).find((k) => caminho.replaceAll("\\", "/").endsWith(k));
      return chave ? builds[chave] : null;
    },
    esperar: async () => {},
    resolverModulo: () => "next.js",
  };
  return { deps, log, portas };
}

test("processo iniciado antes do build é desatualizado", () => {
  assert.equal(desatualizado(T("13:15"), T("15:33")), true);
  assert.equal(desatualizado(T("16:00"), T("15:33")), false);
});

test("web que serve build mais velho que o do disco é reiniciada antes da checagem", async () => {
  const m = maquina({
    processos: { 3000: { pid: 27228, inicio: T("13:15") }, 3001: { pid: 21612, inicio: T("16:00") } },
    builds: { ".next/BUILD_ID": T("15:33"), "dist/main.js": T("15:32") },
  });
  const s = criarServidoresLocais("/raiz", CONFIG, { banco: "postgresql://u:p@localhost:5433/x" }, m.deps);
  const r = await s.garantir(["docker", "api-local", "banco-local", "web-local"]);
  assert.equal(r.motivo, null);
  assert.deepEqual(m.log, ["encerrar 27228", "iniciar web-local"], "API atual fica; só a web velha é trocada");
  assert.match(r.acoes.join(" "), /web-local.*reiniciada/);
});

test("API iniciada antes do build também é reiniciada, com o ambiente do adaptador", async () => {
  const m = maquina({
    processos: { 3001: { pid: 21612, inicio: T("13:15") } },
    builds: { "dist/main.js": T("15:32") },
  });
  let iniciada;
  const iniciar = m.deps.iniciar;
  m.deps.iniciar = (o) => (iniciada = iniciar(o));
  const s = criarServidoresLocais("/raiz", CONFIG, { banco: "postgresql://u:p@localhost:5433/x" }, m.deps);
  assert.equal((await s.garantir(["api-local"])).motivo, null);
  assert.deepEqual(m.log, ["encerrar 21612", "iniciar api-local"]);
  assert.equal(iniciada.env.API_PORT, "3001");
  assert.equal(iniciada.env.DATABASE_URL, "postgresql://u:p@localhost:5433/x");
  assert.equal(iniciada.env.OPERADORES_TESTE, "operador@exemplo.local");
});

test("servidor ausente sobe; servidor atual não é tocado; a segunda consulta não repete", async () => {
  const m = maquina({
    processos: { 3001: { pid: 21612, inicio: T("16:00") } },
    builds: { ".next/BUILD_ID": T("15:33"), "dist/main.js": T("15:32") },
  });
  const s = criarServidoresLocais("/raiz", CONFIG, { banco: "postgresql://u:p@localhost:5433/x" }, m.deps);
  await s.garantir(["api-local", "web-local"]);
  await s.garantir(["api-local", "web-local"]);
  assert.deepEqual(m.log, ["iniciar web-local"]);
});

test("sem build no disco a checagem bloqueia em vez de testar o servidor antigo", async () => {
  const m = maquina({ processos: { 3000: { pid: 1, inicio: T("13:15") } } });
  const s = criarServidoresLocais("/raiz", CONFIG, {}, m.deps);
  const r = await s.garantir(["web-local"]);
  assert.match(r.motivo, /web-local.*sem build/);
  assert.deepEqual(m.log, []);
});

test("API para antes da recarga (libera o motor Prisma) e volta na checagem seguinte", async () => {
  const m = maquina({
    processos: { 3001: { pid: 21612, inicio: T("16:00") } },
    builds: { "dist/main.js": T("15:32") },
  });
  const s = criarServidoresLocais("/raiz", CONFIG, { banco: "postgresql://u:p@localhost:5433/x" }, m.deps);
  assert.equal(await s.parar("api-local"), null);
  assert.equal(m.portas[3001], undefined);
  await s.garantir(["api-local"]);
  assert.deepEqual(m.log, ["encerrar 21612", "iniciar api-local"]);
});

test("encerrar derruba só o que o portão iniciou", async () => {
  const m = maquina({
    processos: { 3001: { pid: 21612, inicio: T("16:00") } },
    builds: { ".next/BUILD_ID": T("15:33"), "dist/main.js": T("15:32") },
  });
  const s = criarServidoresLocais("/raiz", CONFIG, { banco: "postgresql://u:p@localhost:5433/x" }, m.deps);
  await s.garantir(["api-local", "web-local"]);
  s.encerrar();
  assert.deepEqual(m.log, ["iniciar web-local", "encerrar 900"]);
});

test("destino não local nunca é encerrado nem iniciado", async () => {
  process.env.QG_TESTE_WEB_REMOTA = "https://web.exemplo";
  try {
    const config = { ...CONFIG, ambiente: { ...CONFIG.ambiente, "web-local": { urlEnv: "QG_TESTE_WEB_REMOTA", caminho: "/" } } };
    const m = maquina({ processos: { 443: { pid: 7, inicio: T("01:00") } }, builds: { ".next/BUILD_ID": T("15:33") } });
    const s = criarServidoresLocais("/raiz", config, {}, m.deps);
    assert.equal((await s.garantir(["web-local"])).motivo, null);
    assert.deepEqual(m.log, []);
  } finally {
    delete process.env.QG_TESTE_WEB_REMOTA;
  }
});

test("banco não local recusa subir a API", async () => {
  const m = maquina({ builds: { "dist/main.js": T("15:32") } });
  const s = criarServidoresLocais("/raiz", CONFIG, { banco: "postgresql://u:segredo@banco.exemplo/x" }, m.deps);
  const r = await s.garantir(["api-local"]);
  assert.match(r.motivo, /não local/);
  assert.doesNotMatch(r.motivo, /segredo|exemplo/);
  assert.deepEqual(m.log, []);
});

test("urlLocal continua aceitando só esta máquina", () => {
  assert.equal(urlLocal("http://127.0.0.1:3001"), true);
  assert.equal(urlLocal("postgresql://u:p@localhost/x?host=banco.exemplo"), false);
});
