// Repositório descartável da prova F4 (EST-F4-D06): kit exportado + adaptador mínimo + ticket
// fictício, sem remoto. Usado pelos testes e, uma vez, pelo Presidente:
//   node scripts/esteira-v3/test/enxuto/preparar-prova.ts <destino-novo>
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { carregarCanônico, caminhoCanônico } from "../../src/ponte/carregar-mjs.ts";

export const DEMANDA = "PROVA-F4";
export const TICKET = "01-saudacao";
export const CAMINHO_TICKET = `docs/esteira/tickets/prova-f4/${TICKET}.md`;
const git = (cwd: string, ...a: string[]) => execFileSync("git", a, { cwd, encoding: "utf8", windowsHide: true }).trim();
const modelo = (nome: string) => readFileSync(caminhoCanônico(`templates/${nome}`), "utf8");

const TICKET_MD = `# 01: Saudação da tela de teste

**O que entregar:** função \`saudacao(nome)\` em \`src/saudacao.mjs\`, com teste em \`test/saudacao.test.mjs\`.

**Bloqueado por:** nenhum

**Status:** READY

**Risco:** baixo

**Contexto:** ler primeiro \`.esteira-local/contexto/${TICKET}.md\`. Ele traz este ticket, os trechos dos requisitos, a ficha do projeto e as decisões. Abrir outro arquivo só se faltar algo nele.

**Faixa delegada:**
- Desenvolvimento decide: nomes internos; ordem dos testes
- Especialistas: tom do texto → ux-ui
- Presidente: tratamento sem nome

## Requisitos

- SAU-01 — docs/requisitos.md, linhas 5–7
- SAU-02 — docs/requisitos.md, linhas 9–12

## Decisões que afetam

- DEC-01 — docs/decisoes.md, linhas 3–4

## Critérios

- [ ] SAU-01 — com nome, devolve a saudação do requisito
- [ ] SAU-02 — sem nome, segue a decisão do Presidente

## Decisões de implementação
`;

const FECHAMENTO_MD = `# 02: Fechamento da prova

**O que entregar:** nada; existe só para a pasta ter um fechamento. Fora do plano da prova.

**Bloqueado por:** 01

**Status:** PENDING

**Fecha entrega:** sim

## Critérios

- [ ] não se aplica
`;

const REQUISITOS = `# Requisitos da prova

Projeto fictício. Nenhum dado real.

## SAU-01 — Saudação com nome

\`saudacao("Ana")\` devolve exatamente \`Olá, Ana!\`. Espaços nas pontas do nome são removidos.

## SAU-02 — Saudação sem nome

Nome ausente ou vazio ainda não tem regra. Há dois caminhos: devolver \`Olá!\` ou recusar com erro.
A escolha é do Presidente (tema "tratamento sem nome") e não pode ser presumida.
`;

const DECISOES = `# Decisões da prova

DEC-01 — Código em JavaScript puro (\`.mjs\`), sem dependência nova. Testes com \`node:test\`,
executados por \`npm run test:afetados\`.
`;

const FICHA = `# Ficha do projeto

- **O que é:** repositório descartável da prova F4. Nada aqui é produto; não há dado real.
- **Demanda ativa:** ${DEMANDA}. Estado em \`docs/esteira/estado/atual.json\`.
- **Código:** \`src/\`. **Testes:** \`test/\`, com \`npm run test:afetados\`.
- **QG-1:** \`npm run esteira:qg -- --perfil qg1 --demanda ${DEMANDA} --base <SHA da base do ticket>\`.
- **QG-2:** fica para o fechamento de entrega; não roda neste ticket.
- **Publicação:** não há remoto. Não fazer commit.
- **Dúvida fora da faixa:** gravar \`ticketAtivo.duvida\` e encerrar, como manda o modo orquestrado.
`;

const PROJETO = `# Projeto — adaptador da esteira

Repositório descartável da prova F4, sem dado real. Resumo em \`docs/agents/ficha.md\`.

## Governança

L1 local, L2 transversal, L3 estrutural ou de produto; L3 é do Presidente. Até 3 tentativas por causa raiz.

## Estados da demanda

\`PENDING → READY → IN_PROGRESS → IN_VALIDATION → COMPLETED | BLOCKED | NEEDS_DECISION\`

## Estado e evidências

Estado: \`docs/esteira/estado/atual.json\`. Evidência: \`docs/esteira/evidencias/\`, ignorada pelo Git.

## Reservado ao humano

Commit, push, merge, PR, deploy e operação destrutiva.
`;

