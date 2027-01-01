/* global structuredClone */
const TIPOS = ["ASSUMIR", "PAUSAR", "RETOMAR", "FEITO", "OBSERVAR"];
const MEIOS = ["FALA", "FIGURAS", "GESTOS", "DESENHOS"], APOIOS = ["AINDA_APRENDENDO", "COM_AJUDA", "COM_AUTONOMIA"];
const dataValida = (d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().startsWith(d);
const texto = (t) => typeof t === "string" && t.trim() !== "";
const autorizado = (catalogo, id) => {
  const ator = catalogo.atores.find((a) => a.id === id);
  return !!ator && ator.familia === catalogo.familia && ator.modulos.includes("DESENVOLVIMENTO");
};
const assinatura = (c) => JSON.stringify(["ator", "tipo", "trilha", "experiencia", "ocasiao", "contexto", "meio", "apoio"].map((k) => c[k] ?? null));

export const criarEstado = () => ({ comandos: {}, trilhas: {}, feitas: [], observacoes: [] });

export function aplicar(catalogo, estado, comando) {
  const recusar = (motivo) => ({ ok: false, estado, motivo });
  const c = comando ?? {};
  if (!autorizado(catalogo, c.ator)) return recusar("NAO_AUTORIZADO");
  if (!texto(c.id)) return recusar("DADO_INVALIDO");
  if (Object.hasOwn(estado.comandos, c.id)) return estado.comandos[c.id] === assinatura(c) ? { ok: true, estado } : recusar("ID_REUTILIZADO");
  const trilha = catalogo.trilhas.find((t) => t.id === c.trilha);
  if (!trilha || !TIPOS.includes(c.tipo)) return recusar("DADO_INVALIDO");
  const deExperiencia = ["FEITO", "OBSERVAR"].includes(c.tipo), experiencia = catalogo.experiencias.find((e) => e.id === c.experiencia);
  if (deExperiencia && (!experiencia || !trilha.experiencias.includes(c.experiencia))) return recusar("DADO_INVALIDO");
  if (c.tipo === "OBSERVAR" && !(experiencia.tipo === "MARCO" && dataValida(c.ocasiao) && texto(c.contexto) && MEIOS.includes(c.meio) && APOIOS.includes(c.apoio))) return recusar("DADO_INVALIDO");
  const situacao = estado.trilhas[c.trilha] ?? "DISPONIVEL";
  if (situacao !== ({ ASSUMIR: "DISPONIVEL", RETOMAR: "PAUSADA" }[c.tipo] ?? "ATIVA")) return recusar("TRILHA_INATIVA");

  const novo = structuredClone(estado);
  novo.comandos[c.id] = assinatura(c);
  if (c.tipo === "ASSUMIR" || c.tipo === "RETOMAR") novo.trilhas[c.trilha] = "ATIVA";
  if (c.tipo === "PAUSAR") novo.trilhas[c.trilha] = "PAUSADA";
  if (c.tipo === "FEITO" && !novo.feitas.includes(c.experiencia)) novo.feitas.push(c.experiencia);
  if (c.tipo === "OBSERVAR") novo.observacoes.push({
    id: c.id, competencia: catalogo.competencia.id, revisao: catalogo.competencia.revisao, experiencia: c.experiencia,
    ocasiao: c.ocasiao, contexto: c.contexto.trim(), meio: c.meio, apoio: c.apoio, autor: c.ator });
  return { ok: true, estado: novo };
}

export function consultar(catalogo, estado, ator) {
  if (!autorizado(catalogo, ator)) return { ok: false, motivo: "NAO_AUTORIZADO" };
  const evidencias = () => structuredClone(estado.observacoes);
  return {
    ok: true, pessoa: { ...catalogo.pessoa }, competencia: { ...catalogo.competencia },
    trilhas: catalogo.trilhas.map((t) => {
      const experiencias = t.experiencias.map((id) => ({ ...catalogo.experiencias.find((e) => e.id === id), feita: estado.feitas.includes(id) }));
      return { id: t.id, nome: t.nome, situacao: estado.trilhas[t.id] ?? "DISPONIVEL", proxima: experiencias.find((e) => !e.feita)?.id ?? null, experiencias, evidencias: evidencias() };
    }),
  };
}
