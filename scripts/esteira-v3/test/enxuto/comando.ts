// Roda iniciar/responder num processo próprio, com a sessão falsa como processo filho real.
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { executarComando } from "../../src/enxuto/cli.ts";

const falsa = fileURLToPath(new URL("./sessao-falsa.mjs", import.meta.url));
process.exitCode = await executarComando(process.argv.slice(2), {
  raiz: process.cwd(),
  localizar: () => (process.env.PROVA_SEM_CLI ? null : process.execPath),
  conferir: (cli) => (cli ? { acao: "SEGUIR" } : { acao: "PARAR", motivo: "CLI_AUSENTE" }),
  spawnFn: (_cli, args, opcoes) => spawn(process.execPath, [falsa, ...args], opcoes),
});
