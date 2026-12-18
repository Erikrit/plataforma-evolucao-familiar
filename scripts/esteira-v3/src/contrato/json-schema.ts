import { z } from "zod";
import { EnvelopeSolicitacao, RespostaAgente } from "./esquemas.ts";

type JsonSchemaObject = {
  type?: string | string[];
  additionalProperties?: boolean | object;
  properties?: Record<string, JsonSchemaObject>;
  items?: JsonSchemaObject | JsonSchemaObject[];
  $defs?: Record<string, JsonSchemaObject>;
  definitions?: Record<string, JsonSchemaObject>;
  anyOf?: JsonSchemaObject[];
  oneOf?: JsonSchemaObject[];
  allOf?: JsonSchemaObject[];
  [k: string]: unknown;
};

export function exportarJsonSchema() {
  const envelope = z.toJSONSchema(EnvelopeSolicitacao, { target: "draft-7" }) as JsonSchemaObject;
  const resposta = z.toJSONSchema(RespostaAgente, { target: "draft-7" }) as JsonSchemaObject;
  return { envelope, resposta };
}

/** Percorre o schema e exige additionalProperties:false em todo objeto. */
export function objetosFechados(schema: JsonSchemaObject, caminho = "$"): string[] {
  const falhas: string[] = [];
  const visitar = (no: JsonSchemaObject | undefined, path: string) => {
    if (!no || typeof no !== "object") return;
    const tipos = Array.isArray(no.type) ? no.type : no.type ? [no.type] : [];
    const eObjeto =
      tipos.includes("object") ||
      no.properties !== undefined ||
      no.additionalProperties !== undefined;
    if (eObjeto && no.additionalProperties !== false) {
      falhas.push(path);
    }
    if (no.properties) {
      for (const [k, v] of Object.entries(no.properties)) {
        visitar(v, `${path}.${k}`);
      }
    }
    if (no.items) {
      if (Array.isArray(no.items)) {
        no.items.forEach((it, i) => visitar(it, `${path}.items[${i}]`));
      } else {
        visitar(no.items, `${path}.items`);
      }
    }
    for (const chave of ["anyOf", "oneOf", "allOf"] as const) {
      const lista = no[chave];
      if (Array.isArray(lista)) {
        lista.forEach((it, i) => visitar(it, `${path}.${chave}[${i}]`));
      }
    }
    for (const bag of [no.$defs, no.definitions]) {
      if (bag) {
        for (const [k, v] of Object.entries(bag)) {
          visitar(v, `${path}.$defs.${k}`);
        }
      }
    }
  };
  visitar(schema, caminho);
  return falhas;
}
