// iniciar/responder da esteira nova com o executor falso do painel no lugar do CLI do Claude.
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { executarComando } from "../../src/enxuto/cli.ts";

const falsa = fileURLToPath(new URL(process.env.ENSAIO_FATIA === "2" ? "./sessao-falsa-fatia2.mjs" : "./sessao-falsa-painel.mjs", import.meta.url));
process.exitCode = await executarComando(process.argv.slice(2), {
  raiz: process.cwd(), localizar: () => process.execPath, conferir: () => ({ acao: "SEGUIR" }),
  spawnFn: (_cli, args, opcoes) => spawn(process.execPath, [falsa, ...args], opcoes),
});
