import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { lerProjeto } from "../src/leitura.mjs";
import { projetar } from "../src/projecao.mjs";
import { renderizar } from "../src/pagina.mjs";

const HOJE = "2026-12-29";
const CONFIG = { estado: "gestao/estado.json", tickets: "gestao/tickets" };
const ESTADO = { demanda: { id: "DEM-1", proximaAcao: "Fechar o ticket 02", tickets: "gestao/tickets/dem-1" } };

const TICKETS = {
  "gestao/tickets/antiga/07-cores.md":
    "# 07: Escolher as cores\n\n**Status:** COMPLETED\n\n**Decisão do Presidente:** PENDENTE desde 20/12/2026 — Azul ou verde?\n",
  "gestao/tickets/antiga/08-parado.md": "# 08: Parado em outra demanda\n\n**Status:** PENDING_HUMAN\n",
  "gestao/tickets/dem-1/01-tela.md": "# 01: Tela nova\n\n**Status:** PENDING_HUMAN 2026-12-26. Pendente: abrir a tela no celular.\n",
  "gestao/tickets/dem-1/02-regra.md": "# 02: Regra de acesso\n\n**Status:** NEEDS_DECISION\n",
  "gestao/tickets/dem-1/03-pronto.md": "# 03: Pronto\n\n**Status:** READY\n",
};

function pastaNova(t) {
  const pasta = mkdtempSync(join(tmpdir(), "projeto-"));
  t.after(() => rmSync(pasta, { recursive: true, force: true }));
  return pasta;
}

function criarProjeto(t, { config = CONFIG, estado = ESTADO, tickets = TICKETS } = {}) {
  const pasta = pastaNova(t);
  const gravar = (caminho, conteudo) => {
    mkdirSync(dirname(join(pasta, caminho)), { recursive: true });
    writeFileSync(join(pasta, caminho), typeof conteudo === "string" ? conteudo : JSON.stringify(conteudo));
  };
  if (config !== null) gravar("esteira.config.json", config);
  if (estado !== null) gravar(CONFIG.estado, estado);
  for (const [caminho, texto] of Object.entries(tickets)) gravar(caminho, texto);
  return pasta;
}

const caminhosDosAvisos = ({ avisos }) => avisos.map((aviso) => aviso.caminho);
const paginaDe = ({ dados, demanda, avisos }) => renderizar(projetar(dados, HOJE), { demanda, avisos });

test("CEN-07: lê as pendências do projeto no formato da Central", (t) => {
  const { dados, demanda, avisos } = lerProjeto(criarProjeto(t));

  assert.deepEqual(avisos, []);
  assert.deepEqual(demanda, { id: "DEM-1", proximaAcao: "Fechar o ticket 02" });
  assert.deepEqual([dados.frentes, dados.indicadores], [[], []]);
  assert.deepEqual(
    dados.itens.map(({ id, titulo, tipo, nivel, situacao, desde, pergunta, fonte }) => [
      id, titulo, tipo, nivel, situacao, desde, pergunta, fonte.caminho,
    ]),
    [
      ["gestao/tickets/dem-1/02-regra.md", "02: Regra de acesso", "DECISAO", "L3", "PENDENTE", null, "ver o ticket", "gestao/tickets/dem-1/02-regra.md"],
      ["gestao/tickets/antiga/07-cores.md", "07: Escolher as cores", "DECISAO", "L3", "PENDENTE", "2026-12-20", "Azul ou verde?", "gestao/tickets/antiga/07-cores.md"],
      ["gestao/tickets/dem-1/01-tela.md", "01: Tela nova", "HOMOLOGACAO", "L3", "PENDENTE", "2026-12-26", "abrir a tela no celular", "gestao/tickets/dem-1/01-tela.md"],
    ],
  );
});

test("CEN-07: toda pendência lida chega à fila, a sem data primeiro", (t) => {
  const { fila, foraDaFila, invalidos } = projetar(lerProjeto(criarProjeto(t)).dados, HOJE);

  assert.deepEqual(fila.map((item) => item.diasParado), [null, 9, 3]);
  assert.deepEqual([foraDaFila, invalidos], [[], []]);
});

test("CEN-07: data que não existe no calendário conta como sem data, e a pendência não sai da fila", (t) => {
  const tickets = { "gestao/tickets/dem-1/01-a.md": "# 01: A\n\n**Decisão do Presidente:** PENDENTE desde 31/02/2026 — Sim?\n" };
  const { fila } = projetar(lerProjeto(criarProjeto(t, { tickets })).dados, HOJE);

  assert.deepEqual(fila.map((item) => [item.pergunta, item.desde]), [["Sim?", null]]);
});

