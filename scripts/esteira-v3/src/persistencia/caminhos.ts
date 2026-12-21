import { chmodSync, existsSync, lstatSync, mkdirSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { SLUG_EXECUCAO } from "./constantes.ts";
import { fronteiraComprovada } from "../ambiente/fronteira.ts";

const aqui = dirname(fileURLToPath(import.meta.url));

export function raizRuntimePadrao(): string {
  if (fronteiraComprovada()) return "/work";
  return resolve(aqui, "..", "..", "..", "..", ".esteira-local", "est-v3");
}

export function validarExecucaoId(
  id: string,
): { ok: true } | { ok: false; motivo: string } {
  if (!SLUG_EXECUCAO.test(id)) return { ok: false, motivo: "EXECUCAO_ID_INVALIDO" };
  return { ok: true };
}

export function dirExecucao(raiz: string, execucaoId: string): string {
  return join(raiz, execucaoId);
}

export function dirGuardas(raiz: string): string {
  return join(raiz, ".guardas");
}

function ehLink(caminho: string): boolean {
  const st = lstatSync(caminho);
  if (st.isSymbolicLink()) return true;
  try {
    const real = realpathSync(caminho);
    return resolve(real).toLowerCase() !== resolve(caminho).toLowerCase();
  } catch {
    return true;
  }
}

export function caminhoDentroDaRaiz(raiz: string, alvo: string): boolean {
  const raizAbs = resolve(raiz);
  const alvoAbs = resolve(alvo);
  const rel = relative(raizAbs, alvoAbs);
  return rel === "" || (!rel.startsWith(`..${sep}`) && rel !== ".." && !isAbsolute(rel));
}

function mesmoCaminho(a: string, b: string): boolean {
  return resolve(a).toLowerCase() === resolve(b).toLowerCase();
}

function dentroDe(base: string, alvo: string): boolean {
  const rel = relative(resolve(base), resolve(alvo));
  return rel === "" || (!rel.startsWith(`..${sep}`) && rel !== ".." && !isAbsolute(rel));
}

function raizPermitida(abs: string): boolean {
  if (fronteiraComprovada() && (mesmoCaminho(abs, "/work") || dentroDe("/work", abs))) {
    return true;
  }
  const padrao = resolve(raizRuntimePadrao());
  if (mesmoCaminho(abs, padrao)) return true;
  try {
    if (existsSync(padrao) && mesmoCaminho(abs, realpathSync(padrao))) return true;
  } catch {
    /* padrão ainda ausente */
  }
  const tmp = resolve(tmpdir());
  if (dentroDe(tmp, abs) && !mesmoCaminho(abs, tmp)) return true;
  try {
    const tmpReal = realpathSync(tmp);
    return dentroDe(tmpReal, abs) && !mesmoCaminho(abs, tmpReal);
  } catch {
    return false;
  }
}

function artefatoGlobalSeguro(raiz: string, caminho: string): { ok: true } | { ok: false; motivo: string } {
  if (!existsSync(caminho)) return { ok: true };
  try {
    if (ehLink(caminho)) return { ok: false, motivo: "CAMINHO_LINK" };
    const real = realpathSync(caminho);
    if (!caminhoDentroDaRaiz(raiz, caminho) || !caminhoDentroDaRaiz(raiz, real)) {
      return { ok: false, motivo: "CAMINHO_FORA_DA_RAIZ" };
    }
    return { ok: true };
  } catch {
    return { ok: false, motivo: "RAIZ_INVALIDA" };
  }
}

export function validarArtefatosRaiz(
  raiz: string,
): { ok: true } | { ok: false; motivo: string } {
  for (const caminho of [
    dirGuardas(raiz),
    join(raiz, "tombstones.sqlite"),
    join(raiz, "tombstones.sqlite-wal"),
    join(raiz, "tombstones.sqlite-shm"),
  ]) {
    const r = artefatoGlobalSeguro(raiz, caminho);
    if (!r.ok) return r;
  }
  return { ok: true };
}

export function validarRaizRuntime(
  raiz: string,
): { ok: true; raiz: string } | { ok: false; motivo: string } {
  const abs = resolve(raiz);
  if (!raizPermitida(abs)) return { ok: false, motivo: "RAIZ_NAO_PERMITIDA" };
  try {
    const st = lstatSync(abs);
    if (ehLink(abs) || !st.isDirectory()) return { ok: false, motivo: "RAIZ_INVALIDA" };
    const real = realpathSync(abs);
    const stReal = lstatSync(real);
    if (ehLink(real) || !stReal.isDirectory()) return { ok: false, motivo: "RAIZ_INVALIDA" };
    if (!raizPermitida(real)) return { ok: false, motivo: "RAIZ_NAO_PERMITIDA" };
    const globais = validarArtefatosRaiz(real);
    if (!globais.ok) return globais;
    return { ok: true, raiz: real };
  } catch (e) {
    const err = e as { code?: string };
    if (err.code === "ENOENT") {
      try {
        mkdirSync(abs, { recursive: true });
        return validarRaizRuntime(abs);
      } catch {
        return { ok: false, motivo: "RAIZ_INVALIDA" };
      }
    }
    return { ok: false, motivo: "RAIZ_INVALIDA" };
  }
}

export function validarDirExecucao(
  raiz: string,
  execucaoId: string,
): { ok: true; dir: string } | { ok: false; motivo: string } {
  const dir = dirExecucao(raiz, execucaoId);
  if (!caminhoDentroDaRaiz(raiz, dir)) return { ok: false, motivo: "CAMINHO_FORA_DA_RAIZ" };
  try {
    const st = lstatSync(dir);
    if (ehLink(dir)) return { ok: false, motivo: "CAMINHO_LINK" };
    if (!st.isDirectory()) return { ok: false, motivo: "RAIZ_INVALIDA" };
    const real = realpathSync(dir);
    if (!caminhoDentroDaRaiz(raiz, real)) return { ok: false, motivo: "CAMINHO_FORA_DA_RAIZ" };
    return { ok: true, dir: real };
  } catch (e) {
    const err = e as { code?: string };
    if (err.code === "ENOENT") return { ok: true, dir };
    return { ok: false, motivo: "RAIZ_INVALIDA" };
  }
}

export function garantirDir(dir: string): void {
  mkdirSync(dir, { recursive: true });
  try {
    chmodSync(dir, 0o700);
  } catch {
    /* Windows pode ignorar o modo POSIX; o diretório continua dedicado e fora do Git. */
  }
}

export function arquivosRuntime(dir: string): {
  lock: string;
  controlador: string;
  checkpoints: string;
} {
  return {
    lock: join(dir, "lock"),
    controlador: join(dir, "controlador.sqlite"),
    checkpoints: join(dir, "checkpoints.sqlite"),
  };
}

export function sidecarsSqlite(caminho: string): string[] {
  return [caminho, `${caminho}-wal`, `${caminho}-shm`];
}
