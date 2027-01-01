// Primeiro ticket real da EST-V3, em cópia local do projeto sem remoto (autorizada pelo Presidente em
// 29/12/2026). Não altera a pasta de origem nem o GitHub. A demanda só existe na cópia.
//   node scripts/esteira-v3/test/real/preparar-real.ts <destino-novo>
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { carregarCanônico } from "../../src/ponte/carregar-mjs.ts";

const TICKET = "01-check-catalogo-visual", DEMANDA = "EST-V3-REAL", PASTA = "docs/esteira/tickets/est-v3-real";
const M03 = "docs/modulos/03-desenvolvimento-laurinha/ESPECIFICACAO.md", RESIDUAIS = "docs/esteira/tickets/piloto-01/14s-residuais-qualidade-jogos.md";
const CMD = "npm run check:catalogo-visual -w @pef/api", ORIGEM = resolve(fileURLToPath(new URL("../../../../", import.meta.url)));
const parar = (m: string): never => { console.error(`PARADO: ${m}`); process.exit(1); };
const git = (cwd: string, ...a: string[]) => execFileSync("git", a, { cwd, encoding: "utf8", windowsHide: true }).trim();

if (!process.argv[2]) parar("informe o destino");
const raiz = resolve(process.argv[2]!);
if (existsSync(raiz) && readdirSync(raiz).length) parar(`${raiz} já existe e não está vazia`);
if (git(ORIGEM, "status", "--porcelain", "--untracked-files=no")) parar("a pasta da EST-V3 tem mudanças sem commit; elas não iriam para a cópia");
mkdirSync(dirname(raiz), { recursive: true });
git(dirname(raiz), "clone", "-q", "--no-local", ORIGEM, raiz);
git(raiz, "remote", "remove", "origin");

const ler = (p: string) => readFileSync(join(raiz, p), "utf8").replace(/\r\n/g, "\n");
const gravar = (p: string, s: string) => { mkdirSync(dirname(join(raiz, p)), { recursive: true }); writeFileSync(join(raiz, p), s); };
const cita = (id: string, p: string, trecho: string) => {
  const n = ler(p).split("\n").findIndex((l) => l.includes(trecho)) + 1;
  return n ? `- ${id} — ${p}, linhas ${n}–${n}` : parar(`trecho não encontrado em ${p}: ${trecho}`);
};

gravar(`${PASTA}/${TICKET}.md`, `# 01: Consertar a checagem visual do catálogo

**O que entregar:** \`${CMD}\` volta a passar conferindo a tela atual. Hoje falha porque procura textos e estruturas de telas antigas.

**Bloqueado por:** nenhum

**Status:** READY

**Risco:** baixo

**Contexto:** ler primeiro \`.esteira-local/contexto/${TICKET}.md\`. Ele traz este ticket, os trechos dos requisitos, a ficha do projeto e as decisões. Abrir outro arquivo só se faltar algo nele, além do código abaixo.

**Muda:** só \`apps/api/scripts/check-catalogo-visual.mjs\`. **Lê:** os arquivos de tela que ele já confere e os componentes que eles usam. A tela não muda.

**Faixa delegada:**
- Desenvolvimento decide: nomes internos; ordem das conferências; forma de ler a tela; troca por conferência equivalente
- Especialistas: conferência de recurso que não existe mais → qa-testes
- Presidente: mudança na tela; mudança de requisito

## Requisitos

${cita("UX-03", M03, "**UX-03 (DEV-UX-P01):**")}
${cita("UX-04", M03, "**UX-04 (DEV-UX-P02):**")}
${cita("UX-05", M03, "**UX-05 (DEV-JOG-P04/P05")}

## Decisões que afetam

${cita("catalogo-visual", RESIDUAIS, "- [ ] **Check visual:**")}

## Critérios

- [ ] A checagem passa e cobre UX-03, UX-04 e UX-05 na tela atual
- [ ] Toda conferência que hoje passa é mantida
- [ ] Cada conferência que hoje falha é trocada por equivalente na tela atual ou retirada, com o motivo escrito neste ticket
- [ ] "Sequência" saiu do catálogo com autorização: essa conferência sai sem nova consulta
- [ ] A checagem falha quando um item conferido some da tela: demonstrado com pelo menos três casos

## Decisões de implementação
`);

gravar(`${PASTA}/02-fechamento.md`, `# 02: Fechamento do teste real

**O que entregar:** nada; existe só para a pasta ter um fechamento. Fora do plano do teste.

**Bloqueado por:** 01

**Status:** PENDING

**Fecha entrega:** sim

## Critérios

- [ ] não se aplica
`);

// A checagem estava fora dos portões, por isso apodreceu. No QG-1 ela dá a evidência do critério, e o
// comando dela, só ele, passa a ser permitido à sessão.
const config = JSON.parse(ler("esteira.config.json")) as { estado: string; referenciaBase: string; smokesPorArea: object[] };
config.referenciaBase = "HEAD";
config.smokesPorArea.push({ nome: "check-catalogo-visual", cmd: CMD, perfis: ["qg1"], padroes: [
  "^apps/api/scripts/check-catalogo-visual", "^apps/web/src/lib/catalogo-visual-jogos", "^apps/web/src/componentes/desenvolvimento/(cabecalho-biblioteca|biblioteca-atividades)", "^apps/web/src/app/f/.*/biblioteca/jogos/page"] });
gravar("esteira.config.json", JSON.stringify(config, null, 2) + "\n");
git(raiz, "config", "user.name", "Teste EST-V3");
git(raiz, "config", "user.email", "teste@exemplo.invalid");
git(raiz, "add", "-A");
git(raiz, "commit", "-q", "-m", "base do primeiro ticket real da EST-V3");

const base = git(raiz, "rev-parse", "HEAD"), atualizadoEm = new Date().toISOString(), proximaAcao = `Ticket ${TICKET}`;
gravar(config.estado, JSON.stringify({ ...(JSON.parse(ler(config.estado)) as object), estado: "IN_PROGRESS", proximaAcao, atualizadoEm, demanda: {
  id: DEMANDA, tipo: "local", origem: "humano", estado: "IN_PROGRESS", aprovacao: { nivel: "L2", status: "APROVADA", referencia: "Presidente, 29/12/2026: teste real em cópia local" },
  fluxo: ["implementar"], escopo: "Primeiro ticket real da EST-V3, em cópia local sem remoto", tickets: PASTA, risco: "baixo", referenciaBase: base,
  proximaAcao, ticketAtivo: null, ticketsEncerrados: [], bloqueios: [], decisoes: [], atualizadoEm } }, null, 2) + "\n");
const { gerarFila } = await carregarCanônico<{ gerarFila: (r: string) => { ok: boolean; motivo?: string; texto: string } }>("fila.mjs");
const fila = gerarFila(raiz);
if (!fila.ok) parar(`fila: ${fila.motivo}`);
gravar("docs/esteira/FILA.md", fila.texto);
console.log(JSON.stringify({ raiz, origem: git(ORIGEM, "rev-parse", "--short", "HEAD"), base, ticket: TICKET }, null, 2));
