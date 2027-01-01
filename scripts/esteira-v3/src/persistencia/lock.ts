import { closeSync, existsSync, fsyncSync, openSync, readFileSync, renameSync, rmSync, writeSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { hostname } from "node:os";
import { dirname, join } from "node:path";

export type DonoLock = {
  execucaoId: string;
  pid: number;
  host: string;
  inicio: string;
  token: string;
};

const esperaLock = new Int32Array(new SharedArrayBuffer(4));

export type DonoRuntime = { pid: number; host: string; inicio: string; token: string };

function caminhoDonoRuntime(raiz: string): string {
  if (existsSync("/pkg/.dono-host.json")) return "/pkg/.dono-host.json";
  return join(raiz, ".dono-host.json");
}

export function lerDonoRuntime(raiz: string): DonoRuntime | { ilegivel: true } | null {
  const caminho = caminhoDonoRuntime(raiz);
  if (!existsSync(caminho)) return null;
  try {
    const bruto = JSON.parse(readFileSync(caminho, "utf8")) as unknown;
    if (!bruto || typeof bruto !== "object" || Array.isArray(bruto)) return { ilegivel: true };
    const o = bruto as Record<string, unknown>;
    if (
      typeof o.pid !== "number" ||
      !Number.isInteger(o.pid) ||
      o.pid <= 0 ||
      typeof o.host !== "string" ||
      o.host.length === 0 ||
      typeof o.inicio !== "string" ||
      o.inicio.length === 0 ||
      typeof o.token !== "string" ||
      o.token.length < 8
    ) {
      return { ilegivel: true };
    }
    return { pid: o.pid, host: o.host, inicio: o.inicio, token: o.token };
  } catch {
    return { ilegivel: true };
  }
}

export function donoProcesso(raiz: string): { pid: number; host: string } | { ilegivel: true } {
  const runtime = lerDonoRuntime(raiz);
  if (runtime && "ilegivel" in runtime) return runtime;
  if (runtime) return { pid: runtime.pid, host: runtime.host };
  return { pid: process.pid, host: hostname() };
}

function raizDeLock(dir: string): string {
  return dirname(dir);
}

function raizDeGuardas(dirGuardas: string): string {
  return dirname(dirGuardas);
}

function donoAindaVivo(raiz: string, pid: number, host: string): boolean | null {
  const runtime = lerDonoRuntime(raiz);
  if (runtime && "ilegivel" in runtime) return null;
  if (runtime) {
    if (host !== runtime.host) return null;
    return pid === runtime.pid;
  }
  if (host !== hostname()) return null;
  return pidVivo(pid);
}

function esperarMs(ms: number): void {
  Atomics.wait(esperaLock, 0, 0, ms);
}

function pidVivo(pid: number): boolean {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return (e as { code?: string }).code === "EPERM";
  }
}

function donoValido(bruto: unknown): bruto is DonoLock {
  if (!bruto || typeof bruto !== "object" || Array.isArray(bruto)) return false;
  const o = bruto as Record<string, unknown>;
  return (
    typeof o.execucaoId === "string" &&
    typeof o.pid === "number" &&
    Number.isInteger(o.pid) &&
    o.pid > 0 &&
    typeof o.host === "string" &&
    o.host.length > 0 &&
    typeof o.inicio === "string" &&
    o.inicio.length > 0 &&
    typeof o.token === "string" &&
    o.token.length >= 8
  );
}

export function lerLock(dir: string): DonoLock | { ilegivel: true } | null {
  try {
    const bruto = JSON.parse(readFileSync(join(dir, "lock"), "utf8")) as unknown;
    return donoValido(bruto) ? bruto : { ilegivel: true };
  } catch (e) {
    const err = e as { code?: string };
    return err.code === "ENOENT" ? null : { ilegivel: true };
  }
}

function lerLockEstavel(dir: string): DonoLock | { ilegivel: true } | null {
  for (let i = 0; i < 50; i++) {
    const dono = lerLock(dir);
    if (dono === null) return null;
    if (!("ilegivel" in dono)) return dono;
    esperarMs(10);
  }
  return lerLock(dir);
}

