# EST-V3 — Relatório F4-AJUSTE-FOCAL

**Data:** 2026-12-20. **Branch:** `experimento/est-v3-langgraph`. **HEAD de entrada:** `f67d68cac8c92b786f0dde6a8136cd37b4114e24` (igual a `origin/experimento/est-v3-langgraph`; worktree limpa na entrada). **Autoridade:** `F4-PARECER-CORRECAO-GATES.md`, `F4-DECISOES.md` (EST-F4-D01 A, EST-F4-D02 A, EST-F4-D03 A) e `F4-PARECER-GOVERNANCA.md`. **F4 real:** BLOCKED. **develop / PILOTO-01 / fila / estado:** esta atividade não os alterou. **Commit/push:** não realizados.

Este relatório consolida a 2ª tentativa F4 por causa, no teto de três. Não declara homologação F4, certificado de segurança nem autorização da primeira sessão real. D03/F3 permanece esgotado e não foi reaberto.

## Ambiente

Windows 11 (10.0.26300), Node v24.24.0, npm 11.21.3, Docker 29.10.1, daemon local `npipe:////./pipe/dockerDesktopLinuxEngine`, imagem `node@sha256:2eff7bfe375e165896a9398f15ec98647a1882909c9fb31fca16dd3e1dfe3624`. Linux nativo indisponível. Evidências locais ignoradas pelo Git em `reports/f0-baseline/f4-ajuste-focal/`. Addon Windows `better_sqlite3.node`: 1 919 488 bytes, SHA-256 `e75b8c024a85179d8e0e51203a8b8867916e9a51327ce3953db5f8483cc9a91e`. Addon Linux: 2 122 448 bytes, SHA-256 `45cb92a176fb758533db6d9a343acdfc73e4de27ac4c20a0cb2a6fb5be3e84f2`.

## Preflight

| Checagem | Resultado |
|---|---|
| Branch / HEAD / origin experimental | iguais em `f67d68c` após `git fetch` |
| Worktree na entrada | limpa |
| Hashes canônicos 53 | 48 iguais ao inventário pós-F4-CORRECAO-GATES; 5 canônicos D01 alterados |
| FILA / `atual.json` / `eslint.config.mjs` / `esteira.config.json` | `f21bbf87…` / `660dd059…` / `455acd97…` / `d7d83a82…` intactos |
| Demanda ativa | PILOTO-01 intacta; `/implementar` manual intacto |
| D03/F3 | não reaberto |

## Conselho técnico

Sessão principal atuou como Diretoria. Convocados só os papéis necessários. Parecer de IA não substitui revisão humana de segurança.

- **arquitetura-produto**, passagem de entrada ([62ef994a](62ef994a-d8a7-4e71-9b90-eb1d3d3f3f4a)): leitura do código **pré-ajuste**; C8/D16 cabem em D01; AJUSTE; sem L3; sem PASS de runtime. Os fatos citados (fotografia só por PID, consulta nula ainda sinaliza, RESULTADO só filhos diretos, `QG1_MS` no passo inteiro) descrevem a 1ª tentativa, não a árvore pós-correção.
- **arquitetura-produto**, passagem pós-código ([538b6511](538b6511-bd27-47f7-82cc-135a32cd1c42)): AJUSTE residual em C8 — foto vazia e fallback de identidade ainda podiam reidentificar o ocupante atual; D16 com prazo e assertivas preservados. Sem L3. Não reexecutou testes. Resíduo corrigido neste mesmo ciclo.
- **inclusao-seguranca**, passagem de entrada ([a755b90c](a755b90c-0462-4b89-a368-2af38faf22fa)): leitura do código **pré-ajuste**; C5/C6 e D03 cabem em D02/D03; AJUSTE; F4 real BLOCKED; sem PASS. Os bypasses citados (`EST_V3_ISOLADO`, tag `node:24`, bind do checkout vivo, quota antes da guarda, expurgo sem tombstone) descrevem a 1ª tentativa.
- **inclusao-seguranca**, passagem pós-código ([c2e5163f](c2e5163f-9439-4981-b3d3-da2ca1f8baea)): AJUSTE residual em C5/C6 e D03 — allowlist de mounts, CLI interno lendo entrada no host antes da fronteira, reservas corrompidas abrindo a quota. Sessão real BLOCKED. Não reexecutou Docker. Resíduo corrigido neste mesmo ciclo.
- **verificador**: passagens anteriores **BLOCKED** por terminal recusado ([1ª](07238a88-ec20-4cd5-9fa7-dfe8fedeed82), [2ª](64eb672f-e7d9-40a5-8396-7129bc41229e)). Nova passagem após este relatório ([21e91148](21e91148-48d0-480d-bad0-69edc8a3ac1b)): **BLOCKED** — modo Ask recusou `git status`, hashes e reexecução. Leitura estática; D16 ANTES 2/5 e meta antes+depois FAIL. Indisponibilidade ≠ PASS.
- **auditor-produto**: passagem anterior **BLOCKED** na reexecução ([ce1f88aa](ce1f88aa-107d-4062-bd95-669d558fd984)). Nova passagem ([ef28d2ac](ef28d2ac-cea3-4897-96d7-147b8745fa37)): **BLOCKED** — shell recusado; leitura estática. Relatório cobre os cinco itens; D16 ANTES 2/5 preservado; BLOCKED anterior não convertido em PASS. Não atribuiu PASS.

