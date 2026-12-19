# EST-V3 — Relatório de entrega F2-COMUNICACAO

**Data:** 2026-12-18. **Branch:** `experimento/est-v3-langgraph`. **HEAD da sessão:** `3f15328238233d13b67b2f3afc6d0494bcdef6fe` (ainda sem commit desta entrega). **Base de controles:** `283aafda90dc0430c5d14515ee2eec85345d6654`. **Autoridade:** `F1-HOMOLOGACAO.md` (EST-F1-D01 A, D02 A, D03 A) e plano F2 em `F1-TRANSICAO-F2-PROPOSTA.md`. **Preflight:** `F2-PREFLIGHT.md`. **F3:** não iniciada. **develop / PILOTO-01 / fila / estado:** esta atividade não os alterou.

Este relatório consolida os 6 critérios de entrega F2. Não declara PASS global. Homologação humana permanece pendente.

## Ambiente

Windows 11 (10.0.26300), Node v24.24.0, npm 11.21.3. Caminho com espaços/acentos. Worktree experimental. Evidências locais ignoradas pelo Git em `reports/f0-baseline/f2-comunicacao/`. Recorte pós-ajuste: `pos-ajuste/`. Recorte final do pacote, após o último reforço de testes: `final/`.

## Escopo entregue

Grafo LangGraph de comunicação, separado do dry-run F1, com executores simulados determinísticos. Regras de roteamento, faixa delegada, CT curto e orçamento permanecem nos módulos canônicos `roteamento.mjs`, `anti-loop.mjs`, `faixa-delegada.mjs` e na política F1 do contrato v1. O orçamento do bloco vive nas dependências do grafo, fora do estado LangGraph. `PASS_MOCK` nunca vira conclusão real (`conclusaoReal: false`).

Arquivos novos ou alterados, todos no escopo autorizado:

- `docs/esteira/evolucao-est-v3/F2-PREFLIGHT.md`
- `docs/esteira/evolucao-est-v3/F2-RELATORIO.md`
- `scripts/esteira-v3/src/comunicacao/{cenario,autoridade}.ts`
- `scripts/esteira-v3/src/efeitos/executores-mock.ts`
- `scripts/esteira-v3/src/grafo/{comunicacao,estado-comunicacao,nos-comunicacao}.ts`
- `scripts/esteira-v3/src/index.ts`
- `scripts/esteira-v3/src/ponte/tipos.ts`
- `scripts/esteira-v3/test/{helpers,comunicacao.test}.ts`

O grafo F1 (`src/grafo/grafo.ts`) permanece sem acoplamento F2. Sem SQLite, agente real, rede no runtime, subprocesso de agente, Git de escrita pelo runtime, efeito produtivo, merge, deploy ou alteração de controles vigentes.

## Critérios 1–6

