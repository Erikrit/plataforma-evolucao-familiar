# EST-V3 — Relatório F4-VERIFICACAO-D05

**Data:** 2026-12-22. **Executor:** sessão Cursor (Diretoria). **Branch documental:** `experimento/est-v3-langgraph` em `acb3e38a2b128966471a0359d87402875f864342`. **Candidato verificado:** `bcda48708e961b6bd97613daa5a425c1ca194eaa`. **Baseline D16:** `dae7836a7f8c8a3d6955bd52c077b2d692c59f58`. **Autoridade:** `F4-DECISAO-D05.md` (EST-F4-D05 A) e `F4-DECISAO-D04.md`. **F4 real:** BLOCKED. **develop / PILOTO-01 / fila / estado:** intactos. **Código, testes e configuração do candidato:** preservados. **Commit/push:** não realizados.

Esta atividade ficou restrita à verificação em cópias descartáveis, com fixtures. Não homologa F4, não certifica Docker e não autoriza sessão real. Teto ordinário 3/3 permanece consumido. Qualquer correção de código volta ao Presidente.

## Ambiente

Windows 11 (10.0.26300), Node v24.24.0, npm 11.21.3, Docker 29.10.1 (linux). Imagem `node@sha256:2eff7bfe375e165896a9398f15ec98647a1882909c9fb31fca16dd3e1dfe3624`. Linux nativo indisponível. Cópias: `_d05-candidato-bcda487` e `_d05-baseline-dae7836`. Evidências locais ignoradas pelo Git em `reports/f0-baseline/f4-verificacao-d05/`. Addon Windows `better_sqlite3.node` 1 919 488 bytes, SHA-256 `e75b8c024a85179d8e0e51203a8b8867916e9a51327ce3953db5f8483cc9a91e`. Addon Linux reinstalado na cópia candidata: 2 122 448 bytes, SHA-256 `45cb92a176fb758533db6d9a343acdfc73e4de27ac4c20a0cb2a6fb5be3e84f2`. `FILA.md` `f21bbf87…`, `atual.json` `660dd059…`, `eslint.config.mjs` `455acd97…`, `esteira.config.json` `d7d83a82…` iguais ao preflight do ajuste final.

## Preflight

| Checagem | Resultado |
|---|---|
| Branch / origin experimental | `experimento/est-v3-langgraph` = `acb3e38` |
| Candidato ancestral | `bcda487` |
| Cópias descartáveis | HEAD `bcda487` e `dae7836`; árvores de código limpas após a verificação |
| Teste 428 / instrumentação | blob `dd91099862173d9a4018e7fead226d02b7586fad` igual no baseline e no candidato; prazo `DEV: 2_000` e assertivas originais |
| Demanda ativa | PILOTO-01 intacta; `/implementar` manual intacto |
| Docker | disponível; suíte e mock oficiais executados |

## Conselho

Sessão principal atuou como Diretoria. Parecer de IA não substitui revisão humana de segurança. Verificador e auditor independentes ficaram **BLOCKED** por shell recusado no modo de leitura; indisponibilidade ≠ PASS.

- **verificador** ([376255e5](376255e5-26c6-41dc-a650-87275773b453)): **BLOCKED** — sem reexecução; logs locais 146/147, POS 1/5 e 3 falhas integrais.
- **auditor-produto** ([b58b632d](b58b632d-3c24-41aa-adc9-e8ae9daaf09a)): **BLOCKED** — sem reexecução; D16 BLOCKED; retomada com lock órfão não comprovada.
- **arquitetura-produto** ([6a08a051](6a08a051-d695-4f9e-baff-f43c07e256bf)): **BLOCKED** — binds da corrida oficial comprovados; teto só amostrado; interrupção sem lock órfão.
- **inclusao-seguranca** ([bce33109](bce33109-34df-4c38-81f8-077be7b8398e)): **BLOCKED** — C5/C6 da suíte FAIL; origem exata, teto SQLite contínuo e lock órfão persistente não comprovados. Sessão real BLOCKED.

## Comandos do executor

