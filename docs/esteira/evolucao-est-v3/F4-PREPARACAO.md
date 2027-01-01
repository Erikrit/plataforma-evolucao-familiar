# EST-V3 — Relatório F4-PREPARACAO

**Data:** 2026-12-20. **Branch:** `experimento/est-v3-langgraph`. **HEAD de entrada:** `783ead8007764d85da63f1344ed6c939270819ec` (igual a `origin/experimento/est-v3-langgraph` nesta máquina; worktree limpa na entrada). **Base de controles:** `283aafda90dc0430c5d14515ee2eec85345d6654`. **Autoridade:** `F3-HOMOLOGACAO.md` (EST-F3-D04 A) e governança técnica de `F2-HOMOLOGACAO.md`. **F4 real:** não iniciada. **develop / PILOTO-01 / fila / estado / controles canônicos:** esta atividade não os alterou. **Commit/push:** não realizados.

Este relatório consolida diagnóstico, correções L1 no pacote experimental, propostas materiais e pareceres. Não declara PASS global nem homologação humana. A integração real F4 permanece bloqueada.

## Ambiente

Windows 11 (10.0.26300), Node v24.24.0, npm 11.21.3, Docker 29.10.1. Claude Code 2.1.353 conferido só com `--version`. CLI `agent` ausente. Evidências locais ignoradas pelo Git em `reports/f0-baseline/f4-preparacao/`. Sondas e cópias Linux foram relocadas para `.esteira-local/f4-preparacao-sondas/` depois de o lint raiz subir a 528 erros; logs permanecem em `reports/`. Addon `better_sqlite3.node`: 1 919 488 bytes, SHA-256 `e75b8c024a85179d8e0e51203a8b8867916e9a51327ce3953db5f8483cc9a91e`.

## Preflight

| Checagem | Resultado |
|---|---|
| Branch / HEAD / origin experimental | `experimento/est-v3-langgraph` / `783ead8` / iguais |
| Ancestral `283aafd` | sim |
| Worktree na entrada | limpa |
| Hashes canônicos 53 arquivos | 0 diffs vs inventário pré-F4; FILA `f21bbf87…`, `atual.json` `660dd059…`, `esteira.config.json` `d7d83a82…` |
| Pacote na entrada | typecheck/lint/dry-run exit 0; **119/119**; FIM/falso |
| `.npmrc` do pacote | `ignore-scripts=true`; `engine-strict=true` |
| Demanda ativa | PILOTO-01 intacta; `/implementar` manual intacto |

## Correções L1 no pacote experimental

Causa nova desta atividade: o CLI persistente importava o runtime antes de sanear telemetria; o dry-run saneava só no `main`, depois dos imports.

1. `ambienteSemTelemetria` copia o ambiente do pai sem `LANGSMITH_`/`LANGCHAIN_`/`LANGGRAPH_`.
2. `preload-sanear.ts` remove essas variáveis no processo **antes** dos imports seguintes.
3. Scripts `dry-run` e `persistente` passam a `--import tsx --import ./src/ambiente/preload-sanear.ts`.
4. `persistente.ts` também sanea no `main`; `grafo.ts` e `comunicacao.ts` saneiam na entrada da execução.
5. Testes novos em `test/f4-preparacao.test.ts`; a suíte de isolamento deixa de afirmar que a negação `--permission` não foi demonstrada.

Nenhuma correção em `scripts/esteira/**`, hooks, `eslint.config.mjs`, `esteira.config.json`, fila ou estado. D03/F3 não reabertos. Sem executor real.

Limite L1: `npm test` do pacote não usa o preload; o saneamento “antes do import” vale para os scripts npm oficiais. `npm test` continua a exercitar `sanearAmbienteTelemetria` nos testes de telemetria.

## C5 — telemetria e rede

**Status: PARCIAL.**

