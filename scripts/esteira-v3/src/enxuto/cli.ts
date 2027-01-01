// Dois comandos, a partir da raiz do repositório descartável:
//   node <esteira-v3>/src/enxuto/cli.ts iniciar <ticket>
//   node <esteira-v3>/src/enxuto/cli.ts responder <execucao> <opcao>
import { execFileSync, spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Command } from "@langchain/langgraph";
import { SqliteSaver } from "@langchain/langgraph-checkpoint-sqlite";
import { sanearAmbienteTelemetria } from "../ambiente/sanear.ts";
import { lerDuvida, montarGrafo, MOTIVOS_SEM_CONFIRMACAO, planejarResposta, type PassoTipo, type RegistroSessao } from "./grafo.ts";
import { carregarNucleo, type Nucleo, type Parada, type SpawnFn } from "./nucleo.ts";

export type Opcoes = { raiz: string; localizar?: () => string | null; conferir?: (cli: string | null) => Parada; spawnFn?: SpawnFn };
class Recusa extends Error {}
const recusar = (motivo: string): never => { throw new Recusa(motivo); };
const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

/** Conferências que não escrevem nada: estado, ausência de remoto, permissões e adaptador do Claude. */
function conferirEntrada(n: Nucleo, o: Opcoes) {
  const lido = n.lerConfiguracao(o.raiz), demanda = lido?.estado.demanda;
  if (!lido || !demanda) return recusar("CONFIG_INDISPONIVEL");
  if (execFileSync("git", ["remote"], { cwd: o.raiz, encoding: "utf8", windowsHide: true }).trim()) return recusar("REMOTO_PRESENTE");
  const permissoes = n.lerPermissoesSessao(lido.config) ?? recusar("PERMISSOES_SESSAO_INVALIDAS");
  const cli = (o.localizar ?? n.localizarCli)();
  const ok = (o.conferir ?? n.conferirCli)(cli);
  if (ok.acao !== "SEGUIR" || !cli) return recusar(ok.motivo ?? "CLI_AUSENTE");
  return { lido, demanda, permissoes, cli };
}

