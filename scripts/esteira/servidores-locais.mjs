/**
 * Web e API locais do portão, sempre no build do disco.
 *
 * A checagem `build` regrava `.next` e `dist` por baixo de servidores já rodando: a web velha
 * pede pedaços que não existem mais (ChunkLoadError) e a API velha prende o motor Prisma
 * (EPERM no `prisma generate` da recarga). Antes de uma checagem que requer `api-local` ou
 * `web-local`, o servidor iniciado antes do seu build é encerrado e sobe de novo pelo
 * `ambienteTela`; a API para antes da recarga do banco. Só destinos desta máquina; no fim, o
 * portão encerra apenas o que ele mesmo iniciou.
 */
import { spawn, spawnSync } from "node:child_process";
import { statSync } from "node:fs";
import { createRequire } from "node:module";
import { join, relative } from "node:path";

const LOCAIS = new Set(["localhost", "127.0.0.1", "[::1]", "::1"]);
const ESPERA_PORTA_S = 15;
const ESPERA_SAUDE_S = 90;

/** Todos os destinos da URL são desta máquina? O valor nunca é exibido. */
export function urlLocal(valor) {
  try {
    const u = new URL(valor);
    const alternativos = u.searchParams.getAll("host");
    return LOCAIS.has(u.hostname) && alternativos.every((h) => LOCAIS.has(h));
  } catch {
    return false;
  }
}

/** O processo começou antes do build que está no disco? */
export const desatualizado = (inicio, mtimeBuild) => inicio.getTime() < mtimeBuild.getTime();

/** PID e início do processo que escuta na porta, ou null. */
function processoNaPorta(porta) {
  if (process.platform === "win32") {
    const script =
      `$c = Get-NetTCPConnection -LocalPort ${porta} -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1; ` +
      "if ($c) { $p = Get-Process -Id $c.OwningProcess; '{0} {1}' -f $p.Id, $p.StartTime.ToUniversalTime().ToString('o') }";
    const r = spawnSync("powershell", ["-NoProfile", "-NonInteractive", "-Command", script], { encoding: "utf8", timeout: 30_000 });
    const [pid, inicio] = (r.stdout ?? "").trim().split(/\s+/);
    return pid && inicio ? { pid: Number(pid), inicio: new Date(inicio) } : null;
  }
  const lsof = spawnSync("lsof", ["-nP", "-t", `-iTCP:${porta}`, "-sTCP:LISTEN"], { encoding: "utf8" });
  const pid = Number((lsof.stdout ?? "").trim().split(/\s+/)[0]);
  if (!pid) return null;
  const ps = spawnSync("ps", ["-o", "etimes=", "-p", String(pid)], { encoding: "utf8" });
  const segundos = Number((ps.stdout ?? "").trim());
  return Number.isFinite(segundos) ? { pid, inicio: new Date(Date.now() - segundos * 1000) } : null;
}

function encerrarProcesso(pid) {
  if (process.platform === "win32") spawnSync("taskkill", ["/pid", String(pid), "/T", "/F"], { stdio: "ignore" });
  else {
    // atalho: fora do Windows, SIGTERM só no PID (sem a árvore de filhos); evoluir se o QG rodar em CI Linux.
    try {
      process.kill(pid, "SIGTERM");
    } catch {
      // já encerrado
    }
  }
}

async function responde(url) {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(3000), redirect: "manual", headers: { connection: "close" } });
    await r.arrayBuffer();
    return r.status < 500;
  } catch {
    return false;
  }
}

const DEPS = {
  processoNaPorta,
  encerrarProcesso,
  iniciar: ({ comando, args, cwd, env }) => spawn(comando, args, { cwd, env, stdio: "ignore" }),
  responde,
  mtime: (caminho) => {
    try {
      return statSync(caminho).mtime;
    } catch {
      return null;
    }
  },
  esperar: (ms) => new Promise((ok) => setTimeout(ok, ms)),
  resolverModulo: (dir, modulo) => createRequire(join(dir, "package.json")).resolve(modulo),
};

function urlDe(ambiente, requisito) {
  const r = ambiente?.[requisito];
  if (!r) return null;
  return (r.urlEnv && process.env[r.urlEnv]) || r.padrao || null;
}

/** API antes da web: a web só abre com a API respondendo. */
function servidoresDaConfig(raiz, config) {
  const amb = config.ambienteTela ?? {};
  const lista = [];
  if (amb.dirApi && config.ambiente?.["api-local"]) {
    const dir = join(raiz, amb.dirApi);
    lista.push({ requisito: "api-local", dir, build: join(dir, amb.buildApi ?? "dist/main.js") });
  }
  if (amb.dirWeb && amb.buildWeb && config.ambiente?.["web-local"]) {
    const dir = join(raiz, amb.dirWeb);
    lista.push({ requisito: "web-local", dir, build: join(dir, amb.buildWeb) });
  }
  return lista
    .map((s) => ({ ...s, url: urlDe(config.ambiente, s.requisito), caminho: config.ambiente[s.requisito].caminho ?? "/" }))
    .filter((s) => s.url && urlLocal(s.url));
}

