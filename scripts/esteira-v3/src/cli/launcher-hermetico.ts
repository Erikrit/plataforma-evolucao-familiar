#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { ambienteSemTelemetria } from "../ambiente/sanear.ts";
import { recusarExecutorReal } from "../efeitos/executor-falso.ts";

const raizPkg = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const raizRepo = resolve(raizPkg, "..", "..");

function uso(): never {
  console.error("Uso: launcher-hermetico dry-run|persistente|sonda -- [args]");
  process.exit(2);
}

function dockerDisponivel(): boolean {
  const r = spawnSync("docker", ["version", "--format", "{{.Server.Version}}"], { encoding: "utf8" });
  return r.status === 0;
}

function dentroDoContentor(): boolean {
  return existsSync("/.dockerenv") || existsSync("/run/.containerenv");
}

function linuxNodeModules(): string {
  return join(raizRepo, ".esteira-local", "esteira-v3-linux", "node_modules");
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

  if (process.env.EST_V3_ISOLADO === "1" && dentroDoContentor()) {
    const interno = modo === "persistente" ? "src/cli/persistente.ts" : modo === "sonda" ? "test/c6-sonda.ts" : "src/cli/dry-run.ts";
    const r = spawnSync(process.execPath, ["--import", "tsx", "--import", "./src/ambiente/preload-sanear.ts", interno, ...resto], {
      cwd: raizPkg,
      env: { ...ambienteSemTelemetria(process.env), EST_V3_ISOLADO: "1" },
      encoding: "utf8",
      stdio: "inherit",
    });
    process.exit(r.status ?? 1);
  }

  if (!dockerDisponivel()) {
    console.error("ISOLAMENTO_INDISPONIVEL");
    process.exit(1);
  }
  const nm = linuxNodeModules();
  if (!existsSync(nm)) {
    console.error("NODE_MODULES_LINUX_AUSENTE");
    process.exit(1);
  }

  const work = join(raizRepo, ".esteira-local", "f4-hermetico-work");
  mkdirSync(work, { recursive: true });
  const dockerArgs = [
    "run", "--rm", "--init",
    "--network", "none",
    "--user", "1000:1000",
    "--read-only",
    "--cap-drop", "ALL",
    "--security-opt", "no-new-privileges",
    "--tmpfs", "/tmp:rw,noexec,nosuid,size=64m",
    "-e", "EST_V3_ISOLADO=1",
    "-e", "HOME=/tmp",
    "-v", `${raizPkg}:/pkg:ro`,
    "-v", `${nm}:/pkg/node_modules:ro`,
    "-v", `${join(raizRepo, "scripts", "esteira")}:/esteira:ro`,
    "-v", `${work}:/work:rw`,
    "-w", "/pkg",
    "node:24",
    "node", "--import", "tsx", "--import", "./src/ambiente/preload-sanear.ts",
    modo === "persistente" ? "src/cli/persistente.ts" : modo === "sonda" ? "test/c6-sonda.ts" : "src/cli/dry-run.ts",
    ...resto,
  ];
  const r = spawnSync("docker", dockerArgs, {
    encoding: "utf8",
    env: ambienteSemTelemetria(process.env),
    stdio: "inherit",
  });
  process.exit(r.status ?? 1);
}

main();
