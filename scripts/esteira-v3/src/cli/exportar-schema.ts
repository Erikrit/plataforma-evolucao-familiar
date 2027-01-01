import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { exportarJsonSchema } from "../contrato/json-schema.ts";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const dir = join(raiz, "schema");
mkdirSync(dir, { recursive: true });
const { envelope, resposta } = exportarJsonSchema();
writeFileSync(join(dir, "envelope.v1.json"), JSON.stringify(envelope, null, 2));
writeFileSync(join(dir, "resposta.v1.json"), JSON.stringify(resposta, null, 2));
console.log("schema exportado em schema/");
