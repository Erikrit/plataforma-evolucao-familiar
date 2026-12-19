import { mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { SLUG_EXECUCAO } from "./constantes.ts";

const aqui = dirname(fileURLToPath(import.meta.url));

export function raizRuntimePadrao(): string {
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

export function garantirDir(dir: string): void {
  mkdirSync(dir, { recursive: true });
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
