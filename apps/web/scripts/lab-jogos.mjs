/**
 * PILOTO-01 / 14t — sobe o laboratório local de jogos.
 * Gera fixtures em `.lab-jogos/amostras.json`, dist em `.next-lab`, loopback, sem API/DB.
 *
 *   npm run lab:jogos -w @pef/web
 *   npm run lab:jogos -w @pef/web -- --gerar   # só gera o JSON
 *   npm run lab:jogos -w @pef/web -- --porta 3010
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";
import { gerarPacoteLab, MARCA_LAB_JOGOS } from "../../api/scripts/lab-jogos-montar.mjs";

const aqui = dirname(fileURLToPath(import.meta.url));
const webRaiz = join(aqui, "..");
const saidaDir = join(webRaiz, ".lab-jogos");
const saidaJson = join(saidaDir, "amostras.json");

const args = process.argv.slice(2);
const soGerar = args.includes("--gerar");
const portaArg = args.findIndex((a) => a === "--porta");
const porta = portaArg >= 0 ? Number(args[portaArg + 1]) : 3010;

const inicio = Date.now();
mkdirSync(saidaDir, { recursive: true });
const pacote = gerarPacoteLab();
writeFileSync(saidaJson, JSON.stringify(pacote), "utf8");
const msGeracao = Date.now() - inicio;
console.log(
  `[lab:jogos] ${MARCA_LAB_JOGOS} · ${pacote.jogos.length} jogos · ${saidaJson} (${msGeracao} ms)`,
);

if (soGerar) process.exit(0);

const env = {
  ...process.env,
  PEF_LABORATORIO_JOGOS: "1",
  PEF_LAB_JOGOS_AMOSTRAS: saidaJson,
  PEF_NEXT_DIST_DIR: ".next-lab",
  PORT: String(porta),
  // Evita SW/PWA e cache de produção no loop de prova.
  NODE_ENV: process.env.NODE_ENV === "production" ? "production" : "development",
};

console.log(`[lab:jogos] http://127.0.0.1:${porta}/laboratorio/jogos (dist .next-lab)`);
const filho = spawn(
  "npm",
  ["run", "dev", "--", "--hostname", "127.0.0.1", "--port", String(porta)],
  { cwd: webRaiz, env, stdio: "inherit", shell: true },
);

const encerrar = () => {
  if (filho.exitCode != null || filho.killed) return;
  try {
    if (process.platform === "win32" && filho.pid) {
      spawn("taskkill", ["/pid", String(filho.pid), "/t", "/f"], { stdio: "ignore" });
    } else {
      filho.kill("SIGTERM");
    }
  } catch {
    /* ignore */
  }
};
process.on("SIGINT", encerrar);
process.on("SIGTERM", encerrar);

filho.on("exit", (codigo, sinal) => {
  if (sinal) process.kill(process.pid, sinal);
  process.exit(codigo ?? 1);
});
