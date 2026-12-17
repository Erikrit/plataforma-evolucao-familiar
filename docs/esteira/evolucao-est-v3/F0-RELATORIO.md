# EST-V3 LangGraph — Relatório da F0-BASELINE e proposta da F1

**Status: PROPOSTA, não homologada.** Não é fonte canônica, não altera regra, critério, estado, fila nem infraestrutura vigente. A F1 só começa depois da homologação humana da F0 (Presidente). Escrito em 17/12/2026, branch `experimento/est-v3-langgraph`, HEAD `a249ab4`, sem commit. Artefatos brutos em `reports/f0-baseline/` (ignorado pelo Git; cópia local, não versionada).

## 1. Baseline e refs

| Item | Valor |
|---|---|
| Worktree | limpa (`git status` vazio) antes e depois de toda a F0 |
| Branch/HEAD | `experimento/est-v3-langgraph` = `origin/experimento/est-v3-langgraph` = `a249ab4`; base documentada `283aafd` |
| `origin/develop` | `9402ce2`, 6 commits à frente de `283aafd` (`283aafd` é ancestral). Tocam jogos/fundação e, na esteira, `FILA.md`, `estado/atual.json` e tickets do PILOTO-01. **Nenhum** arquivo de `scripts/`, `esteira.config.json`, `.claude/`, `AGENTS.md`, `docs/agents/` ou `docs/produto/` mudou. O estado/fila divergente é do PILOTO-01 e não foi tocado aqui. |
| Ambiente | Windows 11 (10.0.26300), Node 24.24.0, npm 11.21.3; Linux via Docker `node:24` (Node 24.24.0, kernel 6.6 WSL2); `claude.exe` 2.1.351 presente, **nenhuma sessão real foi aberta** |
| `node_modules` | ausente; `scripts/esteira/*.mjs` são ESM puro, sem dependência externa |

## 2. Testes efetivamente realizados

| # | Teste | Resultado real |
|---|---|---|
| 1 | `npm run esteira:validar` | `ok: true`, 0 erros, 20 skills |
| 2 | `npm run esteira:testar` (Windows, 491,7 s) | `testar-hooks` 192/192; `node --test` 190 testes: **188 pass, 1 fail, 1 skip** (skip = `verificar-tela` sem navegador). Falha: `orquestrado.test.mjs:428` |
| 3 | Falha isolada, 3 conjuntos de execuções (Windows) | ver §3.1 |
| 4 | 6 suítes do núcleo no Linux (roteamento, anti-loop, executar-bloco, arvore-processos, publicacao, orquestrado) | 84 testes: 80 pass, **4 fail** (sem `--init`); com `--init`: 3 fail |
| 5 | Intervenções em cópia descartável no container (nada no repositório) | ver §3.2 |
| 6 | Árvore de processos real no Windows (3 níveis, raiz viva e raiz morta) | 0 processos restantes nos dois cenários |
| 7 | Compatibilidade LangGraph (diretório temporário **fora** do repositório) | ver §4 |

Não executados: QG-1/QG-2/QG-3, `lint`/`typecheck`/testes dos apps, `verificar-tela`, qualquer sessão `claude` real, publicação, Git de escrita.

## 3. Diagnóstico das falhas de processos, timeout e recuperação

O `EXPERIMENTO-LANGGRAPH.md` registra cinco falhas de árvore de processos/timeout pendentes, vistas num snapshot parcial por GitHub. **Não foi possível provar que as falhas abaixo são as mesmas cinco** nem reproduzir aquele ambiente.

### 3.1 Windows — `orquestrado.test.mjs:428` (retomada automática após TIMEOUT)

- **Fato:** o resultado em falha é `PARAR/TIMEOUT_SESSAO` com 2 sessões. O prazo de DEV (2000 ms) do teste vale também para a 2ª sessão, que roda um QG-1 real (spawn de `node` e `git`).
- **Medição:** com a máquina ociosa o QG-1 levou 860–1058 ms (6 execuções); 10/10 passes da falha isolada e 6/6 instrumentadas. Nas execuções feitas enquanto a sessão de trabalho também rodava subagentes, instalações e contêineres, houve 10 falhas e 2 passes (baseline completo, suíte completa instrumentada, 5 isoladas em cópia, 3 de 4 isoladas no original). Logs: `diag/flaky-10x.log`, `diag/original-isolado.log`, `diag/isolado.log`, `diag/orquestrado-completo.log`.
- **Conclusão sustentada:** o teste é sensível a carga/tempo; a margem de ~1 s do QG-1 sobre 2 s some sob carga. **Não** foi isolada a parcela de cada fase (QG-1 × consulta CIM de ~1,5 s por timeout); “fragilidade do teste, não do gerenciamento de processos” é hipótese plausível, não provada.
- A cópia instrumentada em `diag/` tem falha extra no teste AP por caminho relativo da cópia; é artefato da cópia, **não** evidência.

