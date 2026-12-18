import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);

test("package.json do F1 não declara checkpoint-sqlite nem langsmith direto", () => {
  const pkg = require(join(raiz, "package.json")) as {
    dependencies: Record<string, string>;
    devDependencies: Record<string, string>;
    engines: { node: string };
  };
  const todas = { ...pkg.dependencies, ...pkg.devDependencies };
  assert.equal(todas["@langchain/langgraph-checkpoint-sqlite"], undefined);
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

test("node --permission disponível; sonda escrita fora registrada como política", () => {
  const r = spawnSync(
    process.execPath,
    ["--permission", "-e", "console.log(typeof process.permission)"],
    { encoding: "utf8" },
  );
  assert.equal(r.status, 0);
  assert.match(r.stdout, /object/);
  // Não contornar revisão: não tentamos escrever fora do pacote nesta suíte.
  // Rede: Node 24.24.0 sem --allow-net; bloqueio físico de egress ≠ espiões.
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
