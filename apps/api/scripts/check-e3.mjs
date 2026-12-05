/**
 * Checagem estática DEM-E3-EXAMES-RESUMO (E3-EX / E3-RES).
 * Não substitui smoke nem homologação humana (E3-HOM).
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "../../..");
const resultados = [];
const reg = (nome, ok, detalhe) => resultados.push({ nome, ok, detalhe });

const consultas = readFileSync(
  join(
    raiz,
    "apps/web/src/app/f/[slug]/pessoas/[pessoaId]/cuidados/consultas/page.tsx",
  ),
  "utf8",
);
const resumo = readFileSync(
  join(raiz, "apps/web/src/app/f/[slug]/pessoas/[pessoaId]/resumo/page.tsx"),
  "utf8",
);
const api = readFileSync(join(raiz, "apps/web/src/lib/api.ts"), "utf8");
const anexos = readFileSync(
  join(raiz, "apps/api/src/anexos/servico-anexos.ts"),
  "utf8",
);
const acompanhamento = readFileSync(
  join(raiz, "apps/api/src/cuidados/servico-acompanhamento.ts"),
  "utf8",
);

// CUI-V2-06 (ticket 06): a confirmação do download mora nesta lib.
const arquivoExame = readFileSync(
  join(raiz, "apps/web/src/lib/arquivo-exame.ts"),
  "utf8",
);

reg(
  "E3-EX-01-ui-baixar",
  consultas.includes('"Baixar"') &&
    consultas.includes("Baixando…") &&
    consultas.includes("obterAnexoPrivado") &&
    consultas.includes("baixarBytesBase64") &&
    !consultas.includes("visualizador") &&
    !consultas.includes("pdf.js") &&
    !consultas.includes("react-pdf"),
  "Lista e detalhe do exame com Baixar e sem viewer embutido (CUI-V2-06)",
);
reg(
  "E3-EX-02-contexto",
  arquivoExame.includes("aplicativo do aparelho") &&
    consultas.includes("MENSAGEM_DOWNLOAD_CONCLUIDO") &&
    !/abrirá|vai abrir/i.test(arquivoExame + consultas) &&
    consultas.includes("Tentar novamente"),
  "Confirmação de abertura no aplicativo do aparelho, sem prometer abrir, e retry",
);
reg(
  "E3-EX-03-authz-api",
  anexos.includes("podeConsultarAnexosCuidados") &&
    api.includes("obterAnexoPrivado") &&
    api.includes("Sem permissão para baixar este documento"),
  "Download autenticado com autorização ACE-C09",
);
reg(
  "E3-EX-04-estados",
  consultas.includes("Sem documento anexado") &&
    consultas.includes("Arquivo indisponível") &&
    consultas.includes("sem permissão para baixar"),
  "Estados sem anexo / indisponível / negado",
);
reg(
  "E3-EX-05-cadastro",
  consultas.includes("Registrar exame") &&
    consultas.includes("OPCOES_CATEGORIA_EXAME") &&
    consultas.includes("categoria") &&
    !consultas.includes("transcrição") &&
    !consultas.includes("resultado do exame"),
  "Cadastro com categoria e campos opcionais",
);
reg(
  "E3-EX-06-seletor-anexo",
  consultas.includes("Anexar arquivo") &&
    consultas.includes("Trocar arquivo") &&
    consultas.includes("Remover") &&
    consultas.includes("anexoPendenteId") &&
    consultas.includes("etapaEnvio"),
  "Seletor de anexo com metadados, etapas e reuso",
);
reg(
  "E3-RES-01-entrada-unica",
  resumo.includes("Resumo") &&
    resumo.includes("Últimos 7 dias") &&
    resumo.includes("podeCuidados") &&
    resumo.includes("podeDesenvolvimento") &&
    !resumo.includes("visualizador"),
  "Uma entrada Resumo com período e blocos por área",
);
reg(
  "E3-RES-02-cuidados",
  resumo.includes("tomadasInformadas") &&
    resumo.includes("semConfirmacao") &&
    resumo.includes("Sem confirmação") &&
    resumo.includes("temDocumento") &&
    resumo.includes("documento disponível no app") &&
    acompanhamento.includes("temDocumento: podeAnexos && Boolean(e.anexoId)"),
  "Cuidados com estados e exames factuais",
);
reg(
  "E3-RES-03-desenvolvimento",
  resumo.includes("Desenvolvimento") &&
    resumo.includes("estrelas") &&
    resumo.includes("Categorias") &&
    !resumo.includes("ranking"),
  "Desenvolvimento sem ranking",
);
reg(
  "E3-RES-04-vazios-fontes",
  resumo.includes("Nenhum registro de Cuidados neste período") &&
    resumo.includes("Ver origem em Cuidados") &&
    resumo.includes("setResumoCuidados(null)") &&
    resumo.includes("Abrir Consultas e exames"),
  "Vazios neutros, fontes e limpeza ao trocar período",
);
reg(
  "E3-RES-05-pdf",
  resumo.includes("Preparar PDF") &&
    resumo.includes("Baixar PDF") &&
    acompanhamento.includes("Exames (sem anexos embutidos)") &&
    acompanhamento.includes("não incluído"),
  "Prévia/PDF sem embutir laudos",
);
reg(
  "E3-sem-viewer-global",
  !api.includes("react-pdf") &&
    !api.includes("pdfjs") &&
    api.includes("baixarBytesBase64") &&
    api.includes("revokeObjectURL"),
  "Download local com URL temporária liberada",
);

const falhas = resultados.filter((r) => !r.ok);
for (const r of resultados) {
  console.log(`${r.ok ? "PASS" : "FAIL"} ${r.nome}${r.detalhe ? ` — ${r.detalhe}` : ""}`);
}
if (falhas.length) {
  console.error(`\ncheck-e3: ${falhas.length} falha(s)`);
  process.exit(1);
}
console.log(`\ncheck-e3: ${resultados.length} checagens OK`);