type DonoOp = { pid: number; host: string; token: string };

function opValido(bruto: unknown): bruto is DonoOp {
  if (!bruto || typeof bruto !== "object" || Array.isArray(bruto)) return false;
  const o = bruto as Record<string, unknown>;
  return (
    typeof o.pid === "number" &&
    Number.isInteger(o.pid) &&
    o.pid > 0 &&
    typeof o.host === "string" &&
    o.host.length > 0 &&
    typeof o.token === "string" &&
    o.token.length >= 8
  );
}

function lerOp(dir: string): DonoOp | { ilegivel: true } | null {
  try {
    const bruto = JSON.parse(readFileSync(join(dir, "lock.op"), "utf8")) as unknown;
    return opValido(bruto) ? bruto : { ilegivel: true };
  } catch (e) {
    const err = e as { code?: string };
    return err.code === "ENOENT" ? null : { ilegivel: true };
  }
}

function mesmaOp(a: DonoOp, b: DonoOp): boolean {
  return a.pid === b.pid && a.host === b.host && a.token === b.token;
}

function removerArquivoSeToken(caminho: string, token: string): void {
  const tmp = `${caminho}.rm-${process.pid}-${randomUUID()}`;
  try {
    renameSync(caminho, tmp);
  } catch {
    return;
  }
  try {
    const bruto = JSON.parse(readFileSync(tmp, "utf8")) as { token?: unknown };
    if (bruto.token === token) {
      rmSync(tmp, { force: true });
      return;
    }
    try {
      renameSync(tmp, caminho);
    } catch {
      /* destino já reocupado */
    }
  } catch {
    try {
      renameSync(tmp, caminho);
    } catch {
      /* ilegível: não devolver lixo ao nome vivo */
    }
  }
}

function removerOpSeGeracao(dir: string, esperado: DonoOp): void {
  const deNovo = lerOp(dir);
  if (!deNovo || "ilegivel" in deNovo) return;
  if (!mesmaOp(esperado, deNovo)) return;
  removerArquivoSeToken(join(dir, "lock.op"), esperado.token);
}

function adquirirOp(dir: string): { ok: true; token: string } | { ok: false; motivo: string } {
  for (let i = 0; i < 40; i++) {
    try {
      const token = randomUUID();
      const fd = openSync(join(dir, "lock.op"), "wx");
      const donoAtual = donoProcesso(raizDeLock(dir));
      if ("ilegivel" in donoAtual) {
        closeSync(fd);
        rmSync(join(dir, "lock.op"), { force: true });
        return { ok: false, motivo: "LOCK_ILEGIVEL" };
      }
      try {
        writeSync(fd, JSON.stringify({ pid: donoAtual.pid, host: donoAtual.host, token }));
        fsyncSync(fd);
      } finally {
        closeSync(fd);
      }
      return { ok: true, token };
    } catch (e) {
      const err = e as { code?: string };
      if (err.code !== "EEXIST") return { ok: false, motivo: "LOCK_ILEGIVEL" };
      const op = lerOp(dir);
      const vivoOp = op && !("ilegivel" in op) ? donoAindaVivo(raizDeLock(dir), op.pid, op.host) : null;
      if (op && !("ilegivel" in op) && vivoOp === false) {
        removerOpSeGeracao(dir, op);
        continue;
      }
      if (op && "ilegivel" in op && i > 20) return { ok: false, motivo: "LOCK_ILEGIVEL" };
      esperarMs(15);
    }
  }
  return { ok: false, motivo: "LOCK_OCUPADO" };
}

function liberarOp(dir: string, token: string): void {
  const op = lerOp(dir);
  const atual = donoProcesso(raizDeLock(dir));
  if (op && !("ilegivel" in op) && !("ilegivel" in atual) && op.pid === atual.pid && op.token === token) {
    removerArquivoSeToken(join(dir, "lock.op"), token);
  }
}

function comOp<T>(dir: string, fn: () => T): T | { ok: false; motivo: string } {
  const op = adquirirOp(dir);
  if (!op.ok) return op;
  try {
    return fn();
  } finally {
    liberarOp(dir, op.token);
  }
}