### 3.2 Linux — executar-bloco / arvore-processos

Resultado por **intervenção** em cópia descartável (container `node:24 --init`, 32 testes de `executar-bloco` + `arvore-processos`):

| Intervenção na cópia | Falhas |
|---|---|
| nenhuma, sem `--init` | 4: `I — timeout`, `neto vivo`, `retomada única`, `Ctrl+C` |
| nenhuma, com `--init` | 3: `I — timeout`, `retomada única`, `Ctrl+C` |
| A: `listarProcessos` ignora zumbis (stat `Z`) | 3 |
| A + B: fixture do teste `FILHO` com `detached` fora do Windows | 2 (`retomada única`, `Ctrl+C`) |
| A + B + C: `vivo()` (executar-bloco.mjs:99 e o do teste) ignora zumbis | **0 (32/32)** |
| B + C, sem A | 3 (inclui `neto vivo`) |

Causas, com o grau de prova:

1. **`I — timeout`: defeito de fixture, provado por intervenção.** O passo `FILHO` do teste (`executar-bloco.test.mjs`, ~linha 56) cria o filho sem `detached`; em POSIX `kill(-pid)` falha com ESRCH e o filho sobrevive. Em produção `sessoes.mjs:422` usa `detached` fora do Windows, mas a **correção do encerramento depende dessa flag do chamador** (acoplamento não coberto por teste).
2. **`neto vivo` só sem `--init`: ambiente, provado.** Sem init como PID 1 o órfão vira zumbi permanente.
3. **`retomada única` e `Ctrl+C`: zumbi contado como vivo, provado só pela combinação A+B+C.** O filho direto do controlador, morto por SIGKILL, é zumbi até o event loop recolhê-lo; `ps` o lista e `process.kill(pid, 0)` o aceita; `arvore.vivos` espera com `Atomics.wait` (bloqueia o loop) e conta o zumbi (experimento `diag/arvore-linux.log`: zumbi `Zs` após `vivos`, sumiu 1,5 s depois). Nenhuma das correções isolada resolve. **Impacto em produção (Linux) é inferido**, não demonstrado com sessão real. No Windows o conceito de zumbi não existe.

Nada foi corrigido (proibido na F0). As três mudanças acima foram aplicadas só em cópia descartável.

### 3.3 Windows — árvore de processos real

Raiz + filho + neto: `fotografar`, `taskkill /T /F` e `vivos` deixaram 0 processos, inclusive com a raiz morta antes (órfãos achados pela cadeia de pais). Cada consulta da tabela via PowerShell/CIM custa 1,2–1,7 s; encerrar + confirmar leva ~3 s. Amostra: n=1 por cenário (`diag/arvore-real.log`). Risco **não testado**: reutilização de PID na cadeia de pais.

### 3.4 Classificação

| Achado | Natureza | Destino proposto |
|---|---|---|
| Teste 428 sensível a carga | fragilidade de teste (hipótese) | débito registrado; ticket de correção na esteira vigente, não na F0 |
| Zumbi contado como vivo (POSIX) | defeito de código (provado em cópia) | ticket de correção na esteira vigente; **Linux não suportado** para execução automática até lá |
| Fixture `FILHO` sem `detached` | defeito de teste | mesmo ticket |
| Órfão sem init no container | ambiente | documentar `--init` |

## 4. Compatibilidade Node / TypeScript / LangGraph / SQLite

**Registro npm e documentação oficial** (`docs.langchain.com/oss/javascript/langgraph/{persistence,checkpointers}`): `@langchain/langgraph` 1.8.1 (node ≥18; peers `zod ^3.25.32 || ^4.2.0` e `@langchain/core ^1.3.4`); `@langchain/core` 1.5.6 (node ≥20); `@langchain/langgraph-checkpoint-sqlite` 1.1.1 → `better-sqlite3` 12.11.1 (addon nativo; a 13.x exige node ≥22). A documentação descreve o `SqliteSaver` como “ideal para experimentação e fluxos locais”. `typescript` no registro está em 7.0.2; o repositório fixa `^5.8.2` nos apps — decisão de versão pendente.

