import { lstatSync, readdirSync, realpathSync } from "node:fs";
import { join, resolve } from "node:path";

function ehAtalho(caminho: string): boolean {
  const st = lstatSync(caminho);
  if (st.isSymbolicLink()) return true;
  try {
    return resolve(realpathSync(caminho)).toLowerCase() !== resolve(caminho).toLowerCase();
  } catch (e) {
    if ((e as { code?: string }).code === "ENOENT") throw e;
    return true;
  }
}

export type ResultadoTamanho =
  | { ok: true; bytes: number }
  | { ok: false; motivo: "MEDICAO_ARMAZENAMENTO" | "CAMINHO_LINK" };

export function tamanhoDir(dir: string): ResultadoTamanho {
  let total = 0;
  let nomes: string[] = [];
  try {
    const stDir = lstatSync(dir);
    if (ehAtalho(dir)) return { ok: false, motivo: "CAMINHO_LINK" };
    if (!stDir.isDirectory()) return { ok: false, motivo: "MEDICAO_ARMAZENAMENTO" };
    nomes = readdirSync(dir);
  } catch {
    return { ok: false, motivo: "MEDICAO_ARMAZENAMENTO" };
  }
  for (const nome of nomes) {
    const p = join(dir, nome);
    try {
      const st = lstatSync(p);
      if (ehAtalho(p)) return { ok: false, motivo: "CAMINHO_LINK" };
      if (st.isDirectory()) {
        const sub = tamanhoDir(p);
        if (!sub.ok) return sub;
        total += sub.bytes;
      } else {
        total += st.size;
      }
    } catch (e) {
      if ((e as { code?: string }).code === "ENOENT") continue;
      return { ok: false, motivo: "MEDICAO_ARMAZENAMENTO" };
    }
  }
  return { ok: true, bytes: total };
}

export function conferirLimiteArmazenamento(
  dir: string,
  limite: number,
): { ok: true; bytes: number } | { ok: false; motivo: string } {
  const medido = tamanhoDir(dir);
  if (!medido.ok) return medido;
  if (medido.bytes >= limite) return { ok: false, motivo: "LIMITE_ARMAZENAMENTO" };
  return medido;
}

export function conferirQuotaGlobal(
  raiz: string,
  limite: number,
): { ok: true; bytes: number } | { ok: false; motivo: string } {
  const medido = tamanhoDir(raiz);
  if (!medido.ok) return medido;
  if (medido.bytes >= limite) return { ok: false, motivo: "QUOTA_GLOBAL" };
  return medido;
}