| Comando | Exit | Resultado |
|---|---|---|
| `npm --prefix scripts/esteira-v3 run typecheck` | 0 | ok |
| `npm --prefix scripts/esteira-v3 run lint` | 0 | ok |
| `npm --prefix scripts/esteira-v3 test` | 1 | **146/147**; falha C5/C6 mock oficial, 128 720 ms, `ISOLAMENTO_INDISPONIVEL` |
| diagnóstico posterior `launcher-hermetico.ts sonda -- id` | 0 | `uid` 1000; não apaga o FAIL da suíte |
| diagnóstico posterior `npm run dry-run` | 0 | FIM / `falso`; não apaga o FAIL da suíte |
| persistente oficial `--iniciar --execucao exec-d05-ok --fixture /work/cenario-d05.json` | 0 | FIM; `conclusaoReal: false`; `invocacoesMock: 1` |
| interrupção do launcher durante persistente `exec-d05-crash` | — | contentor órfão continuou e concluiu o mock |
| `--recuperar-lock` / `--retomar` / replay `--iniciar` após a interrupção | 0 / 1 / 1 | `ok`; `EXECUCAO_TERMINADA`; `EXECUCAO_JA_EXISTE` |
| D16 PRE ×5 isolado no baseline | 1 | **0/5** `TIMEOUT_SESSAO` |
| D16 POS ×5 isolado no candidato | 1 | **1/5** (`FIM_BLOCO` só na amostra 4) |
| `npm run esteira:testar` no candidato | 1 | hooks **192/192**; **199 pass / 3 fail / 1 skip** |

Não houve repetição da suíte do pacote, da bateria D16 nem da suíte integral até verde.

## C5/C6 — mock oficial e volumes

**Suíte: FAIL 146/147. Fluxo oficial sequencial posterior: PASS focal daquela amostra. Independente: BLOCKED.**

A primeira execução de `npm test` falhou no teste `C5/C6: mock oficial comprova fronteira`. Duração 128,7 s, compatível com a espera de 120 s da guarda `f4-hermetico-host`. Staging residual `f4-hermetico-stage-5272-…` permaneceu. Na mesma suíte, o teste D13 disparou o launcher persistente oficial (105 s) em arquivo paralelo. A concorrência da guarda é hipótese operacional, não prova de causa única.

Os diagnósticos sequenciais seguintes (sonda e dry-run) passaram. O persistente oficial `exec-d05-ok` passou. `docker inspect` dessa corrida registrou:

| Destino | Origem | Modo |
|---|---|---|
| `/pkg` | `.../_d05-candidato-bcda487/.esteira-local/f4-hermetico-stage-3408-…/pkg` | `ro` |
| `/pkg/node_modules` | `.../_d05-candidato-bcda487/.esteira-local/esteira-v3-linux/node_modules` | `ro` |
| `/esteira` | `.../_d05-candidato-bcda487/.esteira-local/f4-hermetico-stage-3408-…/esteira` | `ro` |
| `/work` | `.../_d05-candidato-bcda487/.esteira-local/f4-hermetico-work` | `rw` |

Também: usuário `1000:1000`, rede `none`, raiz somente leitura, não privilegiado. Isso comprova a origem observada **nessa** corrida. `origemAprovada()` continua a aceitar trecho/sufixo de caminho. Caminho interno e `DOCKER_HOST` TCP seguiram recusados na suíte.

## D03 — armazenamento e retomada

**Teto durante a execução: amostragem externa abaixo de 32 MiB; medição contínua por escrita SQLite não comprovada. Retomada persistente com lock órfão: não comprovada. Independente: BLOCKED.**

No persistente oficial, 337 amostras do diretório work: máximo 709 422 bytes, limite 33 554 432, `acimaDurante: false`. O work incluía fixture residual de 262 145 bytes. `exec-d05-ok` terminou com `controlador.sqlite` 53 248 bytes e `checkpoints.sqlite` 45 056 bytes; lock liberado; `quota-reservas.json` vazio. A suíte manteve verdes a folga insuficiente, schema, reserva de outro host e lock de outro host. `exigirFolga` de 2 MiB e `conferirCrescimento` sem somar reservas ao teto global permanecem resíduos estáticos.

Interrupção controlada: o processo do launcher foi encerrado com o contentor `pef-f4-hermetico` ainda em execução. O contentor órfão concluiu o mock `exec-d05-crash` (~2 min), gravou SQLite e removeu-se com `--rm`. Restaram guarda host `pid` 3116 (processo já morto) e staging `f4-hermetico-stage-3116-…`. Não havia lock da execução no momento da recuperação. `--recuperar-lock` devolveu `{"ok":true}` sem órfão presente. `--retomar` parou em `EXECUCAO_TERMINADA` com `invocacoesMock: 0`. Replay: `EXECUCAO_JA_EXISTE`. O crash automatizado da suíte continua em modo sonda, não persistente.

## D16 / D04 — teste 428

**PRE 0/5. POS 1/5. Meta 5/5 no candidato: não atendida. Carga PRE 95,9–100% contra POS 60,8–82,9%: condições divergentes. D16: BLOCKED. Histórico 2/5 preservado. Sem PASS retroativo. Independente: BLOCKED.**

