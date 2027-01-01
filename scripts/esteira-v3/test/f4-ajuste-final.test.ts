import test from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { hostname, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { iniciarExecucaoPersistente } from "../src/grafo/persistente.ts";
import { LIMITE_ARMAZENAMENTO_BYTES, QUOTA_GLOBAL_BYTES } from "../src/persistencia/constantes.ts";
import { conferirCrescimento, liberarReserva, reservarQuota } from "../src/persistencia/quota.ts";
import { adquirirGuarda, adquirirLock, liberarGuarda, recuperarLockOrfao } from "../src/persistencia/lock.ts";
import { envelopeF2, duvidaF2, respostaMock, ticketComFaixa } from "./helpers.ts";

const raizPkg = join(dirname(fileURLToPath(import.meta.url)), "..");
const raizRepo = join(raizPkg, "..", "..");
const IMAGEM = "node@sha256:2eff7bfe375e165896a9398f15ec98647a1882909c9fb31fca16dd3e1dfe3624";
const NM_LINUX = join(raizRepo, ".esteira-local", "esteira-v3-linux", "node_modules");
const WORK_OFICIAL = join(raizRepo, ".esteira-local", "f4-hermetico-work");

function dockerDisponivel(): boolean {
  return spawnSync("docker", ["version", "--format", "{{.Server.Version}}"], { encoding: "utf8" }).status === 0;
}

function comGuardaHost<T>(fn: () => T): T {
  const dirHost = join(raizRepo, ".esteira-local");
  mkdirSync(dirHost, { recursive: true });
  let guarda = adquirirGuarda(dirHost, "f4-hermetico-host");
  const limite = Date.now() + 120_000;
  while (!guarda.ok && guarda.motivo === "LOCK_OCUPADO" && Date.now() < limite) {
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50);
    guarda = adquirirGuarda(dirHost, "f4-hermetico-host");
  }
  assert.equal(guarda.ok, true);
  if (!guarda.ok) throw new Error("guarda host");
  try {
    return fn();
  } finally {
    liberarGuarda(dirHost, "f4-hermetico-host", guarda.token);
  }
}

function prepararBind(origemAprovada: boolean): {
  pkg: string;
  esteira: string;
} {
  const stage = origemAprovada
    ? join(raizRepo, ".esteira-local", `f4-hermetico-stage-teste-${process.pid}`)
    : mkdtempSync(join(tmpdir(), "pef-f4f-bind-"));
  const pkg = join(stage, "pkg");
  const esteira = join(stage, "esteira");
  mkdirSync(join(pkg, "node_modules"), { recursive: true });
  mkdirSync(esteira, { recursive: true });
  cpSync(join(raizPkg, "src"), join(pkg, "src"), { recursive: true });
  writeFileSync(join(pkg, ".pef-origem"), "origem-teste-ok");
  writeFileSync(join(NM_LINUX, ".pef-origem"), "origem-teste-ok");
  writeFileSync(join(esteira, ".pef-origem"), "origem-teste-ok");
  mkdirSync(WORK_OFICIAL, { recursive: true });
  writeFileSync(join(WORK_OFICIAL, ".pef-origem"), "origem-teste-ok");
  writeFileSync(
    join(pkg, ".dono-host.json"),
    JSON.stringify({ pid: process.pid, host: hostname(), inicio: new Date().toISOString(), token: "token-dono-host" }),
  );
  return { pkg, esteira };
}

function dockerFronteira(pkg: string, esteira: string, pkgRo: boolean) {
  return spawnSync(
    "docker",
    [
      "run",
      "--rm",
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
      `${pkg}:/pkg:${pkgRo ? "ro" : "rw"}`,
      "-v",
      `${NM_LINUX}:/pkg/node_modules:ro`,
      "-v",
      `${esteira}:/esteira:ro`,
      "-v",
      `${WORK_OFICIAL}:/work:rw`,
      "-w",
      "/pkg",
      IMAGEM,
      "node",
      "--import",
      "tsx",
      "-e",
      "import { fronteiraComprovada } from './src/ambiente/fronteira.ts'; process.exit(fronteiraComprovada() ? 0 : 1);",
    ],
    { encoding: "utf8" },
  );
}

