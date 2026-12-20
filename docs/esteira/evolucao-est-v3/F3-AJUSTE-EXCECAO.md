# EST-V3 — Relatório F3-AJUSTE-EXCECAO

**Data:** 2026-12-19. **Branch:** `experimento/est-v3-langgraph`. **HEAD da sessão:** `2ec4499019b957c43a457c263a01ad74a992cf86` (ainda sem commit desta atividade). **Autoridade:** `F3-AUTORIZACAO-EXCECAO.md` (EST-F3-D03 A) e `F3-ENCAMINHAMENTO-L3.md`. **F3:** não homologada; permanece `PENDING_HUMAN`/`BLOCKED` para aceite. **F4:** não iniciada. **develop / PILOTO-01 / fila / estado / esteira vigente:** esta atividade não os alterou.

Este relatório registra a única intervenção excepcional autorizada além do teto de três correções. Não declara PASS independente nem homologação humana.

## Ambiente

Windows 11 (10.0.26300), Node v24.24.0, npm 11.21.3. Evidências locais ignoradas pelo Git em `reports/f0-baseline/f3-ajuste-excecao/`.

## Escopo

Somente `scripts/esteira-v3/**` e este relatório. Sem F4, sem sincronizar develop, sem alterar `scripts/esteira/**`, fila, estado, hooks ou `esteira.config.json`. Sem commit/push.

Decisões L1/L2 desta intervenção, dentro dos limites aprovados:

- Retomada deixa de tratar qualquer `RESERVADO` como indeterminado imediato: só segue se houver um único passo `POS::…` cuja emissão HITL persistida coincida com identidade, revisão, CT, `QUESTAO_L3`/`ACEITE_PENDENTE` e HITL ainda não consumido.
- `noPosPapel` reconcilia só esse POS correlacionado, reusa nonce/pergunta/opções já gravados e confirma o passo. Qualquer outro `RESERVADO` continua `EFEITO_INDETERMINADO`.
- Limpeza exige HITL ausente ou consumido com decisão válida, checkpoint presente, mesma thread, `fim` verdadeiro, sem `next`/interrupt, além de meta/journal já exigidos. Recusa ocorre antes de tombstone/exclusão.

## Resultado dos dois residuais

Reprodução vermelha antes da correção (suíte `test/f3-ajuste-excecao.test.ts`): crash DEV→POS devolvia `EFEITO_INDETERMINADO`; limpeza com meta `TERMINADA` forjada e checkpoint ausente apagava a execução.

Depois da correção, os testes focais passaram. Os defeitos materiais autorizados não persistiram nesta execução. Não houve quinta tentativa.

### 1. HITL no POS após crash de emissão

| Critério | Esperado | Observado |
|---|---|---|
| Controle DEV→POS `QUESTAO_L3` sem crash | `AGUARDANDO_HUMANO`; POS `CONFIRMADO` | PASS |
| Crash real `hitl-emissao-antes-checkpoint` no caminho DEV→POS | POS `RESERVADO`, HITL/nonce gravados | PASS |
| Reinício sem decisão | reabre pergunta; mesmo nonce, opções, sessões e invocações do controle | PASS |
| Decisão válida após o crash | `FIM`; orçamento igual | PASS |
| Recusa após o crash | `RECUSA_HUMANA`; nonce preservado | PASS |
| Replay após `FIM` | `EXECUCAO_TERMINADA`; sessões inalteradas | PASS |
| `ACEITE_PENDENTE` no POS após o mesmo crash | `AGUARDANDO_HUMANO`; nonce/sessões/invocações iguais | PASS |
| POS `RESERVADO` sem HITL correlacionado | `EFEITO_INDETERMINADO` ou `ESTADO_CORRUPTO`; sem nova invocação | PASS |
| Reserva DEV genérica (`depois-reserva`) | `EFEITO_INDETERMINADO` | PASS |

### 2. Limpeza com meta `TERMINADA` forjada

| Critério | Esperado | Observado |
|---|---|---|
| HITL pendente + meta `TERMINADA` forjada + retenção expirada | recusa; DB permanece; sem tombstone | PASS |
| Meta original restaurada | retomada `AGUARDANDO_HUMANO` | PASS |
| Checkpoint ausente, corrompido ou não terminal | recusa; DB permanece; sem tombstone | PASS |
| Terminal genuíno após 7 dias | limpeza ok; replay `EXECUCAO_EXPIRADA` | PASS |
| HITL aprovado e terminal | limpeza ok | PASS |
| Dois processos de limpeza | um sucesso | PASS |
| Retenção vigente em terminal recente | `RETENCAO_VIGENTE` | PASS |

## Comandos e exit codes

