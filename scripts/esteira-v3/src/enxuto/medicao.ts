// Consumo e leituras de uma sessão. Do JSON de saída ficam só números; da transcrição local, só
// caminhos lidos e nomes de subagentes. O texto da sessão é descartado.
import { readdirSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { isAbsolute, join, relative } from "node:path";
import type { SpawnFn } from "./nucleo.ts";

const NAO_MEDIDO = "não medido", NAO_OBSERVAVEL = "não observável";
const TETO_SAIDA = 16 * 1024 * 1024;
type Tokens = { entrada: number; saida: number; cacheLeitura: number; cacheCriacao: number };
export type Consumo = { tokens: Tokens | string; custoUsd: number | string; turnos: number | string };
export type Leituras = { foraDoPacote: string[] | string; agentes: string[] | string };
type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => (v && typeof v === "object" ? (v as Obj) : {});
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);

function lerTokens(r: Obj): Tokens | string {
  // modelUsage soma os subagentes; usage é o recurso quando ele falta.
  const modelos = Object.values(obj(r.modelUsage)).map(obj), u = obj(r.usage);
  const soma = (porModelo: string, geral: string) =>
    modelos.length ? modelos.reduce<number | null>((t, m) => { const x = num(m[porModelo]); return t === null || x === null ? null : t + x; }, 0) : num(u[geral]);
  const entrada = soma("inputTokens", "input_tokens"), saida = soma("outputTokens", "output_tokens");
  const cacheLeitura = soma("cacheReadInputTokens", "cache_read_input_tokens"), cacheCriacao = soma("cacheCreationInputTokens", "cache_creation_input_tokens");
  return entrada === null || saida === null || cacheLeitura === null || cacheCriacao === null ? NAO_MEDIDO : { entrada, saida, cacheLeitura, cacheCriacao };
}

export function lerNumeros(saida: string): Consumo {
  let r: Obj = {};
  try {
    const j = JSON.parse(saida) as unknown;
    r = obj(Array.isArray(j) ? j.filter((x) => obj(x).type === "result").at(-1) : j);
  } catch { /* sem JSON: nada medido */ }
  return { tokens: lerTokens(r), custoUsd: num(r.total_cost_usd) ?? NAO_MEDIDO, turnos: num(r.num_turns) ?? NAO_MEDIDO };
}

/** Envolve o spawn original: observa stdout, entrega os números no fechamento e solta o texto. */
export function medirSpawn(original: SpawnFn, aoMedir: (c: Consumo) => void): SpawnFn {
  return (cli, args, opcoes) => {
    const filho = original(cli, args, opcoes);
    let partes: Buffer[] = [], total = 0;
    filho.stdout?.on("data", (b: Buffer) => { total += b.length; if (total <= TETO_SAIDA) partes.push(b); });
    filho.on("close", () => { aoMedir(lerNumeros(total <= TETO_SAIDA ? Buffer.concat(partes).toString("utf8") : "")); partes = []; });
    return filho;
  };
}

const dirProjetos = () => join(process.env.CLAUDE_CONFIG_DIR ?? join(homedir(), ".claude"), "projects");
const listar = (dir: string) => { try { return readdirSync(dir); } catch { return []; } };

/** Só a ferramenta Read é observada: Grep, Glob, comandos e arquivos carregados pelo CLI ficam fora. */
export function lerLeituras(a: { raiz: string; sessaoId: string; pacote: string; projetos?: string }): Leituras {
  const base = a.projetos ?? dirProjetos();
  const lidos = new Set<string>(), agentes = new Set<string>();
  let achou = false;
  for (const p of listar(base)) {
    const sub = join(base, p, a.sessaoId, "subagents");
    for (const arq of [join(base, p, `${a.sessaoId}.jsonl`), ...listar(sub).filter((f) => f.endsWith(".jsonl")).map((f) => join(sub, f))]) {
      let linhas: string[];
      try { linhas = readFileSync(arq, "utf8").split("\n"); } catch { continue; }
      achou = true;
      for (const l of linhas) {
        let conteudo: unknown;
        try { conteudo = obj(obj(JSON.parse(l)).message).content; } catch { continue; }
        for (const c of (Array.isArray(conteudo) ? conteudo : []).map(obj)) {
          const entrada = obj(c.input);
          if (c.type !== "tool_use") continue;
          if (c.name === "Read" && typeof entrada.file_path === "string") lidos.add(entrada.file_path);
          if (typeof entrada.subagent_type === "string") agentes.add(entrada.subagent_type);
        }
      }
    }
  }
  if (!achou) return { foraDoPacote: NAO_OBSERVAVEL, agentes: NAO_OBSERVAVEL };
  const curto = (f: string) => {
    const r = isAbsolute(f) ? relative(a.raiz, f) : f;
    return (r.startsWith("..") || isAbsolute(r) ? f : r).replaceAll("\\", "/");
  };
  return { foraDoPacote: [...new Set([...lidos].map(curto))].filter((f) => f !== a.pacote).sort(), agentes: [...agentes].sort() };
}
