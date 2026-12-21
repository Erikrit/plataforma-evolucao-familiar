import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { hostname } from "node:os";
import { join } from "node:path";
import { LIMITE_ARMAZENAMENTO_BYTES, QUOTA_GLOBAL_BYTES } from "./constantes.ts";
import { dirGuardas } from "./caminhos.ts";
import { adquirirGuarda, liberarGuarda } from "./lock.ts";
import { conferirLimiteArmazenamento, conferirQuotaGlobal, tamanhoDir } from "./tamanho.ts";

type Reserva = { execucaoId: string; bytes: number; pid: number; host: string };

function caminhoReservas(raiz: string): string {
  return join(dirGuardas(raiz), "quota-reservas.json");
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

function lerReservas(raiz: string): { ok: true; reservas: Reserva[] } | { ok: false; motivo: string } {
  const caminho = caminhoReservas(raiz);
  if (!existsSync(caminho)) return { ok: true, reservas: [] };
  try {
    const bruto = JSON.parse(readFileSync(caminho, "utf8")) as unknown;
    if (!Array.isArray(bruto)) return { ok: false, motivo: "QUOTA_GLOBAL" };
    const reservas: Reserva[] = [];
    for (const r of bruto) {
      if (!r || typeof r !== "object") return { ok: false, motivo: "QUOTA_GLOBAL" };
      const o = r as Record<string, unknown>;
      if (
        typeof o.execucaoId !== "string" ||
        typeof o.bytes !== "number" ||
        typeof o.pid !== "number" ||
        typeof o.host !== "string"
      ) {
        return { ok: false, motivo: "QUOTA_GLOBAL" };
      }
      reservas.push({ execucaoId: o.execucaoId, bytes: o.bytes, pid: o.pid, host: o.host });
    }
    return { ok: true, reservas };
  } catch {
    return { ok: false, motivo: "QUOTA_GLOBAL" };
  }
}

function gravarReservas(raiz: string, reservas: Reserva[]): void {
  const destino = caminhoReservas(raiz);
  const tmp = `${destino}.${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify(reservas));
  renameSync(tmp, destino);
}

function vivas(reservas: Reserva[]): Reserva[] {
  return reservas.filter((r) => r.host === hostname() && pidVivo(r.pid));
}

export function reservarQuota(
  raiz: string,
  execucaoId: string,
): { ok: true } | { ok: false; motivo: string } {
  const guarda = adquirirGuarda(dirGuardas(raiz), "quota-global");
  if (!guarda.ok) return guarda;
  try {
    const global = conferirQuotaGlobal(raiz, QUOTA_GLOBAL_BYTES);
    if (!global.ok) return global;
    const lidas = lerReservas(raiz);
    if (!lidas.ok) return lidas;
    const atuais = vivas(lidas.reservas).filter((r) => r.execucaoId !== execucaoId);
    const reservado = atuais.reduce((s, r) => s + r.bytes, 0);
    if (global.bytes + reservado + LIMITE_ARMAZENAMENTO_BYTES > QUOTA_GLOBAL_BYTES) {
      return { ok: false, motivo: "QUOTA_GLOBAL" };
    }
    atuais.push({
      execucaoId,
      bytes: LIMITE_ARMAZENAMENTO_BYTES,
      pid: process.pid,
      host: hostname(),
    });
    gravarReservas(raiz, atuais);
    return { ok: true };
  } finally {
    liberarGuarda(dirGuardas(raiz), "quota-global", guarda.token);
  }
}

export function conferirCrescimento(
  raiz: string,
  dir: string,
): { ok: true } | { ok: false; motivo: string } {
  const guarda = adquirirGuarda(dirGuardas(raiz), "quota-global");
  if (!guarda.ok) return guarda;
  try {
    const local = conferirLimiteArmazenamento(dir, LIMITE_ARMAZENAMENTO_BYTES);
    if (!local.ok) return local;
    const global = tamanhoDir(raiz);
    if (!global.ok) return global;
    if (global.bytes >= QUOTA_GLOBAL_BYTES) return { ok: false, motivo: "QUOTA_GLOBAL" };
    const lidas = lerReservas(raiz);
    if (!lidas.ok) return lidas;
    return { ok: true };
  } finally {
    liberarGuarda(dirGuardas(raiz), "quota-global", guarda.token);
  }
}

export function liberarReserva(raiz: string, execucaoId: string): void {
  const guarda = adquirirGuarda(dirGuardas(raiz), "quota-global");
  if (!guarda.ok) return;
  try {
    const lidas = lerReservas(raiz);
    if (!lidas.ok) return;
    gravarReservas(
      raiz,
      vivas(lidas.reservas).filter((r) => r.execucaoId !== execucaoId),
    );
  } finally {
    liberarGuarda(dirGuardas(raiz), "quota-global", guarda.token);
  }
}
