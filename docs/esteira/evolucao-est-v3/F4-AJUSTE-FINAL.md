# EST-V3 — Relatório F4-AJUSTE-FINAL

**Data:** 2026-12-21. **Branch:** `experimento/est-v3-langgraph`. **HEAD:** `dae7836a7f8c8a3d6955bd52c077b2d692c59f58` (igual a `origin/experimento/est-v3-langgraph`). **Autoridade:** `F4-DECISAO-D04.md` (EST-F4-D04 A) e `F4-PARECER-AJUSTE-FOCAL.md`. **F4 real:** BLOCKED. **develop / PILOTO-01 / fila / estado:** intactos. **Commit/push:** não realizados.

Esta é a 3ª e última tentativa ordinária por causa C8, C5/C6 e D03 F4. O relatório não homologa F4, não certifica Docker e não autoriza sessão real. D03/F3 permanece esgotado.

## Ambiente

Windows 11 (10.0.26300), Node v24.24.0, Docker local, imagem `node@sha256:2eff7bfe375e165896a9398f15ec98647a1882909c9fb31fca16dd3e1dfe3624`. Linux nativo indisponível. Evidências locais ignoradas pelo Git em `reports/f0-baseline/f4-ajuste-final/`.

## Preflight

| Checagem | Resultado |
|---|---|
| Branch / HEAD / origin experimental | `dae7836` após `git fetch` |
| `FILA.md` / `atual.json` / `eslint.config.mjs` / `esteira.config.json` | `f21bbf87…` / `660dd059…` / `455acd97…` / `d7d83a82…` intactos |
| Demanda ativa | PILOTO-01 intacta; `/implementar` manual intacto |
| `F4-AJUSTE-FOCAL.md` | sujo só por CRLF; sem delta de conteúdo |

## Conselho técnico

Sessão principal atuou como Diretoria. Parecer de IA não substitui revisão humana de segurança.

- **arquitetura-produto**, entrada ([4a9b5267](4a9b5267-209f-4f05-806b-dd6cc99516e4)): AJUSTE no código pré-delta.
- **arquitetura-produto**, pós-correção L1 do mesmo ciclo: C8/C5/C6/D03 sem resíduo material L1 na leitura estática; **D16 BLOCKED** por carga POS `0` contra PRE medida. Sem L3 novo. Sem reexecução.
- **inclusao-seguranca**, entrada ([d54efaec](d54efaec-93d2-4808-9df2-74446861dc44)): AJUSTE; sessão real BLOCKED.
- **inclusao-seguranca**, pós-correção L1: **BLOCKED**. Avanço estático reconhecido; restam origem por substring, teto durante o `invoke`, recuperação de lock persistente após crash do launcher e ausência de reexecução neste papel. Sessão real BLOCKED.
- **verificador** ([6ddd2152](6ddd2152-8342-4afd-b675-fa6aa6d333b5)): **BLOCKED** nas duas passagens — shell recusado no modo Ask. Indisponibilidade ≠ PASS.
- **auditor-produto** ([d8423df1](d8423df1-ff08-4528-9347-ef63c7731c7c)): **BLOCKED** — git/testes/Docker recusados; D16 sem comparabilidade independente. Não atribuiu PASS.

## Contagem de tentativas

| Causa | 1 | 2 | 3 (esta) | Teto | Estado |
|---|---|---|---|---|---|
| C8 identidade/encerramento | F4-CORRECAO-GATES | F4-AJUSTE-FOCAL | F4-AJUSTE-FINAL | 3 | 3/3 |
| C5/C6 isolamento operacional | F4-CORRECAO-GATES | F4-AJUSTE-FOCAL | F4-AJUSTE-FINAL | 3 | 3/3 |
| D03 quota/locks F4 | F4-CORRECAO-GATES | F4-AJUSTE-FOCAL | F4-AJUSTE-FINAL | 3 | 3/3 |
| D03/F3 | esgotado | não reaberto | não reaberto | — | esgotado |
| D16 / D04 | meta anterior FAIL 2/5 | DEPOIS 5/5 sem meta | PRE 5/5 e POS isolado 5/5 | — | D04 não fecha comparabilidade |

## Decisões L1/L2 nesta faixa

1. C8: identidade `pid`+`inicio` em todas as raízes; ilegível/multi-raiz/reciclado → `null`; foto tardia só com a mesma identidade; recuperação sem identidade → `ARVORE_NAO_CONFIRMADA`.
2. C5/C6: `ro` em `/`, `/pkg`, `/pkg/node_modules`, `/esteira`; origem pelo campo root de `mountinfo`; `.dono-host.json` em `/pkg` somente leitura; contentor nomeado `pef-f4-hermetico`; residual removido só com o digest pinado.
3. D03 F4: reserva de outro host permanece; schema estrito; token; mesma ID viva → `LOCK_OCUPADO`; `exigirFolga` de 2 MiB antes de meta/journal/`invoke`. 7/90 e 32/256 preservados.
4. D16: prazo DEV 2 000 ms e assertivas intactos; `QG1_MS` separado de `PASSO_IMPLEMENTAR_MS`.

