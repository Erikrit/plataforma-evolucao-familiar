// Decisão do Presidente no requisito de origem (EST-F4-D07): entra no fim da última linha do
// trecho citado, sem linha nova, para as citações por número de linha continuarem válidas.
import { readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Requisito } from "./nucleo.ts";

export type Falha = { motivo: string };
export const fimDeLinha = (doc: string) => (doc.includes("\r\n") ? "\r\n" : "\n");

/** Uma queda deixa o arquivo antigo ou o novo, nunca metade. A sobra tem nome fixo e a próxima tentativa a reaproveita. */
export function gravarInteiro(arquivo: string, conteudo: string): void {
  writeFileSync(`${arquivo}.enxuto-tmp`, conteudo);
  renameSync(`${arquivo}.enxuto-tmp`, arquivo);
}

const CERCA = /^(\s*)((?:(?:[-*+]|\d+[.)])\s+)*)(`{3,}(?!.*`)|~{3,})(.*)$/;
const SUBLINHADO = /^ {0,3}(=+|-+)$/;
const DIVISORIA = /^(?=.*\|)[\s|:-]*-[\s|:-]*$/;

/** Se depois destas linhas um bloco de código continua aberto, ou se não há como ter certeza de que fechou. */
function cercaAberta(linhas: string[]): boolean {
  let aberta: { marca: string; nivel: number; recuo: number } | null = null;
  for (const l of linhas.map((x) => x.replaceAll("\t", "    ").trimEnd())) {
    const citacao = /^(?: {0,3}> ?)*/.exec(l)![0], nivel = citacao.split(">").length - 1, corpo = l.slice(citacao.length);
    const [, recuo = "", item = "", marca = "", resto] = CERCA.exec(corpo) ?? [];
    if (!aberta) {
      if (marca) aberta = { marca, nivel, recuo: recuo.length + item.length };
      continue;
    }
    const folga = corpo.search(/\S/) - aberta.recuo;
    // Saiu da citação ou do item da lista: o bloco acabou sem cerca, e a próxima abriria outro.
    if (nivel < aberta.nivel || (corpo && folga < 0)) return true;
    if (nivel > aberta.nivel || item || resto || !marca.startsWith(aberta.marca) || folga > 3) continue;
    if (folga && aberta.recuo) return true;
    aberta = null;
  }
  return aberta !== null;
}

/** Por que um texto no fim da linha `i` não seria lido como parágrafo; null se cabe. Na dúvida, não cabe. */
function semLugar(linhas: string[], i: number): string | null {
  const doc = linhas.map((l) => l.replace(/^(?: {0,3}> ?)+/, "").trimEnd()), linha = doc[i]!;
  if (!linha) return "vazia";
  let inicio = i;
  while (doc[inicio - 1]) inicio--;
  if (cercaAberta(linhas.slice(0, i)) || CERCA.test(linha) || /^( {4}|\t)/.test(doc[inicio]!)) return "bloco de código";
  if (/^ {0,3}#{1,6}(\s|$)/.test(linha) || SUBLINHADO.test(linha) || SUBLINHADO.test(doc[i + 1] ?? "")) return "título";
  return /^\s*\|/.test(linha) || doc.slice(inicio, i + 2).some((l) => DIVISORIA.test(l)) ? "tabela" : null;
}

/** Documento com a decisão no fim do trecho citado, e o texto dela. Não grava; se ela já está lá, o documento não muda. */
export function decidirNoRequisito(raiz: string, r: Requisito, d: { temaId: string; execucao: string; decisao: string }): Falha | { doc: string; texto: string } {
  const [de, ate] = r.linhas as [number, number];
  let doc = "";
  // Só Markdown em UTF-8: em outro formato, gravar estragaria o arquivo.
  try { doc = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(readFileSync(join(raiz, r.caminho))); } catch { /* vazio: ilegível */ }
  if (!doc || !r.caminho.endsWith(".md")) return { motivo: `REQUISITO_ILEGIVEL: ${r.caminho}` };
  const linhas = doc.split("\n"), id = new RegExp(`(?<![\\w-])${r.id.replaceAll(".", "\\.")}(?![\\w-])`);
  if (ate > linhas.length || !id.test(linhas.slice(de - 1, ate).join("\n"))) return { motivo: `TRECHO_AUSENTE: ${r.id} em ${r.caminho}, linhas ${de}–${ate}` };
  const motivo = semLugar(linhas, ate - 1);
  if (motivo) return { motivo: `LINHA_SEM_LUGAR: ${r.caminho}, linha ${ate} (${motivo})` };

  const marca = `tema "${d.temaId}", execução ${d.execucao}): `;
  const regra = `${marca}${d.decisao.replace(/\.$/, "")}. Prevalece sobre o texto anterior deste requisito.**`;
  const texto = `**Decisão do Presidente (${new Date().toLocaleDateString("pt-BR")}, ${regra}`;
  // A data fica fora da comparação: a resposta pode ser completada em outro dia.
  if (doc.includes(marca)) return doc.includes(regra) ? { doc, texto } : { motivo: "RESPOSTA_DIVERGENTE" };
  linhas[ate - 1] = linhas[ate - 1]!.replace(/\r?$/, (fim) => ` ${texto}${fim}`);
  return { doc: linhas.join("\n"), texto };
}