| # | Critério | Resultado | Evidência |
|---|---|---|---|
| 1 | Preflight: branch/HEAD, base, escopo, contrato e funções canônicas; fixtures fictícias | **PASS** | `F2-PREFLIGHT.md`. HEAD `3f15328`, base `283aafd` ancestral. Hashes canônicos pré = pós (`hash-diff-count=0`). Runtime F2 usa só fixtures do pacote. Testes F1 na entrada: 50/50 |
| 2 | Contrato tipado fechado e validação de identidade, correlação, revisão, requisito, evidência, CT, papel, classificação, autoridade e orçamento; negativos de replay e adulteração | **PASS com ressalva** | Cenário Zod `.strict()` versão 1. Envelope conferido contra a rota (`origem`, `destino`, `classe`, CT). Negativos: replay, correlação, revisão, PASS do agente, autoridade extra, saldo, origem/papel/classe divergentes, CT ausente e CT inesperado. Replay vale por instância do grafo (aceitável em mock; ver limitações) |
| 3 | Caminhos canônicos: L1/L2 na faixa, fora da faixa, L3, falha técnica, ambiente, segurança, verificador simulado; PASS mock não promove conclusão real | **PASS com ressalva** | Testes por rota em `comunicacao.test.ts`. Classificação e eventos passam por `classificarDuvida` / `rotearEvento`. Ambiente só com `ambienteConfirmado` do controlador. L3/aceite param no Presidente. Independência do verificador no mock é declarativa (`independente: true` no cenário) |
| 4 | Orçamento compartilhado e anti-loop; contabilização antes de invocar; troca de papel não renova; sem progresso ou esgotamento param; agentes não alteram autoridade/aceite | **PASS** | `iniciarSessao` antes do mock (`invocacoesMock === 0` no teto). `LIMITE_TICKET`, `LIMITE_CAUSA`, `SEM_PROGRESSO`, `LIMITE_CT`. Resposta com campo de autoridade ou `PASS`/`COMPLETED`/`AUTORIZADO` é rejeitada |
| 5 | Testes F1 preservados; positivos e negativos por rota; ci/typecheck/lint/test/dry-run; regressão legada D02; hashes/diff; parecer do Auditor | **PASS com ressalvas herdadas** | Pacote final: typecheck/lint/test/dry-run exit 0; **84/84**. `esteira:validar` ok, 20 skills. Hooks 192/192. Suíte legada **188 pass / 1 fail / 1 skip**, falha única `orquestrado.test.mjs:428`. Diff da sessão só pacote experimental + docs F2. Auditor 1ª passagem AJUSTE; 2ª AJUSTE leve |
| 6 | Relatório com matriz, resultados, ressalvas, riscos e dúvidas materiais | **PASS** (este documento) | Matriz acima; comandos/exit; pareceres; pendências para homologação. F3 não iniciada |

## Comandos e exit codes

| Comando | Exit | Evidência |
|---|---|---|
| `npm --prefix scripts/esteira-v3 ci` | 0 | `pacote-ci.log` (146 pacotes; 2 low + 7 moderate) |
| `npm --prefix scripts/esteira-v3 run typecheck` | 0 | `final/pacote-typecheck.exit.txt` |
| `npm --prefix scripts/esteira-v3 run lint` | 0 | `final/pacote-lint.exit.txt` |
| `npm --prefix scripts/esteira-v3 test` | 0 (**84/84**) | `final/pacote-test.log` |
| `npm --prefix scripts/esteira-v3 run dry-run` | 0 (`FIM`, executor `falso`) | `final/pacote-dry-run.log` |
| `npm run esteira:validar` | 0 (20 skills) | `pos-ajuste/esteira-validar.log` |
| `npm run esteira:testar` | 1 (hooks 192/192; 188/1/1) | `pos-ajuste/esteira-testar.log` |
| `npm run lint` (raiz) | 1 (55 erros só em `reports/f0-baseline/**`) | `pos-ajuste/lint-raiz.log` |
| `npx eslint apps` | 0 | `pos-ajuste/eslint-apps.exit.txt` |
| `git diff --check` | 0 | `pos-ajuste/git-diff-check.exit.txt` |
| hashes canônicos pré vs pós | 0 diffs | `pos-ajuste/hashes-canonicos-pos-f2.txt` |
| 428 isolado ×5 (pós 1ª implementação) | 3/5 | `428-pos-f2/resumo.txt` |
| 428 isolado ×5 (pós-ajuste) | 5/5 nesta amostra | `pos-ajuste/428-pos-f2/resumo.txt` |

A suíte integral pós-ajuste ainda falhou no 428. A amostra isolada 5/5 **não** cumpre a meta D16 nem substitui a falha da bateria. D02 permanece exceção temporal: intermitência registrada, sem mascarar e sem repetir até obter PASS da suíte.

Lockfile do pacote inalterado nesta atividade. Supply chain reaproveita o `npm ci` e o `npm audit` da entrada F2: 0 high/critical; 2 low + 7 moderate já avaliadas na F1, toolchain de lint.

## Conferência do Auditor

### Primeira passagem

Status focal: **AJUSTE**. Somente leitura; não reexecutou testes nem hashes. Achados tratados antes da 2ª passagem:

1. Testes de `QUESTAO_L3`, `ACEITE_PENDENTE`, `IMPEDIMENTO_SEGURANCA`, `IMPEDIMENTO_OPERACIONAL`, verificador `BLOCKED` e `CT_PROPOSTA` positivo.
2. Asserções de ambiente, autoridade extra e retorno do verificador FAIL ao DEV.
3. Validação de origem, destino, classe e CT do envelope contra a rota.
4. `IMPEDIMENTO_AMBIENTE` só diagnostica com `ambienteConfirmado` do controlador; senão `BLOQUEIO_NAO_CLASSIFICADO`.