Os resíduos materiais apontados após a primeira implementação desta tentativa foram corrigidos no mesmo ciclo, ainda dentro da 2ª tentativa e da faixa D01–D03. Sem L3 novo.

Resíduos L1 apontados na leitura independente posterior, sem reabrir 3ª tentativa nesta entrega: `vivos` ainda enumera descendentes pelo PID da raiz (`arvore-processos.mjs`); allowlist de mounts não prova inode de origem; work hermético em `.esteira-local/f4-hermetico-work` é compartilhado entre invocações. Recuperação com raiz reciclada tende a fechar, sem autorizar sinal.

## Contagem de tentativas

| Causa | Tentativa 1 | Tentativa 2 (esta) | Teto | Estado |
|---|---|---|---|---|
| C8 identidade/encerramento | F4-CORRECAO-GATES | F4-AJUSTE-FOCAL | 3 | 2/3 usadas |
| C5/C6 isolamento operacional | F4-CORRECAO-GATES | F4-AJUSTE-FOCAL | 3 | 2/3 usadas |
| D03 quota/expurgo F4 | F4-CORRECAO-GATES | F4-AJUSTE-FOCAL | 3 | 2/3 usadas |
| D03/F3 | esgotado | não reaberto | — | esgotado |
| D16 prazo/assertivas | instrumentação parcial | nomes `QG1_MS` / `PASSO_IMPLEMENTAR_MS` | — | prazo intacto; ANTES 2/5 preservado |

## Decisões L1/L2 nesta faixa

1. C8: fotografia com `pid`+`inicio` (+`pgid` fora do Windows); identidade capturada no `registrarFilho`; foto vazia ou só numérica não reidentifica; consulta indisponível não sinaliza; conclusão e recuperação usam identidades quando gravadas.
2. C5/C6: autoridade = política efetiva (`fronteira.ts`); launcher pina digest, `--pull never`, daemon local, staging sanitizado exclusivo por invocação; CLI interno recusa fora da fronteira **antes** de ler fixture; D13 permanece no contentor.
3. D03: reserva 32 MiB sob guarda; igualdade falha; reservas corrompidas fecham a quota; expurgo exige tombstone, schema, identidade e metadado redigido; crash retomável com controlador presente; sem metadado o resíduo não é apagado.
4. D16: prazo DEV 2 000 ms e assertivas intactos; `QG1_MS` mede `executarPerfil qg1`; `PASSO_IMPLEMENTAR_MS` nomeia o passo inteiro.

## Diff permitido

Canônico autorizado (D01):

| Arquivo | SHA-256 pós |
|---|---|
| `scripts/esteira/arvore-processos.mjs` | `540394e9a070846eae17ce8ab2f0bee8a56b8a465c31aaeac3f3758247bc7b69` |
| `scripts/esteira/arvore-processos.test.mjs` | `2384d9d878e18fc781c52b9b18c2a501d4a478c9ed6b9bca858687bf54898672` |
| `scripts/esteira/executar-bloco.mjs` | `ab08add933ec61dc0264e089c38a1366fd1bce4f074de594ba6992bb3053698b` |
| `scripts/esteira/executar-bloco.test.mjs` | `171efd497fb50115c2507fb67405ec0a52ee81a21708cf73277e18495e413f0a` |
| `scripts/esteira/orquestrado.test.mjs` | `ed619265974f46d6c2c5e90c7f8c7fdfcf50a9d4232edc40299c66dc93b61bfe` |

