// PREPARAR → DEV → CONFERIR → (ESPERAR_PRESIDENTE | FIM). O checkpoint guarda só o passo; dúvida,
// decisão e resultado continuam em atual.json, no ticket e na evidência do qg.mjs.
import { createHash, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Annotation, END, interrupt, START, StateGraph, type BaseCheckpointSaver } from "@langchain/langgraph";
import { lerLeituras, lerNumeros, medirSpawn, type Consumo, type Leituras } from "./medicao.ts";
import type { Duvida, Identidade, Nucleo, Papel, Resultado, SpawnFn } from "./nucleo.ts";
import { caminhoPacote, montarPacote, mostraLinha } from "./pacote.ts";
import { decidirNoRequisito, fimDeLinha, gravarInteiro, type Falha } from "./requisito.ts";

export type RegistroSessao = Consumo & Leituras & { sessaoId: string; papel: Papel; instrucao: string; status: string; motivo: string | null; pacoteBytes: number; ms: number };
export type Deps = {
  n: Nucleo; raiz: string; cli: string; permissoes: string[]; spawnFn: SpawnFn; sinal: AbortSignal;
  registrar: (s: RegistroSessao) => void;
  opcao: number;
};

export const Passo = Annotation.Root({
  execucao: Annotation<string>, demanda: Annotation<string>, ticket: Annotation<string>,
  papel: Annotation<Papel>, instrucao: Annotation<string>, temas: Annotation<string[]>,
  sessoes: Annotation<number>, cts: Annotation<number>, pacoteBytes: Annotation<number>,
  status: Annotation<string>, motivo: Annotation<string>, duvidaHash: Annotation<string>,
  proximo: Annotation<"PREPARAR" | "DEV" | "CONFERIR" | "ESPERAR_PRESIDENTE" | "FIM">,
});
export type PassoTipo = typeof Passo.State;
type Saida = Partial<PassoTipo>;
export const parar = (motivo: string): Saida => ({ status: "PARADA", motivo, proximo: "FIM" });
export const hashDuvida = (d: Duvida) => createHash("sha256").update(JSON.stringify(d)).digest("hex");
// A árvore pode ainda estar viva: o lock fica para o humano conferir.
export const MOTIVOS_SEM_CONFIRMACAO = ["ARVORE_NAO_CONFIRMADA", "FILHO_SOBREVIVENTE"];

/** Estado e dúvida aberta da execução, lidos da fonte de verdade; motivo se não conferem com a pausa. */
export function lerDuvida(d: Pick<Deps, "n" | "raiz">, s: PassoTipo) {
  const lido = d.n.lerConfiguracao(d.raiz), demanda = lido?.estado.demanda, ativo = demanda?.ticketAtivo;
  if (!lido || !demanda) return { motivo: "CONFIG_INDISPONIVEL" };
  if (demanda.id !== s.demanda || ativo?.ticket !== s.ticket) return { motivo: "TICKET_DIVERGENTE" };
  const versao = d.n.versoesDoTicket(d.raiz, demanda.tickets, s.ticket);
  if (!versao) return { motivo: "TICKET_ILEGIVEL" };
  if (!d.n.duvidaBemFormada(ativo.duvida)) return { motivo: "DUVIDA_INVALIDA" };
  if (s.duvidaHash && hashDuvida(ativo.duvida) !== s.duvidaHash) return { motivo: "DUVIDA_DIVERGENTE" };
  return { lido, ativo, versao, duvida: ativo.duvida };
}