Protocolo predefinido em `d16-protocolo.json`. Comando isolado, uma execução por vez, separado da suíte integral. Prazo DEV 2 000 ms e assertivas intactos. `QG1_MS` medido à parte de `PASSO_IMPLEMENTAR_MS`. Causa nas falhas: `TIMEOUT_SESSAO` na retomada. Carga: duas amostras `os.cpus()` com 500 ms; `Get-Counter` / `LoadPercentage` / `typeperf` indisponíveis neste host sem o grupo de desempenho.

| Bateria | Resultado | QG1_MS | PASSO_IMPLEMENTAR_MS | Carga antes |
|---|---|---|---|---|
| PRE `dae7836` ×5 | **0/5** `TIMEOUT_SESSAO` | 1383–1679 | 1405–1702 | 95,9–100 |
| POS `bcda487` ×5 | **1/5** | 1203–1442 | 1227–1470 | 61,7–81,5 |

D04 permite falha no baseline. Exige 5/5 no candidato e suíte integral sem regressão. A amostra POS 4 passou (`FIM_BLOCO`, QG1 1203 ms) e não autoriza PASS. A falha 428 também reapareceu na suíte integral (`QG1_MS` 4275).

## Suíte integral

**FAIL 199/3/1. Independente: BLOCKED.**

Hooks 192/192. Skip: `verificar-tela` sem Chromium. Falhas:

1. `árvore — executor falso deixa um neto vivo depois do encerramento`: esperado `FILHO_SOBREVIVENTE`, observado `ARVORE_NAO_CONFIRMADA`.
2. `árvore — Ctrl+C durante a sessão também encerra a árvore`: filho e neto não confirmados encerrados.
3. teste 428: `PARAR` ≠ `FIM_BLOCO`, `TIMEOUT_SESSAO`.

O ajuste final relatava 202/0/1 isolado. Esta corrida não reproduziu essa amostra. C8 permanece no teto 3/3.

## Matriz por critério

| Critério | Executor | Independente |
|---|---|---|
| Typecheck / lint do pacote | PASS | BLOCKED |
| Suíte do pacote | **FAIL 146/147** | BLOCKED |
| Dry-run / persistente oficiais sequenciais | PASS focal nesta amostra | BLOCKED |
| Origem dos volumes na corrida oficial | comprovada por inspect | BLOCKED |
| Origem exata no código | residual (`includes` / sufixo) | BLOCKED |
| Limite 32 MiB durante a execução | amostragem externa abaixo do teto; escrita SQLite contínua não medida | BLOCKED |
| Retomada persistente com lock órfão | **não comprovada** | BLOCKED |
| D16 PRE 5/5 | 0/5 (D04 admite falha pré) | BLOCKED |
| D16 POS 5/5 | **FAIL 1/5** | BLOCKED |
| D16 comparabilidade de carga | **BLOCKED** (PRE saturado ≠ POS) | BLOCKED |
| Suíte integral sem regressão | **FAIL 199/3/1** | BLOCKED |
| F4 real | BLOCKED | BLOCKED |

## Encaminhamento ao Presidente

**Estado da verificação: BLOCKED.** F4 real continua bloqueada. Não há quarta intervenção ordinária.

Bloqueios materiais desta verificação:

1. Suíte do pacote 146/147 no mock oficial C5/C6.
2. D16 POS 1/5; carga PRE/POS divergente; 428 também falhou na suíte integral.
3. Suíte integral com duas falhas C8 novas em relação à amostra 202/0/1 relatada no ajuste final.
4. Teto de armazenamento só amostrado de fora; retomada após interrupção sem lock órfão, porque o contentor sobreviveu ao launcher e concluiu o mock.
5. Verificação independente sem shell: BLOCKED, não PASS.
6. Revisão humana de segurança e autorização específica continuam pendentes antes de qualquer sessão real.

Alternativas L3, sem executar código nesta atividade:

- **A (recomendada):** manter F4 real BLOCKED e o candidato congelado; não aceitar o delta experimental; preservar todas as falhas desta verificação.
- **B:** autorizar intervenção extraordinária, fora do teto 3/3, com escopo explícito para os resíduos e as falhas reproduzidas, seguida de nova verificação independente em sessão com shell.
- **C:** rejeitar o delta final e deliberar retorno experimental à tentativa anterior, só na forma autorizada pelo Presidente.

Nenhuma sessão real, sincronização com develop, merge, deploy ou alteração de PILOTO-01/fila/estado.
