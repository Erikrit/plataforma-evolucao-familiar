# EST-V3 — Relatório de entrega F3-PERSISTENCIA

**Data:** 2026-12-19. **Branch:** `experimento/est-v3-langgraph`. **HEAD da sessão:** `768b92f2fff33b17490bd4af9e3acd030835d816` (ainda sem commit desta entrega). **Base de controles:** `283aafda90dc0430c5d14515ee2eec85345d6654`. **Autoridade:** `F2-HOMOLOGACAO.md` (EST-F2-D01 A, EST-F2-D02 A, EST-F3-D01 A, EST-F3-D02 A) e plano F3 em `F2-TRANSICAO-F3-PROPOSTA.md`. **Preflight:** `F3-PREFLIGHT.md`. **F4:** não iniciada. **develop / PILOTO-01 / fila / estado:** esta atividade não os alterou.

Este relatório consolida a etapa 2 da F3. Não declara PASS global nem homologação humana.

## Ambiente

Windows 11 (10.0.26300), Node v24.24.0, npm 11.21.3. Evidências locais ignoradas pelo Git em `reports/f0-baseline/f3-persistencia/entrega/`. Addon `better_sqlite3.node`: 1 919 488 bytes, SHA-256 `e75b8c024a85179d8e0e51203a8b8867916e9a51327ce3953db5f8483cc9a91e` (igual ao spike do preflight). Instalação: `npm install` com `ignore-scripts=true`; addon obtido só por `prebuild-install` exclusivo, sem `node-gyp` e sem alterar `ignore-scripts` da raiz.

## Escopo entregue

Runtime experimental com `SqliteSaver` 1.1.1, identidade estável (`thread_id` = `execucaoId`), estado versionado, orçamento/replay/cursores persistidos, journal SQLite, lock exclusivo, reserva de efeito antes do mock, HITL por `interrupt`/`Command` e retenção de 7 dias. MemorySaver permanece nos grafos F1/F2. Sem agentes reais, sem F4, sem sincronizar develop.

Arquivos no escopo autorizado: pacote `scripts/esteira-v3/**` e docs `docs/esteira/evolucao-est-v3/{F3-PREFLIGHT,F3-RELATORIO}.md`.

Decisões L1/L2 desta etapa:

- Diretório dedicado `.esteira-local/est-v3/<execucaoId>/` (ou raiz injetada nos testes), nunca o lock canônico de `.esteira-local/orquestrador/`.
- Lock órfão não é liberado sozinho; recuperação só por `--recuperar-lock`.
- Crash após reserva → `EFEITO_INDETERMINADO`; crash após efeito confirmado → retomada sem segunda invocação mock.
- HITL não retoma em silêncio e não renova orçamento. Consumo gravado antes do checkpoint: retomada sem nova decisão reconcilia; decisão repetida → `REPLAY_DECISAO`. O teste de consumo sem checkpoint simula o estado no SQLite; não há injeção de crash no nó HITL.
- Teto operacional 32 MiB por execução, conferido em iniciar e retomar; excesso para sem apagar estado ativo.
- Lock: espera curta se o arquivo ainda está sendo gravado; `busy_timeout` e retry em `SQLITE_BUSY` no SQLite compartilhado de tombstones.
- Nesta fase, `execucaoId` é a identidade do bloco persistente. Novo id inicia orçamento novo; `meta.ticket` é registro, não chave de orçamento entre execuções.
- Estado durável é gravado antes de `confirmarPasso`. Queda entre os dois deixa `RESERVADO` → `EFEITO_INDETERMINADO`.
- Tombstone é gravado antes de apagar o diretório da execução.

## Dependências

| Pacote | Versão | Licença | Integridade (lock) |
|---|---|---|---|
| `@langchain/langgraph` | 1.8.1 | MIT | já pinado na F1 |
| `@langchain/langgraph-checkpoint-sqlite` | 1.1.1 | MIT | `sha512-ya2hFwmuXdpIO8qGHzWWyuamyGR+hB8cu6qb+m/+ZPxmMQfQ1mVa/8TQ6F7RCBVKxbunLqDmw1JdmXZueuvfxQ==` |
| `better-sqlite3` | 12.11.1 | MIT | `sha512-dq9AtApgg5PGFtBzPFSBl3HZQjHok5gaQCM6zh2Yk0aSmDCs1CbnVI8/HgASQkNKsWFpseIO9beg5xxpYhbIfA==` |
| `zod` | 4.6.6 | MIT | mantido |

`npm audit` do pacote: 9 vulnerabilidades (2 low + 7 moderate), todas na toolchain de lint já conhecida; 0 high/critical. Sem `npm audit fix --force`.

## Matriz de testes F3

