// Repositório descartável do ensaio EST-LAB-P01 (Central do Presidente): kit exportado, dados de
// exemplo e o ticket da primeira fatia. Sem remoto e sem cópia do projeto.
//   node scripts/esteira-v3/test/painel/preparar-painel.ts <destino-novo>
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { DEMANDA, prepararProva } from "../enxuto/preparar-prova.ts";

export const TICKET = "01-central-fila";
export const PASTA = "docs/esteira/tickets/prova-f4";
const git = (cwd: string, ...a: string[]) => execFileSync("git", a, { cwd, encoding: "utf8", windowsHide: true }).trim();

const REQUISITOS = `# Requisitos da Central do Presidente — primeira fatia

Dados de exemplo em \`fixtures/central.json\`. Nenhum dado real.

## CEN-01 — Fila do Presidente

\`projetar(dados, hoje)\`, em \`src/projecao.mjs\`, devolve \`{ fila, foraDaFila, invalidos, frentes, indicadores }\`. \`hoje\` é \`aaaa-mm-dd\`.
Entra em \`fila\` só o item com \`situacao\` PENDENTE que seja do Presidente: \`nivel\` L3 ou \`tipo\` HOMOLOGACAO.
A fila vem do mais antigo para o mais novo (\`desde\`). Cada item mantém seus campos e ganha \`diasParado\`, inteiro.

## CEN-02 — Fora da fila

Todo outro item válido vai para \`foraDaFila\`, com seus campos e \`motivo\`, texto não vazio. Nenhum item some.

## CEN-03 — Decisão condicional

Item do Presidente com \`situacao\` CONDICIONAL ainda não tem regra. Há dois caminhos: lista separada (\`foraDaFila\`, com a \`condicao\`) ou na fila, com \`condicional: true\`.
A escolha é do Presidente (tema "decisão condicional") e não pode ser presumida.

## CEN-04 — Dado inválido

Os itens são validados com Zod. O inválido vai para \`invalidos\` como \`{ id, motivo }\` (\`id\` null se faltar) e os demais seguem. A função não lança erro por item inválido.

## CEN-05 — Atualidade e indicadores

Cada item e cada frente ganham \`atualidade\`: ATUAL se \`fonte.atualizadoEm\` tem até 7 dias, DESATUALIZADA acima disso, NÃO DEMONSTRADA se for null.
Indicador com \`valor\` null aparece com \`valor\` "NÃO COLETADO", nunca zero.

## CEN-06 — Página

\`renderizar(projecao)\`, em \`src/pagina.mjs\`, devolve HTML completo em pt-BR, com fila, itens fora da fila com o motivo, inválidos, frentes (bloqueio e próxima ação) e indicadores.
Todo texto dos dados é escapado. Sem script, sem endereço externo e com títulos semânticos. Situação e atualidade aparecem em texto, não só em cor.
Com a fila vazia, mostra "Nenhuma decisão esperando por você" e não diz que a esteira pode seguir.
\`npm run painel\` (\`src/gerar.mjs\`) lê a fixture, usa a data do dia e grava \`painel.html\`. Não altera outro arquivo.
`;

const DECISOES = `# Decisões da Central

DEC-01 — JavaScript puro (\`.mjs\`). \`zod\` já está instalado; nenhuma outra dependência. Testes com \`node:test\`, por \`npm run test:afetados\`.

DEC-02 — O painel só lê e mostra: não chama IA, não acessa a rede, não registra decisão e não libera execução. Responder pela tela fica para outro ticket.

DEC-03 — Cores do protótipo aprovado: fundo #f4f6f8, texto #182839, destaque #176b62, alerta #8a540d, bloqueio #a2393e. Fonte do sistema; largura mínima de 320 px.
`;

