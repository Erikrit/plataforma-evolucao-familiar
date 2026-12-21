#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { hostname } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { fronteiraComprovada } from "../ambiente/fronteira.ts";
import { ambienteSemTelemetria } from "../ambiente/sanear.ts";
import { recusarExecutorReal } from "../efeitos/executor-falso.ts";
import { adquirirGuarda, liberarGuarda } from "../persistencia/lock.ts";

const raizPkg = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const raizRepo = resolve(raizPkg, "..", "..");
const IMAGEM =
  "node@sha256:2eff7bfe375e165896a9398f15ec98647a1882909c9fb31fca16dd3e1dfe3624";
const DIGEST = "sha256:2eff7bfe375e165896a9398f15ec98647a1882909c9fb31fca16dd3e1dfe3624";
const NOME_CONTENTOR = "pef-f4-hermetico";

function uso(): never {
  console.error("Uso: launcher-hermetico dry-run|persistente|sonda -- [args]");
  process.exit(2);
}

function dockerLocal(): boolean {
  const dockerHost = (process.env.DOCKER_HOST ?? "").trim().toLowerCase();
  if (dockerHost && !(dockerHost.startsWith("npipe:") || dockerHost.startsWith("unix:"))) return false;
  const ctx = spawnSync("docker", ["context", "inspect", "--format", "{{.Endpoints.docker.Host}}"], {
    encoding: "utf8",
  });
  if (ctx.status !== 0) return false;
  const host = (ctx.stdout || "").trim().toLowerCase();
  if (!(host.startsWith("npipe:") || host.startsWith("unix:"))) return false;
  const ver = spawnSync("docker", ["version", "--format", "{{.Server.Version}}"], { encoding: "utf8" });
  return ver.status === 0;
}

function limparContentorResidual(): boolean {
  const ins = spawnSync("docker", ["inspect", "--format", "{{.Config.Image}}", NOME_CONTENTOR], {
    encoding: "utf8",
  });
  if (ins.status !== 0) return true;
  if (!(ins.stdout || "").includes(DIGEST)) return false;
  const rm = spawnSync("docker", ["rm", "-f", NOME_CONTENTOR], { encoding: "utf8" });
  return rm.status === 0;
}

function imagemLocal(): boolean {
  const r = spawnSync("docker", ["image", "inspect", IMAGEM, "--format", "{{.Id}} {{index .RepoDigests 0}}"], {
    encoding: "utf8",
  });
  if (r.status !== 0) return false;
  const txt = `${r.stdout} ${r.stderr}`;
  return txt.includes(DIGEST);
}

function linuxNodeModules(): string {
  return join(raizRepo, ".esteira-local", "esteira-v3-linux", "node_modules");
}

function copiarArquivoSeguro(origem: string, destino: string): void {
  const st = lstatSync(origem);
  if (st.isSymbolicLink()) throw new Error("STAGING_LINK");
  cpSync(origem, destino);
}

function copiarArvoreSegura(origem: string, destino: string): void {
  mkdirSync(destino, { recursive: true });
  for (const nome of readdirSync(origem)) {
    if (nome === "node_modules" || nome === ".git" || nome === ".env" || nome.startsWith(".env.")) continue;
    const de = join(origem, nome);
    const para = join(destino, nome);
    const st = lstatSync(de);
    if (st.isSymbolicLink()) throw new Error("STAGING_LINK");
    if (st.isDirectory()) copiarArvoreSegura(de, para);
    else if (st.isFile()) copiarArquivoSeguro(de, para);
  }
}

function prepararStaging(): { stage: string; pkg: string; esteira: string } {
  const stage = join(raizRepo, ".esteira-local", `f4-hermetico-stage-${process.pid}-${randomUUID()}`);
  const pkg = join(stage, "pkg");
  const esteira = join(stage, "esteira");
  mkdirSync(pkg, { recursive: true });
  mkdirSync(esteira, { recursive: true });
  for (const nome of ["src", "fixtures"]) {
    copiarArvoreSegura(join(raizPkg, nome), join(pkg, nome));
  }
  copiarArquivoSeguro(join(raizPkg, "package.json"), join(pkg, "package.json"));
  copiarArquivoSeguro(join(raizPkg, "tsconfig.json"), join(pkg, "tsconfig.json"));
  mkdirSync(join(pkg, "node_modules"), { recursive: true });
  mkdirSync(join(pkg, "test"), { recursive: true });
  copiarArquivoSeguro(join(raizPkg, "test", "c6-sonda.ts"), join(pkg, "test", "c6-sonda.ts"));
  for (const nome of readdirSync(join(raizRepo, "scripts", "esteira"))) {
    if (!nome.endsWith(".mjs") || nome.endsWith(".test.mjs")) continue;
    copiarArquivoSeguro(join(raizRepo, "scripts", "esteira", nome), join(esteira, nome));
  }
  return { stage, pkg, esteira };
}

