# EST-V3 — Relatório F1-AJUSTE

**Data:** 2026-12-18. **Branch:** `experimento/est-v3-langgraph`. **HEAD da sessão:** `2759245b6195a7cc4935742fab0c86181a495e49`. **Base de controles:** `283aafda90dc0430c5d14515ee2eec85345d6654`. **Entrega F1 analisada pelo parecer:** `b4b88d1ca61f07a1b63f16bfbbfd6138dfb07331`. **Autoridade:** `F1-PARECER-ARQUITETURA.md`. **QP4 histórico:** AJUSTE (não fabricado). **F2:** não iniciada. **develop / PILOTO-01 / fila / estado:** esta atividade não os alterou.

Este relatório consolida os 11 critérios após o ajuste focal e após as conferências do Auditor. Não declara PASS global. Homologação humana permanece pendente.

## Ambiente

Windows 11 (10.0.26300), Node v24.24.0, npm 11.21.3. Caminho com espaços/acentos. Worktree experimental. Evidências locais ignoradas pelo Git em `reports/f0-baseline/f1-ajuste/`. Índice: `reports/f0-baseline/f1-ajuste/INDICE-SHA256.txt`.

Referências locais da `develop` observadas nesta atividade, sem checkout/commit/merge/push por esta sessão: início `de52295fc7508020a9de367de14e9b7c347409eb`; depois `e204aae456b992bf558021b8998ec9a3503a7c37`; na conferência do Auditor, `78296864db1e641c6ca30d8a13a9cb3c1995c859`. O worktree experimental manteve HEAD `2759245` e hashes pré-F1 de fila/estado/config.

## Ajustes realizados (pacote `scripts/esteira-v3/`)

- Critério 2: revisão esperada presente e resposta ausente deixa de ser aprovada; caminhos Windows relativos a drive/raiz rejeitados; eco divergente, referência divergente e schema/fixture conferidos; detecção textual registrada como não-sandbox.
- Critério 3: fixtures dos 19 IDs AA–AK3, inclusive AH4–AH6, AI e AI2; ponte expõe só `elegivelHerdada` de `falha-herdada.mjs`; asserções AH2/AH3/AK2 endurecidas.
- Critério 4: replay devolve o mesmo payload; contagem exata por efeito lógico; retomada terminal; retomada parcial real com `interruptBefore: ["DEV"]` após admissão já efetuada (contador 1 → 2, estável no replay); isolamento de identidades.
- Critério 5: tracing herdado armado e saneado; espiões bloqueiam egress externo; negativos fetch/http/https/net/dns com registro de bloqueio por canal; controle positivo localhost. Teste hermético de SO ausente.
- Critério 6: sonda de escrita fora **não** repetida; ausência de evidência de negação efetiva registrada.
- Critério 10: as 9 ocorrências avaliadas; Zod alinhado em 4.6.6 (errata no preflight).
- Critério 11: fail-closed na retomada integrada (thread desconhecido, estado ausente, envelope corrompido, versão desconhecida e ponteiros ausentes via `retomarDryRun`), distinto da validação do envelope.

## Conferência do Auditor (primeira passagem)

Status focal: **AJUSTE**. Não é homologação, não é PASS global e não autoriza F2. Achados tratados nesta atividade:

1. Crit. 5: cobertura tautológica e negativos só em `fetch` — corrigido no teste; classificação rebaixada para PARCIAL.
2. Crit. 4: retomada só de estado terminal — acrescentada retomada parcial.
3. Crit. 11: fail-closed integrado incompleto — `retomarDryRun` passa a validar estado/versão/ponteiros antes de `invoke(null)`.
4. Crit. 1: `npm ci` ausente — executado nesta retomada (ver comandos).
5. Crit. 8: QG1_MS/CPU não coletados — tentativa registrada; ver limitações.
6. Índice incompleto — índice refeito com `.exit.txt`, `git-*` e licenças.
7. Asserções frouxas AH2/AH3/AK2 — endurecidas.
8. Preflight Zod e regex de egress — errata e âncora aplicadas.

## Conferência do Auditor (segunda passagem)

Status focal: **AJUSTE**. Achados restantes tratados em seguida:

