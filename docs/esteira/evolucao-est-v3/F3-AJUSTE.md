# EST-V3 — Relatório F3-AJUSTE

**Data:** 2026-12-19. **Branch:** `experimento/est-v3-langgraph`. **HEAD da sessão:** `fdfcfcf00895348ffefa9c33f064fdf13a8c0d46` (ainda sem commit desta atividade). **Entrega F3 analisada pelo parecer:** `a641ff6b1c6a89a650838367dd1379da0094c64d`. **Autoridade:** `F3-PARECER-GOVERNANCA.md`. **F3:** não homologada. **F4:** não iniciada. **develop / PILOTO-01 / fila / estado / esteira vigente:** esta atividade não os alterou.

Este relatório consolida o ajuste focal dos 5 achados, a segunda correção L1/L2 e a terceira (última) correção L1/L2 após as conferências técnicas. Não declara PASS global nem homologação humana.

## Ambiente

Windows 11 (10.0.26300), Node v24.24.0, npm 11.21.3. Evidências locais ignoradas pelo Git em `reports/f0-baseline/f3-ajuste/`. Índice: `reports/f0-baseline/f3-ajuste/INDICE-SHA256.txt`.

## Escopo

Somente `scripts/esteira-v3/**` e este relatório. Sem F4, sem sincronizar develop, sem alterar `scripts/esteira/**`, fila, estado, hooks ou `esteira.config.json`. Sem commit/push.

Decisões L1/L2 desta atividade, dentro dos limites aprovados:

- CLI persistente recusa `--raiz`; a raiz padrão permanece `.esteira-local/est-v3`. A API aceita só essa raiz ou diretório descartável sob o temporário do SO, para testes.
- Fixture do CLI: teto de arquivo 256 KiB (cenário = envelope D13 + ticket + roteiro). Decisão humana: 64 KiB (D13). Leitura com `lstat`, sem seguir link.
- Recuperação de lock órfão exige o mesmo host; geração divergente não é removida.
- `porTicket` pode existir após `registrarCt` canônico antes de o ticket entrar em `tickets[]`; a validação segue o anti-loop vigente, sem editar `scripts/esteira/anti-loop.mjs`.
- POS, VERIFICACAO e PREFLIGHT persistentes gravam passo de controle (`controle: true` + saída). Retomada reusa a saída confirmada e não reaplica reemissão nem `aplicarEvento`.
- Meta `TERMINADA` só é aceita na retomada se o checkpoint também estiver em fim; checkpoint em fim com meta ainda `ATIVA` reconcilia o status sem novo efeito.

## Ajustes dos 5 achados

1. **HITL e estado recuperado.** Schema estrito do estado durável (orçamento, config congelada, `porTicket`, causas×pendentes, cursores, HITL, envelope, `ctsRegistrados`, replay e `ctMontado`). Decisão completa ligada a execução/thread/revisão/CT/nonce/opção. Cópias HITL conferidas. Crash real antes/depois do checkpoint de emissão e após consumo. Retomada com HITL persistido e interrupt ainda não checkpointado reentra até o interrupt, preserva nonce e aceita decisão. Adulteração para `ESTADO_CORRUPTO` sem novo efeito.
2. **Replay de efeito e parada canônica.** Confirmação grava payload e transição. Crash após `SEM_PROGRESSO` retoma com o mesmo motivo, destino e contagem. Crash após POS e após VERIFICACAO FAIL preserva reemissão, invocações e parada. Reserva cancelada quando o limite ou o contrato impedem efeito; `RESERVADO` residual → `INDETERMINADA` / `RECONCILIACAO_INCERTA`, inelegível à limpeza. CT idempotente após crash `depois-ct`.
3. **Concorrência/locks.** Lock com PID/host/token; `lock.op`, guarda e lock removem por `rename` da geração relida. Tombstone revalidado sob guarda que sobrevive à remoção do diretório. Teste com barreiras: dois recuperadores e escritor; limpeza interrompida após tombstone não ressuscita o id; dois processos de limpeza: um sucesso, id expirado.
4. **Retenção, caminhos e armazenamento.** Limpeza exige meta válida e fechada (`referenciaIncidente` obrigatório), `TERMINADA`, retenção, sem reserva/incidente/aceite, journal coerente e estado durável válido. Links/junctions recusados. Teto 32 MiB em iniciar/retomar/persistir. Erro de medição falha fechado. CLI recusa decisão > 64 KiB e fixture > 256 KiB.
5. **Reprodutibilidade.** `npm ci --ignore-scripts` em diretório descartável; addon só por `prebuild-install` exclusivo. Typecheck/lint/test/dry-run reexecutados. Hashes canônicos iguais.

