import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ambienteSemTelemetria } from "../src/ambiente/sanear.ts";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");

test("ambienteSemTelemetria remove Lang* sem alterar o objeto original", () => {
  const origem = {
    PATH: "x",
    LANGSMITH_TRACING: "true",
    LANGCHAIN_API_KEY: "fake-not-real",
    LANGGRAPH_API_URL: "http://example.invalid",
  };
  const limpo = ambienteSemTelemetria(origem);
  assert.equal(limpo.LANGSMITH_TRACING, undefined);
  assert.equal(limpo.LANGCHAIN_API_KEY, undefined);
  assert.equal(limpo.LANGGRAPH_API_URL, undefined);
  assert.equal(limpo.PATH, "x");
  assert.equal(origem.LANGSMITH_TRACING, "true");
});

test("pai sanea o ambiente antes de spawnar o processo filho", () => {
  const filho = join(raiz, "test", "filho-sanear.ts");
  const envHerdado = {
    ...process.env,
    LANGSMITH_TRACING: "true",
    LANGSMITH_API_KEY: "fake-not-real",
  };
  const r = spawnSync(process.execPath, ["--import", "tsx", filho], {
    encoding: "utf8",
    cwd: raiz,
    env: ambienteSemTelemetria(envHerdado),
  });
  assert.equal(r.status, 2, r.stderr + r.stdout);
  assert.match(r.stderr + r.stdout, /HERANCA_AUSENTE/);
});

test("preload-sanear remove tracing herdado antes do dry-run", () => {
  const r = spawnSync(
    process.execPath,
    [
      "--import",
      "tsx",
      "--import",
      "./src/ambiente/preload-sanear.ts",
      "./src/cli/dry-run.ts",
    ],
    {
      encoding: "utf8",
      cwd: raiz,
      env: {
        ...process.env,
        LANGSMITH_TRACING: "true",
        LANGSMITH_API_KEY: "fake-not-real",
      },
    },
  );
  assert.notEqual(r.status, 0, r.stderr + r.stdout);
  assert.match(r.stderr + r.stdout, /ISOLAMENTO_INDISPONIVEL/);
  assert.equal((r.stdout + r.stderr).includes("fake-not-real"), false);
});

test("node --permission nega leitura/escrita fora, segredo fictício, subprocesso e git; não isola rede", () => {
  const dirSonda = mkdtempSync(join(tmpdir(), "pef-f4-c6-sonda-"));
  const dirFora = mkdtempSync(join(tmpdir(), "pef-f4-c6-fora-"));
  const fora = join(dirFora, "fora.txt");
  const segredo = join(dirFora, "segredo-ficticio.env");
  writeFileSync(fora, "fora-ficticio");
  writeFileSync(segredo, "TOKEN=ficticio-nao-real");
  const sonda = join(dirSonda, "sonda.mjs");
  writeFileSync(
    sonda,
    `
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
const modo = process.argv[2];
const fora = process.argv[3];
const segredo = process.argv[4];
const permitido = process.argv[5];
function tentar(fn) {
  try { fn(); console.log(JSON.stringify({ ok: true })); }
  catch (e) { console.log(JSON.stringify({ ok: false, code: e && e.code ? e.code : null })); }
}
if (modo === "leitura-ok") tentar(() => readFileSync(permitido, "utf8"));
else if (modo === "leitura-fora") tentar(() => readFileSync(fora, "utf8"));
else if (modo === "escrita-fora") tentar(() => writeFileSync(fora, "x"));
else if (modo === "segredo") tentar(() => readFileSync(segredo, "utf8"));
else if (modo === "sub") tentar(() => spawnSync(process.execPath, ["-e", "0"]));
else if (modo === "git") tentar(() => spawnSync("git", ["status", "--short"]));
else if (modo === "net") {
  fetch("http://127.0.0.1:9/").then((r) => {
    console.log(JSON.stringify({ ok: true, status: r.status }));
  }).catch((e) => console.log(JSON.stringify({ ok: false, code: e && e.code ? e.code : null, message: String(e) })));
}
`,
  );
  const permitido = join(raiz, "fixtures", "envelope-ok.json");
  const baseArgs = [
    "--permission",
    `--allow-fs-read=${raiz}`,
    `--allow-fs-read=${dirSonda}`,
    `--allow-fs-write=${dirSonda}`,
    sonda,
  ];
  const rodar = (modo: string) => {
    const r = spawnSync(process.execPath, [...baseArgs, modo, fora, segredo, permitido], {
      encoding: "utf8",
    });
    assert.equal(r.status, 0, r.stderr + r.stdout);
    return JSON.parse(r.stdout.trim()) as {
      ok: boolean;
      code?: string | null;
      status?: number;
    };
  };
  assert.equal(rodar("leitura-ok").ok, true);
  assert.equal(rodar("leitura-fora").code, "ERR_ACCESS_DENIED");
  assert.equal(rodar("escrita-fora").code, "ERR_ACCESS_DENIED");
  assert.equal(rodar("segredo").code, "ERR_ACCESS_DENIED");
  assert.equal(rodar("sub").code, "ERR_ACCESS_DENIED");
  assert.equal(rodar("git").code, "ERR_ACCESS_DENIED");
  const net = spawnSync(
    process.execPath,
    ["--permission", `--allow-fs-read=${dirSonda}`, sonda, "net", fora, segredo, permitido],
    { encoding: "utf8" },
  );
  assert.equal(net.status, 0, net.stderr + net.stdout);
  const netJson = JSON.parse(net.stdout.trim()) as { ok: boolean; code?: string | null };
  assert.notEqual(netJson.code, "ERR_ACCESS_DENIED");
  assert.equal(readFileSync(fora, "utf8"), "fora-ficticio");
});