const FICHA = `# Ficha do projeto

- **O que é:** repositório descartável do ensaio EST-LAB-P01. Nada aqui é produto; dados de exemplo.
- **Demanda ativa:** ${DEMANDA}. Estado em \`docs/esteira/estado/atual.json\`.
- **Código:** \`src/\`. **Dados:** \`fixtures/central.json\`. **Testes:** \`test/\`, com \`npm run test:afetados\`.
- **QG-1:** \`npm run esteira:qg -- --perfil qg1 --demanda ${DEMANDA} --base <SHA da base do ticket>\`.
- **QG-2:** fica para o fechamento de entrega; não roda neste ticket.
- **Publicação:** não há remoto. Não fazer commit.
- **Dúvida fora da faixa:** gravar \`ticketAtivo.duvida\` e encerrar, como manda o modo orquestrado.
`;

const fonte = (atualizadoEm: string | null) => ({ caminho: "docs/exemplo.md", revisao: "exemplo", atualizadoEm });
const FIXTURE = {
  itens: [
    { id: "EX-01", titulo: "Escolher a ordem das frentes", tipo: "DECISAO", nivel: "L3", situacao: "PENDENTE", desde: "2026-12-26", pergunta: "Qual frente vem primeiro?", opcoes: ["V2", "V3"], recomendacao: "V2", condicao: null, fonte: fonte("2026-12-28") },
    { id: "EX-02", titulo: "Aceitar a tela da Central", tipo: "HOMOLOGACAO", nivel: "L2", situacao: "PENDENTE", desde: "2026-12-20", pergunta: "A tela mostra o que você precisa?", opcoes: ["Sim", "Ajustar"], recomendacao: null, condicao: null, fonte: fonte("2026-12-10") },
    { id: "EX-03", titulo: "Nome interno de um campo", tipo: "DECISAO", nivel: "L1", situacao: "PENDENTE", desde: "2026-12-27", pergunta: "Qual nome usar?", opcoes: ["a", "b"], recomendacao: null, condicao: null, fonte: fonte("2026-12-28") },
    { id: "EX-04", titulo: "Fechar a V2", tipo: "DECISAO", nivel: "L3", situacao: "CONDICIONAL", desde: "2026-12-28", pergunta: "Aprova a transferência dos critérios?", opcoes: ["Sim", "Não"], recomendacao: null, condicao: "Depois da adoção formal da EST-V3", fonte: fonte("2026-12-28") },
    { id: "EX-05", titulo: "Retomar o piloto de jogos", tipo: "DECISAO", nivel: "L3", situacao: "ADIADA", desde: "2026-12-28", pergunta: "Quando retomar?", opcoes: ["Pós-V3", "Agora"], recomendacao: null, condicao: null, fonte: fonte("2026-12-28") },
    { id: "EX-06", titulo: "Idade pelo nível", tipo: "DECISAO", nivel: "L3", situacao: "RESPONDIDA", desde: "2026-12-28", pergunta: "A idade vem do nível?", opcoes: ["Sim", "Não"], recomendacao: null, condicao: null, fonte: fonte(null) },
    { id: "EX-07", titulo: "Item sem situação válida", tipo: "DECISAO", nivel: "L3", situacao: "TALVEZ", desde: "ontem", pergunta: "?", opcoes: [], recomendacao: null, condicao: null, fonte: fonte(null) },
  ],
  frentes: [
    { nome: "EST-V3", situacao: "Em ensaio", bloqueio: null, proximaAcao: "Validar antes de adotar", fonte: fonte("2026-12-28") },
    { nome: "Piloto de jogos", situacao: "Adiado", bloqueio: "Aguarda a V3", proximaAcao: "Reavaliar depois da V3", fonte: fonte("2026-12-10") },
  ],
  indicadores: [{ nome: "Tokens por ticket", valor: null }, { nome: "Tickets concluídos", valor: 39 }],
};

