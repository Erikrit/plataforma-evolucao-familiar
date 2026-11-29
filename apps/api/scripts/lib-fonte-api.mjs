/**
 * Carrega nos scripts .mjs os módulos TypeScript do servidor (`fonteApi`) e os módulos puros da
 * web (`fonteWeb`), para que limites, categorias e regras tenham uma só fonte (ticket 13 do
 * DEV-CAT-M1-CONTEUDO).
 */
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
require("ts-node").register({
  project: fileURLToPath(new URL("../tsconfig.json", import.meta.url)),
  transpileOnly: true,
});

/** `fonteApi("desenvolvimento/constantes-desenvolvimento")` → exports de `src/…` */
export const fonteApi = (caminho) => require(`../src/${caminho}`);

/** Módulos puros da web conferidos pelos checks, como as dicas dos jogos. */
export const fonteWeb = (caminho) => require(`../../web/src/${caminho}`);
