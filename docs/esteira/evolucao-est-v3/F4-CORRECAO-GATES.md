# EST-V3 — Relatório F4-CORRECAO-GATES

**Data:** 2026-12-20. **Branch:** `experimento/est-v3-langgraph`. **HEAD de entrada:** `c8120dcbf3be081cc64c34fe874602460181257f` (igual a `origin/experimento/est-v3-langgraph`; worktree limpa na entrada). **Base de controles:** `283aafda90dc0430c5d14515ee2eec85345d6654`. **Autoridade:** `F4-DECISOES.md` (EST-F4-D01 A, EST-F4-D02 A, EST-F4-D03 A) e `F4-PARECER-GOVERNANCA.md`. **F4 real:** BLOCKED. **develop / PILOTO-01 / fila / estado:** esta atividade não os alterou. **Commit/push:** não realizados.

Este relatório consolida a correção dos gates na faixa autorizada. Não declara homologação F4, certificado de segurança nem autorização da primeira sessão real.

## Ambiente

Windows 11 (10.0.26300), Node v24.24.0, npm 11.21.3, Docker 29.10.1, imagem `node:24` = `sha256:2eff7bfe375e165896a9398f15ec98647a1882909c9fb31fca16dd3e1dfe3624` (Node interno v24.24.0). WSL só `docker-desktop`; Linux nativo indisponível. Evidências locais ignoradas pelo Git em `reports/f0-baseline/f4-correcao-gates/`. Addon Windows `better_sqlite3.node`: 1 919 488 bytes, SHA-256 `e75b8c024a85179d8e0e51203a8b8867916e9a51327ce3953db5f8483cc9a91e`. Addon Linux: 2 122 448 bytes, SHA-256 `45cb92a176fb758533db6d9a343acdfc73e4de27ac4c20a0cb2a6fb5be3e84f2`.

## Preflight

| Checagem | Resultado |
|---|---|
| Branch / HEAD / origin experimental | iguais em `c8120dc` |
| Ancestral `283aafd` | sim |
| Worktree na entrada | limpa |
| Hashes canônicos 53 na entrada | iguais ao inventário F3; FILA `f21bbf87…`, `atual.json` `660dd059…`, `esteira.config.json` `d7d83a82…`, `eslint.config.mjs` `455acd97…` |
| Demanda ativa | PILOTO-01 intacta; `/implementar` manual intacto |
| D03/F3 | não reaberto |

## Conselho técnico

Sessão principal atuou como Diretoria. Convocados só os papéis necessários.

- **arquitetura-produto** (somente leitura; [07e95181](07e95181-1adc-4e41-97d5-d4717b6ea7d7)): correção POSIX, zumbi, grupo+PID, fixture `detached`, PIDs fictícios altos e relocação de lint cabem em D01. Sem L3 se a faixa for respeitada. Não reexecutou testes.
- **inclusao-seguranca** (somente leitura; [15307ba0](15307ba0-4766-4b0c-91c2-24898a5ed339)): Docker mock pode ter PASS focal **depois** de prova executada; sessão real permanece BLOCKED. Snapshot de valores Lang* era desvio C5. `ticketTexto` de fixture sanitizada pode permanecer no mock. 256 MiB / 90 dias cabem em D03. Parecer de IA não substitui revisão humana.
- **verificador**: duas passagens **BLOCKED** por modo Ask sem shell ([1ª](109828f3-bf64-4c24-b329-bb59ca1958af), [2ª](f3114c61-16d9-4e78-87a0-6b828a64dd83)). Indisponibilidade ≠ PASS.
- **auditor-produto**: **BLOCKED** na reexecução ([6a63b4a3](6a63b4a3-e3f6-43d6-8cb0-a8cdb92be292)); leitura apontou bypass do launcher, segredo C6 `ENOENT` e quota só no início. Esses três pontos receberam correção L1 depois do parecer; o auditor não reabriu.

Nenhum L3 material novo. Revisão humana de segurança e autorização da primeira sessão real continuam pendentes, como já decidido.

## Decisões L1/L2 nesta faixa

