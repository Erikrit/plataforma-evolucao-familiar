import { z } from "zod";

const MS_POR_DIA = 86_400_000;
const LIMITE_ATUAL_DIAS = 7;

const mensagensEmPortugues = z.locales.pt().localeError;

const texto =z.string().min(1);

// looseObject: campo extra não invalida o item nem se perde.
const esquemaItem = z.looseObject({
  id: texto,
  titulo: texto,
  tipo: z.enum(["DECISAO", "HOMOLOGACAO"]),
  nivel: z.enum(["L1", "L2", "L3"]),
  situacao: z.enum(["PENDENTE", "CONDICIONAL", "ADIADA", "RESPONDIDA"]),
  desde: z.iso.date().nullable(),
  pergunta: texto,
  opcoes: z.array(z.string()),
  recomendacao: z.string().nullable(),
  condicao: z.string().nullable(),
  fonte: z.looseObject({
    caminho: texto,
    revisao: texto,
    atualizadoEm: z.iso.date().nullable(),
  }),
});

const diasEntre = (inicio, fim) => Math.round((Date.parse(fim) - Date.parse(inicio)) / MS_POR_DIA);

function atualidadeDe(fonte, hoje) {
  if (fonte.atualizadoEm === null || fonte.atualizadoEm > hoje) return "NÃO DEMONSTRADA";
  return diasEntre(fonte.atualizadoEm, hoje) <= LIMITE_ATUAL_DIAS ? "ATUAL" : "DESATUALIZADA";
}

export const ehDoPresidente = (item) => item.nivel === "L3" || item.tipo === "HOMOLOGACAO";

const motivoForaDaFila = (item) =>
  ehDoPresidente(item) ? `Situação ${item.situacao}` : `Não é do Presidente (${item.tipo}, ${item.nivel})`;

const motivoInvalido = (erro) =>
  erro.issues.map(({ path, message }) => `${path.join(".") || "item"}: ${message}`).join("; ");

export function projetar(dados, hoje) {
  const fila = [];
  const foraDaFila = [];
  const invalidos = [];

  for (const bruto of dados.itens) {
    const { success, data, error } = esquemaItem.safeParse(bruto, { error: mensagensEmPortugues });
    if (!success) {
      invalidos.push({ id: bruto?.id ?? null, motivo: motivoInvalido(error) });
      continue;
    }
    const item = { ...data, atualidade: atualidadeDe(data.fonte, hoje) };
    if (item.situacao === "PENDENTE" && ehDoPresidente(item)) {
      fila.push({ ...item, diasParado: item.desde === null ? null : diasEntre(item.desde, hoje) });
    } else {
      foraDaFila.push({ ...item, motivo: motivoForaDaFila(item) });
    }
  }
  // Sem data vem antes: ninguém sabe há quanto tempo o item espera.
  fila.sort((a, b) => (a.desde ?? "").localeCompare(b.desde ?? ""));

  return {
    fila,
    foraDaFila,
    invalidos,
    frentes: dados.frentes.map((frente) => ({ ...frente, atualidade: atualidadeDe(frente.fonte, hoje) })),
    indicadores: dados.indicadores.map((indicador) => ({ ...indicador, valor: indicador.valor ?? "NÃO COLETADO" })),
  };
}