function worker(acao: string, execucaoId: string, raiz: string, extra: string[] = []) {
  return spawn(
    process.execPath,
    ["--import", "tsx", join(raizPkg, "test/workers/f3-execucao.ts"), acao, execucaoId, raiz, ...extra],
    { cwd: raizPkg },
  );
}

function lerSaida(p: ReturnType<typeof spawn>) {
  return new Promise<string>((resolve) => {
    let out = "";
    p.stdout?.on("data", (b) => {
      out += String(b);
    });
    p.on("close", () => resolve(out));
  });
}

test("D03: reserva de outro host permanece e impede ultrapassar o teto", () => {
  const raiz = mkdtempSync(join(tmpdir(), "pef-f4f-host-"));
  mkdirSync(join(raiz, ".guardas"), { recursive: true });
  writeFileSync(join(raiz, "enchimento.bin"), Buffer.alloc(QUOTA_GLOBAL_BYTES - 40 * 1024 * 1024));
  writeFileSync(
    join(raiz, ".guardas", "quota-reservas.json"),
    JSON.stringify([
      {
        execucaoId: "exec-f4f-outro",
        bytes: LIMITE_ARMAZENAMENTO_BYTES,
        pid: 4242,
        host: "hostname-alheio",
        token: "token-alheio-1",
      },
    ]),
  );
  const r = reservarQuota(raiz, "exec-f4f-nova");
  assert.equal(r.ok, false);
  if (!r.ok) assert.equal(r.motivo, "QUOTA_GLOBAL");
  const ainda = JSON.parse(readFileSync(join(raiz, ".guardas", "quota-reservas.json"), "utf8")) as Array<{ execucaoId: string }>;
  assert.equal(ainda.some((x) => x.execucaoId === "exec-f4f-outro"), true);
});

test("D03: mesma ID viva não é substituída nem liberada por token alheio", () => {
  const raiz = mkdtempSync(join(tmpdir(), "pef-f4f-id-"));
  const a = reservarQuota(raiz, "exec-f4f-mesmo");
  assert.equal(a.ok, true);
  if (!a.ok) return;
  const b = reservarQuota(raiz, "exec-f4f-mesmo");
  assert.equal(b.ok, false);
  liberarReserva(raiz, "exec-f4f-mesmo", "token-concorrente");
  const ainda = JSON.parse(readFileSync(join(raiz, ".guardas", "quota-reservas.json"), "utf8")) as Array<{ token: string }>;
  assert.equal(ainda[0]?.token, a.token);
  liberarReserva(raiz, "exec-f4f-mesmo", a.token);
});

test("D03: schema estrito recusa bytes, pid, duplicidade e campo extra", () => {
  const casos: unknown[] = [
    [{ execucaoId: "exec-a", bytes: 0, pid: 1, host: "h", token: "12345678" }],
    [{ execucaoId: "exec-a", bytes: 1.5, pid: 1, host: "h", token: "12345678" }],
    [{ execucaoId: "exec-a", bytes: LIMITE_ARMAZENAMENTO_BYTES, pid: 0, host: "h", token: "12345678" }],
    [
      { execucaoId: "exec-a", bytes: LIMITE_ARMAZENAMENTO_BYTES, pid: 1, host: "h", token: "12345678" },
      { execucaoId: "exec-a", bytes: LIMITE_ARMAZENAMENTO_BYTES, pid: 2, host: "h", token: "87654321" },
    ],
    [{ execucaoId: "exec-a", bytes: LIMITE_ARMAZENAMENTO_BYTES, pid: 1, host: "h", token: "12345678", extra: true }],
  ];
  for (const caso of casos) {
    const raiz = mkdtempSync(join(tmpdir(), "pef-f4f-sch-"));
    mkdirSync(join(raiz, ".guardas"), { recursive: true });
    writeFileSync(join(raiz, ".guardas", "quota-reservas.json"), JSON.stringify(caso));
    const r = reservarQuota(raiz, "exec-f4f-sch");
    assert.equal(r.ok, false, JSON.stringify(caso));
  }
});