| Caso | Esperado | Observado |
|---|---|---|
| L1 persiste; outro processo lê orçamento | sessões e invocações iguais | PASS |
| HITL persiste, reabre, decisão válida noutro processo | FIM mock; sessões inalteradas | PASS |
| Retomada silenciosa em HITL | permanece `AGUARDANDO_HUMANO` | PASS |
| Decisão inválida / divergente | `DECISAO_INVALIDA` / `DECISAO_DIVERGENTE`; continua aguardando | PASS |
| Consumo HITL sem checkpoint (estado simulado no SQLite); replay da decisão | reconcilia para FIM; replay `REPLAY_DECISAO`; depois FIM sem renovar orçamento | PASS |
| Recusa humana | `RECUSA_HUMANA`; orçamento igual | PASS |
| Replay do mesmo `execucaoId` | `EXECUCAO_JA_EXISTE` | PASS |
| Thread ausente / versão 99 / DB corrupto / checkpoint apagado / nonce HITL adulterado | `THREAD_DESCONHECIDO` / `VERSAO_DESCONHECIDA` / `ESTADO_CORRUPTO` | PASS |
| Crash depois do efeito, antes do checkpoint do nó | retomada FIM; `invocacoesMock === 1`; `sessoes` iguais à execução controle | PASS |
| Crash após reserva | `EFEITO_INDETERMINADO` | PASS |
| Lock vivo / órfão | `LOCK_OCUPADO` / `LOCK_ORFAO`; arquivo permanece | PASS |
| Dois processos no mesmo id | um escritor; o outro recusa | PASS |
| Retenção 7 dias; HITL, ATIVA, INDETERMINADA e aceite não apagados; tombstone | limpeza recusada até elegível; depois `EXECUCAO_EXPIRADA` | PASS |
| Roteiro com 17 itens | `CONTRATO_INVALIDO` | PASS |

Regressão F1/F2: MemorySaver e L3 da F2 continuam parando no Presidente sem HITL persistente.

## Comandos e exit codes

| Comando | Exit | Resultado |
|---|---|---|
| `npm --prefix scripts/esteira-v3 run typecheck` | 0 | ok |
| `npm --prefix scripts/esteira-v3 run lint` | 0 | ok |
| `npm --prefix scripts/esteira-v3 test` | 0 | **99/99** |
| `npm --prefix scripts/esteira-v3 run dry-run` | 0 | FIM, executor `falso` |
| `npm run esteira:validar` | 0 | 20 skills |
| `npm run esteira:testar` | 0 | hooks 192/192; suíte legada **189 pass / 0 fail / 1 skip** nesta amostra |
| hashes canônicos pré vs pós | 0 diffs | 53 arquivos; ver índice abaixo |
| `git diff --check` | 0 | ok |

D16/428: nesta sessão a suíte integral passou (189/0/1). A falha histórica `orquestrado.test.mjs:428` (`PARAR` ≠ `FIM_BLOCO`) permanece condição da F4; uma amostra verde não declara resolução.

`npm ci` do pacote não foi reexecutado após o pin SQLite: com `ignore-scripts`, o addon some e o runtime F3 falha. A evidência desta entrega é `npm install` pinado + `prebuild-install` exclusivo + suíte 99/99 com o addon presente.

## Índice redigido dos hashes canônicos

Arquivo local: `reports/f0-baseline/f3-persistencia/entrega/hashes-canonicos-pos-f3.txt` (53 linhas). Pré = inventário F1/F2. Diffs: 0.

| Arquivo | SHA-256 |
|---|---|
| `docs/esteira/FILA.md` | `f21bbf872f266d8df2676937e77f6b3e51b3bead1ceb787f01f583391cc12263` |
| `docs/esteira/estado/atual.json` | `660dd0592c26cf1a1b4d11cdccfe110febf0db442816a237dde62ce251526132` |
| `esteira.config.json` | `d7d83a826cec6812491d41373867bad0b19c82a25d51e3357109d0d4603da8dc` |
| `package.json` | `3730328271aeeb4075d44b2ba0a8771f7b140926b605e45674c68d0610e52e64` |
| `package-lock.json` | `4b072557283aefa7f40d606c8ef22d94a37fd030d547167b7df52180973c0a95` |
| `eslint.config.mjs` | `455acd974c985e191b0653613a9f14f2cbae3ce1d142877500359cb58b114b7b` |
| `.gitignore` | `a6918e6ca3a413cc9ca64236e6b36d40f34846cb822c38b3f0bbb56c98451831` |
| `.claude/hooks/*` (4) | iguais ao inventário F1 |
| `scripts/esteira/**` (42) | iguais ao inventário F1, inclusive `politica/` e `templates/` |

## Pareceres técnicos

Os subagentes abaixo são avaliações locais somente leitura. Não substituem testes nem homologação humana. Os tipos `revisor-especificacao`, `revisor-padroes`, `verificador` e `auditor-produto` estão disponíveis nesta sessão Cursor.

### Revisor de especificação

