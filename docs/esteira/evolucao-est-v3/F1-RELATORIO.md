# EST-V3 — Relatório de entrega F1-BASE (esqueleto isolado)

**Data:** 2026-12-18. **Branch:** `experimento/est-v3-langgraph`. **HEAD base da sessão:** `5ea35f36fe8e41f399a4aa553b723249d7dcb619` (ainda sem commit desta entrega). **Base de controles:** `283aafd`. **Autoridade:** implementação autorizada por `F0-HOMOLOGACAO.md` após preflight objetivo (`F1-PREFLIGHT.md`). **QP4 histórico:** AJUSTE (não fabricado).

**Escopo:** pacote `scripts/esteira-v3/` — contrato v1, StateGraph dry-run, ponte tipada, executor falso, MemorySaver. **Fora:** F2, SQLite, sessões reais, develop/PILOTO-01, publicação automática.

## Critérios 1–11 (individuais)

| # | Critério | Resultado | Evidência |
|---|---|---|---|
| 1 | Comandos próprios do pacote | **PASS** | `npm --prefix scripts/esteira-v3 ci` exit 0; `typecheck`/`lint`/`test` exit 0 (32/32). Node 24.24.0; TS **5.8.3**; caminho com espaços/acentos. Logs: `reports/f0-baseline/f1-*.log` |
| 2 | Contrato Zod + JSON Schema fechado + política D | **PASS** | Schemas estritos; `objetosFechados` = []; limites provisórios D13; rejeita extra/enum/JSON/`PASS`/`COMPLETED`; política de caminho/comando/correlação/replay. `schema/*.json` exportados |
| 3 | Paridade decisões (AA–AK3 + inventário) | **PASS** | Fixtures com esperado independente via ponte canônica; inventário em `fixtures/inventario-paridade.json`; G–Z = não aplicável F1 |
| 4 | Efeito mock uma vez (chave lógica) | **PASS** | `PortaIdempotenteMock`; contador=1 em replay; exceção injetada não prova durabilidade |
| 5 | Telemetria sem uso/tráfego | **PASS** | Sanear `LANG*`; espiões fetch/http/https; 0 egress externo após >3 s + servidor local; sem `langsmith`/`checkpoint-sqlite` diretos |
| 6 | Sem efeitos / dry-run / permissões | **PASS com ressalvas** | CLI recusa executor real; dry-run sem escrita fora/subprocesso/Git/publicação. `--permission` API disponível. Sonda de escrita fora **não** reexecutada (revisão automática). Rede: sem `--allow-net` no Node 24; espiões ≠ isolamento de SO |
| 7 | Fontes canônicas intactas | **PASS** | Hashes pré=pós para FILA, atual.json, esteira.config, package.json/lock, eslint, gitignore, hooks (4), `scripts/esteira/**` (42) |
| 8 | Regressão vigente | **PASS com ressalva 428** | `esteira:validar` ok, 20 skills; hooks **192/192**; `node --test` **189 pass / 0 fail / 1 skip**. Intermitente 428 permanece registrado. Pré-F1 428: 0/5; pós-F1: 4/5 — sem falha nova estrutural; meta 5/5 não atingida |
| 9 | Isolamento Git | **PASS** | Diff `283aafd..HEAD` só docs evolucao-est-v3; sessão: untracked `scripts/esteira-v3/**` + `F1-PREFLIGHT.md` (+ este relatório). Develop/PILOTO-01 intocados. Sem commit/push nesta entrega |
| 10 | Supply chain | **PASS** | Versões exatas; lockfile novo; `.npmrc ignore-scripts=true`; `npm audit`: **0 high / 0 critical** (2 low + 7 moderate em typescript-eslint/minimatch — registrados); assinaturas: 146 verificadas; licenças: 146, 0 copyleft |
| 11 | Fail-closed | **PASS** | Estado ausente/corrompido/versão desconhecida → parada com motivo; nunca segue |

## Dívida técnica (EST-F0-D15)

Mantida no registro experimental (§3.4 F0 + este relatório): teste 428 sensível a carga; POSIX/zumbi; fixture FILHO sem `detached`; Docker `--init`. Dono: Arquitetura/Confiabilidade. Resolver antes da F4. Sem segunda demanda ativa.

## Limitações

- F1 é mock/dry-run; MemorySaver não prova durabilidade at-least-once do spike SQLite.
- Isolamento de SO não demonstrado; espiões de rede não são bloqueio físico.
- `npm run lint` na raiz falha por artefatos locais `reports/f0-baseline/**` (ignorados pelo Git, pré-existentes); `scripts/**` já está no ignore do ESLint raiz; `eslint apps/**` exit 0.
- Pacote ainda **não commitado**; invalidaria fingerprint de tickets se mesclado à develop (decisão de adoção separada).
- Aquisição npm (rede) separada do runtime offline dos testes.

## Arquivos da entrega (diff para homologação)

Novos (untracked):

- `docs/esteira/evolucao-est-v3/F1-PREFLIGHT.md`
- `docs/esteira/evolucao-est-v3/F1-RELATORIO.md`
- `scripts/esteira-v3/**` (package, lockfile, `.npmrc`, tsconfig, eslint, src/, test/, fixtures/, schema/)

Não alterados: `docs/esteira/estado/atual.json`, `FILA.md`, `scripts/esteira/**`, hooks, `esteira.config.json`, develop, PILOTO-01.

## Comandos de reprodução

```bash
npm --prefix scripts/esteira-v3 ci
npm --prefix scripts/esteira-v3 run typecheck
npm --prefix scripts/esteira-v3 run lint
npm --prefix scripts/esteira-v3 test
npm --prefix scripts/esteira-v3 run dry-run
npm run esteira:validar
npm run esteira:testar
```

## Próximo marco

Homologação humana da F1. **Não** iniciar F2, **não** publicar automaticamente, **não** alterar develop/PILOTO-01 nesta atividade.