## Segunda correção L1/L2 (1ª conferência)

Schema fechado de config/orçamento/HITL/`parada`/`envelopeOriginal`; comparação da config congelada na retomada; journal com `INICIAR` e ticket coerente; HITL pré-checkpoint com decisão; CT com crash/restart real; TOCTOU inicial de `lock.op`/guarda; host na recuperação; CLI `lstat`/D13; API de raiz restrita; links de `.guardas`/tombstone; teste de `MEDICAO_ARMAZENAMENTO`; asserções com nonce/orçamento lidos no SQLite antes da retomada.

## Terceira correção L1/L2 (2ª conferência; última por causa raiz)

Tratados sem L3 nova:

- Passo durável em PREFLIGHT, POS e VERIFICACAO; crash real `depois-pos` e `depois-verificacao` com motivo/destino/sessões/invocações iguais ao controle.
- `causas` cruzadas com `porTicket[].pendentes` quando `sessoes >= 2`; teste zera causas após crash e exige `ESTADO_CORRUPTO` sem nova invocação.
- `validarMeta` fecha chaves e exige `referenciaIncidente` booleano; omissão recusa limpeza.
- `validarParada` fecha `acao|motivo|destino|teto|causa`.
- Meta `TERMINADA` confrontada com checkpoint em fim; HITL adulterado para `TERMINADA` para em `ESTADO_CORRUPTO`.
- Remoção de `lock.op`, guarda e lock por `rename` + conferência de token.
- Teste de limpeza concorrente e de CLI D13.

Orçamento de 3 correções por causa raiz esgotado nesta passagem. Residual posterior, se material, sobe ao Presidente.

## Comandos e exit codes

| Comando | Exit | Resultado |
|---|---|---|
| `npm --prefix scripts/esteira-v3 run typecheck` | 0 | ok |
| `npm --prefix scripts/esteira-v3 run lint` | 0 | ok |
| `npm --prefix scripts/esteira-v3 test` | 0 | **110/110** |
| `npm --prefix scripts/esteira-v3 run dry-run` | 0 | FIM, executor `falso` |
| `npm ci --ignore-scripts` em `reports/f0-baseline/f3-ajuste/ci-limpo` | 0 | addon ausente após ci (evidência desta atividade, anterior à 3ª correção de código; dependências inalteradas) |
| `prebuild-install` exclusivo em `better-sqlite3` | 0 | addon 1 919 488 bytes, SHA-256 `e75b8c024a85179d8e0e51203a8b8867916e9a51327ce3953db5f8483cc9a91e` |
| addon do runtime do pacote | — | mesmo tamanho e hash após a 3ª correção |
| `npm run esteira:validar` | 0 | 20 skills |
| `npm run esteira:testar` | 1 | hooks **192/192**; suíte legada **188 pass / 1 fail / 1 skip**; falha histórica `orquestrado.test.mjs:428` (D16) |
| `npx eslint apps` | 0 | ok |
| `npm run lint` (raiz) | 1 | 58 erros; condição F4, arquivos em `reports/` |
| hashes canônicos | 0 diffs | 53 arquivos; FILA `f21bbf87…`, atual.json `660dd059…`, esteira.config `d7d83a82…` |
| `git diff --check` | 0 | ok |

D16/428: nesta reexecução a suíte vigente falhou no caso histórico (`PARAR` ≠ `FIM_BLOCO`). A amostra verde anterior desta atividade não declara resolução. Permanece gate da F4.

`npm ci` do worktree do pacote não foi repetido sobre `scripts/esteira-v3/node_modules` para não derrubar o addon em uso. A evidência de instalação limpa é o diretório descartável acima.

## Índice redigido dos logs