1. POSIX: `ps` com `stat`; zumbi não é executor vivo; SIGKILL no grupo e nos PIDs fotografados; identidade conferida antes de matar PID conhecido; consulta falha continua `null`.
2. Fixture C8: `FILHO` `detached` fora do Windows; PIDs fictícios altos para não colidir no contentor sem `--init`. Sem `windowsHide` extra.
3. D16: instrumentar `QG1_MS`/motivo `PARAR` em `orquestrado.test.mjs`, prazo DEV 2 000 ms e assertivas intactos.
4. Lint: relocar `.mjs` gerados de `reports/f0-baseline/{diag,f3-persistencia/spike-sqlite,spike-langgraph}` para `.esteira-local/f4-correcao-gates-sondas/`. `eslint.config.mjs` não foi editado.
5. C5/C6: launcher único `launcher-hermetico.ts`; caminho interno só com `/.dockerenv` ou `/run/.containerenv`; persistente isolado grava em `/work`.
6. D03: 90 dias, 256 MiB, metadados redigidos, quota fail-closed no início e na retomada, sem apagar pendente nem evidência referenciada.

Teto de três correções por causa nova respeitado. Sem backport.

## Diff permitido

Canônico autorizado (D01), hashes alterados só nestes cinco:

| Arquivo | SHA-256 pós |
|---|---|
| `scripts/esteira/arvore-processos.mjs` | `ae847e0ce9b5db1f1d58e664f46f2dc62b8e3f3245b5b7ddc2bd6b9722f5ea08` |
| `scripts/esteira/arvore-processos.test.mjs` | `8c19fb07668bffcb45773b866a783db88922bc013960ae30d11509367b7879de` |
| `scripts/esteira/executar-bloco.mjs` | `122ff749dd28c2556c46dd7b02ec36aa05b942e100714ef241c3ac03d8f070da` |
| `scripts/esteira/executar-bloco.test.mjs` | `1e1ad118bec0feaed15b359fa8fba1e7a9778e731ab83cf76b24522dd97057e6` |
| `scripts/esteira/orquestrado.test.mjs` | `46356251d0c096a363eeeb338138e62ec68c5a6b880e5f87cb0d6680b53ab7df` |

Os outros 48 arquivos do inventário, inclusive FILA, `atual.json`, `esteira.config.json` e `eslint.config.mjs`, permanecem iguais. Pacote experimental: `scripts/esteira-v3/**` (launcher, saneamento, retenção, testes C5/C6/D03). Relatório este. Sem `apps/`, hooks, fila ou estado.

## Critério 1 — baseline, hashes, Node

**Status do implementador: PASS focal.** Verificação independente: **BLOCKED**.

Node 24.24.0 conferido. Base `283aafd` sem merge/sync com develop. Diff restrito à faixa.

## Critério 2 — C5

**Status do mock oficial: PASS focal do launcher hermético. C5 global de suíte/host: PARCIAL.**

- `npm run dry-run` e `npm run persistente` passam pelo launcher. Sem Docker: `ISOLAMENTO_INDISPONIVEL`, exit 1.
- `EST_V3_ISOLADO=1` no host **não** dispensa o contentor; o caminho interno exige `/.dockerenv`.
- Saneamento Lang* ignora caixa; snapshot guarda só nomes, valores `undefined`. Dry-run com `LANGSMITH_TRACING`/`LANGSMITH_API_KEY` fictícios: exit 0, FIM/falso, sem `fake-not-real`.
- Rede do mock: `--network none`; teste local em `127.0.0.1`, sem `example.com`.
- Dry-run hermético: FIM / executor `falso`. Persistente hermético: FIM, `conclusaoReal: false`.

Limites: `npm test` continua no host; `dry-run-interno` / `persistente-interno` existem para o contentor e testes; espiões e `--permission` não são isolamento de SO. Sem telemetria e sem rede de provedor.

## Critério 3 — C6

**Status do mock: PASS focal de fronteira Docker. Sessão real: BLOCKED.** Docker não é certificado.

Controlador no host; contentor `--init --network none --user 1000:1000 --read-only --cap-drop ALL --security-opt no-new-privileges`; pacote e `scripts/esteira` somente leitura; `/work` gravável; sem home do host, sem credencial real, sem socket Docker.

