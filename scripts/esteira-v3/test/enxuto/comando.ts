// Roda iniciar/responder num processo próprio, com a sessão falsa como processo filho real.
// PROVA_QUEDA="antes:<fim do caminho>" ou "depois:<fim do caminho>" derruba o processo na troca desse arquivo.
import { spawn } from "node:child_process";
import fs from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import { fileURLToPath } from "node:url";
import { executarComando } from "../../src/enxuto/cli.ts";

const falsa = fileURLToPath(new URL("./sessao-falsa.mjs", import.meta.url));
const [momento, alvo] = (process.env.PROVA_QUEDA ?? "").split(":");
if (momento && alvo) {
  const original = fs.renameSync;
  fs.renameSync = (de, para) => {
    const cair = String(para).endsWith(alvo);
    if (cair && momento === "antes") process.exit(9);
    original(de, para);
    if (cair) process.exit(9);
  };
  syncBuiltinESMExports();
}
process.exitCode = await executarComando(process.argv.slice(2), {
  raiz: process.cwd(),
  localizar: () => (process.env.PROVA_SEM_CLI ? null : process.execPath),
  conferir: (cli) => (cli ? { acao: "SEGUIR" } : { acao: "PARAR", motivo: "CLI_AUSENTE" }),
  spawnFn: (_cli, args, opcoes) => spawn(process.execPath, [falsa, ...args], opcoes),
});
