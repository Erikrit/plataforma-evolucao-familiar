import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";

const aqui = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const raizEsteira = join(aqui, "..", "..", "..", "esteira");

/**
 * Carrega módulo canônico ESM de scripts/esteira sem copiar regras.
 * No Windows o import dinâmico exige URL file://.
 */
export async function carregarCanônico<T extends object>(nome: string): Promise<T> {
  const caminho = join(raizEsteira, nome);
  const url = pathToFileURL(caminho).href;
  const mod = (await import(url)) as T;
  return mod;
}

/** Resolve caminho absoluto do canônico (para asserts de ponte). */
export function caminhoCanônico(nome: string): string {
  return join(raizEsteira, nome);
}

export { require as requireLocal };