test("CEN-07: o jeito de escrever a pasta não esconde pendência da demanda ativa", (t) => {
  for (const pasta of ["./gestao/tickets/dem-1/", "gestao\\tickets\\dem-1", "gestao/tickets//dem-1"]) {
    const { dados, avisos } = lerProjeto(criarProjeto(t, { estado: { demanda: { id: "DEM-1", tickets: pasta } } }));
    assert.deepEqual([dados.itens.length, avisos], [3, []], pasta);
  }
});

test("CEN-07: sem demanda ativa, a demanda é null e não há aviso", (t) => {
  const { dados, demanda, avisos } = lerProjeto(criarProjeto(t, { estado: { demanda: null } }));

  assert.equal(demanda, null);
  assert.deepEqual(avisos, []);
  assert.deepEqual(dados.itens.map((item) => item.titulo), ["07: Escolher as cores"]);
});

test("CEN-09: o que falta ou não pode ser lido vira aviso, sem lançar erro", (t) => {
  const casos = [
    ["pasta sem nada", { config: null, estado: null, tickets: {} }, ["esteira.config.json"]],
    ["configuração quebrada", { config: "{" }, ["esteira.config.json"]],
    ["configuração que não é objeto", { config: "null" }, ["esteira.config.json"]],
    ["configuração sem os campos", { config: {} }, ["esteira.config.json", "esteira.config.json"]],
    ["estado ausente", { estado: null }, ["gestao/estado.json"]],
    ["estado quebrado", { estado: "não é json" }, ["gestao/estado.json"]],
    ["estado que não é objeto", { estado: "null" }, ["gestao/estado.json"]],
    ["demanda sem pasta de tickets", { estado: { demanda: { id: "DEM-1" } } }, ["gestao/estado.json"]],
    ["pasta da demanda ausente", { estado: { demanda: { id: "D", tickets: "gestao/tickets/nada" } } }, ["gestao/tickets/nada"]],
    ["pasta de tickets ausente", { tickets: {} }, ["gestao/tickets"]],
    ["pasta de tickets é um arquivo", { estado: {}, tickets: { "gestao/tickets": "x" } }, ["gestao/tickets"]],
    ["caminho impossível", { config: { ...CONFIG, tickets: "a\0b" } }, ["a\0b"]],
    ["ticket ilegível", { tickets: { ...TICKETS, "gestao/tickets/dem-1/pasta.md/x.txt": "x" } }, ["gestao/tickets"]],
  ];
  for (const [nome, projeto, esperado] of casos) {
    const lido = lerProjeto(criarProjeto(t, projeto));
    assert.deepEqual(caminhosDosAvisos(lido), esperado, nome);
    for (const aviso of lido.avisos) {
      assert.deepEqual(Object.keys(aviso), ["caminho", "motivo"], nome);
      assert.ok(aviso.motivo.trim(), nome);
    }
  }
  assert.deepEqual(caminhosDosAvisos(lerProjeto(join(pastaNova(t), "nao-existe"))), ["esteira.config.json"]);
});

test("CEN-09: falha no estado não esconde as decisões que ainda podem ser lidas", (t) => {
  const { dados, demanda } = lerProjeto(criarProjeto(t, { estado: null }));

  assert.equal(demanda, null);
  assert.deepEqual(dados.itens.map((item) => item.pergunta), ["Azul ou verde?"]);
});

test("CEN-09: a página de um projeto ilegível não diz que nada espera", (t) => {
  const html = paginaDe(lerProjeto(criarProjeto(t, { config: null })));

  assert.ok(html.includes("Não foi possível conferir tudo"));
  assert.ok(!html.includes("Nenhuma decisão esperando por você"));
});

test("CEN-08: o painel de um projeto grava só painel.html e não muda a pasta lida", (t) => {
  const projeto = criarProjeto(t);
  const saida = pastaNova(t);
  const retrato = () =>
    readdirSync(projeto, { recursive: true })
      .sort()
      .map((nome) => {
        const info = statSync(join(projeto, nome));
        return [nome, info.mtimeMs, info.isFile() ? readFileSync(join(projeto, nome), "utf8") : null];
      });
  const antes = retrato();

  execFileSync(process.execPath, [fileURLToPath(new URL("../src/gerar.mjs", import.meta.url)), "--projeto", projeto], { cwd: saida });

  assert.deepEqual(retrato(), antes);
  assert.deepEqual(readdirSync(saida), ["painel.html"]);
  const html = readFileSync(join(saida, "painel.html"), "utf8");
  assert.ok(html.includes("Azul ou verde?"));
  assert.ok(!html.includes("Escolher a ordem das frentes"), "não mistura com a fixture");
});