## Diff

Canônicos D01 alterados: `arvore-processos.mjs`, `arvore-processos.test.mjs`, `executar-bloco.mjs`. `executar-bloco.test.mjs` e `orquestrado.test.mjs` sem delta de conteúdo.

| Arquivo | SHA-256 |
|---|---|
| `scripts/esteira/arvore-processos.mjs` | `a29107bd07b6787adcf59f9015ba1f0307738c863610bfd248413c4b45d78a21` |
| `scripts/esteira/arvore-processos.test.mjs` | `3528149d2f29b789fd7b3167602e7d19461c9426a064d61e371a56370bfd63e9` |
| `scripts/esteira/executar-bloco.mjs` | `5e02941c3da32a6e63515ab59d2b6ba2ce27306310bbc5c28f2a469a628692d7` |
| `scripts/esteira-v3/src/ambiente/fronteira.ts` | `86bd4fed3d3e5823333f3c4ca219a6658977dfb5822b1063fd6a46137a16bfd5` |
| `scripts/esteira-v3/src/cli/launcher-hermetico.ts` | `50fb65456fb23b40766bf6eb5e5897626cf039cd0dc7039d8575e480f5c3a75f` |
| `scripts/esteira-v3/src/grafo/persistente.ts` | `6c4b78cd6fcc2b6822b03416e40ac8fba47b2f89ef31f1d982369f8d11b53be1` |
| `scripts/esteira-v3/src/persistencia/lock.ts` | `9390b2a6fe39d0e50be33083644ba2f42a28532931df7857bd37d685acd4014e` |
| `scripts/esteira-v3/src/persistencia/quota.ts` | `b79dbe49a551da0cfad054cb508ae47727c6bcdc38e0404b6f2c27cb50083ad9` |
| `scripts/esteira-v3/src/persistencia/tamanho.ts` | `c1d0aafafd848bb2dded1c2b3589df06368370f48c889615681546dd1b2794d5` |
| `scripts/esteira-v3/test/f4-ajuste-final.test.ts` | `5a8a0c9d58e37ef6ca9e0067d2f6f0b6f17b59f5f3be031f71aacd7a80e6123a` |

Pacote experimental: fronteira, launcher, persistência, testes. Relatório este. Sem `apps/`, hooks, fila, estado ou `eslint.config.mjs`.

## C8

**Implementador: PASS focal em Windows e Docker ±init. Linux nativo: não testado. Independente: BLOCKED.**

- Windows: **45/45**, exit 0.
- Docker com `--init`: **45/45**, exit 0.
- Docker sem `--init`: **45/45**, exit 0.
- Docker ≠ Linux nativo.

## C5/C6

**Mock oficial: PASS focal do launcher hermético. Sessão real: BLOCKED. Docker não é certificado. Independente: BLOCKED.**

- Dry-run oficial: exit 0, FIM / `falso`.
- Persistente oficial `exec-f4-final2`: exit 0, FIM, `conclusaoReal: false`. Replay de `exec-f4-final` → `EXECUCAO_JA_EXISTE`.
- CLI interno no host e `DOCKER_HOST` TCP: `ISOLAMENTO_INDISPONIVEL`.
- Teste oficial: sonda uid 1000; `/pkg` rw e bind fora do staging falham.
- Crash do launcher em modo sonda: contentor residual removido; sonda seguinte passa.

## D03 F4

**Implementador: PASS focal no mock e nos testes determinísticos. Independente: BLOCKED.**

- Reserva de outro host permanece e impede o teto.
- Mesma ID viva não é substituída nem liberada por token alheio.
- Schema recusa bytes, PID, duplicidade e campo extra.
- Barreira de reservas sobrepostas: só o dono original permanece.
- Folga insuficiente recusa antes de gravar estado novo.
- Lock de outro host não é órfão recuperável por PID local.
- Expurgo 7/90 não reaberto.

## D16 / D04

**Histórico 2/5 ANTES: FAIL da meta anterior, preservado em `reports/f0-baseline/f4-ajuste-focal/d16-antes-*.log`. Sem PASS retroativo. Independente: BLOCKED.**

Diagnóstico: o teste 428 estoura `TIMEOUT_SESSAO` quando o passo de retomada, com QG real, ultrapassa o prazo DEV 2 000 ms. Nas falhas históricas, `QG1_MS` chegou a 1860, 1333 e 3528. Prazo e assertivas não foram alterados.

