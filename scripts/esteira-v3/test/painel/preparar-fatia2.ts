// Repositório descartável da fatia 2 da Central do Presidente (EST-LAB-P01-02): parte do código da
// fatia 1 guardado nesta branch. Sem remoto e sem cópia do projeto.
//   node scripts/esteira-v3/test/painel/preparar-fatia2.ts <destino-novo>
import { execFileSync } from "node:child_process";
import { copyFileSync, cpSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { PASTA, prepararPainel } from "./preparar-painel.ts";

export const TICKET2 = "01-dados-reais";
const PROJETO = fileURLToPath(new URL("../../../../", import.meta.url));
const git = (cwd: string, ...a: string[]) => execFileSync("git", a, { cwd, encoding: "utf8", windowsHide: true }).trim();

const REQUISITOS = `# Requisitos da Central do Presidente — fatia 2

A fatia 1 já existe em \`src/\` e segue valendo no que não muda aqui. Nenhum dado real neste repositório.

## CEN-07 — Ler o projeto

\`lerProjeto(pasta)\`, em \`src/leitura.mjs\`, devolve \`{ dados, demanda, avisos }\`. As pendências vêm de \`lerPendencias\`, de \`scripts/esteira/painel.mjs\`, que não muda.
A pasta de tickets e o arquivo de estado são os campos \`tickets\` e \`estado\` de \`esteira.config.json\` da pasta lida; a pasta ativa é \`demanda.tickets\` do estado.
\`dados\` tem o formato de \`fixtures/central.json\`, só com itens: \`id\` e \`fonte.caminho\` são o caminho do ticket, \`nivel\` L3, \`situacao\` PENDENTE, \`tipo\` DECISAO para "decidir" e HOMOLOGACAO para "testar e aceitar".
\`demanda\` é \`{ id, proximaAcao }\` do estado, ou null.
Pendência sem data entra com \`desde\` null: \`projetar\` a aceita, põe no começo da fila e devolve \`diasParado\` null; a página diz "sem data". Cada item da fila mostra o ticket de origem.

## CEN-08 — Só leitura

\`npm run painel -- --projeto <pasta>\` grava só \`painel.html\` neste repositório. Sem \`--projeto\`, usa a fixture, como antes.
Nada é gravado na pasta lida. Sem rede, sem \`git fetch\` e sem IA.

## CEN-09 — Falha de leitura aparece

Configuração, estado ou pasta de tickets ausente ou ilegível vira item de \`avisos\`, \`{ caminho, motivo }\`; \`lerProjeto\` não lança erro.
\`renderizar(projecao, { demanda, avisos })\` mostra os avisos no começo. Com aviso e fila vazia, diz "Não foi possível conferir tudo" e não diz "Nenhuma decisão esperando por você".

## CEN-11 — Ordem da página

Avisos e fila vêm primeiro, abertos. Fora da fila, inválidos, frentes e indicadores ficam cada um em \`<details>\` fechado, sem script. Seção sem conteúdo não aparece.

## CEN-12 — Primeira tela

Acima dos \`<details>\`, a página mostra "só a fila" ou "fila e demanda ativa" (uma linha com o id da demanda e a próxima ação). A escolha é do Presidente (tema "primeira tela") e não pode ser presumida.
Na primeira tela, a próxima ação tem até 160 caracteres, cortada com "…". O texto inteiro fica sempre no \`<details>\` de frentes.

## CEN-13 — Data futura

\`fonte.atualizadoEm\` depois de \`hoje\` conta como NÃO DEMONSTRADA.

## CEN-10 — Linguagem comum

A página não mostra códigos como CONDICIONAL, PENDENTE, HOMOLOGACAO ou L3, nem nome de campo ou mensagem do Zod.
O texto do item que depende de uma condição ainda não foi escolhido: "Depende de: (condição)" ou "Você decide depois de: (condição)". A escolha é do ux-ui (tema "texto da página") e não pode ser presumida. Gravar a decisão no fim desta linha, sem criar linha nova.
`;

export async function prepararFatia2(destino: string): Promise<{ raiz: string; base: string; ticket: string }> {
  const { raiz } = await prepararPainel(destino);
  const gravar = (rel: string, texto: string) => { mkdirSync(dirname(join(raiz, rel)), { recursive: true }); writeFileSync(join(raiz, rel), texto); };
  const copiar = (rel: string) => { mkdirSync(dirname(join(raiz, rel)), { recursive: true }); copyFileSync(join(PROJETO, rel), join(raiz, rel)); };
  const fatia1 = join(PROJETO, "docs/esteira/evolucao-est-v3/EST-LAB-P01/fatia-1");
  for (const p of ["src", "test", "fixtures"]) cpSync(join(fatia1, p), join(raiz, p), { recursive: true });
  // O kit não leva a regra do painel nem os textos que a consulta ao especialista lê.
  copiar("scripts/esteira/painel.mjs");
  for (const p of ["docs/agents/conselho-produto.md", "docs/agents/cadernos/ux-ui.md"]) {
    // As fontes citadas ficam no projeto: links e caminhos viram texto, para não apontar para o nada.
    const doc = readFileSync(join(PROJETO, p), "utf8").replace(/\r\n/g, "\n").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/`(docs\/[^`]+)`/g, "$1");
    gravar(p, doc.replace("\n", "\n\n> Cópia para o ensaio. As fontes citadas não estão neste repositório; não procurar por elas.\n"));
  }
  const linhas = REQUISITOS.split("\n");
  const cita = (id: string) => {
    const de = linhas.findIndex((l) => l.startsWith(`## ${id} `)), prox = linhas.findIndex((l, i) => i > de && l.startsWith("## "));
    let ate = prox < 0 ? linhas.length : prox;
    while (!linhas[ate - 1]!.trim()) ate--;
    return `- ${id} — docs/requisitos.md, linhas ${de + 1}–${ate}`;
  };
  const decisoes = readFileSync(join(raiz, "docs/decisoes.md"), "utf8");
  const decisao = (id: string) => { const n = decisoes.split("\n").findIndex((l) => l.startsWith(id)) + 1; return `- ${id} — docs/decisoes.md, linhas ${n}–${n}`; };
  rmSync(join(raiz, PASTA, "01-central-fila.md"));
  gravar(`${PASTA}/${TICKET2}.md`, `# 01: Central do Presidente — decisões reais e tela mais clara

**O que entregar:** a página da fatia 1 lendo as pendências de uma pasta de projeto, em linguagem comum e com a fila primeiro.

**Bloqueado por:** nenhum

**Status:** READY

**Risco:** baixo

**Contexto:** ler primeiro \`.esteira-local/contexto/${TICKET2}.md\`. Ele traz este ticket, os trechos dos requisitos, a ficha do projeto e as decisões. Abrir outro arquivo só se faltar algo nele, além do código em \`src/\` e \`test/\`.

**Faixa delegada:**
- Desenvolvimento decide: nomes internos; organização do código; organização do html
- Especialistas: texto da página → ux-ui
- Presidente: primeira tela

## Requisitos

${["CEN-07", "CEN-08", "CEN-09", "CEN-10", "CEN-11", "CEN-12", "CEN-13"].map(cita).join("\n")}

## Decisões que afetam

${["DEC-01", "DEC-02", "DEC-03"].map(decisao).join("\n")}

## Critérios

- [ ] CEN-07, CEN-08, CEN-09 e CEN-13 cobertos por testes, com pastas de projeto criadas no teste
- [ ] CEN-10 segue a decisão do ux-ui, com teste
- [ ] CEN-11 e CEN-12 cobertos por testes; CEN-12 segue a decisão do Presidente
- [ ] Testes da fatia 1 mantidos, ajustados só onde o requisito novo muda o texto ou a ordem

## Decisões de implementação
`);
  gravar("docs/requisitos.md", REQUISITOS);
  const estado = "docs/esteira/estado/atual.json", atual = JSON.parse(readFileSync(join(raiz, estado), "utf8")) as { proximaAcao: string; demanda: Record<string, unknown> };
  rmSync(join(raiz, estado));
  git(raiz, "add", "-A");
  git(raiz, "commit", "-qm", "base do ensaio EST-LAB-P01");
  const base = git(raiz, "rev-parse", "HEAD");
  atual.proximaAcao = `Ticket ${TICKET2}`;
  Object.assign(atual.demanda, { proximaAcao: atual.proximaAcao, referenciaBase: base });
  gravar(estado, JSON.stringify(atual, null, 2) + "\n");
  return { raiz, base, ticket: TICKET2 };
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  const destino = process.argv[2];
  if (!destino) { console.error("informe o destino"); process.exitCode = 1; }
  else console.log(JSON.stringify(await prepararFatia2(destino), null, 2));
}