function mesmaGeracao(a: DonoLock, b: DonoLock): boolean {
  return (
    a.execucaoId === b.execucaoId &&
    a.pid === b.pid &&
    a.host === b.host &&
    a.inicio === b.inicio &&
    a.token === b.token
  );
}

/** Lock exclusivo por criação atômica. Lock órfão não é removido aqui. */
export function adquirirLock(
  dir: string,
  execucaoId: string,
): { ok: true; token: string } | { ok: false; motivo: string; dono?: unknown } {
  const r = comOp(dir, () => {
    const atual = lerLockEstavel(dir);
    if (atual && "ilegivel" in atual) return { ok: false as const, motivo: "LOCK_ILEGIVEL", dono: atual };
    if (atual) {
      const vivo = donoAindaVivo(raizDeLock(dir), atual.pid, atual.host);
      if (vivo === null) return { ok: false as const, motivo: "LOCK_OCUPADO", dono: atual };
      if (!vivo) return { ok: false as const, motivo: "LOCK_ORFAO", dono: atual };
      return { ok: false as const, motivo: "LOCK_OCUPADO", dono: atual };
    }
    const donoAtual = donoProcesso(raizDeLock(dir));
    if ("ilegivel" in donoAtual) return { ok: false as const, motivo: "LOCK_ILEGIVEL", dono: donoAtual };
    const token = randomUUID();
    let fd: number;
    try {
      fd = openSync(join(dir, "lock"), "wx");
    } catch (e) {
      const err = e as { code?: string };
      if (err.code === "EEXIST") {
        const dono = lerLockEstavel(dir);
        if (!dono || "ilegivel" in dono) return { ok: false as const, motivo: "LOCK_ILEGIVEL", dono };
        const vivoDono = donoAindaVivo(raizDeLock(dir), dono.pid, dono.host);
        if (vivoDono === false) return { ok: false as const, motivo: "LOCK_ORFAO", dono };
        return { ok: false as const, motivo: "LOCK_OCUPADO", dono };
      }
      throw e;
    }
    try {
      writeSync(
        fd,
        JSON.stringify({
          execucaoId,
          pid: donoAtual.pid,
          host: donoAtual.host,
          inicio: new Date().toISOString(),
          token,
        }),
      );
      fsyncSync(fd);
    } catch (e) {
      closeSync(fd);
      rmSync(join(dir, "lock"), { force: true });
      throw e;
    }
    closeSync(fd);
    return { ok: true as const, token };
  });
  return r;
}

export function liberarLock(
  dir: string,
  execucaoId: string,
  token?: string,
): { ok: true } | { ok: false; motivo: string } {
  return comOp(dir, () => {
    const dono = lerLockEstavel(dir);
    if (!dono) return { ok: false as const, motivo: "SEM_LOCK" };
    if ("ilegivel" in dono) return { ok: false as const, motivo: "LOCK_ILEGIVEL" };
    if (dono.execucaoId !== execucaoId) return { ok: false as const, motivo: "LOCK_DE_OUTRA_EXECUCAO" };
    const atual = donoProcesso(raizDeLock(dir));
    if ("ilegivel" in atual) return { ok: false as const, motivo: "LOCK_ILEGIVEL" };
    if (dono.pid !== atual.pid || dono.host !== atual.host) {
      return { ok: false as const, motivo: "LOCK_DE_OUTRO_DONO" };
    }
    if (token !== undefined && dono.token !== token) {
      return { ok: false as const, motivo: "LOCK_DE_OUTRA_GERACAO" };
    }
    removerArquivoSeToken(join(dir, "lock"), dono.token);
    return { ok: true as const };
  });
}

