import { readFileSync, statSync } from "node:fs";
import { join, posix } from "node:path";
import { z } from "zod";
import { lerPendencias } from "../scripts/esteira/painel.mjs";

const CONFIGURACAO = "esteira.config.json";
// lerPendencias compara caminhos por prefixo; "-" não casa com nenhum ticket.
const SEM_PASTA_ATIVA = "-";

function ehPasta(caminho) {
  try {
    return statSync(caminho).isDirectory();
  } catch {
    return false;
  }
}

const ehTexto = (valor) => typeof valor === "string" && valor !== "";
const normalizar = (caminho) => posix.normalize(caminho.replaceAll("\\", "/")).replace(/\/+$/, "");

// Data impossível (31/02) vira null: como item inválido, a pendência sairia da fila.
const dataOuNull = (data) => (z.iso.date().safeParse(data).success ? data : null);

const itemDe = ({ caminho, titulo, acao, pergunta, data }) => ({
  id: caminho,
  titulo,
  tipo: acao === "decidir" ? "DECISAO" : "HOMOLOGACAO",
  nivel: "L3",
  situacao: "PENDENTE",
  desde: dataOuNull(data),
  pergunta,
  opcoes: [],
  recomendacao: null,
  condicao: null,
  fonte: { caminho, revisao: "não verificada", atualizadoEm: null },
});

/** Lê as pendências de uma pasta de projeto. Só lê; toda falha vira item de `avisos`, nunca erro. */
export function lerProjeto(pasta) {
  const avisos = [];
  const avisar = (caminho, motivo) => avisos.push({ caminho, motivo });

  function lerJson(caminho) {
    try {
      const valor = JSON.parse(readFileSync(join(pasta, caminho), "utf8"));
      if (valor !== null && typeof valor === "object") return valor;
      avisar(caminho, "O conteúdo do arquivo não está no formato esperado");
    } catch (erro) {
      avisar(caminho, erro.code === "ENOENT" ? "Arquivo não encontrado" : "Não foi possível ler o arquivo");
    }
    return null;
  }

  function lerItens(pastaTickets, pastaAtiva) {
    if (!ehPasta(join(pasta, pastaTickets))) {
      avisar(pastaTickets, "Pasta de tickets não encontrada");
      return [];
    }
    if (pastaAtiva !== SEM_PASTA_ATIVA && !ehPasta(join(pasta, pastaAtiva))) {
      avisar(pastaAtiva, "Pasta de tickets da demanda ativa não encontrada");
    }
    // atalho: um ticket ilegível derruba a leitura de todos, evoluir quando lerPendencias puder mudar.
    try {
      return lerPendencias(pasta, pastaTickets, pastaAtiva).map(itemDe);
    } catch {
      avisar(pastaTickets, "Não foi possível ler os tickets desta pasta");
      return [];
    }
  }

  const config = lerJson(CONFIGURACAO);
  if (config && !ehTexto(config.estado)) avisar(CONFIGURACAO, "Não informa onde está o arquivo de estado");
  if (config && !ehTexto(config.tickets)) avisar(CONFIGURACAO, "Não informa onde está a pasta de tickets");

  const demanda = ehTexto(config?.estado) ? lerJson(config.estado)?.demanda : null;
  if (demanda && !ehTexto(demanda.tickets)) avisar(config.estado, "Não informa a pasta de tickets da demanda ativa");
  const pastaAtiva = ehTexto(demanda?.tickets) ? normalizar(demanda.tickets) : SEM_PASTA_ATIVA;

  return {
    dados: {
      itens: ehTexto(config?.tickets) ? lerItens(normalizar(config.tickets), pastaAtiva) : [],
      frentes: [],
      indicadores: [],
    },
    demanda: demanda?.id ? { id: demanda.id, proximaAcao: demanda.proximaAcao ?? null } : null,
    avisos,
  };
}