function internoDe(modo: string): string {
  if (modo === "persistente") return "src/cli/persistente.ts";
  if (modo === "sonda") return "test/c6-sonda.ts";
  return "src/cli/dry-run.ts";
}

function main(): void {
  const args = process.argv.slice(2);
  if (args.includes("--executor-real") || args.includes("--claude") || args.includes("--cursor")) {
    try {
      recusarExecutorReal(args.find((a) => a.startsWith("--")) ?? "desconhecido");
    } catch (e) {
      console.error(String(e instanceof Error ? e.message : e));
      process.exit(1);
    }
  }
  const modo = args[0];
  if (!modo || !["dry-run", "persistente", "sonda"].includes(modo)) uso();
  const resto = args.slice(1).filter((a) => a !== "--");

  if (fronteiraComprovada()) {
    const r = spawnSync(
      process.execPath,
      ["--import", "tsx", "--import", "./src/ambiente/preload-sanear.ts", internoDe(modo), ...resto],
      {
        cwd: raizPkg,
        env: ambienteSemTelemetria(process.env),
        encoding: "utf8",
        stdio: "inherit",
      },
    );
    process.exit(r.status ?? 1);
  }

  if (!dockerLocal() || !imagemLocal()) {
    console.error("ISOLAMENTO_INDISPONIVEL");
    process.exit(1);
  }
  const nm = linuxNodeModules();
  if (!existsSync(nm) || lstatSync(nm).isSymbolicLink()) {
    console.error("NODE_MODULES_LINUX_AUSENTE");
    process.exit(1);
  }

  let stage: { stage: string; pkg: string; esteira: string };
  try {
    stage = prepararStaging();
  } catch {
    console.error("STAGING_INVALIDO");
    process.exit(1);
  }
  const work = join(raizRepo, ".esteira-local", "f4-hermetico-work");
  mkdirSync(work, { recursive: true });
  const dirHost = join(raizRepo, ".esteira-local");
  mkdirSync(dirHost, { recursive: true });
  let guardaHost = adquirirGuarda(dirHost, "f4-hermetico-host");
  const limiteGuarda = Date.now() + 120_000;
  while (!guardaHost.ok && guardaHost.motivo === "LOCK_OCUPADO" && Date.now() < limiteGuarda) {
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50);
    guardaHost = adquirirGuarda(dirHost, "f4-hermetico-host");
  }
  if (!guardaHost.ok) {
    console.error("ISOLAMENTO_INDISPONIVEL");
    process.exit(1);
  }
  const origem = randomUUID();
  const donoHost = {
    pid: process.pid,
    host: hostname(),
    inicio: new Date().toISOString(),
    token: guardaHost.token,
  };
  try {
    writeFileSync(join(stage.pkg, ".pef-origem"), origem);
    writeFileSync(join(nm, ".pef-origem"), origem);
    writeFileSync(join(stage.esteira, ".pef-origem"), origem);
    writeFileSync(join(work, ".pef-origem"), origem);
    writeFileSync(join(stage.pkg, ".dono-host.json"), JSON.stringify(donoHost));
    writeFileSync(join(work, ".dono-host.json"), JSON.stringify(donoHost));
  } catch {
    liberarGuarda(dirHost, "f4-hermetico-host", guardaHost.token);
    console.error("STAGING_INVALIDO");
    process.exit(1);
  }
  if (!limparContentorResidual()) {
    liberarGuarda(dirHost, "f4-hermetico-host", guardaHost.token);
    console.error("ISOLAMENTO_INDISPONIVEL");
    process.exit(1);
  }
  const dockerArgs = [
    "run",
    "--rm",
    "--name",
    NOME_CONTENTOR,
    "--init",
    "--pull",
    "never",
    "--network",
    "none",
    "--user",
    "1000:1000",
    "--read-only",
    "--cap-drop",
    "ALL",
    "--security-opt",
    "no-new-privileges",
    "--tmpfs",
    "/tmp:rw,noexec,nosuid,size=64m",
    "-e",
    "HOME=/tmp",
    "-v",
    `${stage.pkg}:/pkg:ro`,
    "-v",
    `${nm}:/pkg/node_modules:ro`,
    "-v",
    `${stage.esteira}:/esteira:ro`,
    "-v",
    `${work}:/work:rw`,
    "-w",
    "/pkg",
    IMAGEM,
    "node",
    "--import",
    "tsx",
    "--import",
    "./src/ambiente/preload-sanear.ts",
    "src/cli/launcher-hermetico.ts",
    modo,
    "--",
    ...resto,
  ];
  const r = spawnSync("docker", dockerArgs, {
    encoding: "utf8",
    env: ambienteSemTelemetria(process.env),
    stdio: "inherit",
  });
  try {
    rmSync(stage.stage, { recursive: true, force: true });
  } catch {
    /* staging local; falha de limpeza não autoriza outro caminho */
  }
  liberarGuarda(dirHost, "f4-hermetico-host", guardaHost.token);
  process.exit(r.status ?? 1);
}

main();
