import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { join } from "node:path";
import { LIMITE_ARMAZENAMENTO_BYTES, QUOTA_GLOBAL_BYTES, SLUG_EXECUCAO } from "./constantes.ts";
import { dirGuardas, garantirDir } from "./caminhos.ts";
import { adquirirGuarda, donoProcesso, lerDonoRuntime, liberarGuarda } from "./lock.ts";
import { conferirLimiteArmazenamento, conferirQuotaGlobal, tamanhoDir } from "./tamanho.ts";

type Reserva = {
  execucaoId: string;
  bytes: number;
  pid: number;
  host: string;
  token: string;
};

const CAMPOS_RESERVA = ["execucaoId", "bytes", "pid", "host", "token"];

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

function reservaValida(bruto: unknown): bruto is Reserva {
  if (!bruto || typeof bruto !== "object" || Array.isArray(bruto)) return false;
  const o = bruto as Record<string, unknown>;
  if (Object.keys(o).some((k) => !CAMPOS_RESERVA.includes(k))) return false;
  if (typeof o.execucaoId !== "string" || !SLUG_EXECUCAO.test(o.execucaoId)) return false;
  if (typeof o.bytes !== "number" || !Number.isInteger(o.bytes) || o.bytes <= 0 || o.bytes > LIMITE_ARMAZENAMENTO_BYTES) {
    return false;
  }
  if (typeof o.pid !== "number" || !Number.isInteger(o.pid) || o.pid <= 0) return false;
  if (typeof o.host !== "string" || o.host.length === 0) return false;
  if (typeof o.token !== "string" || o.token.length < 8) return false;
  return true;
}

function lerReservas(raiz: string): { ok: true; reservas: Reserva[] } | { ok: false; motivo: string } {
  const caminho = caminhoReservas(raiz);
  if (!existsSync(caminho)) return { ok: true, reservas: [] };
  try {
    const bruto = JSON.parse(readFileSync(caminho, "utf8")) as unknown;
    if (!Array.isArray(bruto)) return { ok: false, motivo: "QUOTA_GLOBAL" };
    const reservas: Reserva[] = [];
    const ids = new Set<string>();
    for (const r of bruto) {
      if (!reservaValida(r)) return { ok: false, motivo: "QUOTA_GLOBAL" };
      if (ids.has(r.execucaoId)) return { ok: false, motivo: "QUOTA_GLOBAL" };
      ids.add(r.execucaoId);
      reservas.push(r);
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

function donoReservaVivo(raiz: string, r: Reserva): boolean | null {
  const runtime = lerDonoRuntime(raiz);
  if (runtime && "ilegivel" in runtime) return null;
  if (runtime) {
    if (r.host !== runtime.host) return null;
    return r.pid === runtime.pid;
  }
  const atual = donoProcesso(raiz);
  if ("ilegivel" in atual) return null;
  if (r.host !== atual.host) return null;
  return pidVivo(r.pid);
}

function vivas(raiz: string, reservas: Reserva[]): { ok: true; reservas: Reserva[] } | { ok: false; motivo: string } {
  const atuais: Reserva[] = [];
  for (const r of reservas) {
    const vivo = donoReservaVivo(raiz, r);
    if (vivo === null) {
      atuais.push(r);
      continue;
    }
    if (vivo) atuais.push(r);
  }
  return { ok: true, reservas: atuais };
}

export function reservarQuota(
  raiz: string,
  execucaoId: string,
): { ok: true; token: string } | { ok: false; motivo: string } {
  if (!SLUG_EXECUCAO.test(execucaoId)) return { ok: false, motivo: "EXECUCAO_ID_INVALIDO" };
  garantirDir(dirGuardas(raiz));
  const guarda = adquirirGuarda(dirGuardas(raiz), "quota-global");
  if (!guarda.ok) return guarda;
  try {
    const global = conferirQuotaGlobal(raiz, QUOTA_GLOBAL_BYTES);
    if (!global.ok) return global;
    const lidas = lerReservas(raiz);
    if (!lidas.ok) return lidas;
    const atuaisLidas = vivas(raiz, lidas.reservas);
    if (!atuaisLidas.ok) return atuaisLidas;
    const dono = donoProcesso(raiz);
    if ("ilegivel" in dono) return { ok: false, motivo: "QUOTA_GLOBAL" };
    const existente = atuaisLidas.reservas.find((r) => r.execucaoId === execucaoId);
    if (existente) {
      const vivo = donoReservaVivo(raiz, existente);
      if (vivo !== false) return { ok: false, motivo: "LOCK_OCUPADO" };
    }
    const atuais = atuaisLidas.reservas.filter((r) => r.execucaoId !== execucaoId);
    const reservado = atuais.reduce((s, r) => s + r.bytes, 0);
    if (global.bytes + reservado + LIMITE_ARMAZENAMENTO_BYTES > QUOTA_GLOBAL_BYTES) {
      return { ok: false, motivo: "QUOTA_GLOBAL" };
    }
    const token = randomUUID();
    atuais.push({
      execucaoId,
      bytes: LIMITE_ARMAZENAMENTO_BYTES,
      pid: dono.pid,
      host: dono.host,
      token,
    });
    gravarReservas(raiz, atuais);
    return { ok: true, token };
  } finally {
    liberarGuarda(dirGuardas(raiz), "quota-global", guarda.token);
  }
}

export function conferirCrescimento(
  raiz: string,
  dir: string,
  bytesPrevistos = 0,
): { ok: true } | { ok: false; motivo: string } {
  if (!Number.isInteger(bytesPrevistos) || bytesPrevistos < 0) {
    return { ok: false, motivo: "MEDICAO_ARMAZENAMENTO" };
  }
  garantirDir(dirGuardas(raiz));
  const guarda = adquirirGuarda(dirGuardas(raiz), "quota-global");
  if (!guarda.ok) return guarda;
  try {
    const local = conferirLimiteArmazenamento(dir, LIMITE_ARMAZENAMENTO_BYTES);
    if (!local.ok) return local;
    if (local.bytes + bytesPrevistos > LIMITE_ARMAZENAMENTO_BYTES) {
      return { ok: false, motivo: "LIMITE_ARMAZENAMENTO" };
    }
    const global = tamanhoDir(raiz);
    if (!global.ok) return global;
    if (global.bytes + bytesPrevistos > QUOTA_GLOBAL_BYTES) return { ok: false, motivo: "QUOTA_GLOBAL" };
    const lidas = lerReservas(raiz);
    if (!lidas.ok) return lidas;
    return { ok: true };
  } finally {
    liberarGuarda(dirGuardas(raiz), "quota-global", guarda.token);
  }
}

export function liberarReserva(raiz: string, execucaoId: string, token?: string): void {
  garantirDir(dirGuardas(raiz));
  const guarda = adquirirGuarda(dirGuardas(raiz), "quota-global");
  if (!guarda.ok) return;
  try {
    const lidas = lerReservas(raiz);
    if (!lidas.ok) return;
    const atuaisLidas = vivas(raiz, lidas.reservas);
    if (!atuaisLidas.ok) return;
    const dono = donoProcesso(raiz);
    if ("ilegivel" in dono) return;
    gravarReservas(
      raiz,
      atuaisLidas.reservas.filter((r) => {
        if (r.execucaoId !== execucaoId) return true;
        if (token !== undefined && r.token !== token) return true;
        if (r.pid !== dono.pid || r.host !== dono.host) return true;
        return false;
      }),
    );
  } finally {
    liberarGuarda(dirGuardas(raiz), "quota-global", guarda.token);
  }
}
