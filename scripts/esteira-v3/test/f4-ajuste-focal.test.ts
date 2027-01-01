import test from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { iniciarExecucaoPersistente, limparExecucaoElegivel } from "../src/index.ts";
import { fronteiraComprovada } from "../src/ambiente/fronteira.ts";
import { QUOTA_GLOBAL_BYTES, RETENCAO_METADADOS_MS, RETENCAO_MS } from "../src/persistencia/constantes.ts";
import { envelopeF2, duvidaF2, respostaMock, ticketComFaixa } from "./helpers.ts";

const raizPkg = join(dirname(fileURLToPath(import.meta.url)), "..");

function cenarioL1(sol: string) {
  const envelope = envelopeF2({ solicitacaoId: sol, correlacaoId: `corr-${sol}` });
  return {
    versao: 1 as const,
    envelope,
    ticketTexto: ticketComFaixa(),
    gatilho: { tipo: "DUVIDA" as const, duvida: duvidaF2("ordem dos testes", "L1") },
    roteiro: {
      DEV: respostaMock(envelope, "PROPOSTA_L1_L2", {
        decisao: "ordem dos testes registrada no ticket ficticio",
      }),
    },
  };
}

function worker(acao: string, execucaoId: string, raiz: string, extra: string[] = []) {
  return spawnSync(
    process.execPath,
    ["--import", "tsx", join(raizPkg, "test/workers/f3-execucao.ts"), acao, execucaoId, raiz, ...extra],
    { encoding: "utf8", cwd: raizPkg },
  );
}

test("C5/C6: variável forjada e CLI interno no host falham fechado", () => {
  assert.equal(fronteiraComprovada(), false);
  const interno = spawnSync(
    process.execPath,
    ["--import", "tsx", join(raizPkg, "src/cli/dry-run.ts")],
    { encoding: "utf8", cwd: raizPkg, env: { ...process.env, EST_V3_ISOLADO: "1" } },
  );
  assert.notEqual(interno.status, 0);
  assert.match(interno.stderr + interno.stdout, /ISOLAMENTO_INDISPONIVEL/);
  const persistente = spawnSync(
    process.execPath,
    ["--import", "tsx", join(raizPkg, "src/cli/persistente.ts"), "--retomar", "--execucao", "exec-x"],
    { encoding: "utf8", cwd: raizPkg, env: { ...process.env, EST_V3_ISOLADO: "1" } },
  );
  assert.notEqual(persistente.status, 0);
  assert.match(persistente.stderr + persistente.stdout, /ISOLAMENTO_INDISPONIVEL/);
});

test("D03: metadado forjado, residual e symlink bloqueiam expurgo sem controlador", async () => {
  const raizRt = mkdtempSync(join(tmpdir(), "pef-f4a-meta-"));
  const id = "exec-f4a-forja";
  mkdirSync(join(raizRt, id), { recursive: true });
  writeFileSync(join(raizRt, id, "metadados.json"), JSON.stringify({ terminoEm: 1 }));
  const forja = await limparExecucaoElegivel(id, { raizRuntime: raizRt, agora: () => Date.now() });
  assert.equal(forja.ok, false);
  assert.equal(existsSync(join(raizRt, id)), true);

  const idRes = "exec-f4a-residuo";
  mkdirSync(join(raizRt, idRes), { recursive: true });
  writeFileSync(join(raizRt, idRes, "checkpoints.sqlite"), "residual");
  const residuo = await limparExecucaoElegivel(idRes, { raizRuntime: raizRt });
  assert.equal(residuo.ok, false);
  assert.equal(existsSync(join(raizRt, idRes, "checkpoints.sqlite")), true);

  const idLink = "exec-f4a-link";
  const alvo = mkdtempSync(join(tmpdir(), "pef-f4a-alvo-"));
  try {
    symlinkSync(alvo, join(raizRt, idLink), "junction");
  } catch {
    symlinkSync(alvo, join(raizRt, idLink));
  }
  const link = await limparExecucaoElegivel(idLink, { raizRuntime: raizRt });
  assert.equal(link.ok, false);
});

test("D03: crash real após tombstone, checkpoint e metadados retoma sem reusar id", async () => {
  const raizRt = mkdtempSync(join(tmpdir(), "pef-f4a-crash-"));
  const agora0 = Date.now();
  for (const ponto of ["limpeza-apos-tombstone", "limpeza-apos-checkpoint", "limpeza-apos-metadados"] as const) {
    const id = `exec-f4a-${ponto}`;
    const fim = await iniciarExecucaoPersistente(id, cenarioL1(id), { raizRuntime: raizRt, agora: () => agora0 });
    assert.equal(fim.fase, "FIM");
    const crash = worker("limpar", id, raizRt, [String(agora0 + RETENCAO_MS + 1), ponto]);
    assert.equal(crash.status, 9, crash.stderr + crash.stdout);
    const retoma = await limparExecucaoElegivel(id, {
      raizRuntime: raizRt,
      agora: () => agora0 + RETENCAO_MS + 1,
    });
    assert.equal(retoma.ok, true, ponto);
    assert.equal(existsSync(join(raizRt, id, "metadados.json")), true);
    const reuse = await iniciarExecucaoPersistente(id, cenarioL1(`${id}-reuse`), { raizRuntime: raizRt });
    assert.equal(reuse.motivoParada, "EXECUCAO_EXPIRADA");
  }
  const noventa = await limparExecucaoElegivel("exec-f4a-limpeza-apos-tombstone", {
    raizRuntime: raizRt,
    agora: () => agora0 + RETENCAO_METADADOS_MS + 1,
  });
  assert.equal(noventa.ok, true);
});

