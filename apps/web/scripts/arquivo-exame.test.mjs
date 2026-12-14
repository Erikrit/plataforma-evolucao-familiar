/**
 * Arquivos dos exames (V2-EXPERIENCIA, ticket 06: CUI-V2-ACE-06/07).
 * Rodar: npm run test -w @pef/web
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const fonte = readFileSync(
  new URL("../src/lib/arquivo-exame.ts", import.meta.url),
  "utf8",
);
const { outputText } = ts.transpileModule(fonte, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { tipoArquivo, rotuloTipoArquivo, formatarTamanhoArquivo, descreverArquivo, MENSAGEM_DOWNLOAD_CONCLUIDO } =
  await import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);

test("o tipo do arquivo vem do mime: PDF, imagem ou outro", () => {
  assert.equal(tipoArquivo("application/pdf"), "pdf");
  assert.equal(tipoArquivo("IMAGE/JPEG"), "imagem");
  assert.equal(tipoArquivo("application/octet-stream"), "outro");
  assert.equal(rotuloTipoArquivo("application/pdf"), "PDF");
  assert.equal(rotuloTipoArquivo("image/png"), "Imagem");
  assert.equal(rotuloTipoArquivo(""), "Arquivo");
});

test("o tamanho aparece em B, KB ou MB com vírgula decimal", () => {
  assert.equal(formatarTamanhoArquivo(53), "53 B");
  assert.equal(formatarTamanhoArquivo(1536), "1,5 KB");
  assert.equal(formatarTamanhoArquivo(8 * 1024 * 1024), "8,0 MB");
});

test("a descrição do arquivo junta nome, tipo e tamanho", () => {
  assert.equal(
    descreverArquivo({ nomeArquivo: "hemograma.pdf", mimeTipo: "application/pdf", tamanhoBytes: 245760 }),
    "hemograma.pdf · PDF · 240,0 KB",
  );
});

test("a confirmação orienta abrir no aplicativo do aparelho sem prometer abrir sozinho", () => {
  assert.match(MENSAGEM_DOWNLOAD_CONCLUIDO, /aplicativo do aparelho/);
  assert.doesNotMatch(MENSAGEM_DOWNLOAD_CONCLUIDO, /abrirá|vai abrir|abrindo/i);
});
