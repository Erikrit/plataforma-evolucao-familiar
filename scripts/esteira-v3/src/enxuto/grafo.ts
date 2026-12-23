// PREPARAR → DEV → CONFERIR → (ESPERAR_PRESIDENTE | FIM). O checkpoint guarda só o passo; dúvida,
// decisão e resultado continuam em atual.json, no ticket e na evidência do qg.mjs.
import { createHash, randomUUID } from "node:crypto";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { Annotation, END, interrupt, START, StateGraph, type BaseCheckpointSaver } from "@langchain/langgraph";
import { lerLeituras, lerNumeros, medirSpawn, type Consumo, type Leituras } from "./medicao.ts";
import type { Duvida, Identidade, Nucleo, Papel, Resultado, SpawnFn } from "./nucleo.ts";
import { caminhoPacote, montarPacote } from "./pacote.ts";

export type RegistroSessao = Consumo & Leituras & { sessaoId: string; papel: Papel; instrucao: string; status: string; motivo: string | null; pacoteBytes: number; ms: number };
export type Deps = {
  n: Nucleo; raiz: string; cli: string; permissoes: string[]; spawnFn: SpawnFn; sinal: AbortSignal;
  registrar: (s: RegistroSessao) => void;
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

/** Registra a decisão no ticket e no estado. Repetir com a mesma execução e o mesmo tema não muda nada. */
function aplicarResposta(d: Deps, s: PassoTipo, opcao: number): string | null {
  const tema = s.temas.at(-1);
  const feitas = d.n.lerConfiguracao(d.raiz)?.estado.demanda?.ticketAtivo?.duvidasResolvidas ?? [];
  if (feitas.some((r) => r.execucao === s.execucao && r.temaId === tema)) return null;
  const a = lerDuvida(d, s);
  if (!a.duvida) return a.motivo;
  const decisao = a.duvida.opcoes[opcao - 1]?.trim();
  if (!decisao) return "OPCAO_INVALIDA";
  const linha = `- [${a.duvida.temaId}] ${decisao} (Presidente, ${s.execucao})`;
  if (!d.n.linhasDecisoes(a.versao.depois).includes(linha)) {
    const titulo = /^## Decisões de implementação[ \t]*$/m;
    const base = titulo.test(a.versao.depois) ? a.versao.depois : `${a.versao.depois.trimEnd()}\n\n## Decisões de implementação\n`;
    const novo = base.replace(titulo, (t) => `${t}\n\n${linha}`);
    if (!d.n.linhasDecisoes(novo).includes(linha)) return "TICKET_ILEGIVEL";
    writeFileSync(join(d.raiz, a.versao.caminho), novo);
  }
  delete a.ativo.duvida;
  a.ativo.estado = "IN_PROGRESS";
  (a.ativo.duvidasResolvidas ??= []).push({ temaId: a.duvida.temaId, via: "PRESIDENTE", execucao: s.execucao, opcao, decisao, fonte: a.versao.caminho });
  writeFileSync(join(d.raiz, a.lido.config.estado), JSON.stringify(a.lido.estado, null, 2) + "\n");
  return null;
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
    if (c.saida === "PRESIDENTE") return { ...comum, motivo: c.motivo ?? "DECISAO_HUMANA", proximo: "ESPERAR_PRESIDENTE" };
    if (c.saida === "DECIDIR_NO_TICKET") return { ...comum, instrucao: "DECIDIR_DUVIDA", proximo: "PREPARAR" };
    if (c.saida !== "CT_CURTO") return parar(c.motivo ?? c.saida);
    if (s.cts >= n.LIMITES.ctTicket) return parar("TETO_DE_CT");
    return { ...comum, papel: "CONSELHO", cts: s.cts + 1, proximo: "PREPARAR" };
  };

  // O nó roda de novo na retomada: nada antes do interrupt; depois dele, só efeito idempotente.
  const esperar = (s: PassoTipo): Saida => {
    const opcao = interrupt<string, number>(s.motivo);
    const erro = aplicarResposta(d, s, opcao);
    return erro ? parar(erro) : { papel: "DEV", instrucao: "IMPLEMENTAR", proximo: "PREPARAR" };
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
