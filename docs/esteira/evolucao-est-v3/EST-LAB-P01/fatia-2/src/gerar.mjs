import { readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { lerProjeto } from "./leitura.mjs";
import { projetar } from "./projecao.mjs";
import { renderizar } from "./pagina.mjs";

// Data local, não UTC: à noite no Brasil o UTC já está no dia seguinte. O formato sv-SE é aaaa-mm-dd.
const hoje = new Date().toLocaleDateString("sv-SE");

const { projeto } = parseArgs({ options: { projeto: { type: "string" } } }).values;

// Caminhos relativos à raiz do repositório, de onde o npm roda o script.
const { dados, demanda, avisos } =
  projeto === undefined
    ? { dados: JSON.parse(readFileSync("fixtures/central.json", "utf8")), demanda: null, avisos: [] }
    : lerProjeto(projeto);
writeFileSync("painel.html", renderizar(projetar(dados, hoje), { demanda, avisos }));
