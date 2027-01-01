import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { projetar } from "../src/projecao.mjs";
import { renderizar } from "../src/pagina.mjs";

const HOJE = "2026-12-29";
const caminhoFixture = fileURLToPath(new URL("../fixtures/central.json", import.meta.url));
const fixture = () => JSON.parse(readFileSync(caminhoFixture, "utf8"));
const pagina = (dados = fixture()) => renderizar(projetar(dados, HOJE));

function secao(html, id) {
  const achado = html.match(new RegExp(`<section aria-labelledby="${id}">.*?</section>`, "s"));
  assert.ok(achado, `seção ${id} ausente`);
  return achado[0];
}

test("CEN-06: a página é HTML completo em pt-BR, com títulos semânticos e sem script nem endereço externo", () => {
  const html = pagina();

  assert.match(html, /^<!doctype html>\s*<html lang="pt-BR">/i);
  assert.match(html, /<\/html>\s*$/);
  assert.equal(html.match(/<h1>/g).length, 1);
  assert.equal(html.match(/<h2 /g).length, 5);
  assert.doesNotMatch(html, /<script|https?:|src=|href=|url\(|@import/i);
});

test("CEN-06: cada seção mostra seus dados, com situação e atualidade em texto", () => {
  const html = pagina();

  const fila = secao(html, "fila");
  assert.ok(fila.indexOf("Aceitar a tela da Central") < fila.indexOf("Escolher a ordem das frentes"));
  for (const trecho of ["Qual frente vem primeiro?", "PENDENTE", "DESATUALIZADA", "ATUAL"]) {
    assert.ok(fila.includes(trecho), trecho);
  }
  assert.match(fila, /Dias parado<\/dt><dd>9</);

  const fora = secao(html, "fora-da-fila");
  for (const trecho of ["Nome interno de um campo", "Não é do Presidente", "Situação ADIADA", "NÃO DEMONSTRADA"]) {
    assert.ok(fora.includes(trecho), trecho);
  }

  const invalidos = secao(html, "invalidos");
  assert.ok(invalidos.includes("EX-07"));
  assert.ok(invalidos.includes("situacao"));

  const frentes = secao(html, "frentes");
  for (const trecho of ["Piloto de jogos", "Adiado", "Aguarda a V3", "Reavaliar depois da V3", "DESATUALIZADA"]) {
    assert.ok(frentes.includes(trecho), trecho);
  }

  const indicadores = secao(html, "indicadores");
  assert.match(indicadores, /Tokens por ticket<\/dt><dd>NÃO COLETADO</);
  assert.match(indicadores, /Tickets concluídos<\/dt><dd>39</);
});

test("CEN-03: a página mostra a condição da decisão condicional fora da fila", () => {
  const html = pagina();

  assert.ok(secao(html, "fora-da-fila").includes("Depois da adoção formal da EST-V3"));
  assert.ok(!secao(html, "fila").includes("Fechar a V2"));
});

test("CEN-06: todo texto dos dados é escapado", () => {
  const perigoso = `<b title="x">'&`;
  const escapado = "&lt;b title=&quot;x&quot;&gt;&#39;&amp;";
  const dados = fixture();
  const campos = { id: perigoso, titulo: perigoso, pergunta: perigoso, opcoes: [perigoso], recomendacao: perigoso, condicao: perigoso };
  dados.itens = [
    { ...dados.itens[0], ...campos },
    { ...dados.itens[3], ...campos },
    { id: perigoso, [perigoso]: 1, situacao: perigoso },
  ];
  Object.assign(dados.frentes[0], { nome: perigoso, situacao: perigoso, bloqueio: perigoso, proximaAcao: perigoso });
  Object.assign(dados.indicadores[0], { nome: perigoso, valor: perigoso });
  const html = pagina(dados);

  assert.ok(!html.includes("<b "));
  assert.ok(!html.includes('title="x"'));
  for (const id of ["fila", "fora-da-fila", "invalidos", "frentes", "indicadores"]) {
    assert.ok(secao(html, id).includes(escapado), `${id} sem o texto escapado`);
  }
});

test("CEN-06: com a fila vazia, avisa que nada espera e não libera a esteira", () => {
  const html = pagina({ ...fixture(), itens: [] });

  assert.ok(secao(html, "fila").includes("Nenhuma decisão esperando por você"));
  assert.doesNotMatch(html, /pode seguir|liberad/i);
  assert.ok(!pagina().includes("Nenhuma decisão esperando por você"));
});

test("CEN-06: gerar o painel grava só painel.html", (t) => {
  const pasta = mkdtempSync(join(tmpdir(), "central-"));
  t.after(() => rmSync(pasta, { recursive: true, force: true }));
  cpSync(caminhoFixture, join(pasta, "fixtures", "central.json"));

  execFileSync(process.execPath, [fileURLToPath(new URL("../src/gerar.mjs", import.meta.url))], { cwd: pasta });

  assert.deepEqual(readdirSync(pasta, { recursive: true }).sort(), ["fixtures", join("fixtures", "central.json"), "painel.html"]);
  assert.deepEqual(JSON.parse(readFileSync(join(pasta, "fixtures", "central.json"), "utf8")), fixture());
  assert.match(readFileSync(join(pasta, "painel.html"), "utf8"), /Escolher a ordem das frentes/);
});