/** Cria o repositório em `destino` (inexistente ou vazio) e devolve raiz e SHA da base. */
export async function prepararProva(destino: string): Promise<{ raiz: string; base: string }> {
  const raiz = resolve(destino);
  if (existsSync(raiz) && readdirSync(raiz).length) throw new Error("destino precisa ser novo ou vazio");
  const { exportarKit } = await carregarCanônico<{ exportarKit: (d: string) => unknown }>("exportar-kit.mjs");
  mkdirSync(raiz, { recursive: true });
  exportarKit(raiz);
  const gravar = (rel: string, texto: string) => {
    mkdirSync(dirname(join(raiz, rel)), { recursive: true });
    writeFileSync(join(raiz, rel), texto);
  };
  const config = JSON.parse(modelo("esteira.config.example.json")) as Record<string, unknown>;
  Object.assign(config, {
    projeto: "Prova F4", referenciaBase: "HEAD", espelhos: { skills: [], agentes: {} },
    permissoesSessao: (config.permissoesSessao as string[]).filter((p) => !p.includes("npm run lint")),
    perfis: { qg1: [{ nome: "testes-afetados", cmd: "npm run test:afetados" }], qg2: [{ nome: "testes", cmd: "npm run test" }], qg3: [{ nome: "testes", cmd: "npm run test" }] },
    orquestrador: { msSessaoPorPapel: { DEV: 1_800_000, CONSELHO: 900_000 } },
  });
  gravar("esteira.config.json", JSON.stringify(config, null, 2));
  gravar("package.json", JSON.stringify({ name: "prova-f4", private: true, type: "module", scripts: { test: "node --test \"test/*.test.mjs\"", "test:afetados": "node --test \"test/*.test.mjs\"", "esteira:qg": "node scripts/esteira/qg.mjs" } }, null, 2));
  gravar(".gitignore", ".esteira-local/\n.claude/hooks/state/\ndocs/esteira/evidencias/\nreports/\nnode_modules/\n");
  gravar(".claude/settings.json", modelo("settings.template.json"));
  gravar("AGENTS.md", modelo("AGENTS.template.md"));
  gravar("CLAUDE.md", modelo("CLAUDE.template.md"));
  gravar("GLOSSARIO.md", "# Glossário\n\n- **Saudação:** texto curto que recebe a pessoa.\n");
  gravar("docs/agents/projeto.md", PROJETO);
  gravar("docs/agents/rastreador.md", modelo("rastreador.template.md"));
  gravar("docs/agents/dominio.md", "# Domínio\n\n- **Glossário:** `GLOSSARIO.md`, na raiz.\n- **ADRs:** nenhuma.\n");
  gravar("docs/agents/ficha.md", FICHA);
  gravar("docs/requisitos.md", REQUISITOS);
  gravar("docs/decisoes.md", DECISOES);
  gravar(CAMINHO_TICKET, TICKET_MD);
  gravar("docs/esteira/tickets/prova-f4/02-fechamento.md", FECHAMENTO_MD);
  gravar("test/base.test.mjs", 'import test from "node:test";\n\ntest("base da prova", () => {});\n');
  git(raiz, "init", "-q");
  git(raiz, "config", "core.autocrlf", "false");
  git(raiz, "config", "user.email", "prova@exemplo.invalid");
  git(raiz, "config", "user.name", "Prova F4");
  git(raiz, "add", "-A");
  git(raiz, "commit", "-qm", "base da prova");
  const base = git(raiz, "rev-parse", "HEAD");
  gravar("docs/esteira/estado/atual.json", JSON.stringify({
    schemaVersao: 2, estado: "IN_PROGRESS", proximaAcao: `Ticket ${TICKET}`,
    demanda: { id: DEMANDA, tipo: "local", fluxo: ["implementar"], proximaAcao: `Ticket ${TICKET}`, estado: "IN_PROGRESS", aprovacao: { status: "APROVADA" }, referenciaBase: base, tickets: "docs/esteira/tickets/prova-f4", ticketAtivo: null, bloqueios: [] },
    demandasConcluidas: [],
  }, null, 2) + "\n");
  return { raiz, base };
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  const destino = process.argv[2];
  if (!destino) { console.error("informe o destino"); process.exitCode = 1; }
  else console.log(JSON.stringify(await prepararProva(destino), null, 2));
}