- Preload observou `LANGSMITH_TRACING` e `LANGSMITH_API_KEY` fictícios herdados **antes** dos imports do CLI (`c5-dry-run-preload.err`).
- Dry-run com tracing herdado, após L1: exit 0, FIM/falso, sem vazar `fake-not-real`.
- Espiões no processo bloqueiam fetch/http/https/net/dns externos; localhost é controle positivo. Espião ≠ isolamento de SO.
- Docker `--network none`: `example.com` e destino LangSmith falharam com `EAI_AGAIN`; dry-run hermético FIM/falso. Sem credencial real.
- `node --permission` no Node 24.24.0 **não** isola rede (`fetch https://example.com` → 200).
- `langsmith` permanece transitivo no lock (`>=0.11.0 <1.0.0`).
- Runtime mock no host Windows, sem Docker e sem espiões, ainda tem rede.

Destinos, só estudo, sem uso nesta atividade:

| Classe | Destino | Tratamento proposto |
|---|---|---|
| Telemetria proibida | `LANGSMITH_*` / `LANGCHAIN_*` / `LANGGRAPH_*`; `api.smith.langchain.com` e endpoints regionais (`eu.api.smith.langchain.com` etc.) | continuar removidos; zero tráfego no runtime mock |
| Aquisição | registry npm / GitHub do prebuild | separado do runtime; `ignore-scripts=true` |
| Provedor futuro Claude | API Anthropic / autenticação local do CLI | rede necessária do provedor, distinta de telemetria; ainda não autorizada |
| Provedor futuro Cursor | API/CLI Cursor | depois do Claude; CLI `agent` ausente nesta máquina |

C5 só poderia subir a PASS de mock se o runtime autorizado rodasse offline de SO **e** o saneamento antes do import fosse o único caminho de execução. Isso ainda não é o CLI padrão no host.

## C6 — fronteira de execução

**Status: BLOCKED** para integração real. Diagnóstico avançou em relação à F1.

Sondas com fixtures descartáveis e segredo fictício:

| Superfície | Sem `--permission` | Com `--permission` (Node 24.24.0) |
|---|---|---|
| Leitura permitida | ok | ok |
| Leitura fora da raiz | ok (leu) | `ERR_ACCESS_DENIED` |
| Escrita fora da raiz | ok (escreveu) | `ERR_ACCESS_DENIED` |
| Segredo fictício | ok (leu) | `ERR_ACCESS_DENIED` |
| Subprocesso | ok | `ERR_ACCESS_DENIED` |
| Git | — | `ERR_ACCESS_DENIED` |
| Rede | 200 | 200 (não isolada) |

`--permission` não é isolamento de SO nem da sessão futura: a sessão Claude/Cursor **é** subprocesso, e `--permission` recusa subprocesso. Reusar `sessoes.mjs` (`claude -p`, `--permission-mode acceptEdits`, `--allowedTools`, `ambienteSessao`) é barreira de configuração, não sandbox. `ambienteSessao` filtra `TOKEN|SECRET|…`, mas não remove `LANGSMITH_*`.

Windows, fixture de árvore: timeout e raiz morta encerraram descendentes (0 vivos, ~5,4 s). Isso não autoriza sessão real.

Alternativas simples já existentes: Docker `--network none` isola rede do mock; `node --permission` restringe FS/subprocesso/git do processo Node; nenhum dos dois sozinho cobre sessão real. Linux nativo, VPS e serviço pago não foram exigidos nem usados.

## C8 / D16 / dívida POSIX-Windows / lint raiz

**C8: BLOCKED. D16: BLOCKED. Lint raiz: FAIL como gate (58 erros), causa confirmada.**

D16, comando isolado: `node --test --test-name-pattern "retomada automática — TIMEOUT pelo prazo da config" scripts/esteira/orquestrado.test.mjs`. Prazo DEV da fixture: 2 000 ms. `QG1_MS` não é emitido por esse comando. CPU por `LoadPercentage` devolveu 0 nas duas amostras (medição indisponível).

| Amostra | 428 isolado | Durações | Nota |
|---|---|---|---|
| ANTES | **5/5 PASS** | 5 403–5 795 ms | meta isolada desta amostra |
| DEPOIS | **4/5** | 6 651–7 261 ms | run-3: `PARAR` ≠ `FIM_BLOCO`; falha preservada em `428-depois/run-3.log` |