/** Cria o repositório em `destino` (novo ou vazio) e devolve raiz e SHA da base. */
export async function prepararPainel(destino: string): Promise<{ raiz: string; base: string; ticket: string }> {
  const { raiz } = await prepararProva(destino);
  const gravar = (rel: string, texto: string) => {
    mkdirSync(dirname(join(raiz, rel)), { recursive: true });
    writeFileSync(join(raiz, rel), texto);
  };
  const linhas = REQUISITOS.split("\n");
  const cita = (id: string) => {
    const de = linhas.findIndex((l) => l.startsWith(`## ${id} `)), prox = linhas.findIndex((l, i) => i > de && l.startsWith("## "));
    let ate = prox < 0 ? linhas.length : prox;
    while (!linhas[ate - 1]!.trim()) ate--;
    return `- ${id} — docs/requisitos.md, linhas ${de + 1}–${ate}`;
  };
  const decisao = (id: string) => { const n = DECISOES.split("\n").findIndex((l) => l.startsWith(id)) + 1; return `- ${id} — docs/decisoes.md, linhas ${n}–${n}`; };
  const ids = ["CEN-01", "CEN-02", "CEN-03", "CEN-04", "CEN-05", "CEN-06"];
  rmSync(join(raiz, PASTA, "01-saudacao.md"));
  gravar(`${PASTA}/${TICKET}.md`, `# 01: Central do Presidente — fila e página somente leitura

**O que entregar:** projeção dos dados de exemplo e página HTML local com o que espera pelo Presidente.

**Bloqueado por:** nenhum

**Status:** READY

**Risco:** baixo

**Contexto:** ler primeiro \`.esteira-local/contexto/${TICKET}.md\`. Ele traz este ticket, os trechos dos requisitos, a ficha do projeto e as decisões. Abrir outro arquivo só se faltar algo nele.

**Faixa delegada:**
- Desenvolvimento decide: nomes internos; organização do código; organização do html
- Especialistas: texto da página → ux-ui
- Presidente: decisão condicional

## Requisitos

${ids.map(cita).join("\n")}

## Decisões que afetam

${["DEC-01", "DEC-02", "DEC-03"].map(decisao).join("\n")}

## Critérios

- [ ] CEN-01, CEN-02, CEN-04 e CEN-05 cobertos por testes, com data fixa
- [ ] CEN-03 segue a decisão do Presidente, com teste
- [ ] CEN-06 coberto por testes, inclusive texto com \`<\` e aspas e fila vazia

## Decisões de implementação
`);
  gravar("docs/requisitos.md", REQUISITOS);
  gravar("docs/decisoes.md", DECISOES);
  gravar("docs/agents/ficha.md", FICHA);
  gravar("GLOSSARIO.md", "# Glossário\n\n- **Fila do Presidente:** decisões e homologações pendentes que só o Presidente resolve.\n");
  gravar("fixtures/central.json", JSON.stringify(FIXTURE, null, 2) + "\n");
  const pacote = JSON.parse(readFileSync(join(raiz, "package.json"), "utf8")) as { scripts: Record<string, string>; dependencies?: object };
  pacote.scripts.painel = "node src/gerar.mjs";
  const zod = fileURLToPath(new URL("../../node_modules/zod", import.meta.url));
  pacote.dependencies = { zod: (JSON.parse(readFileSync(join(zod, "package.json"), "utf8")) as { version: string }).version };
  gravar("package.json", JSON.stringify(pacote, null, 2) + "\n");
  cpSync(zod, join(raiz, "node_modules/zod"), { recursive: true, dereference: true });
  writeFileSync(join(raiz, ".gitignore"), readFileSync(join(raiz, ".gitignore"), "utf8") + "painel.html\n");
  const estado = "docs/esteira/estado/atual.json", atual = JSON.parse(readFileSync(join(raiz, estado), "utf8")) as { proximaAcao: string; demanda: Record<string, unknown> };
  rmSync(join(raiz, estado));
  git(raiz, "add", "-A");
  git(raiz, "commit", "-qm", "base do ensaio EST-LAB-P01");
  const base = git(raiz, "rev-parse", "HEAD");
  atual.proximaAcao = `Ticket ${TICKET}`;
  Object.assign(atual.demanda, { proximaAcao: atual.proximaAcao, referenciaBase: base });
  gravar(estado, JSON.stringify(atual, null, 2) + "\n");
  return { raiz, base, ticket: TICKET };
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  const destino = process.argv[2];
  if (!destino) { console.error("informe o destino"); process.exitCode = 1; }
  else console.log(JSON.stringify(await prepararPainel(destino), null, 2));
}