Pacote experimental: `scripts/esteira-v3/**` (fronteira, launcher, quota, persistência, testes). `scripts/esteira-v3/test/f3-ajuste.test.ts` passou a esperar `ISOLAMENTO_INDISPONIVEL` no CLI interno do host, porque a fronteira agora precede a leitura. Relatório este. Sem `apps/`, hooks, fila, estado ou `eslint.config.mjs`.

## C8 — identidade e encerramento

**Implementador: PASS focal em Windows e Docker ±init. Linux nativo: não testado. Independente: BLOCKED.**

- Testes negativos injetados: PID reciclado, tabela indisponível, raiz morta, zumbi, neto sobrevivente, foto vazia, reciclagem com identidade divergente.
- Windows: **40/40**. Docker com `--init`: **40/40**. Docker sem `--init`: **40/40**.
- Docker ≠ Linux nativo. Consulta indisponível continua parando fechado.

## C5/C6 — isolamento operacional

**Mock oficial: PASS focal do launcher hermético. Sessão real: BLOCKED. Docker não é certificado. Independente: BLOCKED.**

- `EST_V3_ISOLADO`, `/.dockerenv` e `/run/.containerenv` deixaram de ser autoridade.
- CLI interno no host: `ISOLAMENTO_INDISPONIVEL`. `DOCKER_HOST` remoto: `ISOLAMENTO_INDISPONIVEL`. Contentor sem política: `ISOLAMENTO_INDISPONIVEL` exit 1.
- Dry-run oficial: exit 0, FIM / `falso`. Persistente oficial: exit 0, FIM, `conclusaoReal: false`.
- Sondas no launcher: uid 1000; `isolado` nulo; escrita `/pkg` `EROFS`; rede `NET_NEGADA`; sock/home/env `ENOENT`; Git do host recusado; cancelamento exit 137.
- Allowlist de pontos de mount; origem do bind continua limitada ao staging do launcher, não a uma prova de inode.
- `npm test` no host permanece suíte unitária/mock; caminho interno não substitui o launcher.

## D03 — quota e expurgo

**Implementador: PASS focal no mock. Independente: BLOCKED.**

- 7/90 dias, 32/256 MiB e exclusão de segredos/dados pessoais preservados.
- Reserva coordenada; escritores concorrentes com 40 MiB livres: no máximo uma conclusão e pelo menos um `QUOTA_GLOBAL`; enchimento preservado.
- Reservas corrompidas fecham a quota. Metadado forjado, residual e symlink bloqueiam. Crash após tombstone/checkpoint/metadados retoma sem reusar id.
- Sem controlador e sem metadado redigido, resíduo não é apagado (`ESTADO_CORRUPTO`); o id permanece tombstoned.

## D16 e qualidade

**D16 ANTES desta atividade: 2/5 FAIL. D16 DEPOIS: 5/5 nesta amostra. Meta 5/5 antes e depois: não atendida. Independente: BLOCKED.**

Comando isolado: `node --test --test-name-pattern "retomada automática — TIMEOUT pelo prazo da config" scripts/esteira/orquestrado.test.mjs`. Sem retry até verde. Histórico ANTES preservado.

| Amostra | ANTES | DEPOIS |
|---|---|---|
| 1 | exit 1; `TIMEOUT_SESSAO`; QG1 1860 ms | exit 0; FIM; QG1 952 ms; passo 972 ms |
| 2 | exit 0; FIM; QG1 1173 ms | exit 0; FIM; QG1 940 ms; passo 958 ms |
| 3 | exit 0; FIM; QG1 947 ms | exit 0; FIM; QG1 924 ms; passo 943 ms |
| 4 | exit 1; `TIMEOUT_SESSAO`; QG1 1333 ms | exit 0; FIM; QG1 876 ms; passo 896 ms |
| 5 | exit 1; `TIMEOUT_SESSAO`; QG1 3528 ms | exit 0; FIM; QG1 934 ms; passo 949 ms |

