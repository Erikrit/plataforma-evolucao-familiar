// Pacote de contexto do papel da vez, montado por código: ticket, trechos citados por ID e linhas,
// ficha de 1 página e decisões que afetam o ticket. Nunca corta: falta ou excesso vira parada.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { Nucleo, Papel, Requisito } from "./nucleo.ts";

export const TETO_PACOTE = 12 * 1024;
const LINHAS_FICHA = 60;
const FICHA = "docs/agents/ficha.md";
export const caminhoPacote = (ticket: string) => `.esteira-local/contexto/${ticket}.md`;

type Falha = { ok: false; motivo: string };
type Pacote = { ok: true; caminho: string; bytes: number };
const falha = (motivo: string): Falha => ({ ok: false, motivo });
const ler = (caminho: string) => {
  try { return readFileSync(caminho, "utf8").replace(/\r\n/g, "\n").trimEnd(); } catch { return null; }
};

/** Linhas não vazias da seção `## <titulo>`; null se a seção não existe. */
function secao(doc: string, titulo: string): string[] | null {
  const linhas = doc.split("\n");
  const i = linhas.findIndex((l) => l.trim() === `## ${titulo}`);
  if (i < 0) return null;
  const fim = linhas.findIndex((l, n) => n > i && l.startsWith("## "));
  return linhas.slice(i + 1, fim < 0 ? undefined : fim).map((l) => l.trim()).filter(Boolean);
}

/** `- <ID> — <caminho>, linhas a–b`; a validade de ID, caminho e faixa é a regra canônica. */
function citacao(n: Nucleo, linha: string): Requisito | null {
  const m = /^- (\S+) — (\S+), linhas (\d+)[–-](\d+)$/.exec(linha);
  if (!m) return null;
  const requisito = { id: m[1]!, caminho: m[2]!, linhas: [Number(m[3]), Number(m[4])] };
  return n.duvidaBemFormada({ opcoes: ["a", "b"], requisito }) ? requisito : null;
}

const linhasCitadas = (ticket: string) => [...(secao(ticket, "Requisitos") ?? []), ...(secao(ticket, "Decisões que afetam") ?? [])];

/** Se o pacote deste ticket mostra a linha `linha` de `caminho`. */
export const mostraLinha = (n: Nucleo, ticket: string, caminho: string, linha: number) => linhasCitadas(ticket).some((l) => {
  const c = citacao(n, l);
  return c?.caminho === caminho && c.linhas[0]! <= linha && linha <= c.linhas[1]!;
});

export function montarPacote(n: Nucleo, a: { raiz: string; ticket: string; papel: Papel }): Pacote | Falha {
  const lido = n.lerConfiguracao(a.raiz), d = lido?.estado.demanda;
  if (!d) return falha("CONFIG_INDISPONIVEL");
  const ticket = n.versoesDoTicket(a.raiz, d.tickets, a.ticket)?.depois.replace(/\r\n/g, "\n").trimEnd();
  if (!ticket) return falha("TICKET_ILEGIVEL");
  const caminho = caminhoPacote(a.ticket);
  if (!ticket.includes(caminho)) return falha(`TICKET_SEM_PONTEIRO: ${caminho}`);
  if (!secao(ticket, "Requisitos")?.length) return falha("SEM_REQUISITOS");

  const trechos: string[] = [];
  for (const linha of linhasCitadas(ticket)) {
    const c = citacao(n, linha);
    if (!c) return falha(`CITACAO_INVALIDA: ${linha.slice(0, 120)}`);
    const [de, ate] = c.linhas as [number, number];
    const fonte = ler(join(a.raiz, c.caminho))?.split("\n") ?? [];
    const trecho = fonte.slice(de - 1, ate).join("\n");
    // O ID precisa estar no trecho: linhas deslocadas contam como trecho ausente.
    if (ate > fonte.length || !trecho.includes(c.id)) return falha(`TRECHO_AUSENTE: ${c.id} em ${c.caminho}, linhas ${de}–${ate}`);
    trechos.push(`### ${c.id} — ${c.caminho}, linhas ${de}–${ate}\n\n${trecho}`);
  }
  const ficha = ler(join(a.raiz, FICHA));
  if (!ficha) return falha(`FICHA_AUSENTE: ${FICHA}`);
  if (ficha.split("\n").length > LINHAS_FICHA) return falha(`FICHA_ACIMA_DE_UMA_PAGINA: ${FICHA}`);
  const ativo = d.ticketAtivo?.ticket === a.ticket ? d.ticketAtivo : null;
  const resolvidas = (ativo?.duvidasResolvidas ?? []).map((r) =>
    `- [${r.temaId}] ${r.decisao ?? `opção ${r.opcao}`} (${r.via === "PRESIDENTE" ? "Presidente" : r.via}${r.fonte ? `; fonte: ${r.fonte}` : ""})`);

  const doc = [`# Contexto — ${a.ticket}`, `Papel: ${a.papel}. Gerado por código; trechos copiados das fontes citadas.`,
    "## Ticket", ticket, "## Trechos citados", ...trechos, "## Ficha", ficha,
    "## Dúvidas já decididas", resolvidas.join("\n") || "Nenhuma."].join("\n\n") + "\n";
  const bytes = Buffer.byteLength(doc);
  if (bytes > TETO_PACOTE) return falha(`PACOTE_ACIMA_DO_TETO: ${bytes} bytes, teto ${TETO_PACOTE}`);
  mkdirSync(dirname(join(a.raiz, caminho)), { recursive: true });
  writeFileSync(join(a.raiz, caminho), doc);
  return { ok: true, caminho, bytes };
}
