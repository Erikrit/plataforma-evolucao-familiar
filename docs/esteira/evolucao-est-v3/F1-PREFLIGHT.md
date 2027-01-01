# EST-V3 — Índice compacto de preflight F1-BASE

**Data:** 2026-12-18. **Branch:** `experimento/est-v3-langgraph`. **HEAD:** `5ea35f36fe8e41f399a4aa553b723249d7dcb619`. **Base de controles:** `283aafda90dc0430c5d14515ee2eec85345d6654`. **Worktree:** limpa antes da implementação. **Ambiente:** Windows 11 (10.0.26300), Node v24.24.0, npm 11.21.3.

## Condições de entrada (objetivas)

| Check | Resultado | Evidência local |
|---|---|---|
| Branch experimental, fast-forward, sem sync develop | PASS | `git status` limpo; tracking `origin/experimento/est-v3-langgraph` |
| Manifesto `reports/f0-baseline/MANIFESTO-SHA256.txt` (29 arquivos, sem `fonte-HEAD.tar`) | PASS | 29 entradas; hashes recomputados = OK |
| `reauditoria-npm.log` (0 vulnerabilidades no spike) | PASS | `found 0 vulnerabilities` (61 pacotes) |
| Errata 428 (ocioso 16/16; adverso 10 fail + 1 pass) | PASS documental | `diag/flaky-10x.log`, `diag/isolado.log`, `diag/original-isolado.log`, `testar-1.log` |
| QP4 histórico | AJUSTE (não fabricar PASS) | `F0-REAUDITORIA.md` / `F0-HOMOLOGACAO.md` |
| Homologação humana F0 + D12–D17 A | PASS | `F0-HOMOLOGACAO.md` |

## Baseline pré-F1

### Fontes canônicas (SHA-256)

| Arquivo | SHA-256 |
|---|---|
| `docs/esteira/FILA.md` | `f21bbf872f266d8df2676937e77f6b3e51b3bead1ceb787f01f583391cc12263` |
| `docs/esteira/estado/atual.json` | `660dd0592c26cf1a1b4d11cdccfe110febf0db442816a237dde62ce251526132` |
| `esteira.config.json` | `d7d83a826cec6812491d41373867bad0b19c82a25d51e3357109d0d4603da8dc` |
| `package.json` | `3730328271aeeb4075d44b2ba0a8771f7b140926b605e45674c68d0610e52e64` |
| `package-lock.json` | `4b072557283aefa7f40d606c8ef22d94a37fd030d547167b7df52180973c0a95` |
| `eslint.config.mjs` | `455acd974c985e191b0653613a9f14f2cbae3ce1d142877500359cb58b114b7b` |
| `.gitignore` | `a6918e6ca3a413cc9ca64236e6b36d40f34846cb822c38b3f0bbb56c98451831` |
| `.claude/hooks/*` (4) | ver `reports/f0-baseline/hashes-canonicos-pre-f1-hooks.txt` |
| `scripts/esteira/**` (42) | ver `reports/f0-baseline/hashes-canonicos-pre-f1-scripts-esteira.txt` |

### Lint raiz

- Comando: `npm run lint`
- Antes de `npm ci`: EXIT=1 (`eslint` ausente — `node_modules` inexistente). Pré-requisito; não relaxado.
- Após aquisição autorizada `npm ci --ignore-scripts` na raiz: reexecutar e registrar em `reports/f0-baseline/lint-raiz-pre-f1.log`.

### Teste 428 — 5 execuções isoladas pré-F1

Comando: `node --test --test-name-pattern "retomada automática — TIMEOUT pelo prazo da config" scripts/esteira/orquestrado.test.mjs`

| Run | exit | durMs | resultado |
|---|---|---|---|
| 1 | 1 | 12341 | FAIL (`PARAR` ≠ `FIM_BLOCO`) |
| 2 | 1 | 12685 | FAIL |
| 3 | 1 | 19860 | FAIL |
| 4 | 1 | 19632 | FAIL |
| 5 | 1 | 17521 | FAIL |

**Meta 5/5 não atingida** nas condições desta sessão (carga adversa não instrumentada de CPU via Get-Counter vazio). Classificação: intermitente histórico mantido (EST-F0-D16); sem retries indefinidos nem relaxar timeout. Logs: `reports/f0-baseline/428-pre-f1/`.

### Requisitos Node/TS/pacote

- Node 24.24.0 presente.
- TypeScript alvo do pacote: **5.8.3** (exato).
- LangGraph **1.8.1**, Core **1.5.6**, Zod **4.1.12** (exatos no `package.json` do pacote).
- **Errata F1-AJUSTE (2026-12-18):** o pacote e o lockfile vigentes usam Zod **4.6.6**, exigido por `@langchain/core@1.5.6` (`zod ^4.6.6`). A linha acima permanece como registro histórico do preflight.
- `node --permission`: API `process.permission` disponível (`has`/`drop`). Sonda de escrita fora do pacote **não** reexecutada aqui (revisão automática bloqueou tentativa anterior); critério 6 registra suporte/não suporte com evidência sem contornar.

## Autorização para implementar

Entrada objetiva satisfeita para iniciar código F1 em `scripts/esteira-v3/`. Sem alterar develop/PILOTO-01. Sem publicação automática. Sem iniciar F2.

## Fechamento pós-implementação (resumo)

- Pacote: ci/typecheck/lint/test PASS (32 testes).
- Canônicos: hashes idênticos pré/pós.
- Regressão: validar ok (20 skills); hooks 192/192; esteira:testar 189 pass / 0 fail / 1 skip.
- 428 pós-F1: 4/5 (pré: 0/5); intermitente mantido.
- Supply chain: 0 high/critical; assinaturas ok.
- Detalhe: `F1-RELATORIO.md`.
