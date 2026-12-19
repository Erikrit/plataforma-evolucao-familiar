# EST-V3 — Índice compacto de preflight F2-COMUNICACAO

**Data:** 2026-12-18. **Branch:** `experimento/est-v3-langgraph`. **HEAD:** `3f15328238233d13b67b2f3afc6d0494bcdef6fe`. **Base de controles:** `283aafda90dc0430c5d14515ee2eec85345d6654`. **Worktree:** limpa antes da implementação. **Ambiente:** Windows 11 (10.0.26300), Node v24.24.0, npm 11.21.3.

**Autoridade:** `F1-HOMOLOGACAO.md` (EST-F1-D01 A, D02 A, D03 A) e plano F2 em `F1-TRANSICAO-F2-PROPOSTA.md`. F3 não iniciada.

## Condições de entrada (objetivas)

| Check | Resultado | Evidência local |
|---|---|---|
| Branch experimental, tracking origin, worktree limpa | PASS | `git status --short --branch` vazio de alterações; HEAD `3f15328` |
| Base de controles `283aafd` ancestral | PASS | `git merge-base HEAD 283aafd` = `283aafd` |
| Diff `283aafd..HEAD` só docs experimentais + pacote F1 | PASS | lista em `git diff --name-only`; sem `scripts/esteira/**`, fila, estado, hooks, `esteira.config.json` |
| Fontes canônicas (SHA-256) iguais ao pré-F1 | PASS | `reports/f0-baseline/f2-comunicacao/hashes-canonicos-pre-f2.txt`; FILA `f21bbf87…`, atual.json `660dd059…`, esteira.config `d7d83a82…` |
| Contrato v1 e funções canônicas carregáveis | PASS | envelope/resposta F1 + `roteamento.mjs`, `anti-loop.mjs`, `faixa-delegada.mjs`, `falha-herdada.mjs` via ponte F1 |
| Fixtures fictícias; sem leitura de FILA/estado reais no runtime F2 | PASS (entrada) | F2 usará só fixtures do pacote; hashes de fila/estado conferidos só como isolamento |
| Testes F1 preservados na entrada | PASS | `npm --prefix scripts/esteira-v3 test` → 50/50, exit 0 |

## Escopo autorizado

Somente `scripts/esteira-v3/**` e `docs/esteira/evolucao-est-v3/**`. Runtime mock determinístico. Sem SQLite, agente real, rede no runtime, subprocesso de agente, Git de escrita pelo runtime, efeito produtivo, merge/deploy ou alteração de develop / PILOTO-01 / fila / estado.

## Funções canônicas a reutilizar (não duplicar)

- `rotearEvento`, `classificarDuvida`, `montarCtCurto`, `duvidaBemFormada`, `LIMITES` (`roteamento.mjs`)
- `congelarConfig`, `novoBloco`, `iniciarSessao`, `registrarSessao`, `registrarCt`, `aplicarEvento`, `orcamentoDisponivel` (`anti-loop.mjs`)
- `lerFaixa`, `decisoesForaDaFaixa` (`faixa-delegada.mjs`)
- Contrato v1 e política F1: correlação, replay, revisão, caminho, comando injetado

## Autorização para implementar

Entrada objetiva satisfeita para código F2 no pacote experimental. Sem publicação automática. Sem iniciar F3.