| Bateria | Resultado | QG1_MS | Carga |
|---|---|---|---|
| PRE baseline `dae7836`, 5 amostras | **5/5** `FIM_BLOCO` | 880–939 | 17,8–59,8 |
| POS contaminado (paralelo à suíte) | **0/5** `TIMEOUT_SESSAO` | 1147–2480 | LoadPercentage 0 |
| POS isolado posterior | **5/5** `FIM_BLOCO` | 928–970 | LoadPercentage 0 |
| Suíte isolada posterior | 202/0/1 | — | — |

D04 exige carga comparável. PRE mediu carga utilizável; POS registrou `0` e `Get-Counter` de Processor Time falhou neste host. A bateria contaminada 0/5 permanece FAIL daquela amostra; a reexecução isolada 5/5 não apaga essa falha nem autoriza PASS. Sem retry até verde na bateria predefinida isolada desta entrega; a isolada foi a primeira após separar a suíte.

**D16: BLOCKED** por comparabilidade de carga e por verificação independente indisponível.

## Comandos do implementador

| Comando | Exit | Resultado |
|---|---|---|
| `npm --prefix scripts/esteira-v3 run typecheck` | 0 | ok |
| `npm --prefix scripts/esteira-v3 run lint` | 0 | ok |
| `npm --prefix scripts/esteira-v3 test` | 0 | **147/147** |
| `npm --prefix scripts/esteira-v3 run dry-run` | 0 | FIM / `falso` |
| `npm --prefix scripts/esteira-v3 run persistente -- --iniciar --execucao exec-f4-final2 …` | 0 | FIM / mock |
| `node --test` C8 Windows / Docker ±init | 0 | 45/45 cada |
| `npm run lint` | 0 | ok |
| `npm run esteira:validar` | 0 | 20 skills |
| `npm run esteira:testar` isolado | 0 | hooks 192/192; 202/0/1 |
| `npm audit --omit=dev --prefix scripts/esteira-v3` | 0 | 0 vulnerabilidades |
| D16 PRE ×5 | 0 | 5/5 |
| D16 POS contaminado ×5 | 1 | 0/5 |
| D16 POS isolado ×5 | 0 | 5/5 |

Índice local: hashes SHA-256 dos logs em `reports/f0-baseline/f4-ajuste-final/`. `d16-pos-contaminado.json` SHA-256 `ead10d2c85a14bd0e3528417a8f7682bc10fc0f014f757dab980f12b76b7d3a3`.

## Matriz

| Condição | Implementador | Independente |
|---|---|---|
| C8 Windows/Docker ±init | PASS focal 45/45 | BLOCKED |
| Linux nativo | não testado | BLOCKED |
| C5/C6 mock Docker | PASS focal | BLOCKED |
| C5/C6 sessão real | BLOCKED | BLOCKED |
| D03 F4 mock | PASS focal | BLOCKED |
| D16 histórico 2/5 | FAIL preservado | BLOCKED |
| D16 PRE 5/5 | PASS nesta amostra | BLOCKED |
| D16 POS isolado 5/5 | PASS nesta amostra | BLOCKED |
| D16 D04 comparabilidade | **BLOCKED** | BLOCKED |
| suíte isolada | PASS 202/0/1 | BLOCKED |
| verificação independente | BLOCKED | BLOCKED |
| F4 real | BLOCKED | BLOCKED |

## Encaminhamento ao Presidente

Teto 3/3 esgotado. Sem quarta intervenção ordinária.

Impedimentos materiais restantes:

1. Verificador e auditor independentes **BLOCKED** (shell/Ask recusado). Não converter em PASS.
2. D16/D04: POS 5/5 isolado e PRE 5/5 nesta máquina, porém carga POS inutilizável (`LoadPercentage` 0) e bateria contaminada 0/5 preservada. Comparabilidade não demonstrada.
3. Segurança: origem de bind ainda por trecho de caminho; `exigirFolga` de 2 MiB não mede cada escrita SQLite no `invoke`; `conferirCrescimento` lê reservas e não soma os bytes reservados ao teto global; crash do launcher foi provado em sonda, não na retomada persistente com lock órfão.
4. Linux nativo não testado. Docker não certificado. Revisão humana de segurança e autorização material continuam pendentes antes da primeira sessão real.

Alternativas para decisão L3:

- **A (recomendada):** manter F4 real BLOCKED; aceitar o delta experimental só após verificação independente em sessão com shell; D16 permanece BLOCKED até carga PRE/POS comparável, sem novo ciclo de código.
- **B:** autorizar uma intervenção extraordinária, fora do teto 3/3, só para os resíduos D03/C5 listados, com novo parecer independente.
- **C:** rejeitar o delta e manter a árvore da tentativa 2.

Nenhuma sessão real, sincronização com develop, merge, deploy ou alteração de PILOTO-01/fila/estado. Publicação documental só pela autoridade já autorizada.