Não se repetiu até PASS. Durações posteriores maiores e carga não medida: aumento inexplicado. Classificação: intermitente / inconclusivo. A bateria integral desta sessão passou (**189/0/1**, skip = `verificar-tela` sem Chromium; 428 passou nessa passagem, 6 013 ms). Amostra verde integral **não** resolve D16. Baseline histórica 188/1/1 permanece.

POSIX, 32 testes `executar-bloco` + `arvore-processos` em Docker Linux:

| Ambiente | Pass/fail | Falhas |
|---|---|---|
| Windows host | 32/32 | nenhuma nesta amostra |
| Docker sem `--init` | 26/6 | raiz morta; `vivos`; timeout de árvore; neto vivo; retomada única; Ctrl+C |
| Docker com `--init` | 29/3 | timeout de árvore; retomada única; Ctrl+C |

Com `--init` o resultado coincide com a F0. Sem `--init` reaparecem as duas falhas unitárias de PID fictício. Docker ≠ Linux nativo; Linux nativo não testado. Correção exigiria `scripts/esteira/**` e testes canônicos: **não editados**.

Lint raiz: `eslint.config.mjs` já ignora `scripts/**` e **não** ignora `reports/**`. Antes: 58 erros, 9 arquivos, todos em `reports/f0-baseline/{diag,f3-persistencia/spike-sqlite,spike-langgraph}`. Depois dos artefatos F4 em `reports/`: 528 erros. Após relocar sondas/cópias para `.esteira-local/`: de novo 58. Evidências `.log` preservadas.

## Retenção e engenharia de contexto

**Proposta mínima de produção. Não ativada.**

Persistir só: `execucaoId`/`threadId`, ticket slug, status, `terminoEm`, referências booleanas de aceite/incidente, journal de passos, IDs de sessão/solicitação/correlação, hashes de evidência, versão de estado. Teto operacional já existente: 32 MiB por execução.

Excluir de prompts, checkpoints e logs: segredos, tokens, dados pessoais, dados de saúde/criança, prompts integrais de sessão real, texto de ticket além do necessário. O runtime F3 ainda pode persistir `ticketTexto` de fixture; produção exige redação e recorte.

Prazo proposto para produção, a decidir pelo Presidente: conservar metadados de execução encerrada pelo prazo da evidência de aceite/incidente; expurgar checkpoint/journal elegível só após término confirmado, sem apagar ATIVA, `AGUARDANDO_HUMANO`, `INDETERMINADA` ou evidência referenciada. A política fictícia F3 (7 dias) permanece só no experimento.

Acesso: diretório local dedicado, fora do Git, operador autorizado; reconciliação obrigatória antes de repetir efeito; tombstone impede replay. Limpeza explícita, nunca automática sobre estado incerto.

Contexto: por papel, só referências Git + estado canônico + evidência mínima (CONTRATO v1). Autoridade, orçamento e fingerprint ficam no controlador. Entrada de ticket/CT/modelo é dado não confiável; detecção textual ≠ sandbox. Saída estruturada pelo envelope fechado; recusar PASS/COMPLETED como avanço. Cancelamento: timeout da sessão + encerramento da árvore + parada fechada. Custos: teto de sessão/bloco já canônico; `--max-turns` / `--max-budget-usd` do Claude Code existem na documentação oficial, mas o adaptador vigente não os usa.

Reaproveitamento: `sessoes.mjs` já abre sessão Claude nova, argumentos fixos, sem shell, resultado lido do estado/QG. Claude primeiro. Cursor depois, com adaptador próprio; sem Codex e sem fallback automático. Nenhuma chamada real nesta atividade.

### Documentação oficial consultada em 2026-12-20

