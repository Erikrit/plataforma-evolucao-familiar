import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);

test("package.json pina SQLite 1.1.1/12.11.1 e não declara langsmith direto", () => {
  const pkg = require(join(raiz, "package.json")) as {
    dependencies: Record<string, string>;
    devDependencies: Record<string, string>;
    engines: { node: string };
  };
  const todas = { ...pkg.dependencies, ...pkg.devDependencies };
  assert.equal(todas["@langchain/langgraph-checkpoint-sqlite"], "1.1.1");
  assert.equal(todas["better-sqlite3"], "12.11.1");
  assert.equal(todas.langsmith, undefined);
  assert.equal(pkg.dependencies["@langchain/langgraph"], "1.8.1");
  assert.equal(pkg.dependencies["@langchain/core"], "1.5.6");
  assert.equal(pkg.dependencies.zod, "4.6.6");
  assert.equal(pkg.devDependencies.typescript, "5.8.3");
  assert.equal(
    (pkg as { engines: { node: string } }).engines.node,
    "24.24.0",
  );
});

test(".npmrc ignora scripts", () => {
  const txt = require("node:fs").readFileSync(join(raiz, ".npmrc"), "utf8");
  assert.match(txt, /ignore-scripts\s*=\s*true/);
});

test("node --permission: API presente; negação efetiva de escrita fora não demonstrada nesta suíte", () => {
  const r = spawnSync(
    process.execPath,
    ["--permission", "-e", "console.log(typeof process.permission)"],
    { encoding: "utf8" },
  );
  assert.equal(r.status, 0);
  assert.match(r.stdout, /object/);
  // Sonda de escrita fora do pacote foi bloqueada por revisão automática na F1-BASE.
  // Esta atividade não repete nem contorna a sonda. API disponível ≠ negação efetiva.
});

test("runtime do pacote não referencia publicação, ativação nem Git de escrita", async () => {
  const { readFileSync, readdirSync } = await import("node:fs");
  const { join } = await import("node:path");
  const arquivos: string[] = [];
  const varrer = (dir: string) => {
    for (const nome of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, nome.name);
      if (nome.isDirectory()) varrer(p);
      else if (nome.name.endsWith(".ts")) arquivos.push(p);
    }
  };
  varrer(join(raiz, "src"));
  const juntos = arquivos.map((f) => readFileSync(f, "utf8")).join("\n");
  assert.equal(/publicacao\.mjs|ativacao\.mjs|git\s+commit|git\s+push/.test(juntos), false);
});

test("dry-run CLI recusa --executor-real", () => {
  const r = spawnSync(
    process.execPath,
    ["--import", "tsx", join(raiz, "src/cli/dry-run.ts"), "--executor-real"],
    { encoding: "utf8", cwd: raiz },
  );
  assert.notEqual(r.status, 0);
  assert.match(r.stderr + r.stdout, /EXECUTOR_REAL_RECUSADO/);
});