| Arquivo | Exit / nota |
|---|---|
| `typecheck.log` / `.exit.txt` | 0 |
| `lint.log` / `.exit.txt` | 0 |
| `test.log` / `.exit.txt` | 0; 110/110 |
| `dry-run.log` / `.exit.txt` | 0 |
| `ci-limpo-npm-ci.log` / `.exit.txt` | 0; `added 184 packages`; 9 vulns (2 low + 7 moderate), 0 high/critical |
| `prebuild-install.log` / `.exit.txt` | 0 |
| `esteira-validar.log` / `.exit.txt` | 0 |
| `esteira-testar.log` / `.exit.txt` | 1; 192/192 e 188/1/1 (D16/428) |
| `eslint-apps.log` / `.exit.txt` | 0 |
| `lint-raiz.log` / `.exit.txt` | 1; 58 erros |
| `hashes-canonicos-pos-f3-ajuste.txt` | 53 linhas; 0 diffs vs inventário prévio da atividade |

## Diff da sessão (não commitado)

`scripts/esteira-v3/src/cli/persistente.ts`  
`scripts/esteira-v3/src/grafo/{nos-comunicacao,persistente}.ts`  
`scripts/esteira-v3/src/persistencia/{banco,caminhos,estado-duravel,hitl,lock,tamanho}.ts`  
`scripts/esteira-v3/test/persistencia.test.ts`  
`scripts/esteira-v3/test/workers/f3-execucao.ts`  
`scripts/esteira-v3/test/f3-ajuste.test.ts` (novo)  
`docs/esteira/evolucao-est-v3/F3-AJUSTE.md`

## Pareceres da governança

Os subagentes abaixo são avaliações locais. Não substituem testes da sessão principal nem homologação humana. Conferência independente só vale se o agente puder executar comandos; modo Ask sem shell = **BLOCKED**, nunca PASS.

A sessão principal executou typecheck/lint/test/dry-run com exit 0 e **110/110** após a última alteração de código.

### 1ª conferência (após implementação inicial)

- revisor-especificacao: **AJUSTE** ([61839561-ef5b-4962-890b-11b9a39dd3ce](61839561-ef5b-4962-890b-11b9a39dd3ce))
- revisor-padroes: **AJUSTE** ([9f1d02b2-2fda-41ed-9ad8-8277ea6bb731](9f1d02b2-2fda-41ed-9ad8-8277ea6bb731))
- verificador: **BLOCKED** por modo Ask ([8ae3a85d-7881-4a0e-95f5-353833c2f1c1](8ae3a85d-7881-4a0e-95f5-353833c2f1c1))
- auditor-produto: **BLOCKED** por modo Ask ([75958891-540d-48f3-8d32-bb619066be1b](75958891-540d-48f3-8d32-bb619066be1b))
- arquitetura-produto: **AJUSTE** ([d91d80b2-2702-4a85-bf31-872bb503d254](d91d80b2-2702-4a85-bf31-872bb503d254))
- inclusao-seguranca: **AJUSTE** ([5bb49e7f-e64d-4e87-bd36-6a803f7a7229](5bb49e7f-e64d-4e87-bd36-6a803f7a7229))

### 2ª conferência (após a 2ª correção; Ask, sem reexecução)

- revisor-especificacao: **AJUSTE** ([05a5be3c-b78c-4eed-b140-1fb81b154a02](05a5be3c-b78c-4eed-b140-1fb81b154a02)) — causas sem invariante; journal/meta pouco cruzados; `referenciaIncidente` default; limpeza concorrente ausente; `validarParada` aberto. Execução independente BLOCKED.
- revisor-padroes: **BLOCKED** ([2c18e014-afd3-4935-a82d-c7cb107de99d](2c18e014-afd3-4935-a82d-c7cb107de99d)) — leitura estática apontou TOCTOU `rmSync` em `lock.op`, guarda e lock.
- verificador: **BLOCKED** ([82a2c7a4-6300-4963-aaf8-d6eea0eea036](82a2c7a4-6300-4963-aaf8-d6eea0eea036))
- auditor-produto: **BLOCKED** ([4dc8d222-deef-46ae-8571-d3b8ef7b810c](4dc8d222-deef-46ae-8571-d3b8ef7b810c))
- arquitetura-produto: **AJUSTE** L2 ([63d3466d-500b-4fc8-b2ac-ec77e315f859](63d3466d-500b-4fc8-b2ac-ec77e315f859)) — POS/VERIFICACAO/PREFLIGHT podiam repetir efeito após persistência pré-checkpoint.
- inclusao-seguranca: **PASS focal** ([1149c510-e2d8-46a8-b771-125723fcb2f8](1149c510-e2d8-46a8-b771-125723fcb2f8)); residual L1 de CLI D13 sem teste.

Nenhuma L3 nova nessas passagens.