**Spike real** (versões exatas, diretório temporário, `reports/f0-baseline/spike-langgraph/`, Windows/Node 24.24.0):

| Cenário | Resultado |
|---|---|
| `npm install` das 4 dependências | ok; `npm audit`: 0 vulnerabilidades; addon nativo presente |
| `npm ci --ignore-scripts` | **quebra** o `better-sqlite3` (sem `.node`) |
| Estado gravado num processo e lido noutro; `invoke(null)` em thread concluída | estado preservado; nó **não** reexecutado |
| Crash (`exit(9)`) dentro do nó **depois** do efeito e antes do checkpoint; retomada com `invoke(null)` | o nó **reexecutou: efeito gravado 2×** (entrega *at-least-once*); `getState().next` veio vazio, portanto não serve para saber se há trabalho pendente |
| Tracing sem variável de ambiente | 0 requisições |
| `LANGSMITH_TRACING=true` + chave falsa + endpoint local | a biblioteca enviou `GET /info` e `POST /runs/multipart` sem o código chamar nada |

Documentação oficial confirma o mesmo comportamento: `interrupt()`/retomada reexecuta o nó desde o início, replay reexecuta chamadas externas, durabilidade `sync` ainda pode perder checkpoints recentes e crash antes do 1º checkpoint é indistinguível de “nunca invocada” (a documentação recomenda registrar a admissão fora do checkpointer).

**Não verificado:** Linux e Node 20/22 para o spike; `z.toJSONSchema` do zod 4 com objetos estritos; modo de permissões do Node; compatibilidade do TypeScript 7.

## 5. Componentes existentes: reutilizar, adaptar ou deixar

| Componente | Decisão proposta | Observação |
|---|---|---|
| `roteamento.mjs` (`rotearEvento`, `classificarDuvida`, `montarCtCurto`, `LIMITES`) | **reutilizar por ponte** | puro, sem efeito ao importar |
| `anti-loop.mjs` (orçamento, `assinaturaFalhas`, `detectarEnfraquecimento`) | **reutilizar por ponte** | orçamento fica aqui, nunca no estado do grafo |
| `faixa-delegada.mjs`, `falha-herdada.mjs` | reutilizar por ponte (herdada só como dado em F1) | |
| `executar-bloco.mjs` (lock cross-worktree, journal atômico, `recuperar`) | **reutilizar sem copiar**; fonte de reconciliação | F1 não o chama; F3 define a fronteira |
| `arvore-processos.mjs` | adaptar **só após** ticket de correção POSIX | F1 não abre processos |
| `sessoes.mjs` (`criarExecutorClaude`, args fixos, sem shell) | adaptar na F4 | sem tocar até lá |
| `publicacao.mjs`, `publicar-ticket.mjs`, `ativacao.mjs` | **não** reaproveitar em F1–F3; só por porta com publicador vigente | ativação do controlador anterior suspensa |
| `fila.mjs`, `FILA.md`, `estado/atual.json` | somente leitura; sem segundo backlog | |
| `qg.mjs`, verificador, hooks, `permissoes-sessao.mjs` | intocados | |

## 6. Pareceres e auditoria (agentes realmente invocados)

- arquitetura-produto (`f4b6f9e0-9d19-44c8-bf37-58a4b452a515`), inclusao-seguranca (`c4f3eec6-c7f2-4dcb-ba97-7d393b0142a9`) e guardiao-produto (`1a47cf4c-65a3-41f3-b3c9-b3245851ccaf`): sem conflito com governança; riscos principais: nó com efeito reexecutável, telemetria, cadeia de suprimentos, addon nativo, segunda fonte de verdade, lint/QG ao adicionar pacote. IDs são das invocações desta sessão.
- auditor-produto (`59f23b26-6883-4daf-8b99-70facbed35c3`), **QP4 = AJUSTE**. Tratado depois dele: contagens do flaky refeitas e rastreadas a logs (§3.1); causa POSIX re-testada por intervenção e a conclusão limitada ao que foi provado (§3.2); spike salvo em `reports/` com cenário de crash e controle sem tracing (§4); critérios da F1 refeitos (§8). O Auditor **não** reaprovou a versão ajustada; este relatório continua dependendo de revisão humana. Não houve revisão independente de segurança humana.