1. Crit. 1: `pacote-ci.log` ainda descrevia a falha EPERM enquanto o exit dizia 0 — `npm ci` reexecutado com stdout anexado (`added 146 packages`, exit 0). A falha EPERM permanece registrada em `pacote-ci-recuperacao.txt`.
2. Crit. 4: retomada parcial sintética com contador 0 — substituída por interrupção real `interruptBefore: ["DEV"]` após o efeito de admissão.
3. Crit. 11: estado ausente e envelope corrompido só na função — agora também via `retomarDryRun`.
4. Crit. 5: residual de cobertura — o teste passa a exigir registro de bloqueio por canal (`fetch`, `http.request`, `https.request`, `net.connect`, `dns.promises.lookup`). Classificação permanece PARCIAL.

## Critérios 1–11

| # | Critério | Resultado | Evidência |
|---|---|---|---|
| 1 | Comandos próprios | **PASS** | `npm --prefix scripts/esteira-v3 ci` exit 0 com stdout em `pacote-ci.log`; `typecheck` 0; `lint` 0; `test` 0 (**50/50**); `dry-run` 0 |
| 2 | Contrato/política | **PASS com limite** | Política D, Windows, revisão ausente, eco/referência divergente. Schema fechado. Detecção textual ≠ sandbox |
| 3 | Paridade | **PASS com limite** | 19 IDs cobertos; ponte só `elegivelHerdada`. Carga do módulo canônico ainda avalia imports de `fs`/`child_process`; F1 não chama operações com efeito |
| 4 | Efeito mock uma vez | **PASS com limite** | Contador estável em replay e retomada MemorySaver; retomada parcial após admissão (1→2) com payload estável; identidades isoladas. Sem durabilidade/concorrência |
| 5 | Telemetria | **PARCIAL** | 0 egress externo no cenário; bloqueio por espião no processo; negativos fetch/http/https/net/dns; localhost positivo. Espião ≠ isolamento de SO; runtime offline autorizado de SO não demonstrado |
| 6 | Sem efeitos / permissões | **BLOCKED / ressalva material** | CLI recusa executor real; dry-run mock. API `--permission` presente. **Negação efetiva de escrita fora não demonstrada.** Sonda anterior bloqueada por revisão automática; não repetida nem contornada. Encaminhar ao Presidente |
| 7 | Fontes canônicas | **PASS** | SHA-256 de FILA, atual.json, esteira.config, package/lock raiz, eslint, gitignore, 4 hooks e 42 arquivos `scripts/esteira/**` iguais ao pré-F1 |
| 8 | Regressão | **BLOCKED na meta D16** | `esteira:validar` ok, 20 skills; hooks **192/192**. Bateria integral desta retomada: **188 pass / 1 fail / 1 skip**, falha única = intermitente `orquestrado.test.mjs:428`. 428 isolado: amostra inicial **2/5**; amostra D16 desta retomada **1/5**. Meta 5/5 não atingida. `npm run lint` raiz exit 1 (55 erros em `reports/f0-baseline/**`); `eslint apps` exit 0. Sem alteração de teste legado |
| 9 | Isolamento Git | **PASS** | Diff da sessão só `scripts/esteira-v3/**` + `F1-PREFLIGHT.md` + este relatório. `git diff --cached` vazio. `git diff 283aafd..HEAD` = docs evolucao-est-v3 + pacote F1. Develop não alterada por esta atividade |
| 10 | Supply chain | **PASS com registro** | 0 high/critical; 2 low + 7 moderate avaliadas abaixo; 146 assinaturas verificadas; `licenses.json` 139 entradas (MIT/Apache/BSD/ISC/Python-2.0, 0 copyleft). Lockfile do pacote inalterado nesta atividade. Zod **4.6.6** |
| 11 | Fail-closed | **PASS** | Envelope ausente/corrompido/versão desconhecida; retomada integrada com thread desconhecido, estado ausente, envelope corrompido, versão desconhecida ou ponteiros ausentes: parada, motivo, sem efeito |

## Avaliação das 9 vulnerabilidades (EST-F0-D17)

Nenhuma é high/critical. Todas estão na toolchain de lint do pacote, fora do runtime dry-run.