test("D03: crescimento previsto acima do teto falha antes de gravar", () => {
  const raiz = mkdtempSync(join(tmpdir(), "pef-f4f-cres-"));
  const dir = join(raiz, "exec-f4f-cres");
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "quase.bin"), Buffer.alloc(LIMITE_ARMAZENAMENTO_BYTES - 16));
  const r = conferirCrescimento(raiz, dir, 32);
  assert.equal(r.ok, false);
  if (!r.ok) assert.equal(r.motivo, "LIMITE_ARMAZENAMENTO");
});

test("D03: lock de outro host não é tratado como órfão recuperável por PID local", () => {
  const raiz = mkdtempSync(join(tmpdir(), "pef-f4f-lk-"));
  const dir = join(raiz, "exec-f4f-lk");
  mkdirSync(dir, { recursive: true });
  writeFileSync(
    join(dir, "lock"),
    JSON.stringify({
      execucaoId: "exec-f4f-lk",
      pid: 999_999,
      host: "hostname-alheio",
      inicio: new Date().toISOString(),
      token: "token-lock-alheio",
    }),
  );
  const tomado = adquirirLock(dir, "exec-f4f-lk");
  assert.equal(tomado.ok, false);
  if (!tomado.ok) assert.equal(tomado.motivo, "LOCK_OCUPADO");
  const rec = recuperarLockOrfao(dir, "exec-f4f-lk");
  assert.equal(rec.ok, false);
  if (!rec.ok) assert.equal(rec.motivo, "LOCK_HOST_DIVERGENTE");
  assert.equal(existsSync(join(dir, "lock")), true);
});

test("D03: reservas sobrepostas da mesma ID — só o dono original permanece", async () => {
  const raiz = mkdtempSync(join(tmpdir(), "pef-f4f-sid-"));
  const barreira = join(raiz, "barreira");
  const a = worker("reservar-segurar", "exec-f4f-sid", raiz, [barreira, "2"]);
  const b = worker("reservar-segurar", "exec-f4f-sid", raiz, [barreira, "2"]);
  const espera = new Int32Array(new SharedArrayBuffer(4));
  const fim = Date.now() + 8000;
  while (Date.now() < fim) {
    if (existsSync(join(raiz, `exec-f4f-sid.pronto-${a.pid}`)) && existsSync(join(raiz, `exec-f4f-sid.pronto-${b.pid}`))) break;
    Atomics.wait(espera, 0, 0, 15);
  }
  writeFileSync(barreira, "1");
  const [oa, ob] = await Promise.all([lerSaida(a), lerSaida(b)]);
  const lidos = [oa, ob].map((txt) => JSON.parse(txt) as { ok?: boolean });
  assert.equal(lidos.filter((r) => r.ok === true).length, 1, JSON.stringify(lidos));
});

test("C5/C6: DOCKER_HOST remoto e caminho interno não substituem o launcher", () => {
  const remoto = spawnSync(
    process.execPath,
    ["--import", "tsx", join(raizPkg, "src/cli/launcher-hermetico.ts"), "dry-run"],
    { encoding: "utf8", cwd: raizPkg, env: { ...process.env, DOCKER_HOST: "tcp://127.0.0.1:2375" } },
  );
  assert.notEqual(remoto.status, 0);
  assert.match(`${remoto.stdout}${remoto.stderr}`, /ISOLAMENTO_INDISPONIVEL/);
  const interno = spawnSync(process.execPath, ["--import", "tsx", join(raizPkg, "src/cli/dry-run.ts")], {
    encoding: "utf8",
    cwd: raizPkg,
  });
  assert.notEqual(interno.status, 0);
  assert.match(`${interno.stdout}${interno.stderr}`, /ISOLAMENTO_INDISPONIVEL/);
});