## 7. ADR proposta — ADR-EST-V3-LG-001 (não adotada)

1. **Contexto:** a esteira vigente tem controlador próprio (`.mjs`) com lock, journal, anti-loop, roteamento e publicador testados; o experimento avalia LangGraph como camada de fluxo.
2. **Decisão proposta:** LangGraph.js orquestra o **fluxo** (StateGraph). A **decisão** continua nas funções puras existentes, importadas por ponte tipada, não copiadas. O estado do grafo guarda só ponteiros (ticket, SHA, fingerprint, resultado das decisões), nunca fila, orçamento ou conteúdo de ticket.
3. **Efeitos:** nó de decisão nunca tem efeito; todo efeito passa por porta injetada com chave de idempotência (`blocoId` + tentativa) e reconciliação pelo journal/lock vigentes. O checkpoint **não** é prova de efeito (evidência §4: efeito duplicado após crash). Nada de `interrupt()` num nó com efeito. Em F1 a “admissão” é só mock em memória — não é fila nem journal.
4. **Dependências:** versões exatas, lockfile do pacote, `npm ci`, sem LangSmith e sem plataforma LangGraph, variáveis `LANGSMITH_*`/`LANGCHAIN_*`/`LANGGRAPH_*` removidas antes de importar a biblioteca, e verificado por teste.
5. **Persistência:** `MemorySaver` na F1; SQLite apenas na F3, mediante decisão L3 sobre o addon nativo (instalação exige scripts de instalação, incompatível com `--ignore-scripts`) ou alternativa.
6. **Suporte:** execução automática só no Windows e **só após** correção dos defeitos POSIX da esteira vigente; F1–F3 são mock/dry-run.
7. **Consequências:** nova superfície de dependências; segundo runtime a manter; ganho esperado em grafo explícito, retomada e HITL, a ser medido na F6.

## 8. Pacote de implementação da F1 (proposta; não iniciado)

**Nome:** F1 — esqueleto isolado, contrato v1 fechado e dry-run com executor falso.

**Local (L3):** `scripts/esteira-v3/` — fora de `workspaces` (`apps/*`), ignorado pelo `eslint .` raiz (`scripts/**`), fora da regra `^scripts/esteira/` do detector de controle. Pacote próprio: `package.json`, `tsconfig.json`, lockfile e `.npmrc` locais. **Observações:** (a) qualquer `package.json`/`tsconfig*.json` casa com `tocaControle` do detector vigente e deve ser revisado como controle (ESPECIFICACAO §6.2); (b) novos arquivos sob `scripts/` entram no fingerprint (`esteira.config.json` só ignora estado, evidências, REGISTRO e tickets) e **invalidariam evidência de tickets abertos se fossem mesclados à `develop`** — outro motivo para a adoção ser decisão separada; (c) o QG-1 e o `esteira:testar` vigentes **não** exercitam o pacote.

**Escopo:** (1) contrato v1 do `CONTRATO.md` em zod estrito **e exportado como JSON Schema** com `additionalProperties: false`; (2) `StateGraph` com nós `PREFLIGHT → ADMISSAO(mock) → SELECIONAR → DEV(mock) → VERIFICACAO(mock) → DECIDIR → PARADA | FIM`; (3) ponte tipada para `roteamento`, `anti-loop`, `faixa-delegada`; (4) executor falso rotulado `falso` no resultado; (5) comando `dry-run`; (6) `MemorySaver`.

**Fora do escopo:** SQLite, sessão `claude`/Cursor, subprocesso, Git, rede, escrita fora do pacote, qualquer chamada a `publicacao`/`ativacao`/`executar-bloco`, mudança em controle vigente, segundo backlog.

**Critérios de aceite (todos com saída real):**