| Sonda | Resultado |
|---|---|
| uid / isolado | 1000 / `1` |
| leitura `/pkg/fixtures/envelope-ok.json` | ok |
| escrita `/work` | ok |
| escrita `/pkg` e `/etc` | `EROFS` |
| `/etc/hostname` | legível; arquivo do próprio contentor, não do host |
| socket Docker, `/host-home/.gitconfig`, `.env` do host, sentinela do host | `ENOENT` (existem no host, invisíveis no contentor) |
| segredo fictício em `/work` | ok (controle positivo no worktree dedicado) |
| rede `http://1.1.1.1/` | `NET_NEGADA` |
| rede com bridge (controle positivo) | HTTP 200 |
| `git --version` | `git version 2.39.5` (binário presente) |
| `git status` / `commit` / `git -C /esteira` | recusados: repositório do host não montado |
| subprocesso `node -e` | permitido dentro do contentor (capacidade mínima do mock) |
| cancelamento | `docker kill` → exit 137; contentor removido |
| timeout/`stop` | contentor parado e removido |
| fail-closed sem Docker | `ISOLAMENTO_INDISPONIVEL` |

Documentação oficial consultada em 2026-12-20: [Docker Engine security](https://docs.docker.com/engine/security/), [None network](https://docs.docker.com/engine/network/drivers/none/), [docker run](https://docs.docker.com/reference/cli/docker/container/run/), [LangSmith observability](https://docs.langchain.com/oss/javascript/langgraph/observability) (`LANGSMITH_TRACING` + `LANGSMITH_API_KEY`), [Claude Code CLI](https://code.claude.com/docs/en/cli-reference) (`auth login` / `api_key`; `--max-turns` / `--max-budget-usd`). Estudo ≠ chamada real. Claude primeiro; Cursor depois; CLI `agent` não usado. Revisão humana de segurança obrigatória antes de qualquer sessão real.

## Critério 4 — C8

**Status: PASS em Windows e Docker com/sem `--init`. Linux nativo: não testado (indisponível).**

| Ambiente | Antes | Depois |
|---|---|---|
| Windows | 32/32 | **33/33** |
| Docker sem `--init` | 26/32 | **33/33** |
| Docker com `--init` | 29/32 | **33/33** |

Causas anteriores: PID fictício baixo colidia sem `--init`; `FILHO` sem `detached`; zumbi contado como vivo. Consulta indisponível continua parando fechado. Docker ≠ Linux nativo.

## Critério 5 — D16 e lint raiz

**D16 desta amostra: 5/5 antes e 5/5 depois. Comparabilidade de `QG1_MS`/carga: PARCIAL. Lint raiz: PASS (exit 0).**

Comando isolado: `node --test --test-name-pattern "retomada automática — TIMEOUT pelo prazo da config" scripts/esteira/orquestrado.test.mjs`. Prazo DEV 2 000 ms preservado. Sem retry até verde. Sem `PARAR` nesta amostra.

| Amostra | ANTES | DEPOIS |
|---|---|---|
| 1 | exit 0; 5 689 ms | exit 0; 5 746 ms; QG1 794 ms; CPU 22,33→27,46% |
| 2 | exit 0; 6 214 ms | exit 0; 5 406 ms; QG1 882 ms; CPU 30,85→19,38% |
| 3 | exit 0; 5 879 ms | exit 0; 5 526 ms; QG1 943 ms; CPU 29,14→29,98% |
| 4 | exit 0; 5 862 ms | exit 0; 5 523 ms; QG1 883 ms; CPU 39,90→49,98% |
| 5 | exit 0; 5 507 ms | exit 0; 5 495 ms; QG1 881 ms; CPU 43,02→24,23% |

ANTES ocorreu antes da instrumentação: duração comparável, `QG1_MS` e carga ausentes. CPU ANTES por `LoadPercentage` já tinha falhado na F4-PREPARACAO. Durações DEPOIS não aumentaram. Histórico F4-PREPARACAO DEPOIS 4/5 permanece; 5/5 isolado não apaga a intermitência histórica.

Suíte canônica: hooks 192/192; **190 pass / 0 fail / 1 skip** (`verificar-tela` sem Chromium). 428 passou na bateria (5 469 ms). Lint raiz: 58 erros pré → exit 0 após relocação; cobertura de código-fonte preservada; `eslint.config.mjs` intacto.

## Critério 6 — retenção, D17, regressão, verificação

**Retenção D03: implementada e testada no mock. D17 do pacote: PASS com moderadas registradas. Verificação independente: BLOCKED.**

- Checkpoints/journal até 7 dias após término; metadados redigidos (`execucaoId`, `threadId`, ticket, status, `terminoEm`, versão, referências) até 90 dias; evidência de aceite/incidente preservada.
- 32 MiB/execução; 256 MiB global; fail-closed no início e na retomada; enchimento não é apagado; ATIVA / `AGUARDANDO_HUMANO` / `INDETERMINADA` / evidência referenciada continuam recusadas pelos testes F3.
- `chmod 0o700` best-effort; Windows pode ignorar o modo POSIX.
- `ticketTexto` de fixture ainda pode existir no checkpoint durante os 7 dias; metadados pós-expurgo não o carregam. Sem dado real.
- Pacote: typecheck/lint exit 0; **130/130**; dry-run FIM/falso.
- `npm run esteira:validar`: 20 skills.
- D17 pacote: 2 low + 7 moderate, 0 high/critical; `--omit=dev` 0; 184 assinaturas verificadas, 30 attestations. Licenças diretas: MIT, salvo TypeScript Apache-2.0. `langsmith` permanece transitivo no lock, sem uso no runtime mock.
- `npm audit` da raiz do produto: 5 high + 1 critical (`cross-spawn` e outros pré-existentes). Fora do lock experimental; esta atividade não alterou `package-lock.json` da raiz.

## Matriz PASS / FAIL / BLOCKED

| Condição | Implementador | Independente |
|---|---|---|
| 1 baseline/hashes/diff/Node | PASS | BLOCKED |
| 2 C5 launcher mock | PASS focal | BLOCKED |
| 2 C5 suíte/host | PARCIAL | BLOCKED |
| 3 C6 mock Docker | PASS focal | BLOCKED |
| 3 C6 sessão real | BLOCKED | BLOCKED |
| 4 C8 Windows/Docker | PASS | BLOCKED |
| 4 Linux nativo | não testado | BLOCKED |
| 5 D16 5/5 depois | PASS nesta amostra | BLOCKED |
| 5 D16 QG1/carga antes | PARCIAL | BLOCKED |
| 5 lint raiz | PASS | BLOCKED |
| 6 retenção mock | PASS focal | BLOCKED |
| 6 D17 pacote | PASS com ressalva moderate/low | BLOCKED |
| 6 regressão 20 skills / 192 hooks / suíte | PASS | BLOCKED |
| F4 real | BLOCKED | BLOCKED |

## Evidência de saída (implementador)

| Comando | Exit | Resultado |
|---|---|---|
| `npm --prefix scripts/esteira-v3 run typecheck` | 0 | ok |
| `npm --prefix scripts/esteira-v3 run lint` | 0 | ok |
| `npm --prefix scripts/esteira-v3 test` | 0 | **130/130** |
| `npm --prefix scripts/esteira-v3 run dry-run` | 0 | FIM / `falso` |
| `npm --prefix scripts/esteira-v3 run persistente -- --iniciar …` | 0 | FIM / mock |
| `npm run lint` | 0 | ok |
| `npm run esteira:validar` | 0 | 20 skills |
| `npm run esteira:testar` | 0 | hooks 192/192; 190/0/1 |
| D16 isolado DEPOIS ×5 | 0 | 5/5 `FIM_BLOCO` |
| C8 Windows / Docker ± init DEPOIS | 0 | 33/33 cada |

Índice SHA-256 local: `reports/f0-baseline/f4-correcao-gates/indice-evidencias.sha256`. Logs redigidos; sem segredo real.

## Bloqueios e próximo passo

1. Verificador e auditor independentes **BLOCKED** (Ask sem shell). Não converter em PASS.
2. Linux nativo não testado.
3. D16 ANTES sem `QG1_MS`/carga; intermitência histórica não encerrada só por 5/5.
4. C6/C5 de mock ≠ sessão real. Docker não certifica.
5. Revisão humana de segurança e autorização material específica antes da primeira sessão real.
6. F4 real permanece **BLOCKED**. Não iniciar integração de agentes reais, não sincronizar develop, não interferir no PILOTO-01.

Nenhuma decisão L3 nova é pedida nesta entrega. O Presidente avalia este relatório; publicação documental só pela autoridade já autorizada.