export function adquirirGuarda(
  dirGuardas: string,
  execucaoId: string,
): { ok: true; token: string } | { ok: false; motivo: string } {
  const caminho = join(dirGuardas, execucaoId);
  for (let i = 0; i < 80; i++) {
    try {
      const token = randomUUID();
      const fd = openSync(caminho, "wx");
      const donoAtual = donoProcesso(raizDeGuardas(dirGuardas));
      if ("ilegivel" in donoAtual) {
        closeSync(fd);
        rmSync(caminho, { force: true });
        return { ok: false, motivo: "LOCK_ILEGIVEL" };
      }
      try {
        writeSync(
          fd,
          JSON.stringify({
            execucaoId,
            pid: donoAtual.pid,
            host: donoAtual.host,
            inicio: new Date().toISOString(),
            token,
          }),
        );
        fsyncSync(fd);
      } finally {
        closeSync(fd);
      }
      return { ok: true, token };
    } catch (e) {
      const err = e as { code?: string };
      if (err.code !== "EEXIST") return { ok: false, motivo: "LOCK_ILEGIVEL" };
      try {
        const bruto = JSON.parse(readFileSync(caminho, "utf8")) as unknown;
        if (!donoValido(bruto)) {
          esperarMs(15);
          continue;
        }
        const vivoGuarda = donoAindaVivo(raizDeGuardas(dirGuardas), bruto.pid, bruto.host);
        if (vivoGuarda === null) {
          esperarMs(25);
          continue;
        }
        if (vivoGuarda === false) {
          try {
            const deNovo = JSON.parse(readFileSync(caminho, "utf8")) as unknown;
            if (donoValido(deNovo) && deNovo.token === bruto.token && deNovo.pid === bruto.pid) {
              removerArquivoSeToken(caminho, bruto.token);
            }
          } catch {
            /* já substituída */
          }
          continue;
        }
      } catch {
        esperarMs(15);
        continue;
      }
      esperarMs(25);
    }
  }
  return { ok: false, motivo: "LOCK_OCUPADO" };
}

export function liberarGuarda(dirGuardas: string, execucaoId: string, token: string): void {
  const caminho = join(dirGuardas, execucaoId);
  try {
    const bruto = JSON.parse(readFileSync(caminho, "utf8")) as unknown;
    if (!donoValido(bruto)) return;
    const atual = donoProcesso(raizDeGuardas(dirGuardas));
    if ("ilegivel" in atual) return;
    if (bruto.pid !== atual.pid || bruto.token !== token) return;
    removerArquivoSeToken(caminho, token);
  } catch {
    /* já ausente */
  }
}

/** Recuperação humana explícita: só se o PID dono não estiver vivo e a geração conferir. */
export function recuperarLockOrfao(
  dir: string,
  execucaoId: string,
): { ok: true } | { ok: false; motivo: string } {
  return comOp(dir, () => {
    const dono = lerLockEstavel(dir);
    if (!dono) return { ok: true as const };
    if ("ilegivel" in dono) return { ok: false as const, motivo: "LOCK_ILEGIVEL" };
    if (dono.execucaoId !== execucaoId) return { ok: false as const, motivo: "LOCK_DE_OUTRA_EXECUCAO" };
    const vivo = donoAindaVivo(raizDeLock(dir), dono.pid, dono.host);
    if (vivo === null) return { ok: false as const, motivo: "LOCK_HOST_DIVERGENTE" };
    if (vivo) return { ok: false as const, motivo: "LOCK_AINDA_VIVO" };
    const deNovo = lerLockEstavel(dir);
    if (!deNovo) return { ok: true as const };
    if ("ilegivel" in deNovo) return { ok: false as const, motivo: "LOCK_ILEGIVEL" };
    if (!mesmaGeracao(dono, deNovo)) return { ok: false as const, motivo: "LOCK_DE_OUTRA_GERACAO" };
    const vivoDeNovo = donoAindaVivo(raizDeLock(dir), deNovo.pid, deNovo.host);
    if (vivoDeNovo === null) return { ok: false as const, motivo: "LOCK_HOST_DIVERGENTE" };
    if (vivoDeNovo) return { ok: false as const, motivo: "LOCK_AINDA_VIVO" };
    removerArquivoSeToken(join(dir, "lock"), deNovo.token);
    const resto = lerLock(dir);
    if (resto && !("ilegivel" in resto) && mesmaGeracao(resto, deNovo)) {
      return { ok: false as const, motivo: "LOCK_ORFAO" };
    }
    return { ok: true as const };
  });
}