| Comando | Exit | Resultado |
|---|---|---|
| `npm --prefix scripts/esteira-v3 run typecheck` | 0 | ok |
| `npm --prefix scripts/esteira-v3 run lint` | 0 | ok |
| `npm --prefix scripts/esteira-v3 test` | 0 | **119/119** |
| `npm --prefix scripts/esteira-v3 run dry-run` | 0 | FIM, executor `falso` |
| `npm run esteira:validar` | 0 | 20 skills |
| `npm run esteira:testar` | 1 | hooks **192/192**; suíte legada **188 pass / 1 fail / 1 skip**; falha histórica `orquestrado.test.mjs:428` (D16) |
| `npx eslint apps` | 0 | ok |
| `npm run lint` (raiz) | 1 | 58 erros; condição F4, arquivos em `reports/` |
| hashes canônicos | 0 diffs | 53 arquivos iguais a `reports/f0-baseline/f3-ajuste/hashes-canonicos-pos-f3-ajuste.txt`; FILA `f21bbf87…`, atual.json `660dd059…`, esteira.config `d7d83a82…` |
| `git diff --check` | 0 | ok |

D16/428: nesta reexecução a suíte vigente falhou no caso histórico (`PARAR` ≠ `FIM_BLOCO`). Permanece gate da F4.

## Índice redigido dos logs

| Arquivo | Exit / nota |
|---|---|
| `typecheck.log` / `.exit.txt` | 0 |
| `lint.log` / `.exit.txt` | 0 |
| `test.log` / `.exit.txt` | 0; 119/119 |
| `dry-run.log` / `.exit.txt` | 0 |
| `esteira-validar.log` / `.exit.txt` | 0 |
| `esteira-testar.log` / `.exit.txt` | 1; 192/192 e 188/1/1 (D16/428) |
| `eslint-apps.log` / `.exit.txt` | 0 |
| `lint-raiz.log` / `.exit.txt` | 1; 58 erros |
| `hashes-canonicos-pos-f3-ajuste-excecao.txt` | 53 linhas; 0 diffs |
| `git-diff-check.log` / `.exit.txt` | 0 |

## Diff da sessão (não commitado)

`scripts/esteira-v3/src/grafo/nos-comunicacao.ts`  
`scripts/esteira-v3/src/grafo/persistente.ts`  
`scripts/esteira-v3/src/persistencia/banco.ts`  
`scripts/esteira-v3/test/f3-ajuste-excecao.test.ts` (novo)  
`docs/esteira/evolucao-est-v3/F3-AJUSTE-EXCECAO.md`

## Pareceres da governança

Os subagentes abaixo são avaliações locais. Não substituem testes da sessão principal nem homologação humana. Conferência independente só vale se o agente puder executar comandos; modo Ask sem shell = **BLOCKED**, nunca PASS.

A sessão principal executou typecheck/lint/test/dry-run com exit 0 e **119/119** após a última alteração de teste.

- revisor-especificacao: **sem achado material** ([revisor-especificacao](cb073468-3652-480e-97b6-13bc3f9d2d11)). Observação: o teste de crash afirmava pergunta e nonce; a asserção de opções foi acrescentada em seguida e a suíte reexecutada 119/119. Shell de `git diff` recusado nesse subagente; leitura estática dos arquivos.
- verificador: **BLOCKED** ([verificador](f32679e8-66a5-4bd1-8172-3f5265013185)) — shell recusado no modo Ask; leu o código, não reexecutou typecheck/lint/test/dry-run. Não é PASS.

Nenhuma L3 nova nesta atividade. A verificação independente com execução real permanece pendente.

## Limitações e ressalvas

1. Herdadas da F4: C5 PARCIAL, C6/C8 BLOCKED, D16/428, lint raiz, dívida POSIX/Windows.
2. Sem agentes reais, dados reais, merge, deploy ou publicação.
3. `falhaInjetada` e `process.exit(9)` só em teste; o CLI não os expõe.
4. Homologação humana da F3 permanece obrigatória e não foi feita.
5. Sem decisão L3 nova nesta atividade.
6. Verificação independente local ficou em modo Ask sem shell: **BLOCKED**, nunca PASS.
7. A autorização D03 não renova orçamento, não homologa a F3 e não libera F4.

## Encaminhamento à governança técnica

Intervenção excepcional F3-AJUSTE-EXCECAO registrada. Os dois residuais materiais foram corrigidos e exercitados pela sessão principal (**119/119**). A conferência independente com shell continua **BLOCKED**. F3 continua não homologada. Não iniciar F4. Sem sincronizar develop. Sem publicação automática.

Pedido: conferência independente com shell autorizado, em ambiente descartável, sobre os dois critérios desta autorização. Enquanto isso não ocorrer, o aceite da F3 permanece bloqueado.

Condições herdadas da F4 permanecem.