/** O que a resposta grava, na ordem requisito, ticket e estado, ou o motivo de não poder. Não grava nada. */
export function planejarResposta(d: Pick<Deps, "n" | "raiz">, s: PassoTipo, opcao: number): Falha | { texto: string; gravacoes: [string, string][] } {
  const temaId = s.temas.at(-1)!, { execucao } = s;
  const resolvida = d.n.lerConfiguracao(d.raiz)?.estado.demanda?.ticketAtivo?.duvidasResolvidas?.find((r) => r.execucao === execucao && r.temaId === temaId);
  if (resolvida) return resolvida.opcao === opcao ? { texto: "", gravacoes: [] } : { motivo: "RESPOSTA_DIVERGENTE" };
  const a = lerDuvida(d, s);
  if (!a.duvida) return { motivo: a.motivo };
  const decisao = a.duvida.opcoes[opcao - 1]?.trim(), { id, caminho: fonte, linhas } = a.duvida.requisito, ate = linhas[1]!;
  if (!decisao) return { motivo: "OPCAO_INVALIDA" };
  const requisito = decidirNoRequisito(d.raiz, a.duvida.requisito, { temaId, execucao, decisao });
  if ("motivo" in requisito) return requisito;

  // O requisito citado pode ser o próprio ticket, que vai inteiro no pacote: as duas gravações se somam.
  const noTicket = fonte === a.versao.caminho, titulo = /^## Decisões de implementação[ \t]*$/m;
  let ticket = noTicket ? requisito.doc : a.versao.depois;
  if (!noTicket && !mostraLinha(d.n, ticket, fonte, ate)) return { motivo: `CITACAO_FORA_DO_TICKET: ${id} em ${fonte}, linha ${ate}` };
  // A decisão entra logo abaixo do título: o que vier depois dele muda de linha.
  const corte = noTicket ? ticket.search(titulo) : -1;
  if (corte >= 0 && (ate > ticket.slice(0, corte).split("\n").length || /^#{1,6}[ \t]/m.test(ticket.slice(corte + 3))))
    return { motivo: `LINHA_SEM_LUGAR: ${fonte}, linha ${ate} (a decisão no ticket deslocaria as linhas seguintes)` };
  const inicio = `- [${temaId}] `, fim = ` (Presidente, ${execucao})`, linha = inicio + decisao + fim;
  const feitas = d.n.linhasDecisoes(ticket).filter((l) => l.startsWith(inicio) && l.endsWith(fim));
  if (feitas.some((l) => l !== linha)) return { motivo: "RESPOSTA_DIVERGENTE" };
  if (!feitas.length) {
    const eol = fimDeLinha(ticket);
    if (!titulo.test(ticket)) ticket = `${ticket.trimEnd()}${eol}${eol}## Decisões de implementação${eol}`;
    ticket = ticket.replace(titulo, (t) => t + eol + eol + linha);
  }
  if (!d.n.linhasDecisoes(ticket).includes(linha)) return { motivo: "TICKET_ILEGIVEL" };

  delete a.ativo.duvida;
  a.ativo.estado = "IN_PROGRESS";
  (a.ativo.duvidasResolvidas ??= []).push({ temaId, via: "PRESIDENTE", execucao, opcao, decisao, fonte });
  const arquivo = a.lido.config.estado, eol = fimDeLinha(readFileSync(join(d.raiz, arquivo), "utf8"));
  const estado = (JSON.stringify(a.lido.estado, null, 2) + "\n").replaceAll("\n", eol);
  return { texto: requisito.texto, gravacoes: [[fonte, requisito.doc], [a.versao.caminho, ticket], [arquivo, estado]] };
}

/** CT curto pela regra canônica: no máximo 2 pareceres, só do dono do tema e da área afetada. */
function montarCt(d: Deps, s: PassoTipo): object | null {
  const a = lerDuvida(d, s);
  if (!a.duvida) return null;
  const c = d.n.classificarDuvida({ ticket: a.versao.depois, duvida: a.duvida });
  const ct = d.n.montarCtCurto({ ticket: s.ticket, pergunta: a.duvida.texto, opcoes: a.duvida.opcoes, requisito: a.duvida.requisito, dono: c.dono,
    areasAfetadas: (c.pareceres ?? []).filter((p) => p !== c.dono), criaPadrao: false, pareceresValidos: [] });
  return ct.acao === "PARAR" ? null : { ...ct, numero: s.cts, temaId: a.duvida.temaId, ...(c.papelDono ? { papelDono: c.papelDono } : {}) };
}

/** Uma sessão pelo executor canônico, com prazo e interrupção, até a árvore de processos sumir. */
async function rodarSessao(d: Deps, s: PassoTipo, sessaoId: string, spawnFn: SpawnFn): Promise<Resultado> {
  const inconclusivo = (motivo: string): Resultado => ({ status: "INCONCLUSIVO", motivo });
  const { n, raiz } = d, lido = n.lerConfiguracao(raiz);
  const limites = lido && n.congelarConfig({ ...(n.prazosDaConfig(lido.config) ? { msSessaoPorPapel: n.prazosDaConfig(lido.config) } : {}) });
  if (!lido || !limites) return inconclusivo("CONFIG_INDISPONIVEL");
  const ct = s.papel === "CONSELHO" ? montarCt(d, s) : null;
  if (s.papel === "CONSELHO" && !ct) return inconclusivo("CT_INVALIDO");
  const pids: number[] = [], ids: Identidade[] = [], cancelar = new AbortController();
  const executor = n.criarExecutorClaude({ raiz, cli: d.cli, demanda: s.demanda, permissoes: d.permissoes, spawnFn, executarNaBase: n.executorNaBasePadrao(lido.config) });
  const execucao = executor({
    ticket: s.ticket, papel: s.papel, sessaoId, sinal: cancelar.signal, autorizados: s.temas,
    registrarFilho: (pid) => {
      pids.push(pid);
      // Sem identidade registrada o encerramento não se confirma: repetir a consulta que falhar.
      for (let i = 0; i < 3 && !ids.length; i++) ids.push(...(n.arvoreReal.fotografar([pid]) ?? []));
    },
    instrucao: s.papel === "DEV" ? { tipo: s.instrucao, ...(s.instrucao === "DECIDIR_DUVIDA" ? { temaId: s.temas.at(-1)! } : {}) } : null,
    ...(ct ? { ct } : {}),
  }).catch(() => inconclusivo("FALHA_EXECUTOR"));
  let prazo: NodeJS.Timeout | undefined;
  const corte = new Promise<Resultado>((r) => {
    prazo = setTimeout(() => r(inconclusivo("TIMEOUT")), n.prazoSessao(limites, s.papel));
    const aoInterromper = () => r(inconclusivo("INTERROMPIDO"));
    if (d.sinal.aborted) aoInterromper(); else d.sinal.addEventListener("abort", aoInterromper, { once: true });
  });
  const r = await Promise.race([execucao, corte]);
  clearTimeout(prazo);
  if (["TIMEOUT", "INTERROMPIDO"].includes(r.motivo ?? "")) {
    n.arvoreReal.encerrar(pids, [...ids, ...(n.arvoreReal.fotografar(pids) ?? [])]);
    cancelar.abort();
  }
  let vivos: number[] | null = [];
  for (let i = 0; pids.length && i < 10; i++) {
    vivos = n.arvoreReal.vivos(pids, ids);
    if (vivos && !vivos.length) break;
    await new Promise((ok) => setTimeout(ok, 500));
  }
  return !vivos ? inconclusivo("ARVORE_NAO_CONFIRMADA") : vivos.length ? inconclusivo("FILHO_SOBREVIVENTE") : r;
}

export function montarGrafo(d: Deps, checkpointer: BaseCheckpointSaver) {
  const { n, raiz } = d;
  const preparar = (s: PassoTipo): Saida => {
    const p = montarPacote(n, { raiz, ticket: s.ticket, papel: s.papel });
    return p.ok ? { pacoteBytes: p.bytes, proximo: "DEV" } : parar(p.motivo);
  };

  const dev = async (s: PassoTipo): Promise<Saida> => {
    if (s.sessoes >= n.LIMITES.sessoesTicket) return parar("TETO_DE_SESSOES");
    const sessaoId = randomUUID(), inicio = Date.now();
    let consumo = lerNumeros("");
    const r = await rodarSessao(d, s, sessaoId, medirSpawn(d.spawnFn, (c) => { consumo = c; }));
    const motivo = r.motivo ?? (r.evidencia?.falhas.map((f) => f.checagem).join(", ") || null);
    d.registrar({ sessaoId, papel: s.papel, instrucao: s.instrucao, status: r.status, motivo, pacoteBytes: s.pacoteBytes, ms: Date.now() - inicio,
      ...consumo, ...lerLeituras({ raiz, sessaoId, pacote: caminhoPacote(s.ticket) }) });
    return { sessoes: s.sessoes + 1, status: r.status, motivo: motivo ?? r.status, duvidaHash: "", proximo: "CONFERIR" };
  };

  const conferir = (s: PassoTipo): Saida => {
    if (s.status === "SUCESSO") {
      // Parecer dado: o ticket volta ao desenvolvimento. Sucesso do DEV já exige QG-1 e verificador PASS.
      return s.papel === "CONSELHO" ? { papel: "DEV", instrucao: "IMPLEMENTAR", proximo: "PREPARAR" } : { motivo: "SUCESSO", proximo: "FIM" };
    }
    if (s.status !== "DUVIDA") return parar(s.motivo);
    const a = lerDuvida(d, s);
    if (!a.duvida) return parar(a.motivo);
    const c = n.classificarDuvida({ ticket: a.versao.depois, duvida: a.duvida });
    if (s.temas.includes(a.duvida.temaId)) return parar("DUVIDA_REPETIDA");
    const comum = { temas: [...s.temas, a.duvida.temaId], duvidaHash: hashDuvida(a.duvida) };
    if (c.saida === "PRESIDENTE") {
      // Só pergunta o que depois consegue gravar.
      const recusado = a.duvida.opcoes.map((_, i) => planejarResposta(d, { ...s, ...comum } as PassoTipo, i + 1)).find((p) => "motivo" in p);
      return recusado ? parar(recusado.motivo) : { ...comum, motivo: c.motivo ?? "DECISAO_HUMANA", proximo: "ESPERAR_PRESIDENTE" };
    }
    if (c.saida === "DECIDIR_NO_TICKET") return { ...comum, instrucao: "DECIDIR_DUVIDA", proximo: "PREPARAR" };
    if (c.saida !== "CT_CURTO") return parar(c.motivo ?? c.saida);
    if (s.cts >= n.LIMITES.ctTicket) return parar("TETO_DE_CT");
    return { ...comum, papel: "CONSELHO", cts: s.cts + 1, proximo: "PREPARAR" };
  };

  // O nó roda de novo na retomada: nada antes do interrupt; depois dele, só efeito idempotente.
  const esperar = (s: PassoTipo): Saida => {
    interrupt(s.motivo);
    // A opção vem do comando: depois de uma queda, o interrupt devolveria a resposta antiga.
    const plano = planejarResposta(d, s, d.opcao);
    if ("motivo" in plano) return parar(plano.motivo);
    for (const [arquivo, conteudo] of plano.gravacoes) gravarInteiro(join(raiz, arquivo), conteudo);
    return { papel: "DEV", instrucao: "IMPLEMENTAR", proximo: "PREPARAR" };
  };

  const destinos = { PREPARAR: "PREPARAR", DEV: "DEV", CONFERIR: "CONFERIR", ESPERAR_PRESIDENTE: "ESPERAR_PRESIDENTE", FIM: END } as const;
  const rota = (s: PassoTipo) => s.proximo;
  return new StateGraph(Passo)
    .addNode("PREPARAR", preparar).addNode("DEV", dev).addNode("CONFERIR", conferir).addNode("ESPERAR_PRESIDENTE", esperar)
    .addEdge(START, "PREPARAR")
    .addConditionalEdges("PREPARAR", rota, destinos).addConditionalEdges("DEV", rota, destinos)
    .addConditionalEdges("CONFERIR", rota, destinos).addConditionalEdges("ESPERAR_PRESIDENTE", rota, destinos)
    .compile({ checkpointer });
}
