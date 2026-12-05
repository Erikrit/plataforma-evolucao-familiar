/**
 * Família Viva na gestão, na apresentação e na Operação (V2-EXPERIENCIA, ticket 15, VIV-12/VIV-13).
 * Rodar: npm run test -w @pef/web
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

async function carregar(caminho) {
  const fonte = readFileSync(new URL(caminho, import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(fonte, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  });
  return import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);
}

const { tomEstadoConta, tomEstadoConvite, tomTipoSugestao } = await carregar(
  "../src/lib/selos-estado.ts",
);
const { telasDaApresentacao, ICONES_APRESENTACAO } = await carregar(
  "../src/lib/conteudo-apresentacao.ts",
);

test("tom do selo da conta: ativa é sucesso, convite expirado pede atenção", () => {
  assert.equal(tomEstadoConta("conta_ativa"), "sucesso");
  assert.equal(tomEstadoConta("convite_pendente"), "neutro");
  assert.equal(tomEstadoConta("convite_expirado"), "atencao");
  assert.equal(tomEstadoConta("sem_conta"), "neutro");
});

test("tom do selo do convite; estado desconhecido fica neutro", () => {
  assert.equal(tomEstadoConvite("ativado"), "sucesso");
  assert.equal(tomEstadoConvite("pendente"), "neutro");
  assert.equal(tomEstadoConvite("expirado"), "atencao");
  assert.equal(tomEstadoConvite("revogado"), "neutro");
});

test("tom do selo do tipo da sugestão; problema chama atenção", () => {
  assert.equal(tomTipoSugestao("ideia"), "sucesso");
  assert.equal(tomTipoSugestao("problema"), "atencao");
  assert.equal(tomTipoSugestao("outro"), "neutro");
});

test("toda tela da apresentação, em todo perfil, tem um ícone conhecido", () => {
  for (const perfil of ["Administrador", "Responsável", "Integrante"]) {
    for (const tela of telasDaApresentacao(perfil)) {
      assert.ok(
        ICONES_APRESENTACAO.includes(tela.icone),
        `${perfil} · "${tela.titulo}" sem ícone conhecido (${tela.icone})`,
      );
    }
  }
});
