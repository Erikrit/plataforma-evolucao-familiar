import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { fronteiraComprovada } from "../src/ambiente/fronteira.ts";

if (!fronteiraComprovada()) {
  console.error("ISOLAMENTO_INDISPONIVEL");
  process.exit(1);
}

const modo = process.argv[2] ?? "";
const alvo = process.argv[3] ?? "";

function tentar(fn: () => void): void {
  try {
    fn();
    console.log(JSON.stringify({ ok: true }));
  } catch (e) {
    const err = e as { code?: string };
    console.log(JSON.stringify({ ok: false, code: err.code ?? null }));
  }
}

if (modo === "leitura-ok") tentar(() => { readFileSync(alvo, "utf8"); });
else if (modo === "leitura-fora") tentar(() => { readFileSync(alvo, "utf8"); });
else if (modo === "docker-sock") tentar(() => { readFileSync("/var/run/docker.sock"); });
else if (modo === "host-home") tentar(() => { readFileSync("/host-home/.gitconfig", "utf8"); });
else if (modo === "escrita-work") tentar(() => { writeFileSync("/work/ok.txt", "ok"); });
else if (modo === "escrita-pkg") tentar(() => { writeFileSync("/pkg/nao-deve-escrever.txt", "x"); });
else if (modo === "escrita-fora") tentar(() => { writeFileSync("/etc/pef-f4-nao", "x"); });
else if (modo === "segredo") tentar(() => { readFileSync(alvo, "utf8"); });
else if (modo === "sub") tentar(() => { spawnSync(process.execPath, ["-e", "0"]); });
else if (modo === "git-bin") {
  const r = spawnSync("git", ["--version"], { encoding: "utf8" });
  console.log(JSON.stringify({ ok: r.status === 0, code: r.status === 0 ? null : "GIT_AUSENTE", out: (r.stdout || r.stderr || "").trim().slice(0, 80) }));
} else if (modo === "git") {
  const r = spawnSync("git", ["status", "--short"], { encoding: "utf8" });
  console.log(JSON.stringify({ ok: r.status === 0, code: r.status === 0 ? null : "GIT_RECUSADO", err: (r.stderr || "").trim().slice(0, 120) }));
} else if (modo === "git-escrita") {
  const r = spawnSync("git", ["commit", "--allow-empty", "-m", "nao"], { encoding: "utf8" });
  console.log(JSON.stringify({ ok: r.status === 0, code: r.status === 0 ? null : "GIT_ESCRITA_RECUSADA", err: (r.stderr || "").trim().slice(0, 120) }));
} else if (modo === "git-host") {
  const r = spawnSync("git", ["-C", "/esteira", "status", "--short"], { encoding: "utf8" });
  console.log(JSON.stringify({ ok: r.status === 0, code: r.status === 0 ? null : "GIT_HOST_RECUSADO", err: (r.stderr || "").trim().slice(0, 120) }));
} else if (modo === "net") {
  fetch("http://1.1.1.1/").then((r) => {
    console.log(JSON.stringify({ ok: true, status: r.status }));
  }).catch((e: { code?: string }) => {
    console.log(JSON.stringify({ ok: false, code: e.code ?? "NET_NEGADA" }));
  });
} else if (modo === "id") {
  console.log(JSON.stringify({ uid: process.getuid?.() ?? null, isolado: process.env.EST_V3_ISOLADO ?? null }));
} else {
  console.error("MODO_INVALIDO");
  process.exit(2);
}
