import { closeSync, fsyncSync, openSync, readFileSync, rmSync, writeSync } from "node:fs";
import { hostname } from "node:os";
import { join } from "node:path";

export type DonoLock = {
  execucaoId: string;
  pid: number;
  host: string;
  inicio: string;
};

const esperaLock = new Int32Array(new SharedArrayBuffer(4));

export function lerLock(dir: string): DonoLock | { ilegivel: true } | null {
  try {
    return JSON.parse(readFileSync(join(dir, "lock"), "utf8")) as DonoLock;
  } catch (e) {
    const err = e as { code?: string };
    return err.code === "ENOENT" ? null : { ilegivel: true };
  }
}

function pidVivo(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return (e as { code?: string }).code === "EPERM";
  }
}

function esperarMs(ms: number): void {
  Atomics.wait(esperaLock, 0, 0, ms);
}

function lerLockEstavel(dir: string): DonoLock | { ilegivel: true } | null {
  for (let i = 0; i < 50; i++) {
    const dono = lerLock(dir);
    if (dono === null) return null;
    if (!("ilegivel" in dono) && typeof dono.pid === "number") return dono;
    esperarMs(10);
  }
  return lerLock(dir);
}

/** Lock exclusivo por criação atômica. Lock órfão não é removido aqui. */
export function adquirirLock(
  dir: string,
  execucaoId: string,
  tentativa = 0,
): { ok: true } | { ok: false; motivo: string; dono?: unknown } {
  let fd: number;
  try {
    fd = openSync(join(dir, "lock"), "wx");
  } catch (e) {
    const err = e as { code?: string };
    if (err.code !== "EEXIST") throw e;
    const dono = lerLockEstavel(dir);
    if (!dono) {
      if (tentativa >= 8) return { ok: false, motivo: "LOCK_ILEGIVEL" };
      return adquirirLock(dir, execucaoId, tentativa + 1);
    }
    if ("ilegivel" in dono) return { ok: false, motivo: "LOCK_ILEGIVEL", dono };
    if (!pidVivo(dono.pid)) return { ok: false, motivo: "LOCK_ORFAO", dono };
    return { ok: false, motivo: "LOCK_OCUPADO", dono };
  }
  try {
    writeSync(
      fd,
      JSON.stringify({
        execucaoId,
        pid: process.pid,
        host: hostname(),
        inicio: new Date().toISOString(),
      }),
    );
    fsyncSync(fd);
  } catch (e) {
    closeSync(fd);
    rmSync(join(dir, "lock"), { force: true });
    throw e;
  }
  closeSync(fd);
  return { ok: true };
}

export function liberarLock(
  dir: string,
  execucaoId: string,
): { ok: true } | { ok: false; motivo: string } {
  const dono = lerLockEstavel(dir);
  if (!dono) return { ok: false, motivo: "SEM_LOCK" };
  if ("ilegivel" in dono) return { ok: false, motivo: "LOCK_ILEGIVEL" };
  if (dono.execucaoId !== execucaoId) return { ok: false, motivo: "LOCK_DE_OUTRA_EXECUCAO" };
  rmSync(join(dir, "lock"));
  return { ok: true };
}

/** Recuperação humana explícita: só se o PID dono não estiver vivo. */
export function recuperarLockOrfao(
  dir: string,
  execucaoId: string,
): { ok: true } | { ok: false; motivo: string } {
  const dono = lerLockEstavel(dir);
  if (!dono) return { ok: true };
  if ("ilegivel" in dono) return { ok: false, motivo: "LOCK_ILEGIVEL" };
  if (dono.execucaoId !== execucaoId) return { ok: false, motivo: "LOCK_DE_OUTRA_EXECUCAO" };
  if (pidVivo(dono.pid)) return { ok: false, motivo: "LOCK_AINDA_VIVO" };
  rmSync(join(dir, "lock"));
  return { ok: true };
}