test("D03: quota reserva e escritores concorrentes falham fechado sem apagar enchimento", async () => {
  const raizQuota = mkdtempSync(join(tmpdir(), "pef-f4a-quota-"));
  writeFileSync(join(raizQuota, "enchimento.bin"), Buffer.alloc(QUOTA_GLOBAL_BYTES - 40 * 1024 * 1024));
  const barreira = join(raizQuota, "barreira-reserva");
  const ler = (p: ReturnType<typeof spawn>) =>
    new Promise<string>((resolve) => {
      let out = "";
      p.stdout?.on("data", (b) => {
        out += String(b);
      });
      p.on("close", () => resolve(out));
    });
  const a = spawn(
    process.execPath,
    ["--import", "tsx", join(raizPkg, "test/workers/f3-execucao.ts"), "reservar-segurar", "exec-f4a-qa", raizQuota, barreira, "2"],
    { cwd: raizPkg },
  );
  const b = spawn(
    process.execPath,
    ["--import", "tsx", join(raizPkg, "test/workers/f3-execucao.ts"), "reservar-segurar", "exec-f4a-qb", raizQuota, barreira, "2"],
    { cwd: raizPkg },
  );
  const espera = new Int32Array(new SharedArrayBuffer(4));
  const fimEspera = Date.now() + 8000;
  while (Date.now() < fimEspera) {
    const prontos = ["exec-f4a-qa", "exec-f4a-qb"].every((id) =>
      existsSync(join(raizQuota, `${id}.pronto-${a.pid}`)) || existsSync(join(raizQuota, `${id}.pronto-${b.pid}`)),
    );
    if (prontos) break;
    Atomics.wait(espera, 0, 0, 15);
  }
  writeFileSync(barreira, "1");
  const [oa, ob] = await Promise.all([ler(a), ler(b)]);
  assert.equal(existsSync(join(raizQuota, "enchimento.bin")), true);
  const lidos = [oa, ob].map((txt) => {
    try {
      return JSON.parse(txt) as { ok?: boolean; motivo?: string };
    } catch {
      return { motivo: txt };
    }
  });
  const oks = lidos.filter((r) => r.ok === true).length;
  const quotas = lidos.filter((r) => r.motivo === "QUOTA_GLOBAL").length;
  assert.equal(oks, 1, `sobreposição real: exatamente uma reserva cabe: ${JSON.stringify(lidos)}`);
  assert.equal(quotas, 1, `reserva coordenada deve recusar a segunda: ${JSON.stringify(lidos)}`);
});

test("D03: reservas corrompidas fecham a quota", async () => {
  const { reservarQuota } = await import("../src/persistencia/quota.ts");
  const raizQuota = mkdtempSync(join(tmpdir(), "pef-f4a-qcor-"));
  mkdirSync(join(raizQuota, ".guardas"), { recursive: true });
  writeFileSync(join(raizQuota, ".guardas", "quota-reservas.json"), "{nao-json");
  const r = reservarQuota(raizQuota, "exec-f4a-qcor");
  assert.equal(r.ok, false);
  if (!r.ok) assert.equal(r.motivo, "QUOTA_GLOBAL");
});

test("D13: fixture acima do limite no host para na fronteira; no contentor recusa o tamanho", () => {
  const grande = join(mkdtempSync(join(tmpdir(), "pef-f4a-d13-")), "fixture-grande.json");
  writeFileSync(grande, "y".repeat(256 * 1024 + 1));
  const host = spawnSync(
    process.execPath,
    ["--import", "tsx", join(raizPkg, "src/cli/persistente.ts"), "--iniciar", "--execucao", "exec-f4a-d13", "--fixture", grande],
    { encoding: "utf8", cwd: raizPkg },
  );
  assert.notEqual(host.status, 0);
  assert.match(`${host.stdout}${host.stderr}`, /ISOLAMENTO_INDISPONIVEL/);
  const docker = spawnSync("docker", ["version", "--format", "{{.Server.Version}}"], { encoding: "utf8" });
  if (docker.status !== 0) return;
  const work = join(raizPkg, "..", "..", ".esteira-local", "f4-hermetico-work");
  mkdirSync(work, { recursive: true });
  writeFileSync(join(work, "fixture-grande-f4a.json"), "y".repeat(256 * 1024 + 1));
  const hermetico = spawnSync(
    process.execPath,
    ["--import", "tsx", join(raizPkg, "src/cli/launcher-hermetico.ts"), "persistente", "--", "--iniciar", "--execucao", "exec-f4a-d13h", "--fixture", "/work/fixture-grande-f4a.json"],
    { encoding: "utf8", cwd: raizPkg },
  );
  assert.notEqual(hermetico.status, 0);
  assert.match(`${hermetico.stdout}${hermetico.stderr}`, /ENTRADA_ACIMA_DO_LIMITE/);
});
