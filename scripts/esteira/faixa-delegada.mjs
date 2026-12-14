/**
 * Seção `**Faixa delegada:**` do ticket: o que o desenvolvimento decide sozinho, que dúvida vai a
 * qual especialista dono e o que é do humano. Só lê texto; nunca executa nem autoriza nada.
 *
 *   **Faixa delegada:**
 *   - Desenvolvimento decide: <tema>; <tema>
 *   - Especialistas: <tema> → <agente>; <tema> → <agente>
 *   - Presidente: <tema>; <tema>
 */
const CABECALHO = /^\*\*Faixa delegada:\*\*[ \t]*$/m;
const ITEM = /^-\s*(Desenvolvimento decide|Especialistas|Presidente):\s*(.*)$/;
const AGENTE = /^[a-z][a-z0-9-]{0,60}$/;

/** Tema comparável: minúsculas, sem acentos e com espaços simples. */
export const normalizarTema = (t) =>
  typeof t === "string" ? t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim() : "";

const temas = (s) => s.split(";").map(normalizarTema).filter(Boolean);

/**
 * `null` se o ticket não tem a seção (esteira vigente). Se tem, `{ok, erros, desenvolvimento,
 * especialistas: [{tema, agente}], presidente}`; `ok` exige as três listas, não vazias e sem repetição.
 */
export function lerFaixa(texto) {
  if (typeof texto !== "string") return null;
  const m = CABECALHO.exec(texto.replace(/\r\n/g, "\n"));
  if (!m) return null;
  const linhas = texto.replace(/\r\n/g, "\n").slice(m.index + m[0].length + 1).split("\n");
  const listas = {};
  const erros = [];
  for (const linha of linhas) {
    if (!linha.trim()) break;
    const i = ITEM.exec(linha.trim());
    if (!i) {
      erros.push(`linha fora do formato: ${linha.trim().slice(0, 80)}`);
      break;
    }
    if (i[1] in listas) erros.push(`lista repetida: ${i[1]}`);
    listas[i[1]] = i[2];
  }
  for (const nome of ["Desenvolvimento decide", "Especialistas", "Presidente"]) {
    if (!temas(listas[nome] ?? "").length) erros.push(`lista ausente ou vazia: ${nome}`);
  }
  const especialistas = (listas.Especialistas ?? "").split(";").filter((s) => s.trim()).map((par) => {
    const [tema, agente, ...resto] = par.split(/→|->/).map((s) => s.trim());
    if (!normalizarTema(tema) || !AGENTE.test(agente ?? "") || resto.length) erros.push(`especialista fora do formato "tema → agente": ${par.trim()}`);
    return { tema: normalizarTema(tema), agente };
  });
  const faixa = {
    desenvolvimento: temas(listas["Desenvolvimento decide"] ?? ""),
    especialistas,
    presidente: temas(listas.Presidente ?? ""),
  };
  const todos = [...faixa.desenvolvimento, ...especialistas.map((e) => e.tema), ...faixa.presidente];
  for (const t of new Set(todos.filter((t, i) => todos.indexOf(t) !== i))) erros.push(`tema em mais de uma lista: ${t}`);
  return { ok: erros.length === 0, erros, ...faixa };
}

// Decisões de implementação (EST-V3 etapa 6b). Em modo orquestrado, cada decisão tomada no ticket é
// uma linha `- [<tema>] <decisão>` na seção `## Decisões de implementação`, e o tema precisa estar em
// "Desenvolvimento decide" ou ter sido autorizado pelo controlador (dúvida delegada ou CT respondido).
const SECAO_DECISOES = /^##[ \t]+Decis[õo]es de implementa[çc][ãa]o[ \t]*$/m;
const ENTRADA = /^-\s+\[([^\]\n]{1,120})\]\s+\S/;

/** Linhas não vazias da seção `## Decisões de implementação` (até o próximo `## `); [] sem a seção. */
export function linhasDecisoes(texto) {
  if (typeof texto !== "string") return [];
  const t = texto.replace(/\r\n/g, "\n");
  const m = SECAO_DECISOES.exec(t);
  if (!m) return [];
  const resto = t.slice(m.index + m[0].length);
  const fim = resto.search(/^##[ \t]/m);
  return (fim < 0 ? resto : resto.slice(0, fim)).split("\n").map((l) => l.trim()).filter(Boolean);
}

/** Linhas acrescentadas na seção entre duas versões do ticket (multiconjunto: repetição conta). */
export function decisoesNovas(antes, depois) {
  const restantes = new Map();
  for (const l of linhasDecisoes(antes)) restantes.set(l, (restantes.get(l) ?? 0) + 1);
  return linhasDecisoes(depois).filter((l) => {
    const n = restantes.get(l) ?? 0;
    if (n) restantes.set(l, n - 1);
    return !n;
  });
}

/** Tema normalizado de uma linha `- [tema] decisão`; null se fora do formato. */
export const temaDaDecisao = (linha) => {
  const m = ENTRADA.exec(linha ?? "");
  return m ? normalizarTema(m[1]) : null;
};

/**
 * Decisão silenciosa: linhas novas em "Decisões de implementação" sem tema, ou com tema fora de
 * "Desenvolvimento decide" e dos `autorizados` pelo controlador. Devolve as linhas ofensoras
 * (vazio = nada fora da faixa). Ticket sem faixa válida: toda linha nova é ofensora.
 */
export function decisoesForaDaFaixa({ antes, depois, autorizados = [] }) {
  const faixa = lerFaixa(depois);
  const permitidos = new Set([...(faixa?.ok ? faixa.desenvolvimento : []), ...autorizados.map(normalizarTema)]);
  return decisoesNovas(antes, depois).filter((l) => !permitidos.has(temaDaDecisao(l)));
}
