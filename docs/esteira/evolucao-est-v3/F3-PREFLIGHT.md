# EST-V3 — Índice compacto de preflight F3-PERSISTENCIA

**Data:** 2026-12-19. **Branch:** `experimento/est-v3-langgraph`. **HEAD de entrada:** `768b92f2fff33b17490bd4af9e3acd030835d816`. **Base de controles:** `283aafda90dc0430c5d14515ee2eec85345d6654`. **Worktree:** limpa na entrada. **Ambiente:** Windows 11 (10.0.26300), Node v24.24.0, npm 11.21.3.

**Autoridade:** `F2-HOMOLOGACAO.md` (EST-F2-D01 A, EST-F2-D02 A, EST-F3-D01 A, EST-F3-D02 A) e plano F3 em `F2-TRANSICAO-F3-PROPOSTA.md`. Sem sincronização com develop. Sem F4. Sem agentes reais.

## Condições de entrada (objetivas)

| Check | Resultado | Evidência local |
|---|---|---|
| Branch experimental, tracking origin, worktree limpa | PASS | HEAD `768b92f` = `origin/experimento/est-v3-langgraph` |
| Base de controles `283aafd` ancestral | PASS | `git merge-base HEAD 283aafd` = `283aafd` |
| Diff `283aafd..HEAD` só docs experimentais + pacote | PASS | sem `scripts/esteira/**`, fila, estado, hooks, `esteira.config.json` |
| Fontes canônicas (SHA-256) iguais ao pré-F2 | PASS | FILA `f21bbf87…`, atual.json `660dd059…`, esteira.config `d7d83a82…` |
| Testes F1/F2 na entrada | PASS | `npm --prefix scripts/esteira-v3 test` → 84/84, exit 0 |

## Correções focais F2 (antes da durabilidade)

| Item | Correção | Teste |
|---|---|---|
| CT canônico | Controlador monta o CT (`montarCtCurto`) e rejeita divergência campo a campo (`problema`, `proposta`, requisito) **antes** de registrar CT ou invocar Conselho | `CT divergente do conteúdo canônico não chega ao Conselho` |
| Replay de resposta | Identidade de resposta consumida uma vez (`solicitacaoId\|sessaoId\|sequencia`); FAIL→DEV reemite solicitação/sessão/sequência; reuso da identidade antiga falha fechado | `replay da resposta… FAIL→DEV`; política D `aceitarResposta` |
| Saldo canônico | Saldo apresentado, se vier, deve igualar o saldo real do orçamento (teto − correções da causa pendente); não autoriza | `saldo apresentado divergente do canônico real é rejeitado` |
| IMPEDIMENTO_TECNICO | Alegação do agente consulta `rotearEvento(GATE FAIL)` → `DESENVOLVIMENTO`; retenta até SEM_PROGRESSO/LIMITE_CAUSA. Segurança e ambiente permanecem parada | `IMPEDIMENTO_TECNICO volta ao desenvolvimento até o limite` |

Pacote após correções: typecheck/lint exit 0; **87/87**. Verificador declarativo mock permanece aceitável até F3/F5.

## Spike SQLite isolado (ainda fora do runtime do pacote)

Diretório descartável: `reports/f0-baseline/f3-persistencia/spike-sqlite/` (ignorado pelo Git).

| Passo | Resultado |
|---|---|
| `npm install` com `ignore-scripts=true` | exit 0; 0 vulnerabilidades; 0 binários `.node` |
| Import de `SqliteSaver` | JS carrega |
| `SqliteSaver.fromConnString` sem addon | FAIL: `Could not locate the bindings file` |
| Revisão do addon | `@langchain/langgraph-checkpoint-sqlite@1.1.1` MIT, integrity `sha512-ya2hFwmu…`; `better-sqlite3@12.11.1` MIT, integrity `sha512-dq9AtApg…`; engines Node 20–26; script `install`: `prebuild-install \|\| node-gyp rebuild --release`; peer `@langchain/core@^1.1.44` e `@langchain/langgraph-checkpoint@^1.2.0` (já 1.5.6 / 1.2.3 no pacote) |
| Exceção exclusiva | só `prebuild-install` de `better-sqlite3`; download GitHub `WiseLibs/better-sqlite3` v12.11.1 `node-v137-win32-x64`; **sem** `node-gyp`; **sem** alterar `ignore-scripts` da raiz nem do pacote |
| Addon | `better_sqlite3.node` 1 919 488 bytes; SHA-256 `e75b8c024a85179d8e0e51203a8b8867916e9a51327ce3953db5f8483cc9a91e` |
| Estado entre processos | escritor grava thread `f3-spike-thread`; leitor noutro processo lê `marcador=ficticio-f3` |

`npm audit` do spike: 0 vulnerabilidades. O spike resolveu `zod@4.6.7` por não pinar; a integração no pacote **mantém** `zod@4.6.6`.

## Autorização técnica para implementar persistência

Entrada objetiva, correções focais e spike SQLite positivos. Próximo passo: checkpoints, estado versionado, identidade, orçamento, journal, reconciliação, HITL e retenção, somente em `scripts/esteira-v3/**` e `docs/esteira/evolucao-est-v3/**`. MemorySaver permanece para testes rápidos. Sem F4.