| Fonte | URL | Data da consulta | Compatibilidade observada |
|---|---|---|---|
| LangGraph JS persistence | https://docs.langchain.com/oss/javascript/langgraph/persistence | 2026-12-20 | SqliteSaver = armazenamento local de desenvolvimento; MemorySaver não persiste restart; checkpoints crescem sem poda |
| LangGraph JS checkpointers | https://docs.langchain.com/oss/javascript/langgraph/checkpointers | 2026-12-20 | `thread_id` obrigatório; SQLite 1.1.1 já pinado na F3 |
| LangGraph observability | https://docs.langchain.com/oss/javascript/langgraph/observability | 2026-12-20 | tracing por `LANGSMITH_TRACING` + `LANGSMITH_API_KEY`; alinhado ao saneamento `LANGSMITH_` |
| Claude Code headless | https://code.claude.com/docs/en/headless | 2026-12-20 | `-p`, `--output-format json`, `--json-schema`, `--allowedTools`, `--permission-prompts none` (este último exige ≥ 2.1.259; instalado 2.1.353) |
| Claude Code CLI | https://code.claude.com/docs/en/cli-reference | 2026-12-20 | `--session-id`, `--resume`, `--max-turns`, `--max-budget-usd` |
| Cursor CLI | https://cursor.com/docs/cli/headless e https://cursor.com/docs/cli/reference/permissions | 2026-12-20 | fetch direto redirecionou para documentação não-Cursor; snippets de busca descrevem `-p`/`--print`, `--sandbox`, tokens `Shell`/`Read`/`Write`. **Leitura oficial Cursor inconclusiva.** Não basear adaptador nisso até leitura confiável |

## Evidência de saída

| Comando | Exit | Resultado |
|---|---|---|
| `npm --prefix scripts/esteira-v3 run typecheck` | 0 | ok |
| `npm --prefix scripts/esteira-v3 run lint` | 0 | ok |
| `npm --prefix scripts/esteira-v3 test` (cwd do pacote) | 0 | **123/123** |
| `npm --prefix scripts/esteira-v3 run dry-run` | 0 | FIM, executor `falso` |
| `npm ci --ignore-scripts` em cópia descartável | 0 | 184 pacotes; addon **ausente** |
| `prebuild-install` exclusivo em `better-sqlite3` | 0 | addon 1 919 488 bytes, SHA-256 `e75b8c02…` |
| typecheck/lint da cópia limpa | 0 / 0 | ok |
| `npm test` da cópia isolada sem `scripts/esteira` irmão | interrompido | falhas de ponte; `telemetria.test.ts` ficou preso no servidor HTTP; processo encerrado |
| `npm test` da cópia com ponte, sem `schema/` | 1 | 122/123; ENOENT `schema/envelope.v1.json` |
| `npm test` da cópia completa (pacote + 4 módulos canônicos + schema) | 0 | **123/123** |
| `npm run esteira:validar` | 0 | 20 skills |
| `npm run esteira:testar` | 0 | hooks 192/192; **189 pass / 0 fail / 1 skip** |
| `npm run lint` raiz | 1 | 58 erros em `reports/` após relocação |
| hashes canônicos pré vs pós | 0 diffs | 53 arquivos |
| `git diff --check` | 0 | ok |
| `npm audit` do pacote | 1 | 9 (2 low + 7 moderate), 0 high/critical; `npm audit --omit=dev` 0 |
| D16 428 isolado DEPOIS | — | **4/5**; não repetido |

Diff da sessão, ainda sem commit: `scripts/esteira-v3/{package.json,src/ambiente/sanear.ts,src/ambiente/preload-sanear.ts,src/cli/persistente.ts,src/grafo/comunicacao.ts,src/grafo/grafo.ts,src/index.ts,test/isolamento.test.ts,test/f4-preparacao.test.ts}` e este relatório.

Índice SHA-256 compacto: `reports/f0-baseline/f4-preparacao/INDICE-SHA256.txt`.

## Matriz individual

| Condição | Status | Motivo |
|---|---|---|
| Preflight / hashes / escopo | PASS | branch, base, 53 hashes, diff só pacote + este doc |
| Pacote experimental | PASS focal | 123/123, typecheck/lint/dry-run 0, ci+prebuild conforme política |
| C5 telemetria/rede | PARCIAL | saneamento e hermético Docker avançam; host padrão e espiões ≠ isolamento |
| C6 fronteira OS/sessão | BLOCKED | `--permission` ≠ sandbox de sessão; rede aberta; sessão real não exercida |
| C8 POSIX/Windows | BLOCKED | Windows 32/32 nesta amostra; Docker ainda falha; Linux nativo ausente |
| D16 / 428 | BLOCKED | ANTES 5/5; DEPOIS 4/5; carga/QG1_MS inconclusivos |
| Lint raiz | FAIL de gate | 58 erros em `reports/`; correção canônica não autorizada |
| Retenção produção | BLOCKED | só proposta; política F3 fictícia preservada |
| Engenharia de contexto / adaptador | BLOCKED | inventário feito; Cursor docs inconclusivas; CLI real não chamado |
| Integração real F4 | BLOCKED | condições impeditivas vigentes |

