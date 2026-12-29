// Porta tipada para as regras canônicas de scripts/esteira. Nenhuma regra é copiada aqui.
import type { ChildProcess, SpawnOptions } from "node:child_process";
import { carregarCanônico } from "../ponte/carregar-mjs.ts";

export type Papel = "DEV" | "CONSELHO";
export type SpawnFn = (cli: string, args: string[], opcoes: SpawnOptions) => ChildProcess;
export type Parada = { acao: string; motivo?: string; dono?: unknown };
export type Requisito = { id: string; caminho: string; linhas: number[] };
export type Duvida = { temaId: string; texto: string; opcoes: string[]; requisito: Requisito };
export type Resolvida = { temaId: string; via: string; opcao?: number; decisao?: string; fonte?: string; execucao?: string };
export type TicketAtivo = { ticket: string; estado: string; duvida?: Duvida; duvidasResolvidas?: Resolvida[] };
export type Lido = {
  config: { estado: string };
  estado: { demanda?: { id: string; tickets: string; ticketAtivo?: TicketAtivo | null } | null };
};
export type Resultado = { status: string; motivo?: string; evidencia?: { falhas: { checagem: string }[] } };
export type Identidade = { pid: number };
type Classificacao = { saida: string; motivo?: string; dono: string; pareceres?: string[]; papelDono?: string };
type Contexto = {
  ticket: string; papel: Papel; sessaoId: string; sinal: AbortSignal; registrarFilho: (pid: number) => void;
  instrucao: { tipo: string; temaId?: string } | null; autorizados: string[]; ct?: object;
};

type Sessoes = {
  lerConfiguracao(raiz: string): Lido | null;
  planejar(raiz: string, lido: Lido, demanda: string, max: number): Parada & { plano?: string[] };
  versoesDoTicket(raiz: string, pasta: string, ticket: string): { depois: string; caminho: string } | null;
  prazosDaConfig(config: object): object | undefined;
  executorNaBasePadrao(config: object): unknown;
  localizarCli(): string | null;
  conferirCli(cli: string | null): Parada;
  criarExecutorClaude(o: { raiz: string; cli: string; demanda: string; permissoes: string[]; spawnFn: SpawnFn; executarNaBase: unknown }): (c: Contexto) => Promise<Resultado>;
};
type Roteamento = {
  LIMITES: { sessoesTicket: number; ctTicket: number; tickets: number };
  duvidaBemFormada(d: unknown): d is Duvida;
  classificarDuvida(a: { ticket: string; duvida: Duvida }): Classificacao;
  montarCtCurto(a: object): Parada;
  formatarPerguntaPresidente(a: { ticket: string; duvida: Duvida; motivo: string }): string;
};
type Bloco = {
  dirOrquestrador(raiz: string): string;
  adquirirLock(dir: string, a: { execucaoId: string }): Parada;
  liberarLock(dir: string, a: { execucaoId: string }): Parada;
};
type AntiLoop = {
  congelarConfig(l: object): object | null;
  prazoSessao(config: object, papel: Papel): number;
};
export type Arvore = {
  fotografar(pids: number[]): Identidade[] | null;
  encerrar(pids: number[], foto: Identidade[]): void;
  vivos(pids: number[], ids: Identidade[]): number[] | null;
};

export type Nucleo = Sessoes & Roteamento & Bloco & AntiLoop & {
  linhasDecisoes(texto: string): string[];
  lerPermissoesSessao(config: object): string[] | null;
  arvoreReal: Arvore;
};

export async function carregarNucleo(): Promise<Nucleo> {
  const nomes = ["sessoes", "roteamento", "executar-bloco", "anti-loop", "faixa-delegada", "permissoes-sessao", "arvore-processos"];
  const modulos = await Promise.all(nomes.map((n) => carregarCanônico<object>(`${n}.mjs`)));
  return Object.assign({}, ...modulos) as Nucleo;
}