| Pacote | Severidade | Aplicabilidade F1 | Mitigação nesta fase |
|---|---|---|---|
| `@eslint/plugin-kit` <0.3.4 (GHSA-xffm-g5w8-qvg7) | low | ReDoS em comentário de config ESLint; só `npm run lint` do pacote | Não executar lint sobre entrada não confiável; versão pinada 9.22.0; `audit fix --force` subiria eslint fora da faixa declarada |
| `eslint` 9.10.0–9.26.0 | low | Encadeia o item acima | Idem; lint do pacote só em código do próprio pacote |
| `minimatch` 7.0.0–11.0.7 (GHSA-g3hv-75wg-m249, GHSA-c859-jr93-m5j4) | moderate | DoS/glob em typescript-eslint; só lint | Padrões de lint fixos do pacote; sem glob de entrada externa |
| `@typescript-eslint/typescript-estree` | moderate | Encadeia minimatch | Idem |
| `@typescript-eslint/parser` | moderate | Encadeia estree | Idem |
| `@typescript-eslint/eslint-plugin` | moderate | Encadeia type-utils/utils | Idem |
| `@typescript-eslint/type-utils` | moderate | Encadeia estree/utils | Idem |
| `@typescript-eslint/utils` | moderate | Encadeia estree | Idem |
| `typescript-eslint` 8.26.1 | moderate | Dependência direta de desenvolvimento | Pin 8.26.1; correção 8.76.0 fora do pin F1; runtime dry-run não carrega ESLint |

Origem: 146 assinaturas verificadas. Sem addon nativo. Sem `checkpoint-sqlite` nem `langsmith` direto (`langsmith` transitivo de `@langchain/core`). Lockfile: 172 entradas em `packages`.

## Alinhamento Zod

`F1-PREFLIGHT.md` registrou Zod 4.1.12. `@langchain/core@1.5.6` exige `zod ^4.6.6`. Pacote e lockfile F1 usam **4.6.6**. Errata registrada no preflight.

## Comandos e exit codes

| Comando | Exit |
|---|---|
| `npm --prefix scripts/esteira-v3 ci` (1ª tentativa, `esbuild.exe` em uso) | -4048 (EPERM) |
| `npm --prefix scripts/esteira-v3 ci` (recuperação e reexecução final com log anexado) | 0 |
| `npm --prefix scripts/esteira-v3 run typecheck` | 0 |
| `npm --prefix scripts/esteira-v3 run lint` | 0 |
| `npm --prefix scripts/esteira-v3 test` | 0 (50/50) |
| `npm --prefix scripts/esteira-v3 run dry-run` | 0 |
| `npm run esteira:validar` | 0 |
| `npm run esteira:testar` | 1 (hooks 192/192; 188 pass / 1 fail 428 / 1 skip) |
| `npm run lint` (raiz) | 1 (55 erros, só `reports/f0-baseline/**`) |
| `npx eslint apps` | 0 |
| 428 isolado ×5 (amostra inicial) | 1,0,1,1,0 (2/5) |
| 428 isolado ×5 (amostra D16 desta retomada) | 1,1,0,1,1 (1/5) |
| `npm ls --all` (pacote) | 0 |
| `npm audit` (pacote) | 1 (há low/moderate; 0 high/critical) |
| `npm audit signatures` | 0 |

A primeira bateria `esteira:testar` desta atividade, antes da recuperação do `npm ci`, havia dado 189 pass / 0 fail / 1 skip. A reexecução após o ajuste do Auditor falhou só no 428. Sem retry extra da bateria e sem timeout relaxado.

## D16 — 428, duração e carga

Comando isolado: `node --test --test-name-pattern "retomada automática — TIMEOUT pelo prazo da config" scripts/esteira/orquestrado.test.mjs`.

| Amostra | Resultados | Duração |
|---|---|---|
| Pré-F1 | 0/5 | 12–20 s |
| Pós-F1-BASE | 4/5 | registrada no `F1-RELATORIO.md` |
| Pós-ajuste inicial | 2/5 | ~7,0–7,6 s |
| Pós-ajuste D16 | 1/5 | 6,9–8,2 s |

`QG1_MS`: o identificador não existe no código vigente; o teste 428 isolado não executa o portão QG-1. Registrado como não emitido, sem inventar valor.

