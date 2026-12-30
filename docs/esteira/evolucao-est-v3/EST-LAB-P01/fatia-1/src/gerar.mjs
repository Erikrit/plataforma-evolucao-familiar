import { readFileSync, writeFileSync } from "node:fs";
import { projetar } from "./projecao.mjs";
import { renderizar } from "./pagina.mjs";

// Data local, não UTC: à noite no Brasil o UTC já está no dia seguinte. O formato sv-SE é aaaa-mm-dd.
const hoje = new Date().toLocaleDateString("sv-SE");

// Caminhos relativos à raiz do repositório, de onde o npm roda o script.
const dados = JSON.parse(readFileSync("fixtures/central.json", "utf8"));
writeFileSync("painel.html", renderizar(projetar(dados, hoje)));