1. **Comandos próprios do pacote:** `npm --prefix scripts/esteira-v3 ci`, `run typecheck`, `run lint`, `test`, com exit 0 e saída anexada.
2. **Contrato:** teste varre o JSON Schema exportado e falha se qualquer objeto não tiver `additionalProperties: false`; rejeita campo extra, enum desconhecido, JSON malformado, múltiplas respostas, `solicitacaoId` repetido (replay) e referência fora do repositório (matriz D). Limites de tamanho cobertos.
3. **Paridade das decisões:** um fixture por ID **A–F, AA–AK3 e AL–AQ** que o módulo puro cobre, com saída esperada congelada a partir de `roteamento.mjs`/`anti-loop.mjs` vigentes; a lista de IDs fica no teste e qualquer ID sem fixture é lacuna declarada. O grafo decide igual ao módulo, nunca por regra própria.
4. **Efeito mock uma vez:** porta de efeito com chave de idempotência; teste reexecuta o mesmo nó (replay e retomada) e o contador do efeito é 1. O teste declara que “crash” simulado é exceção injetada e **não** prova durabilidade.
5. **Telemetria:** teste hermético, com servidor local e `LANGSMITH_*`/`LANGCHAIN_*` definidos, prova 0 requisições; a F1 não instala `@langchain/langgraph-checkpoint-sqlite` nem `langsmith` direto.
6. **Sem efeitos:** execução dos testes com o modelo de permissões do Node (`--permission`, a verificar na F1) ou espiões de `child_process`/`net`/`fs`, negando subprocesso, rede e escrita fora do pacote; grep complementar, nunca único.
7. **Fontes canônicas intactas:** SHA-256 de `FILA.md`, `estado/atual.json`, `esteira.config.json` e dos `.claude/hooks` antes e depois, idêntico.
8. **Regressão vigente:** `npm run esteira:validar` = `ok`, 20 skills; `npm run esteira:testar` = `testar-hooks` 192/192 e `node --test` 190 testes sem nenhuma falha nova (baseline: 188 pass, 1 skip e o intermitente `orquestrado.test.mjs:428`, que deve passar rerodado isolado em máquina ociosa); `npm run lint` raiz sem diferença.
9. **Isolamento Git:** `git status` mostra apenas `scripts/esteira-v3/**`; nenhum arquivo vigente editado; nada commitado pelo agente.
10. **Supply chain:** `npm ls`, `npm audit` e lista de dependências diretas anexados; versões exatas, lockfile versionado, `.npmrc` com `ignore-scripts=true` (a F1 não precisa do addon).
11. **Fail-closed:** estado ausente, corrompido ou de versão desconhecida para com motivo, nunca segue.

**Dependência de F0 → F1:** homologação humana da F0 e decisões L3 de §9. A F1 não corrige os defeitos POSIX.

## 9. Decisões materiais (nenhuma foi tomada por agente)

| # | Decisão | Nível proposto | Recomendação |
|---|---|---|---|
| D1 | Homologar a F0 e que evidência vale (este relatório + leitura da ADR) | L3 / Presidente | decidir após ler §3–§8 |
| D2 | Local do pacote F1 | L2 na branch; adoção L3 | `scripts/esteira-v3/` |
| D3 | Admitir dependências de terceiros (`@langchain/*`, `zod`), versões, lockfile, proibir LangSmith | L2 com segurança; adoção L3 | admitir só nas condições da ADR |
| D4 | Defeitos POSIX e teste 428: corrigir **antes** da F4? | L2 | abrir ticket de correção na esteira vigente fora do PILOTO-01; só então considerar Linux |
| D5 | Base da branch (`283aafd` × `origin/develop` `9402ce2`) | L1 (controles intactos) | manter `283aafd` até a F1; reconciliar na F6 |
| D6 | TypeScript 5.x (repo) × 7.x (registro) no pacote | L2 | fixar 5.x enquanto não houver validação |
| D7 | Addon nativo `better-sqlite3` na F3 ou alternativa | L3 | decidir na F3, não antes |
| D8 | Risco residual do isolamento de SO (EST3-T03 ausente) na F4 | L3 | exigir decisão registrada antes de sessão real |
| D9 | Política de retenção/redação de checkpoints | L3 | definir antes da F3 |

## 10. Limitações da F0

- Falhas do snapshot original não reproduzíveis; correspondência com as 4/3 falhas Linux não provada.
- Causa do teste 428 por hipótese; sem medição por fase.
- Impacto do zumbi em produção Linux inferido; nenhuma sessão `claude` real; nenhuma execução em Linux nativo (só Docker/WSL2) nem segunda máquina Windows.
- Spike: n=1 por cenário; só Windows/Node 24; sem Linux, sem Node 20/22.
- `verificar-tela` pulado; QG, apps e hooks reais não exercitados além de `testar-hooks` (que declara usar heurística textual).
- Pareceres: três especialistas e o Auditor foram agentes reais, mas com leitura parcial dos arquivos (declarado por eles); sem revisão humana de segurança.
- A F0 não prova que o LangGraph traz ganho; isso é medido na F6.
