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