Comparabilidade PARCIAL: ANTES já media `QG1_MS` no passo; DEPOIS separa QG e passo. CPU `LoadPercentage` observado 0 — medida de carga inutilizável. 5/5 DEPOIS não apaga o 2/5 ANTES nem a intermitência histórica.

Suíte canônica: hooks 192/192; **197 pass / 0 fail / 1 skip**. Lint raiz exit 0. Pacote: typecheck/lint exit 0 (reconfirmados após o último código); **136/136** em `pacote-test.log`. `pacote-test-pos-revisao.log` é intermediário: 135/136, falha C5 por staging compartilhado, corrigida antes da bateria final. `esteira:validar`: 20 skills.

D13: o log `d13-fixture-grande.log` (13:36) antecede a fronteira-antes-da-leitura e mostra `ENTRADA_ACIMA_DO_LIMITE` no CLI interno do host; evidência vigente: host com fixture grande → `ISOLAMENTO_INDISPONIVEL` exit 1; teste nomeado no contentor → `ENTRADA_ACIMA_DO_LIMITE`.

## Matriz PASS / FAIL / BLOCKED

| Condição | Implementador | Independente |
|---|---|---|
| baseline/hashes/diff/Node | PASS focal | BLOCKED |
| C8 Windows/Docker ±init | PASS focal 40/40 | BLOCKED |
| Linux nativo | não testado | BLOCKED |
| C5/C6 mock Docker | PASS focal | BLOCKED |
| C5/C6 sessão real | BLOCKED | BLOCKED |
| D03 quota/expurgo mock | PASS focal | BLOCKED |
| D16 ANTES 5/5 | **FAIL 2/5** | BLOCKED |
| D16 DEPOIS 5/5 | PASS nesta amostra | BLOCKED |
| D16 meta antes+depois | **FAIL** | BLOCKED |
| lint/typecheck/pacote/suíte | PASS | BLOCKED |
| verificação independente | BLOCKED | BLOCKED |
| F4 real | BLOCKED | BLOCKED |

## Evidência de saída (implementador)

| Comando | Exit | Resultado |
|---|---|---|
| `npm --prefix scripts/esteira-v3 run typecheck` | 0 | ok; reconfirmado após o último código |
| `npm --prefix scripts/esteira-v3 run lint` | 0 | ok; reconfirmado após o último código |
| `npm --prefix scripts/esteira-v3 test` | 0 | **136/136** |
| CLI interno no host (fixture grande, pós-fronteira) | 1 | `ISOLAMENTO_INDISPONIVEL` |
| teste nomeado D13 | 0 | host fecha na fronteira; contentor recusa tamanho |
| `npm --prefix scripts/esteira-v3 run dry-run` | 0 | FIM / `falso` |
| `npm --prefix scripts/esteira-v3 run persistente -- --iniciar …` | 0 | FIM / mock |
| `npm run lint` | 0 | ok |
| `npm run esteira:validar` | 0 | 20 skills |
| `npm run esteira:testar` | 0 | hooks 192/192; 197/0/1 |
| D16 isolado ANTES ×5 | 1 | **2/5** |
| D16 isolado DEPOIS ×5 | 0 | 5/5 `FIM_BLOCO` |
| C8 Windows / Docker ± init | 0 | 40/40 cada |

Índice SHA-256 local: `reports/f0-baseline/f4-ajuste-focal/indice-evidencias.sha256`. Logs redigidos; sem segredo real.

## Bloqueios e próximo passo

1. Verificador e auditor independentes **BLOCKED** (terminal/Ask recusado), inclusive na passagem posterior a este relatório. Não converter em PASS.
2. Linux nativo não testado.
3. D16 ANTES 2/5; meta 5/5 antes e depois não atendida. Sem retry até verde e sem relaxar o prazo.
4. C5/C6 de mock ≠ sessão real. Docker não certifica. Allowlist de mounts não prova a origem do bind além do launcher.
5. Resta 1 tentativa por causa C8/C5-C6/D03 se a revisão humana exigir novo ciclo. Sem L3 novo.
6. Revisão humana de segurança e autorização material específica antes da primeira sessão real.
7. F4 real permanece **BLOCKED**. Não iniciar agentes reais, não sincronizar develop, não interferir no PILOTO-01.

Nenhuma decisão L3 nova é pedida nesta entrega. O Presidente avalia este relatório; publicação documental só pela autoridade já autorizada.