1ª passagem: **AJUSTE**. 2ª: **AJUSTE leve** ([revisor-especificacao](545db9b7-4a7c-4605-a4da-84968c5b29f1)). Passagem focal após correções: **PASS** ([revisor-especificacao](07eae142-a470-42cf-a6c7-dda1f326b863)). Ressalvas não bloqueantes: `getState` ainda diagnostica `THREAD_DESCONHECIDO`; teste CT curto só afirma destino.

### Revisor de padrões

1ª passagem: **AJUSTE**. 2ª: **AJUSTE** ([revisor-padroes](41414c87-774e-4f1c-97d9-11c2bcb62db1)). Passagem focal após correções: **PASS** ([revisor-padroes](90cb7d55-cafb-4470-8b55-85ff18e878b1)).

### Verificador

2ª e 3ª passagens: **BLOCKED** ([verificador](21743212-19a5-4163-b3bc-929cb063323d); [verificador](d7bb1b4e-f1bc-44f1-a713-85e84f59dccc)) — o subagente estava em modo Ask e não executou comandos. Limitação declarada: a verificação automática independente não reexecutou a suíte. A sessão principal executou typecheck/lint/test/dry-run com exit 0 e **99/99** após a última alteração de código. Homologação humana: PENDING_HUMAN.

## Parecer independente do Auditor

Somente leitura. Não homologa a F3 e não autoriza F4. Persistência é risco alto no adaptador; o Auditor não aprova risco elevado.

**1ª passagem (sessão anterior): AJUSTE** A1–A6 — reconciliação após efeito; consumo HITL; reserva antes da sessão; retenção; índice de hashes; snapshot raso.

**2ª passagem:** **BLOCKED** ([auditor-produto](1e4daa7b-43b0-4c25-9e74-fb976c11b560)). Shell recusado (modo Ask). Leitura estática: A1–A5 tratados; A6 parcial. Pediu validação de `hitlPendente`/`orcamento` e assertiva de saldo após crash.

**3ª passagem focal:** **BLOCKED** ([auditor-produto](f4536901-7f21-43dc-89e6-8ca414fe2d43)). Único bloqueio declarado: shell Ask, suíte não reexecutada pelo Auditor. Parecer estático: **A6 e B3 fecham no recorte** (validador endurecido, nonce adulterado → `ESTADO_CORRUPTO`, crash após efeito compara `sessoes` com controle). Ressalva: forma interna de `porTicket`/`cursores` ainda não é validada campo a campo.

A sessão principal reexecutou a suíte após essas correções: **99/99**, exit 0. Isso não substitui a reexecução pelo Auditor/verificador em sessão com shell.

## Limitações e ressalvas

1. Herdadas: C5 PARCIAL, C6/C8 BLOCKED, D16/428 (intermitente), dívida Windows/POSIX, lint raiz em `reports/`. Condições da F4, não desta fase.
2. Checkpoint LangGraph sozinho não prova efeito único; a reconciliação usa reserva/confirmação em SQLite.
3. `npm ci --ignore-scripts` exige repetir o `prebuild-install` exclusivo antes do runtime persistente.
4. Dados persistidos são fictícios do cenário; `ticketTexto` permanece porque a classificação canônica o consulta.
5. `referenciaAceite` existe para bloquear limpeza; nesta fase nenhum aceite real é gravado. O teste marca o flag no metadado.
6. Journal registra transições materiais; a retomada reconcilia estado, passos e checkpoint.
7. Sem commit/push nesta atividade. Sem F4. Sem agentes reais.
8. `LIMITE_ARMAZENAMENTO` está implementado em iniciar e retomar; não há teste que encha 32 MiB.
9. Crash HITL entre consumo e checkpoint é simulado por mutação do SQLite, não por `falhaInjetada`.
10. `registrarCt` e outros nós sem efeito mock podem recontar na retomada se o checkpoint não gravou; o lado seguro é consumir mais orçamento, nunca renovar.
11. `--raiz` do CLI aceita diretório injetado para testes; o padrão permanece `.esteira-local/est-v3`.
12. `falhaInjetada` e `process.exit(9)` existem só para teste; o CLI não os expõe.
13. Validação do snapshot cobre forma de HITL, orçamento (`sessoes`, `ms`, `tickets`, `porTicket`, `causas`, `config`) e `sessoesPorPapel`; não valida cada chave interna de `porTicket` nem cursores.
14. Verificador e Auditor não reexecutaram comandos nesta sessão Cursor (modo Ask nos subagentes). A evidência de execução é da sessão principal.

## Pendências para homologação humana

- Homologar ou recusar a F3 como simulação persistente, mantendo C5/C6/C8/D16 para a F4.
- Confirmar a política de retenção de produção antes de qualquer agente real.
- Não iniciar F4 sem sanar as condições herdadas e sem esta homologação.

## Encaminhamento

Entrega experimental F3-PERSISTENCIA pronta para homologação humana. Não iniciar F4. Sem publicação automática. Sem decisão L3 nova além da homologação e das condições herdadas da F4. O Presidente homologa ou recusa a F3 como simulação persistente.
