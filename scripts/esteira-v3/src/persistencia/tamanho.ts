import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";

export function tamanhoDir(dir: string): number {
  let total = 0;
  let nomes: string[] = [];
  try {
    nomes = readdirSync(dir);
  } catch {
    return 0;
  }
  for (const nome of nomes) {
    const p = join(dir, nome);
    try {
      const st = statSync(p);
      if (st.isDirectory()) total += tamanhoDir(p);
      else total += st.size;
    } catch {
      /* arquivo pode desaparecer entre listagem e stat */
    }
  }
  return total;
}
