/**
 * PILOTO-01 / 14t — isolamento do laboratório: marca, pacote e ausência no grafo público.
 * Sem Next/DB/API.
 *
 *   npm run test -w @pef/web  (inclui este arquivo)
 */
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import {
  gerarPacoteLab,
  MARCA_LAB_JOGOS,
  JOGOS_LAB_PADRAO,
} from "../../api/scripts/lab-jogos-montar.mjs";

const webRaiz = join(dirname(fileURLToPath(import.meta.url)), "..");

describe("lab-jogos isolamento (14t)", () => {
  it("gera pacote com marca e 12 amostras por jogo, mais a F4 do Fácil na Trilha (14u, 14v)", () => {
    const pacote = gerarPacoteLab();
    assert.equal(pacote.marca, MARCA_LAB_JOGOS);
    assert.deepEqual(
      pacote.jogos.map((j) => j.id),
      [...JOGOS_LAB_PADRAO],
    );
    for (const jogo of pacote.jogos) {
      // A decisão do Presidente de 28/12/2026 pôs a F4 do Fácil no piloto da Trilha (GOV-JOG-28-01).
      const esperadas = jogo.id === "trilha-estrelas@14v" ? 13 : 12;
      assert.equal(jogo.indice.length, esperadas, jogo.id);
      assert.equal(Object.keys(jogo.amostras).length, esperadas * 2, `${jogo.id}: ${esperadas}× variantes 0 e 1`);
      assert.ok(jogo.amostras["facil:1:1"], `${jogo.id}: variante 1 montada`);
      for (const amostra of Object.values(jogo.amostras)) {
        assert.equal(amostra.marca, MARCA_LAB_JOGOS);
        assert.ok(amostra.inicio.conteudo?.tipo);
      }
    }
  });

  it("página do laboratório exige a flag e importa o app sob demanda", () => {
    const pagina = readFileSync(
      join(webRaiz, "src/app/laboratorio/jogos/page.tsx"),
      "utf8",
    );
    assert.match(pagina, /PEF_LABORATORIO_JOGOS/);
    assert.match(pagina, /notFound/);
    assert.match(pagina, /await import\("@\/laboratorio-jogos\/laboratorio-app"\)/);
  });

  it("rota de amostras responde 404 sem a flag", () => {
    const rota = readFileSync(
      join(webRaiz, "src/app/laboratorio/jogos/amostras/route.ts"),
      "utf8",
    );
    assert.match(rota, /PEF_LABORATORIO_JOGOS/);
    assert.match(rota, /status: 404/);
    assert.match(rota, /PEF_LAB_JOGOS_AMOSTRAS/);
    assert.doesNotMatch(rota, /join\(process\.cwd\(\)/);
  });

  it("script lab:jogos e dist isolado existem no package", () => {
    const pkg = JSON.parse(readFileSync(join(webRaiz, "package.json"), "utf8"));
    assert.equal(pkg.scripts["lab:jogos"], "node scripts/lab-jogos.mjs");
    assert.equal(pkg.scripts["e2e:lab-jogos"], "node scripts/e2e-lab-jogos.mjs");
    const script = readFileSync(join(webRaiz, "scripts/lab-jogos.mjs"), "utf8");
    assert.match(script, /PEF_NEXT_DIST_DIR:\s*"\.next-lab"/);
    assert.match(script, /PEF_LAB_JOGOS_AMOSTRAS/);
    assert.match(script, /127\.0\.0\.1/);
  });

  it("fixtures geradas ficam fora de src (não entram no build só por existir)", () => {
    assert.equal(existsSync(join(webRaiz, "src/laboratorio-jogos/amostras.json")), false);
    const gitignore = readFileSync(join(webRaiz, "../../.gitignore"), "utf8");
    assert.match(gitignore, /\.lab-jogos/);
    assert.match(gitignore, /\.next-lab/);
  });

  it("adapter de memória espelha os limiares de avaliarTentativa e o acréscimo de expiração", () => {
    const adapter = readFileSync(join(webRaiz, "src/laboratorio-jogos/cliente-memoria.ts"), "utf8");
    assert.match(adapter, /tempoAtivoMs \* 2 <= baseMs/);
    assert.match(adapter, /tempoAtivoMs \* 4 <= baseMs \* 3/);
    assert.match(adapter, /Math\.min\(3, Math\.floor\(expiracoes \/ 2\)\) \* 20/);
    assert.match(adapter, /tempoComExpiracoes\(inicio\.tempo, expiracoes\)/);
    assert.doesNotMatch(adapter, /estrelas: confirmacao\.usouDica \? 1 : 3/);
    assert.doesNotMatch(adapter, /baseSegundos: 60,\s*limiteMs: 60_000/);
    const regras = readFileSync(
      join(webRaiz, "../api/src/desenvolvimento/jogos/regras-tempo.ts"),
      "utf8",
    );
    assert.match(regras, /tempoAtivoMs \* 2 <= baseMs/);
    assert.match(regras, /tempoAtivoMs \* 4 <= baseMs \* 3/);
  });

  it("next.config inlinha a flag para o build normal nascer sem o laboratório", () => {
    const cfg = readFileSync(join(webRaiz, "next.config.ts"), "utf8");
    assert.match(cfg, /PEF_LABORATORIO_JOGOS/);
    assert.match(cfg, /laboratorioJogos/);
    assert.match(cfg, /outputFileTracingExcludes/);
    assert.match(cfg, /\.lab-jogos/);
  });
});