### 3ª conferência (após a 3ª correção; Ask, sem reexecução)

- revisor-especificacao: **AJUSTE** ([revisor-especificacao](92f41d29-c3b0-4225-980c-ae80a923b569)) — limpeza não cruza checkpoint; teste de corrida sem escritor na mesma barreira. Execução independente BLOCKED.
- revisor-padroes: **BLOCKED** ([revisor-padroes](819b8d4c-f4a2-4e76-9e64-c33428fb0eed)) — `rename` + token presente na leitura; janela rename/restore residual.
- verificador: **BLOCKED** ([verificador](45e5b7f6-2cf3-4106-81e7-cd58c8dc7e02)) — shell recusado; leu logs autores 110/110, sem reexecutar.
- auditor-produto: **BLOCKED** ([auditor-produto](e23db19d-3e73-4b44-be40-5d6cac7c480a)) — apontou limpeza de HITL com meta `TERMINADA` forjada; orçamento de 3 correções esgotado.
- arquitetura-produto: **AJUSTE** L2 ([arquitetura-produto](4cae9c26-aaf2-4f4e-9415-f929b4f3f981)) — janela POS/VERIFICACAO/PREFLIGHT com passo `CONFIRMADO` fechada no código; residuais: HITL emitido no POS deixa `RESERVADO`; `CONFIRMADO` e persistência do estado em transações separadas.
- inclusao-seguranca: **BLOCKED** na verificação independente ([inclusao-seguranca](e15336a2-c14a-454d-8437-bd64b5d31b10)); leitura estática: residual D13 do CLI endereçado no fonte. Sem L3 nova.

Nenhum desses pareceres vale como PASS independente.

### Residuais verificados pela sessão principal (após a 3ª conferência)

Reprodução local, fora da suíte versionada, confirmou dois casos materiais. O orçamento de 3 correções por causa raiz está esgotado; **não** houve 4ª correção automática.

1. **HITL no POS.** Cenário DEV `QUESTAO_L3` persistente, crash `hitl-emissao-antes-checkpoint`: passo `POS::…` fica `RESERVADO`, HITL/nonce já gravados, meta `ATIVA`. Retomada devolve `EFEITO_INDETERMINADO`, sem reabrir a pergunta. Sem crash, o mesmo cenário chega a `AGUARDANDO_HUMANO`. Os testes HITL da suíte usam dúvida L3 em CLASSIFICAR, fora dessa reserva.
2. **Limpeza com meta forjada.** Execução L3 em `AGUARDANDO_HUMANO`; meta adulterada para `TERMINADA` com `terminoEm` antigo; após a retenção, `limparExecucaoElegivel` devolveu `{ ok: true }` e apagou o diretório. A retomada no mesmo tipo de adulteração para em `ESTADO_CORRUPTO`; a limpeza não faz esse cruzamento.

Esses dois pontos sobem ao Presidente: aceitar com risco registrado, autorizar correção excepcional além do teto, ou recusar a F3.

## Limitações e ressalvas

1. Herdadas da F4: C5 PARCIAL, C6/C8 BLOCKED, D16/428, lint raiz, dívida POSIX/Windows.
2. Sem agentes reais, dados reais, merge, deploy ou publicação.
3. `falhaInjetada` e `process.exit(9)` só em teste; o CLI não os expõe.
4. Homologação humana da F3 permanece obrigatória e não foi feita.
5. Sem decisão L3 nova nesta atividade.
6. Verificação independente local nas três conferências ficou em modo Ask sem shell: **BLOCKED**, nunca PASS.
7. Residuais materiais após o teto de correções: HITL no POS após crash de emissão; limpeza sem cruzar checkpoint/HITL.

## Encaminhamento ao Presidente

Ajuste experimental F3-AJUSTE registrado. F3 continua não homologada. Não iniciar F4. Sem sincronizar develop. Sem publicação automática.

Pedido de decisão (impasse após 3 correções + homologação humana obrigatória):

1. Conferência independente com shell ainda BLOCKED nas sessões de subagente; a sessão principal reexecutou typecheck/lint/test/dry-run (**110/110**).
2. Residuais materiais verificados: retomada HITL no caminho DEV→POS→HITL após crash de emissão; limpeza elegível com meta `TERMINADA` forjada enquanto HITL pendente.
3. Homologar ou recusar a F3; se autorizar correção excepcional, o escopo continua só o pacote experimental.

Condições herdadas da F4 permanecem.
