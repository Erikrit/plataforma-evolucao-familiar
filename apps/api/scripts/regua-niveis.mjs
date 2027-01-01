/**
 * Régua de progressão por nível sobre os jogos ativos do catálogo (PIL-P03-01; PILOTO-01 ticket 01).
 *
 *   npm run regua:niveis -w @pef/api                      # diagnóstico + portão incremental; sai 0
 *   npm run regua:niveis -w @pef/api -- --estrito         # sai 1 se o portão incremental reprovar
 *   npm run regua:niveis -w @pef/api -- --jogo <id>       # linhas por nível/fase do jogo
 *   npm run regua:niveis -w @pef/api -- --marcos          # métrica e dimensões de desafio nas fases 1/3/5/8/15 × mínimo (14b, 14n)
 *   npm run regua:niveis -w @pef/api -- --json            # relatório e portão estruturados
 *   npm run regua:niveis -w @pef/api -- --gerar-baseline  # regrava a linha de base (decisão registrada)
 *
 * O diagnóstico só é PASS sem nenhum achado; pendência da linha de base não vira PASS geral.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { CATALOGO_JOGOS_E5, ativos } from "../prisma/catalogos-oficiais.mjs";
import { aplicarPoliticaNiveis, avaliarNiveisCatalogo, FASES_MARCO, gerarBaseline, REGUA_DESAFIO } from "./lib-regua-niveis.mjs";

const CAMINHO_BASELINE = new URL("./regua-niveis-baseline.json", import.meta.url);
const CAMINHO_MIGRADOS = new URL("./regua-niveis-migrados.json", import.meta.url);

const argv = process.argv.slice(2);
const args = new Set(argv);
const relatorio = avaliarNiveisCatalogo(ativos(CATALOGO_JOGOS_E5));

if (args.has("--gerar-baseline")) {
  const baseline = gerarBaseline(relatorio, { geradoEm: new Date().toISOString().slice(0, 10) });
  writeFileSync(CAMINHO_BASELINE, `${JSON.stringify(baseline, null, 2)}\n`);
  console.log(`linha de base gravada: ${relatorio.jogos.length} jogos, ${relatorio.achados.length} achados, ${relatorio.hashCatalogo}`);
  process.exit(0);
}

const baseline = JSON.parse(readFileSync(CAMINHO_BASELINE, "utf8"));
const { migrados, pendencias } = JSON.parse(readFileSync(CAMINHO_MIGRADOS, "utf8"));
const politica = aplicarPoliticaNiveis(relatorio, { baseline, migrados, pendencias });

if (args.has("--json")) {
  console.log(JSON.stringify({ relatorio, politica }, null, 2));
} else {
  if (args.has("--marcos")) {
    console.log("\nmarcos de desafio (14b): medido/mínimo nas fases 1/3/5/8/15 da variante mais fácil");
    for (const jogo of relatorio.jogos) {
      const definicao = REGUA_DESAFIO[jogo.motor];
      if (!definicao) {
        console.log(`  ${jogo.id} (${jogo.motor}): sem métrica de desafio`);
        continue;
      }
      // Métrica principal e dimensões complementares (14n), cada uma com seus marcos.
      for (const { metrica, marcos } of [definicao, ...(definicao.dimensoes ?? [])]) {
        const porNivel = Object.entries(jogo.niveis).map(([nivel, fases]) => {
          const medidos = FASES_MARCO.map((f, i) => `${fases[f - 1]?.metricas?.[metrica] ?? "-"}/${marcos[nivel][i]}`);
          return `${nivel} ${medidos.join(" ")}`;
        });
        console.log(`  ${jogo.id} · ${metrica}: ${porNivel.join(" · ")}`);
      }
    }
  }
  if (args.has("--jogo")) {
    const jogoPedido = argv[argv.indexOf("--jogo") + 1];
    if (!jogoPedido || jogoPedido.startsWith("--")) throw new Error("informe o id: --jogo <id>");
    const doJogo = gerarBaseline(relatorio, { geradoEm: "-" }).jogos.find((j) => j.id === jogoPedido);
    if (!doJogo) throw new Error(`jogo ativo não encontrado: ${jogoPedido}`);
    for (const [nivel, fases] of Object.entries(doJogo.niveis)) {
      console.log(`\n${jogoPedido} · ${nivel}`);
      fases.forEach((linha) => console.log(`  ${linha}`));
    }
    for (const a of relatorio.achados.filter((item) => item.jogo === jogoPedido)) console.log(`  ACHADO ${a.id}: ${a.detalhe}`);
  }
  console.log("\nregua-niveis — diagnóstico por jogo (achados por critério):");
  for (const jogo of relatorio.jogos) {
    const porCriterio = {};
    relatorio.achados.filter((a) => a.jogo === jogo.id).forEach((a) => (porCriterio[a.criterio] = (porCriterio[a.criterio] ?? 0) + 1));
    const fiscal = politica.fiscalizados.includes(jogo.id) ? " [estrito]" : "";
    console.log(`  ${jogo.status.padEnd(6)} ${jogo.id} (${jogo.motor})${fiscal} ${JSON.stringify(porCriterio)}`);
  }
  const { cobertura } = relatorio;
  console.log(
    `\ncobertura: ${cobertura.jogos} jogos ativos × ${cobertura.niveis} níveis = ${cobertura.configuracoes} configurações, ` +
      `${cobertura.variantes} variantes; catálogo ${relatorio.hashCatalogo}`,
  );
  console.log(
    `diagnóstico: ${relatorio.achados.length} achados — progressão ${relatorio.aprovado ? "APROVADA" : "NÃO APROVADA (diagnóstico, não PASS geral)"}`,
  );
  console.log(
    `linha de base ${baseline.geradoEm} ${baseline.hashCatalogo}${politica.catalogoMudou ? " (catálogo mudou desde então)" : ""}: ` +
      `${politica.pendentes.length} pendentes, ${politica.resolvidos.length} resolvidos, ${politica.retirados.length} de critério retirado`,
  );
  const porTicket = {};
  politica.registrados.forEach((a) => (porTicket[a.ticket] = (porTicket[a.ticket] ?? 0) + 1));
  console.log(`desafio (14b): ${politica.registrados.length} achados com ticket dono ${JSON.stringify(porTicket)}`);
  for (const p of politica.pendenciasSemAchado) console.log(`  pendência sem achado (revisar o registro): ${p.id} → ${p.ticket}`);
  for (const a of [...politica.novos, ...politica.estritos]) console.log(`  REPROVA ${a.id}: ${a.detalhe}`);
  for (const id of politica.migradosDesconhecidos) console.log(`  REPROVA migrado desconhecido: ${id}`);
  console.log(
    `portão incremental: ${politica.aprovado ? "PASS" : "FAIL"} — ${politica.novos.length} novos, ` +
      `${politica.estritos.length} em fiscalizados (${politica.fiscalizados.join(", ") || "nenhum"})`,
  );
}

if (args.has("--estrito") && !politica.aprovado) process.exitCode = 1;