## Pareceres

Governança F2: só papéis técnicos. Convocados `arquitetura-produto`, `inclusao-seguranca` e `verificador`. Sem áreas de produto.

**Arquitetura-produto** ([parecer](125aa7a0-f442-44f9-8d4b-c42abf07958f)): AJUSTE / BLOCKED para integração real. C5 PARCIAL; C6/C8/D16/lint/retenção/prontidão F4 real BLOCKED. Não reexecutou testes; leu código e logs. Apontou: preload ainda é o único “antes do import” no CLI; `npm test` e spies de persistente não usam o preload; lista de destinos ainda não estava versionada neste recorte no momento do parecer; D16 4/5; Docker ≠ Linux nativo.

**Inclusão/segurança** ([parecer](391b689a-5467-4789-af91-e9b37645c152)): não aprova integração real. C5 PARCIAL; C6, retenção produtiva e contexto de sessão real BLOCKED. Risco material se a fronteira for tratada como resolvida. Exige revisão humana de segurança da informação antes de sessão real. Parecer de IA não substitui essa revisão. Também não reexecutou testes.

**Verificador independente** ([parecer](a63218e6-8364-400f-b97d-8733eab9c7a5)): **BLOCKED**. Shell e Git negados no modo Ask; não reexecutou typecheck/lint/test/dry-run. Leu logs locais: D16 DEPOIS 4/5, lint 58, hashes 53 linhas iguais no inventário. Indisponibilidade ≠ PASS. Pediu repetição em ambiente autorizado. Esta sessão principal não converte esse BLOCKED em PASS.

Os três pareceres convergem: F4 real permanece bloqueada.

## Decisões L1/L2 desta atividade

- Saneamento por preload nos scripts npm do pacote; testes focais de herança e `--permission`.
- Relocar sondas/cópias de `reports/` para `.esteira-local/` para restaurar o baseline de lint 58, sem editar `eslint.config.mjs`.
- Não corrigir D16, POSIX, lint raiz nem retenção produtiva nesta faixa.

## Encaminhamento L3 ao Presidente

Não reabrir D03, F3, D10 ou D11 sem conflito material. Encaminhar só o que impede F4 real ou exige alterar critério/canônico:

1. **Encerrar F4-PREPARACAO sem autorizar F4 real**, enquanto C5 PARCIAL e C6/C8/D16/lint/retenção permanecerem. Recomendação: **A — manter F4 real bloqueada**.
2. **D10 / C6:** escolher mecanismo de isolamento da sessão futura no SO alvo, distinto de espiões, `--permission` e Docker `--network none`. Recomendação: **não antecipar risco**; isolamento antes da primeira sessão real.
3. **C5:** aceitar ou recusar a prova hermética Docker + preload como suficiente para o mock, e aprovar a lista mínima de destinos (telemetria Lang* continua proibida; rede de provedor é outra classe).
4. **Lint raiz:** autorizar pacote separado para ignorar `reports/**` ou equivalente, com paridade e testes, **antes** de editar `eslint.config.mjs`.
5. **Dívida POSIX/D16:** autorizar correção em `scripts/esteira/**` na branch experimental; backport/develop é decisão posterior. Não relaxar prazo nem teste 428.
6. **Retenção produtiva (D11 / F3-D02):** aprovar a proposta desta seção **antes** de agente real.
7. **Adaptador:** Claude primeiro, Cursor depois, sem Codex/fallback; completar leitura oficial Cursor; revisão humana de segurança antes da primeira sessão real.

## Conclusão de prontidão

F4-PREPARACAO produziu diagnóstico, correção L1 de saneamento no pacote, evidência de saída e propostas. **A integração real F4 não está pronta e não foi iniciada.** PILOTO-01 e o `/implementar` manual seguem intactos. Próximo passo: decisão presidencial sobre os itens L3 acima; publicação documental só por autoridade já autorizada.