export async function executarComando(args: string[], o: Opcoes): Promise<number> {
  sanearAmbienteTelemetria();
  const [comando, alvo = "", resposta = ""] = args;
  const base = join(o.raiz, ".esteira-local", "enxuto"), banco = join(base, "passos.sqlite");
  const lockId = randomUUID(), interromper = new AbortController(), aoSinal = () => interromper.abort();
  let n: Nucleo | null = null, dirLock: string | null = null, saver: SqliteSaver | null = null;
  let saida: Record<string, unknown>, execucao: string | null = null, rodou = false, manterLock = false, trava: unknown;
  const pasta = () => join(base, execucao!);
  const sessoes = (): RegistroSessao[] => {
    const arq = execucao ? join(pasta(), "sessoes.jsonl") : "";
    return existsSync(arq) ? readFileSync(arq, "utf8").trim().split("\n").map((l) => JSON.parse(l) as RegistroSessao) : [];
  };
  try {
    if (!(comando === "iniciar" && args.length === 2) && !(comando === "responder" && args.length === 3)) recusar("USO: iniciar <ticket> | responder <execucao> <opcao>");
    n = await carregarNucleo();
    const e = conferirEntrada(n, o);
    if (comando === "responder" && (!UUID.test(alvo) || !existsSync(banco))) recusar("EXECUCAO_DESCONHECIDA");
    const dir = n.dirOrquestrador(o.raiz), lock = n.adquirirLock(dir, { execucaoId: lockId });
    if (lock.acao !== "SEGUIR") { trava = lock.dono; recusar("LOCK_OCUPADO"); }
    dirLock = dir;
    if (comando === "iniciar") {
      if (e.demanda.ticketAtivo?.duvida) recusar("DUVIDA_ABERTA");
      const p = n.planejar(o.raiz, e.lido, e.demanda.id, n.LIMITES.tickets);
      if (!p.plano?.includes(alvo)) recusar(p.motivo ?? "TICKET_NAO_ELEGIVEL");
    }
    mkdirSync(base, { recursive: true });
    saver = SqliteSaver.fromConnString(banco);
    process.once("SIGINT", aoSinal);
    const opcao = /^[1-9]$/.test(resposta) ? Number(resposta) : 0;
    const grafo = montarGrafo({
      opcao, n, raiz: o.raiz, cli: e.cli, permissoes: e.permissoes, spawnFn: o.spawnFn ?? spawn, sinal: interromper.signal,
      registrar: (s) => { mkdirSync(pasta(), { recursive: true }); appendFileSync(join(pasta(), "sessoes.jsonl"), JSON.stringify(s) + "\n"); },
    }, saver);
    const id = execucao = comando === "iniciar" ? randomUUID() : alvo;
    // sync: o passo fica gravado antes de o próximo nó abrir uma sessão.
    const cfg = { configurable: { thread_id: id }, durability: "sync" as const };
    let entrada: Partial<PassoTipo> | Command | null;
    if (comando === "iniciar") {
      entrada = { execucao: id, demanda: e.demanda.id, ticket: alvo, papel: "DEV", instrucao: "IMPLEMENTAR", temas: [], sessoes: 0, cts: 0, duvidaHash: "" };
    } else {
      const antes = await grafo.getState(cfg), s = antes.values as PassoTipo;
      if (!s.ticket) recusar("EXECUCAO_DESCONHECIDA");
      // Queda com a resposta já gravada: a mesma opção continua do passo salvo, com os temas dele, não do estado.
      const caiu = s.temas.length > 0 && ["PREPARAR", "DEV", "CONFERIR"].includes(antes.next[0] ?? "");
      if (antes.next[0] !== "ESPERAR_PRESIDENTE" && !caiu) recusar("SEM_PAUSA_ABERTA");
      const plano = planejarResposta({ n, raiz: o.raiz }, s, opcao);
      if ("motivo" in plano) recusar(plano.motivo); else if (caiu && plano.gravacoes.length) recusar("SEM_PAUSA_ABERTA");
      entrada = caiu ? null : new Command({ resume: opcao });
    }
    rodou = true;
    setInterval(() => console.error(`Sessão ${sessoes().length + 1} em andamento, ${Math.round(process.uptime() / 60 * 10) / 10} min.`), 30_000).unref();
    await grafo.invoke(entrada as Parameters<typeof grafo.invoke>[0], cfg);
    const fim = await grafo.getState(cfg), s = fim.values as PassoTipo;
    manterLock = MOTIVOS_SEM_CONFIRMACAO.includes(s.motivo);
    if (fim.next[0] === "ESPERAR_PRESIDENTE") {
      const d = { n, raiz: o.raiz }, { duvida, motivo } = lerDuvida(d, s);
      saida = { acao: "PAUSADO", motivo: s.motivo, pergunta: duvida ? n.formatarPerguntaPresidente({ ticket: s.ticket, duvida, motivo: s.motivo }) : motivo };
      // A data mostrada é a de hoje; a gravada é a do dia da resposta.
      if (duvida) saida.gravacao = {
        arquivo: duvida.requisito.caminho, linha: duvida.requisito.linhas[1],
        opcoes: duvida.opcoes.map((_, i) => ({ opcao: i + 1, ...planejarResposta(d, s, i + 1), gravacoes: undefined })),
      };
    } else saida = { acao: s.motivo === "SUCESSO" ? "FIM" : "PARAR", motivo: s.motivo };
  } catch (erro) {
    const conhecido = erro instanceof Recusa;
    // Erro inesperado com o grafo em andamento: efeito desconhecido, o lock fica.
    manterLock = !conhecido && rodou;
    saida = { acao: "PARAR", motivo: conhecido ? erro.message : "ERRO_INTERNO", ...(conhecido ? {} : { erro: String(erro).slice(0, 300) }) };
  } finally {
    process.removeListener("SIGINT", aoSinal);
    saver?.db.close();
    if (n && dirLock && !manterLock) n.liberarLock(dirLock, { execucaoId: lockId });
  }
  const relatorio = { ...saida, execucao, ...(manterLock ? { lockMantido: true } : {}), ...(trava ? { trava } : {}), sessoes: sessoes() };
  // Comando recusado não troca o relatório da execução.
  if (rodou && relatorio.sessoes.length) writeFileSync(join(pasta(), "relatorio.json"), JSON.stringify(relatorio, null, 2) + "\n");
  console.log(JSON.stringify(relatorio, null, 2));
  return saida.acao === "PARAR" ? 2 : 0;
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  process.exitCode = await executarComando(process.argv.slice(2), { raiz: process.cwd() });
}