Carga: `Get-Counter '\Processor(_Total)\% Processor Time'` falhou (`objeto não encontrado`), igual ao preflight. `Win32_Processor.LoadPercentage` devolveu 0 em todas as amostras e não é medida utilizável. Processos `node` no início: 13–15. Carga comparável **não** demonstrada. Não inferir causa da variação 0/5, 4/5, 2/5, 1/5.

## Hashes das evidências locais (SHA-256)

Índice completo (51 entradas, inclusive `.exit.txt`, `git-*`, licenças): `reports/f0-baseline/f1-ajuste/INDICE-SHA256.txt`. Amostra:

- `pacote-ci.log` `bb7badcabe9a00e62234d1693b7c38678892d3a4e0279319c8cdbd0281179c45`
- `pacote-test.log` `fa134d7788d6af3014f659c58e64a453b7b0ffa7a781181671305c964d977c9d`
- `esteira-testar.log` `ee66c03732d7095c8264b1dbd43c1f0cc37add5634b5f38be6c3b1a62eb9f039`
- `lint-raiz.log` `0c174ceb0b79ea2f2a556c592b0f445bad3af449243b703821b002182206c207`
- `npm-audit.json` `c61a612407f48335de18932ba6d0e362af7db4b9bca34c23576adbe3cdecc276`
- `428-pos-ajuste/resumo.txt` `4979a04fedaacc18f549e96f93c5449159dffcde6546f178f4151cd7034df379`
- `428-d16/resumo.txt` `0376148a2e1af7d9b602d81cc169d7e01b0da6215bc0d779b9cd0fd98ab51883`
- `pacote-ci-recuperacao.txt` `9f65a49008a30843b9ca02a8394b2fd01dac08b8d1154d08859dd639e8c208dd`

Canônicos (inalterados): FILA `f21bbf87…`, atual.json `660dd059…`, esteira.config `d7d83a82…`.

## Diff da sessão (não commitado)

`docs/esteira/evolucao-est-v3/F1-PREFLIGHT.md`  
`docs/esteira/evolucao-est-v3/F1-AJUSTE.md`  
`scripts/esteira-v3/src/{ambiente/espias-egress,contrato/politica,efeitos/porta-idempotente,grafo/estado,grafo/grafo,index,ponte/index}.ts`  
`scripts/esteira-v3/test/{contrato,grafo-efeitos,isolamento,paridade,telemetria}.test.ts`  
`scripts/esteira-v3/test/filho-sanear.ts`

## Limitações e ressalvas para homologação humana

1. **Critério 6:** proteção `--permission` de escrita/subprocesso fora do pacote não demonstrada. Sem contorno da revisão de segurança. Ressalva material ao Presidente.
2. **Critério 8 / D16:** 428 em 2/5 e depois 1/5; bateria integral falhou no 428 nesta retomada (188/1/1). Meta 5/5 não atingida. QG1_MS não emitido. CPU por Get-Counter indisponível. Lint raiz falha por artefatos locais em `reports/`. Baseline de lint pós-instalação do preflight F1-BASE não era comparável (eslint ausente antes de `npm ci` raiz). Sem alteração de teste legado.
3. **Critério 5 PARCIAL:** espiões com bloqueio no processo não são isolamento de SO nem prova de rede fisicamente isolada. Teste hermético autorizado de SO não executado.
4. MemorySaver não prova durabilidade. A retomada parcial usa `interruptBefore` do LangGraph no MemorySaver; não há persistência entre processos.
5. Carga de `falha-herdada.mjs` avalia imports com efeito; a ponte só exporta a função pura.
6. A primeira `npm ci` da retomada falhou com EPERM em `esbuild.exe`; a reexecução final concluiu exit 0 com log anexado. Lockfile inalterado.
7. Sem commit/push nesta atividade (agentes não publicam). Sem F2. Sem alteração da develop por esta atividade.

## Conferência do Auditor (terceira passagem)

Status focal: **PASS focal**. Os 4 achados da 2ª passagem conferem como tratados. Isto **não** é homologação, **não** é PASS global da F1 e **não** autoriza F2. QP4 histórico permanece AJUSTE. Permanecem ao Presidente: critério 5 PARCIAL, critério 6 BLOCKED e critério 8/D16 BLOCKED.

## Encaminhamento

Homologação humana da F1, com as ressalvas acima. Não iniciar F2. Sem publicação automática.