/**
 * `opcoes.banco`: URL do banco local para a API que o portão sobe (nunca exibida).
 * `deps` existe para os testes; o padrão mexe em processos reais.
 */
export function criarServidoresLocais(raiz, config, opcoes = {}, deps = DEPS) {
  const amb = config.ambienteTela ?? {};
  const servidores = servidoresDaConfig(raiz, config);
  const iniciados = [];
  const conferidos = new Map();
  const porta = (s) => new URL(s.url).port || (new URL(s.url).protocol === "https:" ? "443" : "80");

  async function liberar(s, proc) {
    deps.encerrarProcesso(proc.pid);
    for (let i = 0; i < ESPERA_PORTA_S; i += 1) {
      if (!deps.processoNaPorta(porta(s))) return null;
      await deps.esperar(1000);
    }
    return `${s.requisito}: a porta ${porta(s)} não liberou depois de encerrar o servidor antigo`;
  }

  function comandoDe(s) {
    if (s.requisito === "api-local") {
      const banco = opcoes.banco;
      if (!banco || !urlLocal(banco)) return { motivo: "api-local: banco ausente ou não local; a API não sobe" };
      const env = {
        ...process.env,
        ...(amb.envApi ?? {}),
        DATABASE_URL: banco,
        ...(amb.portaApiEnv ? { [amb.portaApiEnv]: porta(s) } : {}),
      };
      return { comando: process.execPath, args: [s.build], env };
    }
    const iniciar = amb.iniciarWeb ?? {};
    const modulo = deps.resolverModulo(s.dir, iniciar.modulo);
    const args = (iniciar.args ?? []).map((a) => a.replace("{porta}", porta(s)));
    return { comando: process.execPath, args: [modulo, ...args], env: process.env };
  }

  async function subir(s) {
    const cmd = comandoDe(s);
    if (cmd.motivo) return cmd.motivo;
    const filho = deps.iniciar({ requisito: s.requisito, porta: porta(s), cwd: s.dir, ...cmd });
    iniciados.push(filho);
    const saude = new URL(s.caminho, s.url).href;
    for (let i = 0; i < ESPERA_SAUDE_S; i += 1) {
      if (await deps.responde(saude)) return null;
      if (filho.exitCode !== null && filho.exitCode !== undefined) break;
      await deps.esperar(1000);
    }
    return `${s.requisito}: não respondeu em ${saude} depois de subir`;
  }

  /** Deixa os servidores pedidos no build do disco. `motivo` não nulo bloqueia a checagem. */
  async function garantir(requer = []) {
    const acoes = [];
    for (const s of servidores.filter((x) => requer.includes(x.requisito))) {
      const mtime = deps.mtime(s.build);
      if (!mtime) return { motivo: `${s.requisito}: sem build (${relative(raiz, s.build)}); rode npm run build`, acoes };
      const saude = new URL(s.caminho, s.url).href;
      if (conferidos.get(s.requisito) === mtime.getTime() && (await deps.responde(saude))) continue;
      const proc = deps.processoNaPorta(porta(s));
      if (proc && !desatualizado(proc.inicio, mtime) && (await deps.responde(saude))) {
        conferidos.set(s.requisito, mtime.getTime());
        continue;
      }
      if (!proc && (await deps.responde(saude))) {
        // atalho: sem identificar o processo da porta, não há como comparar com o build; evoluir se o QG rodar fora de Windows/lsof.
        acoes.push(`${s.requisito}: processo da porta não identificado; build não conferido`);
        conferidos.set(s.requisito, mtime.getTime());
        continue;
      }
      if (proc) {
        const motivo = await liberar(s, proc);
        if (motivo) return { motivo, acoes };
      }
      const motivo = await subir(s);
      if (motivo) return { motivo, acoes };
      acoes.push(`${s.requisito}: ${proc ? "reiniciada (processo anterior ao build do disco)" : "iniciada"}`);
      conferidos.set(s.requisito, mtime.getTime());
    }
    return { motivo: null, acoes };
  }

  /** Encerra o servidor da porta (o da API prende o motor Prisma durante a recarga). */
  async function parar(requisito) {
    const s = servidores.find((x) => x.requisito === requisito);
    if (!s) return null;
    conferidos.delete(requisito);
    const proc = deps.processoNaPorta(porta(s));
    return proc ? liberar(s, proc) : null;
  }

  /** Encerra só o que este portão iniciou. */
  function encerrar() {
    for (const f of iniciados.reverse()) {
      if (f.exitCode === null || f.exitCode === undefined) deps.encerrarProcesso(f.pid);
    }
    iniciados.length = 0;
  }

  return { garantir, parar, encerrar };
}
