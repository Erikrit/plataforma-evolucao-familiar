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

export function ticketSemFaixa(): string {
  return `# 01 — Sem faixa\n\n**Status:** READY\n\n## Critérios\n\n- 01-C1 — esqueleto\n`;
}

const SHA_A = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
const SHA_B = "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";
const SHA_C = "cccccccccccccccccccccccccccccccccccccccc";
const HASH = "dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd";

export function envelopeF2(
  extra: Partial<EnvelopeSolicitacao> = {},
): EnvelopeSolicitacao {
  return {
    ...carregarFixtureEnvelope(),
    demanda: "EXP-F2",
    ticket: "01-esqueleto",
    objetivo: "comunicacao ficticia F2",
    limites: "somente mock; sem efeitos reais",
    causaId: "causa-f2-001",
    tentativa: 0,
    saldo: 3,
    referencias: [
      {
        caminho: "docs/esteira/evolucao-est-v3/CONTRATO.md",
        revisao: SHA_A,
        requisitoId: "EST3-02",
        linhas: "1-20",
      },
    ],
    evidencias: [
      {
        caminho: "docs/esteira/evolucao-est-v3/CONTRATO.md",
        hash: HASH,
        revisao: SHA_A,
        checagem: "contrato",
      },
    ],
    head: SHA_A,
    baseDemanda: SHA_B,
    baseTicket: SHA_C,
    fingerprint: `sha256:${HASH}`,
    ...extra,
  };
}

export function duvidaF2(
  temaId: string,
  nivel: "L1" | "L2" | "L3",
  extra: Record<string, unknown> = {},
) {
  return {
    temaId,
    nivel,
    area: "nenhuma",
    natureza: "REGRA",
    texto: "Qual opção seguir neste ponto?",
    opcoes: ["manter regra vigente", "ajustar detalhe local"],
    requisito: {
      id: "01-C1",
      caminho: "docs/esteira/evolucao-est-v3/CONTRATO.md",
      linhas: [1, 20],
    },
    ...extra,
  };
}

export function ctF2() {
  return {
    id: "CT-20261218-001",
    problema: "Qual opção seguir neste ponto?",
    proposta: "manter regra vigente",
    justificativa: "fixture F2 sem efeito real",
    status: "ABERTO" as const,
    impactos: ["GOVERNANCA"],
    dependencias: [] as string[],
    referencias: [
      {
        caminho: "docs/esteira/evolucao-est-v3/CONTRATO.md",
        requisitoId: "01-C1",
      },
    ],
    encaminhamento: "Conselho responde L1/L2",
  };
}

export function ctEventoF2() {
  return {
    ...ctF2(),
    id: "CT-20261218-002",
    problema: "comunicacao ficticia F2",
    proposta: "seguir regra vigente",
    referencias: [
      {
        caminho: "docs/esteira/evolucao-est-v3/CONTRATO.md",
        requisitoId: "EST3-02",
      },
    ],
  };
}

export function respostaMock(
  env: EnvelopeSolicitacao,
  resultado:
    | "PROPOSTA_L1_L2"
    | "QUESTAO_L3"
    | "IMPEDIMENTO_TECNICO"
    | "IMPEDIMENTO_AMBIENTE"
    | "IMPEDIMENTO_SEGURANCA"
    | "IMPEDIMENTO_OPERACIONAL"
    | "CANDIDATO_TECNICO"
    | "ACEITE_PENDENTE",
  extra: Record<string, unknown> = {},
) {
  return {
    versao: 1 as const,
    solicitacaoId: env.solicitacaoId,
    correlacaoId: env.correlacaoId,
    sessaoId: env.sessaoId,
    sequencia: env.sequencia,
    resultado,
    resumo: "resposta mock ficticia",
    criterios: ["01-C1"],
    referencias: env.referencias,
    impactos: [] as string[],
    pareceres: [] as string[],
    pendencias: [] as string[],
    ...extra,
  };
}