### Segunda passagem

Status focal: **AJUSTE leve**. Os quatro ajustes da 1ª passagem foram dados como tratados. Lacunas menores fechadas ou registradas em seguida:

1. Teste de verificador FAIL agora afirma `motivoParada === "SEM_PROGRESSO"` e `destinoParada === "OPERADOR"`.
2. Teste de `CT_INESPERADO` acrescentado.
3. Replay de resposta do agente e igualdade `envelope.ct` × `ctMontado` registrados como limitações desta fase (abaixo).

Depois desse reforço só de testes, o pacote ficou **84/84**. Não houve terceira passagem do Auditor. O parecer não é homologação, não é PASS global e não autoriza F3.

## Limitações e ressalvas para homologação humana

1. **Herdadas da F1 (não convertidas em PASS):** C5 PARCIAL (espiões ≠ isolamento de SO); C6 BLOCKED (negação efetiva de escrita fora não demonstrada); C8 BLOCKED; D16/meta 5/5 do 428 não cumprida na suíte integral. F2 não resolve essas proteções. Integração real continua bloqueada até F4.
2. **D02:** suíte legada 188/1/1, mesma falha intermitente 428 da F1. Amostra isolada pós-ajuste 5/5 não prova correção. Sem falha nova. Lint raiz falha pelos mesmos 55 erros em reports ignorados.
3. **Mock F2:** independência do verificador é flag do cenário. Replay de `solicitacaoId` vale na instância do grafo. MemorySaver não prova durabilidade nem retenção (isso é F3).
4. **CT:** presença exigida ao cruzar para o Conselho; `montarCtCurto` monta o CT do controlador. Igualdade campo a campo entre `envelope.ct` e o CT montado não foi implementada nesta fase.
5. **Resposta do agente:** correlação, sessão e sequência são conferidas por eco. Unicidade da resposta no laço FAIL→DEV não tem registro próprio além do orçamento e do anti-loop.
6. **`IMPEDIMENTO_TECNICO` alegado pelo agente:** o controlador consulta `rotearEvento(GATE FAIL)` e encerra a run mock com esse motivo, em vez de reabrir desenvolvimento automaticamente. Ambiente alegado sem confirmação para fechado.
7. Sem commit/push nesta atividade. Sem F3. Sem alteração da develop, da fila, do estado ou da esteira vigente.

## Diff da sessão (não commitado)

Modificados: `scripts/esteira-v3/src/index.ts`, `scripts/esteira-v3/src/ponte/tipos.ts`, `scripts/esteira-v3/test/helpers.ts`.

Não rastreados: `docs/esteira/evolucao-est-v3/F2-PREFLIGHT.md`, `docs/esteira/evolucao-est-v3/F2-RELATORIO.md`, módulos F2 em `scripts/esteira-v3/src/{comunicacao,efeitos/executores-mock,grafo/comunicacao,grafo/estado-comunicacao,grafo/nos-comunicacao}` e `scripts/esteira-v3/test/comunicacao.test.ts`.

Canônicos intactos: FILA `f21bbf87…`, `atual.json` `660dd059…`, `esteira.config.json` `d7d83a82…`.

## Pendências para homologação humana

- Homologar ou recusar a F2 como simulação, mantendo D01/D02/D03.
- Decidir se as limitações de mock (verificador declarativo, replay por instância, CT sem igualdade campo a campo, replay de resposta) ficam aceitáveis até a F3 ou exigem ajuste antes.
- Confirmar que C5/C6/C8 e D16 seguem condição da F4, não da F2.
- Conferir de forma independente logs, hashes e diff, se o Presidente exigir evidência além deste relatório e do parecer focal.
- F3 só após homologação F2 e decisões de checkpoint/retenção.

## Encaminhamento

Entrega experimental F2-COMUNICACAO pronta para homologação humana, com as ressalvas acima. Não iniciar F3. Sem publicação automática.
