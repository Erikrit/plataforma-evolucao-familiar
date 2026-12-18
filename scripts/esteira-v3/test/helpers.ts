import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { EnvelopeSolicitacao } from "../src/contrato/esquemas.ts";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");

export function carregarFixtureEnvelope(): EnvelopeSolicitacao {
  return JSON.parse(
    readFileSync(join(raiz, "fixtures", "envelope-ok.json"), "utf8"),
  ) as EnvelopeSolicitacao;
}

export function ticketComFaixa(): string {
  return `# 01 — Esqueleto

**Status:** READY

**Faixa delegada:**
- Desenvolvimento decide: nomes internos; ordem dos testes; texto de log
- Especialistas: dificuldade do nível → especialista-jogos; adequação à idade → desenvolvimento-infantil
- Presidente: aceite no aparelho; novo conceito

## Critérios

- 01-C1 — esqueleto dry-run
`;
}
