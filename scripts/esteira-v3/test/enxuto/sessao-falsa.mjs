// Processo que faz o papel do CLI do Claude nos testes: age como o /implementar orquestrado e
// escreve um JSON com texto (a ignorar) e consumo. PROVA_MODO escolhe o roteiro.
/* global process, setInterval, setTimeout */
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const raiz = process.cwd();
const prompt = process.argv.at(-1);
const modo = process.env.PROVA_MODO ?? "presidente";
mkdirSync(join(raiz, ".esteira-local"), { recursive: true });
appendFileSync(join(raiz, ".esteira-local/chamadas.txt"), `${prompt}\n`);
const arq = join(raiz, "docs/esteira/estado/atual.json");
const ler = () => JSON.parse(readFileSync(arq, "utf8"));
const gravar = (e) => writeFileSync(arq, JSON.stringify(e, null, 2));
const caminhoTicket = join(raiz, "docs/esteira/tickets/prova-f4/01-saudacao.md");
const TEMAS = { presidente: "tratamento sem nome", especialista: "tom do texto", desenvolvimento: "nomes internos" };

const e = ler();
if (modo === "travar-parcial") {
  // Sessão que morre no meio: deixa código incompleto e o PID, para o teste encerrá-la.
  mkdirSync(join(raiz, "src"), { recursive: true });
  writeFileSync(join(raiz, "src/saudacao.mjs"), "export const saudacao = (n) => {\n");
  writeFileSync(join(raiz, ".esteira-local/pid.txt"), String(process.pid));
}
if (modo.startsWith("travar")) {
  setInterval(() => {}, 1000);
  await new Promise(() => {});
}
if (prompt.startsWith("Conselho:")) {
  const rel = prompt.split(" ").at(-1);
  const ct = readFileSync(join(raiz, rel), "utf8");
  writeFileSync(join(raiz, rel), ct.replace(/\*\*Opção:\*\* \n[\s\S]*$/, "**Opção:** 1\n**Fonte dona:** docs/decisoes.md\n**Pareceres:** ux-ui\n**Divergência:** não\n**Síntese:** nenhuma\n**Justificativa:** ok\n"));
  appendFileSync(join(raiz, "docs/decisoes.md"), "\nDEC-02 — tom informal.\n");
  appendFileSync(caminhoTicket, "\n- [tom do texto] informal (CT 1)\n");
} else {
  const anterior = e.demanda.ticketAtivo ?? {};
  const decidir = prompt.includes("--decidir-duvida");
  if (!anterior.duvidasResolvidas && !decidir && modo !== "direto") {
    e.demanda.ticketAtivo = { ticket: "01-saudacao", estado: "NEEDS_DECISION", duvida: {
      temaId: TEMAS[modo], nivel: "L2", natureza: "REGRA", area: "nenhuma", texto: "Sem nome, o que devolver?",
      opcoes: ["Devolver Olá!", "Recusar com erro"], requisito: JSON.parse(process.env.PROVA_REQUISITO ?? '{"id":"SAU-02","caminho":"docs/requisitos.md","linhas":[9,12]}') } };
    gravar(e);
  } else {
    if (decidir) appendFileSync(caminhoTicket, "\n- [nomes internos] função saudacao\n");
    delete anterior.duvida;
    e.demanda.ticketAtivo = { ...anterior, ticket: "01-saudacao", estado: "IN_PROGRESS" };
    gravar(e);
    mkdirSync(join(raiz, "src"), { recursive: true });
    writeFileSync(join(raiz, "src/saudacao.mjs"), "export const saudacao = (n) => (n?.trim() ? `Olá, ${n.trim()}!` : 'Olá!');\n");
    const { executarPerfil } = await import(pathToFileURL(join(raiz, "scripts/esteira/qg.mjs")).href);
    const r = await executarPerfil({ raiz, perfil: "qg1", demanda: "PROVA-F4" });
    const d = ler();
    Object.assign(d.demanda.ticketAtivo, { estado: "IN_VALIDATION", verificador: "PASS", verificadorFingerprint: r.fingerprint });
    gravar(d);
  }
}
// A sessão precisa viver mais que a fotografia da árvore (cerca de 2 s no Windows), como a real.
await new Promise((ok) => setTimeout(ok, 6000));
process.stdout.write(JSON.stringify({ type: "result", result: "TEXTO-SECRETO COMPLETED", num_turns: 7, total_cost_usd: 0.25,
  usage: { input_tokens: 10, output_tokens: 20, cache_read_input_tokens: 300, cache_creation_input_tokens: 40 } }));