test("C5/C6: mock oficial comprova fronteira; origem ou flag adulterada não entra no caminho interno", () => {
  if (!dockerDisponivel()) {
    assert.fail("Docker local ausente: prova hermética BLOCKED, caminho interno não substitui");
  }
  const r = spawnSync(
    process.execPath,
    ["--import", "tsx", join(raizPkg, "src/cli/launcher-hermetico.ts"), "sonda", "--", "id"],
    { encoding: "utf8", cwd: raizPkg },
  );
  assert.equal(r.status, 0, r.stderr + r.stdout);
  assert.match(r.stdout, /"uid":1000/);
  comGuardaHost(() => {
    const rw = prepararBind(true);
    const semRo = dockerFronteira(rw.pkg, rw.esteira, false);
    assert.notEqual(semRo.status, 0, semRo.stderr + semRo.stdout);
    const origem = prepararBind(false);
    const origemRuim = dockerFronteira(origem.pkg, origem.esteira, true);
    assert.notEqual(origemRuim.status, 0, origemRuim.stderr + origemRuim.stdout);
  });
});

test("D03: folga insuficiente recusa antes de gravar estado novo", async () => {
  const raiz = mkdtempSync(join(tmpdir(), "pef-f4f-folga-"));
  const dir = join(raiz, "exec-f4f-folga");
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "quase.bin"), Buffer.alloc(LIMITE_ARMAZENAMENTO_BYTES - 1024 * 1024));
  const envelope = envelopeF2({ solicitacaoId: "sol-f4f-folga", correlacaoId: "corr-f4f-folga" });
  const r = await iniciarExecucaoPersistente(
    "exec-f4f-folga",
    {
      versao: 1,
      envelope,
      ticketTexto: ticketComFaixa(),
      gatilho: { tipo: "DUVIDA", duvida: duvidaF2("ordem dos testes", "L1") },
      roteiro: { DEV: respostaMock(envelope, "PROPOSTA_L1_L2", { decisao: "folga insuficiente" }) },
    },
    { raizRuntime: raiz },
  );
  assert.equal(r.ok, false);
  assert.equal(r.motivoParada, "LIMITE_ARMAZENAMENTO");
});

test("D03: crash do launcher oficial remove contentor residual e retoma o mock", async () => {
  if (!dockerDisponivel()) {
    assert.fail("Docker local ausente: prova hermética BLOCKED, caminho interno não substitui");
  }
  const filho = spawn(
    process.execPath,
    ["--import", "tsx", join(raizPkg, "src/cli/launcher-hermetico.ts"), "sonda", "--", "id"],
    { cwd: raizPkg, stdio: "ignore" },
  );
  const espera = new Int32Array(new SharedArrayBuffer(4));
  const limite = Date.now() + 60_000;
  let visto = false;
  while (Date.now() < limite) {
    const ins = spawnSync("docker", ["inspect", "--format", "{{.State.Running}}", "pef-f4-hermetico"], {
      encoding: "utf8",
    });
    if (ins.status === 0 && (ins.stdout || "").includes("true")) {
      visto = true;
      break;
    }
    Atomics.wait(espera, 0, 0, 50);
  }
  assert.equal(visto, true);
  filho.kill();
  await new Promise<void>((resolve) => filho.on("close", () => resolve()));
  const retomada = spawnSync(
    process.execPath,
    ["--import", "tsx", join(raizPkg, "src/cli/launcher-hermetico.ts"), "sonda", "--", "id"],
    { encoding: "utf8", cwd: raizPkg },
  );
  assert.equal(retomada.status, 0, retomada.stderr + retomada.stdout);
  assert.match(retomada.stdout, /"uid":1000/);
});

test("D03: identidade do host no work compartilhado não usa hostname efêmero como único dono", () => {
  const raiz = mkdtempSync(join(tmpdir(), "pef-f4f-dono-"));
  writeFileSync(
    join(raiz, ".dono-host.json"),
    JSON.stringify({
      pid: process.pid,
      host: hostname(),
      inicio: new Date().toISOString(),
      token: "token-dono-host",
    }),
  );
  const dir = join(raiz, "exec-f4f-dono");
  mkdirSync(dir, { recursive: true });
  const lock = adquirirLock(dir, "exec-f4f-dono");
  assert.equal(lock.ok, true);
  const bruto = JSON.parse(readFileSync(join(dir, "lock"), "utf8")) as { pid: number; host: string };
  assert.equal(bruto.pid, process.pid);
  assert.equal(bruto.host, hostname());
});
