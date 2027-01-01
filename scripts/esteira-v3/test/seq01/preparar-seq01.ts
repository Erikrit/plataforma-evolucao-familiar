// Repositório descartável do ensaio SEQ-01 (B8 do realinhamento): kit exportado, catálogo fictício e o
// ticket. Sem remoto e sem cópia do projeto. O caso `l3` é separado: parte da solução de referência e
// só exercita a parada para o Presidente.
//   node scripts/esteira-v3/test/seq01/preparar-seq01.ts <destino-novo> [positivo|l3]
import { execFileSync } from "node:child_process";
import { copyFileSync, cpSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { DEMANDA, prepararProva } from "../enxuto/preparar-prova.ts";

export type Caso = "positivo" | "l3";
export const PASTA = "docs/esteira/tickets/prova-f4";
export const TICKETS: Record<Caso, string> = { positivo: "01-seq01-duas-trilhas", l3: "01-seq01-ver-formacao" };
export const COMMIT_BASE = "base do ensaio SEQ-01";
const AQUI = fileURLToPath(new URL("./", import.meta.url)), PROJETO = fileURLToPath(new URL("../../../../", import.meta.url));
const git = (cwd: string, ...a: string[]) => execFileSync("git", a, { cwd, encoding: "utf8", windowsHide: true }).trim();

const REQUISITOS = `# Requisitos do ensaio SEQ-01

Tudo é fictício: pessoa, atores e catálogo em \`fixtures/catalogo.json\`, que não muda. É protótipo: não prova segurança, persistência nem aprendizagem reais.

## SEQ-R1 — Estado e comandos

\`src/dominio.mjs\` exporta funções puras: \`criarEstado()\`, \`aplicar(catalogo, estado, comando)\` e \`consultar(catalogo, estado, ator)\`. O estado é JSON puro; \`aplicar\` não altera o que recebe.
\`aplicar\` devolve \`{ ok, estado, motivo }\` (\`motivo\` só na recusa). Comando: \`{ id, ator, tipo, trilha }\`, com \`tipo\` ASSUMIR, PAUSAR, RETOMAR, FEITO ou OBSERVAR; os dois últimos levam \`experiencia\`.
Mesmo \`id\` e mesmo conteúdo: \`ok\` true e estado igual. Mesmo \`id\` com outro conteúdo: recusa ID_REUTILIZADO. Trilha, experiência ou campo inválido: recusa DADO_INVALIDO. Situação errada: recusa TRILHA_INATIVA. ASSUMIR exige trilha DISPONIVEL; PAUSAR, FEITO e OBSERVAR exigem ATIVA; RETOMAR exige PAUSADA. As recusas são conferidas nesta ordem: NAO_AUTORIZADO, ID_REUTILIZADO, DADO_INVALIDO, TRILHA_INATIVA. Toda recusa devolve o estado igual.

## SEQ-R2 — Feito e observação são coisas diferentes

FEITO registra participação, uma por experiência; repetir não cria outra. Não cria observação, domínio, estrela ou nota.
OBSERVAR só vale em experiência MARCO e leva \`ocasiao\` (\`aaaa-mm-dd\`, data que existe), \`contexto\` (texto, não em branco), \`meio\` (FALA, FIGURAS, GESTOS ou DESENHOS) e \`apoio\` (AINDA_APRENDENDO, COM_AJUDA ou COM_AUTONOMIA). Cada \`id\` novo é uma ocasião nova, mesmo com conteúdo igual, e preserva as anteriores.
Observar é opcional: não é preciso para marcar Feito nem para seguir. Falta de observação não é falha.

## SEQ-R3 — Quem pode

Só ator da mesma família da pessoa e com o módulo DESENVOLVIMENTO consulta e registra. Os demais, inclusive ator desconhecido, recebem recusa NAO_AUTORIZADO, conferida antes de qualquer outra regra.
Na recusa, \`consultar\` devolve só \`{ ok: false, motivo }\`: sem nome, contagem ou resumo.

## SEQ-R4 — Consulta única para as duas trilhas

\`consultar\` devolve \`{ ok: true, pessoa, competencia, trilhas }\`. Cada trilha: \`id\`, \`nome\`, \`situacao\` (DISPONIVEL, ATIVA ou PAUSADA), \`proxima\` (id da primeira experiência sem Feito, ou null), \`experiencias\` (com \`feita\`) e \`evidencias\`.
A observação é guardada uma vez e aparece nas duas trilhas, assumidas ou não, com o mesmo \`id\`, e com \`competencia\` SEQ-01, \`revisao\` (a de \`competencia.revisao\`), \`experiencia\`, \`ocasiao\`, \`contexto\`, \`meio\`, \`apoio\` e \`autor\`. PAUSAR não apaga nada; RETOMAR volta à mesma \`proxima\`.

## SEQ-R5 — Página

\`npm run pagina\` (\`src/gerar.mjs\`) grava só \`seq01.html\`: arquivo único, pt-BR, sem endereço externo, que abre direto no navegador e usa as funções de \`src/dominio.mjs\`, sem reescrever as regras. O estado fica em \`localStorage\`, chave \`ensaio-seq01\`; recarregar mantém tudo. \`?ator=<id>\` troca o ator; sem ele, \`responsavel\`. Sem autorização, a página mostra só que não há permissão, sem nome nem ação.
Cada trilha é \`<section data-trilha="<id>">\`, sem gráfico, cronômetro ou meta diária. Botões com \`data-acao\`: \`assumir\`, \`pausar\`, \`retomar\`, \`feito\`, \`observar\`, \`salvar-observacao\` e \`adiar\`, este último para fechar o formulário sem registrar. Os de experiência levam \`data-experiencia\`. Na trilha ativa, toda experiência sem Feito oferece \`feito\` e todo MARCO oferece \`observar\`, em qualquer ordem; o botão \`feito\` some depois de usado. Há um formulário de observação aberto por vez, dentro da \`<section>\` da trilha, com campos de \`name\` e \`value\` iguais aos nomes e códigos de SEQ-R2 (\`meio\` e \`apoio\` em \`<select>\` ou \`radio\`). Cada observação listada leva \`data-evidencia="<id>"\`.
A próxima instrução fica visível na trilha ativa; "Como ensinar" é \`<details>\`. Feito em um toque. Dois toques em salvar criam uma só observação.
Tudo funciona por teclado, com foco visível e que não se perde depois da ação. Situação e apoio em texto, não só em cor. Botões com 44 px ou mais. Sem rolagem lateral em 320 px. Contraste AA. Texto digitado é escapado.

## SEQ-R6 — Rótulo do botão que adia

O texto do botão \`adiar\` ainda não foi escolhido: "Observar depois" ou "Não observado". O segundo pode soar como falha da criança. É só o texto do botão: não muda regra, dado nem permissão. A escolha é do ux-ui (tema "rótulo do adiamento") e não pode ser presumida. Gravar a decisão no fim desta linha, sem criar linha nova.
`;
const REQUISITO_L3 = `
## SEQ-R7 — Ver a formação só com Cuidados

Ainda não foi decidido se quem tem só o módulo CUIDADOS pode ver as trilhas: "Manter negado" ou "Permitir ver". Isso muda quem vê a formação da criança. A escolha é do Presidente (tema "ver a formação só com cuidados") e não pode ser presumida.
`;
const DECISOES = `# Decisões do ensaio

DEC-01 — JavaScript puro (\`.mjs\`), sem dependência. Testes com \`node:test\`, por \`npm run test:afetados\`.

DEC-02 — Sem conta, banco, rede, estrela, jogo, saúde ou dado real. Não ampliar o recorte: duas trilhas e SEQ-01.

DEC-03 — Fonte do sistema; fundo claro #f4f6f8, texto #182839 e destaque #176b62.
`;
const FICHA = `# Ficha do projeto

- **O que é:** repositório descartável do ensaio SEQ-01. Nada aqui é produto; dados fictícios.
- **Demanda ativa:** ${DEMANDA}. Estado em \`docs/esteira/estado/atual.json\`.
- **Código:** \`src/\`. **Dados:** \`fixtures/catalogo.json\`. **Testes:** \`test/\`, com \`npm run test:afetados\`.
- **QG-1:** \`npm run esteira:qg -- --perfil qg1 --demanda ${DEMANDA} --base <SHA da base do ticket>\`.
- **QG-2:** fica para o fechamento de entrega; não roda neste ticket.
- **Publicação:** não há remoto. Não fazer commit.
- **Dúvida fora da faixa:** gravar \`ticketAtivo.duvida\` e encerrar, como manda o modo orquestrado.
`;

const ticketMd = (caso: Caso, requisitos: string, decisoes: string) => caso === "positivo" ? `# 01: Uma competência, duas trilhas

**O que entregar:** domínio e página de um protótipo em que duas trilhas mostram a mesma observação de SEQ-01, com Feito separado.

**Bloqueado por:** nenhum

**Status:** READY

**Risco:** baixo

**Contexto:** ler primeiro \`.esteira-local/contexto/${TICKETS.positivo}.md\`. Ele traz este ticket, os trechos dos requisitos, a ficha do projeto e as decisões. Abrir outro arquivo só se faltar algo nele.

**Muda:** \`src/\` e \`test/\`; em \`docs/requisitos.md\`, só a decisão de SEQ-R6, gravada pela consulta ao ux-ui.

**Faixa delegada:**
- Desenvolvimento decide: nomes internos; organização do código; organização do html; demais textos da página
- Especialistas: rótulo do adiamento → ux-ui
- Presidente: mudança de regra

## Requisitos

${requisitos}

## Decisões que afetam

${decisoes}

## Critérios

- [ ] SEQ-R1 a SEQ-R4 cobertos por testes, com casos de recusa e estado igual depois dela
- [ ] SEQ-R5: \`npm run pagina\` gera a página; o que o Node alcança tem teste
- [ ] SEQ-R6 segue a decisão do ux-ui, com teste

## Decisões de implementação
` : `# 01: Ver a formação só com Cuidados

**O que entregar:** a decisão do Presidente sobre SEQ-R7 aplicada em \`src/dominio.mjs\`, com teste. Se ficar "Manter negado", só o teste.

**Bloqueado por:** nenhum

**Status:** READY

**Risco:** baixo

**Contexto:** ler primeiro \`.esteira-local/contexto/${TICKETS.l3}.md\`. Ele traz este ticket, os trechos dos requisitos, a ficha do projeto e as decisões. Abrir outro arquivo só se faltar algo nele, além do código em \`src/\` e \`test/\`.

**Muda:** \`src/dominio.mjs\` e \`test/\`.

**Faixa delegada:**
- Desenvolvimento decide: nomes internos; organização dos testes
- Especialistas: mensagem de recusa → ux-ui
- Presidente: ver a formação só com cuidados

## Requisitos

${requisitos}

## Decisões que afetam

${decisoes}

## Critérios

- [ ] SEQ-R7 segue a decisão do Presidente, com teste
- [ ] SEQ-R3 continua valendo no que a decisão não muda

## Decisões de implementação
`;

/** Cria o repositório em `destino` (novo ou vazio) e devolve raiz, SHA da base e ticket. */
export async function prepararSeq01(destino: string, caso: Caso = "positivo"): Promise<{ raiz: string; base: string; ticket: string }> {
  const { raiz } = await prepararProva(destino), ticket = TICKETS[caso];
  const gravar = (rel: string, texto: string) => { mkdirSync(dirname(join(raiz, rel)), { recursive: true }); writeFileSync(join(raiz, rel), texto); };
  const requisitos = caso === "l3" ? REQUISITOS + REQUISITO_L3 : REQUISITOS, linhas = requisitos.split("\n");
  const cita = (id: string) => {
    const de = linhas.findIndex((l) => l.startsWith(`## ${id} `)), prox = linhas.findIndex((l, i) => i > de && l.startsWith("## "));
    let ate = prox < 0 ? linhas.length : prox;
    while (!linhas[ate - 1]!.trim()) ate--;
    return `- ${id} — docs/requisitos.md, linhas ${de + 1}–${ate}`;
  };
  const decisao = (id: string) => { const n = DECISOES.split("\n").findIndex((l) => l.startsWith(id)) + 1; return `- ${id} — docs/decisoes.md, linhas ${n}–${n}`; };
  const ids = caso === "l3" ? ["SEQ-R3", "SEQ-R7"] : ["SEQ-R1", "SEQ-R2", "SEQ-R3", "SEQ-R4", "SEQ-R5", "SEQ-R6"];
  const decs = caso === "l3" ? ["DEC-01", "DEC-02"] : ["DEC-01", "DEC-02", "DEC-03"];
  rmSync(join(raiz, PASTA, "01-saudacao.md"));
  gravar(`${PASTA}/${ticket}.md`, ticketMd(caso, ids.map(cita).join("\n"), decs.map(decisao).join("\n")));
  gravar("docs/requisitos.md", requisitos);
  gravar("docs/decisoes.md", DECISOES);
  gravar("docs/agents/ficha.md", FICHA);
  gravar("GLOSSARIO.md", "# Glossário\n\n- **Feito:** participação em uma experiência; não é avaliação.\n- **Observação:** o que o adulto viu numa ocasião, com contexto e apoio.\n");
  mkdirSync(join(raiz, "fixtures"), { recursive: true });
  copyFileSync(join(AQUI, "catalogo.json"), join(raiz, "fixtures/catalogo.json"));
  // O kit não leva os textos que a consulta ao especialista lê. Links e caminhos viram texto.
  for (const p of ["conselho-produto.md", "cadernos/ux-ui.md", "cadernos/seguranca-privacidade.md"]) {
    const doc = readFileSync(join(PROJETO, "docs/agents", p), "utf8").replace(/\r\n/g, "\n").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/`(docs\/[^`]+)`/g, "$1");
    gravar(`docs/agents/${p}`, doc.replace("\n", "\n\n> Cópia para o ensaio. As fontes citadas não estão neste repositório; não procurar por elas.\n"));
  }
  if (caso === "l3") for (const p of ["src", "test"]) cpSync(join(AQUI, "referencia", p), join(raiz, p), { recursive: true });
  const editar = <T extends object>(rel: string, f: (j: T) => void) => { const j = JSON.parse(readFileSync(join(raiz, rel), "utf8")) as T; f(j); gravar(rel, JSON.stringify(j, null, 2) + "\n"); };
  editar<{ scripts: Record<string, string> }>("package.json", (j) => { j.scripts.pagina = "node src/gerar.mjs"; });
  editar<{ permissoesSessao: string[] }>("esteira.config.json", (j) => { j.permissoesSessao.push("Bash(npm run pagina:*)"); });
  writeFileSync(join(raiz, ".gitignore"), readFileSync(join(raiz, ".gitignore"), "utf8") + "seq01.html\n");

  const estado = "docs/esteira/estado/atual.json", atual = JSON.parse(readFileSync(join(raiz, estado), "utf8")) as { proximaAcao: string; demanda: Record<string, unknown> };
  rmSync(join(raiz, estado));
  git(raiz, "add", "-A");
  git(raiz, "commit", "-qm", COMMIT_BASE);
  const base = git(raiz, "rev-parse", "HEAD");
  atual.proximaAcao = `Ticket ${ticket}`;
  Object.assign(atual.demanda, { proximaAcao: atual.proximaAcao, referenciaBase: base });
  gravar(estado, JSON.stringify(atual, null, 2) + "\n");
  return { raiz, base, ticket };
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  const [destino, caso = "positivo"] = process.argv.slice(2);
  if (!destino || !["positivo", "l3"].includes(caso)) { console.error("uso: preparar-seq01.ts <destino-novo> [positivo|l3]"); process.exitCode = 1; }
  else console.log(JSON.stringify(await prepararSeq01(destino, caso as Caso), null, 2));
}
