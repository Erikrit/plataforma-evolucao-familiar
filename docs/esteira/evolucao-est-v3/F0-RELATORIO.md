# EST-V3 LangGraph — Relatório da F0-BASELINE e proposta da F1

**Status: PROPOSTA, não homologada.** Não é fonte canônica, não altera regra, critério, estado, fila nem infraestrutura vigente. A F1 só começa depois da homologação humana da F0 (Presidente). Baseline escrita em 17/12/2026 (commit `e1a533c`); **errata e critérios consolidados** na F0-REAUDITORIA do mesmo dia (HEAD `cf06103` + alterações locais desta atividade). Artefatos brutos em `reports/f0-baseline/` (ignorado pelo Git; cópia local, não versionada), inclusive `MANIFESTO-SHA256.txt` e `reauditoria-npm.log`. Registro: `F0-REAUDITORIA.md`.

## 1. Baseline e refs

| Item | Valor |
|---|---|
| Worktree | limpa (`git status` vazio) antes e depois da F0 baseline; na reauditoria, limpa em `cf06103` antes das edições documentais |
| Branch/HEAD | `experimento/est-v3-langgraph` = `origin` em `cf06103` na reauditoria; baseline publicada em `e1a533c`; base de controles `283aafd` |
| `origin/develop` | Na baseline: `9402ce2`. Na reauditoria: `f4b5705`. `283aafd` permanece ancestral. Tocam jogos/fundação e, na esteira, `FILA.md`, `estado/atual.json` e tickets do PILOTO-01. **Nenhum** arquivo de `scripts/`, `esteira.config.json`, `.claude/`, `AGENTS.md`, `docs/agents/` ou `docs/produto/` mudou. O estado/fila divergente é do PILOTO-01 e não foi tocado aqui. |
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
- **Medição (errata da reauditoria):** com a máquina ociosa o QG-1 levou 860–1058 ms (6 execuções); 10/10 passes da falha isolada e 6/6 instrumentadas (**16/16** sustentados por `diag/flaky-10x.log`). Sob condições adversas **não medidas** (sessão de trabalho com subagentes/instalações/contêineres), os logs sustentam **10 falhas e 1 passe (1/11)**: `testar-1.log` (1 fail), `orquestrado-completo.log` (1 fail), `isolado.log` (5 fails), `original-isolado.log` (3 fails + 1 pass em `orig1`). A contagem anterior “10 falhas e 2 passes (2/12)” **não** é rastreável aos logs e foi retirada. Os rótulos “ocioso”/“carga” são narrativa, sem medição de CPU.
- **Conclusão sustentada:** o teste é sensível a carga/tempo; a margem de ~1 s do QG-1 sobre 2 s some sob condições adversas. **Não** foi isolada a parcela de cada fase (QG-1 × consulta CIM de ~1,5 s por timeout); “fragilidade do teste, não do gerenciamento de processos” é hipótese plausível, não provada.
- A cópia instrumentada em `diag/` tem falha extra no teste AP por caminho relativo da cópia; é artefato da cópia, **não** evidência.

### 3.2 Linux — executar-bloco / arvore-processos

Resultado por **intervenção** em cópia descartável (container `node:24 --init`, 32 testes de `executar-bloco` + `arvore-processos`):

| Intervenção na cópia | Falhas | Log |
|---|---|---|
| nenhuma, sem `--init` | 4: `I — timeout`, `neto vivo`, `retomada única`, `Ctrl+C` | `linux-docker-sem-init.log` |
| nenhuma, com `--init` | 3: `I — timeout`, `retomada única`, `Ctrl+C` | `linux-docker-com-init.log` |
| A: `listarProcessos` ignora zumbis (stat `Z`), com `--init` | 3 | `diag/linux-intervencao-A-*.log` |
| A + B: fixture `FILHO` com `detached`, com `--init` | 2 (`retomada única`, `Ctrl+C`) | `diag/linux-intervencao-B-*.log` |
| A + B sem `--init` (linha C ausente da tabela original) | 2; `neto vivo` passa | `diag/linux-intervencao-C-*.log` |
| A + B + C: `vivo()` ignora zumbis | **0 (32/32)** | `diag/linux-intervencao-D-*.log` (modo `--init` dos logs D/E **não** arquivado no comando) |
| B + C, sem A | 3 (inclui `neto vivo`) | `diag/linux-intervencao-E-*.log` |

Causas, com o grau de prova:

1. **`I — timeout`: defeito de fixture, provado por intervenção.** O passo `FILHO` do teste (`executar-bloco.test.mjs`, ~linha 56) cria o filho sem `detached`; em POSIX `kill(-pid)` falha com ESRCH e o filho sobrevive. Em produção `sessoes.mjs:422` usa `detached` fora do Windows, mas a **correção do encerramento depende dessa flag do chamador** (acoplamento não coberto por teste).
2. **`neto vivo` sem `--init`: ambiente, com ressalva.** Sem init como PID 1 o órfão vira zumbi permanente; a linha C mostra que o filtro de zumbis (A) já faz `neto vivo` passar sem `--init`, relativizando o rótulo exclusivo “ambiente”.
3. **`retomada única` e `Ctrl+C`: zumbi contado como vivo, provado pela combinação A+B+C.** O filho direto do controlador, morto por SIGKILL, é zumbi até o event loop recolhê-lo; `ps` o lista e `process.kill(pid, 0)` o aceita; `arvore.vivos` espera com `Atomics.wait` (bloqueia o loop) e conta o zumbi (experimento `diag/arvore-linux.log`: zumbi `Zs` após `vivos`, sumiu 1,5 s depois). Testado: A sozinha, A+B, B+C sem A e a combinação A+B+C; **A+C não foi testado**. Texto correto: “A sozinha, B+C sem A e A+B sem C não resolvem; A+C não foi testado”. **Impacto em produção (Linux) é inferido**, não demonstrado com sessão real. No Windows o conceito de zumbi não existe.

Nada foi corrigido (proibido na F0). As três mudanças acima foram aplicadas só em cópia descartável.

### 3.3 Windows — árvore de processos real

Raiz + filho + neto: `fotografar`, `taskkill /T /F` e `vivos` deixaram 0 processos, inclusive com a raiz morta antes (órfãos achados pela cadeia de pais). Cada consulta da tabela via PowerShell/CIM custa 1,2–1,7 s; encerrar + confirmar leva ~3 s. Amostra: n=1 por cenário (`diag/arvore-real.log`). Risco **não testado**: reutilização de PID na cadeia de pais.

### 3.4 Classificação

Alinhado à **EST-F0-D06**: registrar dívida técnica; **não** abrir segunda demanda ativa nem modificar `develop` agora; correção/testes em branch experimental ou pacote técnico aprovado; backport separado quando necessário. Execução automática no SO alvo bloqueada até provas de encerramento e reconciliação. Local do registro: este relatório §3.4 + `F0-REAUDITORIA.md` (dono L2 a nomear na homologação).

| Achado | Natureza | Destino proposto |
|---|---|---|
| Teste 428 sensível a carga | fragilidade de teste (hipótese) | dívida registrada; correção em branch experimental/pacote técnico; **não** na F0 nem como segunda demanda |
| Zumbi contado como vivo (POSIX) | defeito de código (provado em cópia) | mesma dívida; **Linux não suportado** para execução automática até lá |
| Fixture `FILHO` sem `detached` | defeito de teste | mesma dívida; tratar fixture e CTL reais separadamente |
| Órfão sem init no container | ambiente | documentar `--init` |

## 4. Compatibilidade Node / TypeScript / LangGraph / SQLite

**Registro npm e documentação oficial** (`docs.langchain.com/oss/javascript/langgraph/{persistence,checkpointers}`): `@langchain/langgraph` 1.8.1 (node ≥18; peers `zod ^3.25.32 || ^4.2.0` e `@langchain/core ^1.3.4`); `@langchain/core` 1.5.6 (node ≥20; **dependência direta** `zod ^4.6.6` — na prática zod 3 fica excluído e `z.toJSONSchema` é o caminho); `@langchain/langgraph-checkpoint-sqlite` 1.1.1 → `better-sqlite3` 12.11.1 (addon nativo; a 13.x exige node ≥22). `langsmith@0.16.1` é transitivo obrigatório do core: “sem LangSmith” = **sem uso e sem tráfego**, não ausência do pacote. A documentação descreve o `SqliteSaver` como “ideal para experimentação e fluxos locais”. `typescript` no registro está em 7.0.2; o repositório fixa `^5.8.2` nos apps — EST-F0-D08: TS 5.x no pacote.

**Spike real** (versões exatas, diretório temporário, `reports/f0-baseline/spike-langgraph/`, Windows/Node 24.24.0; reauditoria em pasta temp com o mesmo lockfile):

| Cenário | Resultado | Evidência |
|---|---|---|
| `npm install` das 4 dependências | ok; addon nativo presente | baseline (relatado); lockfile versionado |
| `npm audit` | 0 vulnerabilidades (61 pacotes) | `reauditoria-npm.log` |
| `npm ci --ignore-scripts` | exit 0, **0** binários `.node`; import de `SqliteSaver` falha (“Could not locate the bindings file”) | `reauditoria-npm.log` |
| Estado gravado num processo e lido noutro; `invoke(null)` em thread concluída | estado preservado; nó **não** reexecutado | `resultado.log` |
| Crash (`exit(9)`) dentro do nó **depois** do efeito e antes do checkpoint; retomada com `invoke(null)` | o nó **reexecutou: efeito gravado 2×** (entrega *at-least-once*); `getState().next` veio vazio | `resultado.log` |
| Tracing “padrão” | 0 requisições ao endpoint local (o driver ainda definiu `LANGSMITH_ENDPOINT`) | `resultado.log` |
| `LANGSMITH_TRACING=true` + chave falsa + endpoint local | `GET /info` e `POST /runs/multipart` sem o código chamar nada | `resultado.log` |

O spike usa `SqliteSaver`; a F1 usa `MemorySaver` — o at-least-once **não** se transfere automaticamente. O `spike.mjs` atribui `process.env` depois dos `import` (içamento); a biblioteca leu o ambiente de forma tardia — o controle correto é sanear o ambiente do processo e testar na fronteira, não só “antes do import”.

Documentação oficial confirma o mesmo comportamento: `interrupt()`/retomada reexecuta o nó desde o início, replay reexecuta chamadas externas, durabilidade `sync` ainda pode perder checkpoints recentes e crash antes do 1º checkpoint é indistinguível de “nunca invocada” (a documentação recomenda registrar a admissão fora do checkpointer).

**Não verificado:** Linux e Node 20/22 para o spike; `z.toJSONSchema` do zod 4 com objetos estritos e `tsc` 5.x (a F1 é o primeiro teste real); restrição de rede via `--permission` (Node 24 **não** tem `--allow-net`).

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

- arquitetura-produto (`f4b6f9e0-9d19-44c8-bf37-58a4b452a515`), inclusao-seguranca (`c4f3eec6-c7f2-4dcb-ba97-7d393b0142a9`) e guardiao-produto (`1a47cf4c-65a3-41f3-b3c9-b3245851ccaf`): sem conflito com governança; riscos principais: nó com efeito reexecutável, telemetria, cadeia de suprimentos, addon nativo, segunda fonte de verdade, lint/QG ao adicionar pacote.
- auditor-produto (1ª passagem `59f23b26-6883-4daf-8b99-70facbed35c3`): **QP4 = AJUSTE**. Ajustes pós-parecer: contagens, POSIX, spike e critérios — sem reapreciação naquele momento.
- auditor-produto (F0-REAUDITORIA `bccbce2f-bf39-4a4b-b850-b94295fcfcef`): **QP4 = AJUSTE** (não PASS, não BLOQUEADO). Ressalvas: contagem “2/12” sem rastro; duas linhas do spike sem log; §3.4/D4 × D06; critérios 2/3/6/8/9/11 não verificáveis como escritos; delta do parecer ainda fora do relatório. Condições mínimas tratadas nesta versão do relatório e em `F0-REAUDITORIA.md`. Homologação **não** registrada. Não houve revisão independente de segurança humana.

## 7. ADR proposta — ADR-EST-V3-LG-001 (não adotada)

1. **Contexto:** a esteira vigente tem controlador próprio (`.mjs`) com lock, journal, anti-loop, roteamento e publicador testados; o experimento avalia LangGraph como camada de fluxo.
2. **Decisão proposta:** LangGraph.js orquestra o **fluxo** (StateGraph). A **decisão** continua nas funções puras existentes, importadas por ponte tipada, não copiadas. O estado do grafo guarda só ponteiros (ticket, SHA, fingerprint, resultado das decisões), nunca fila, orçamento ou conteúdo de ticket.
3. **Efeitos:** nó de decisão nunca tem efeito; todo efeito passa por porta injetada com chave de idempotência estável por efeito lógico (independente do número da tentativa; identidade e reconciliação versionadas na F3) e reconciliação pelo journal/lock vigentes. O checkpoint **não** é prova de efeito (evidência §4: efeito duplicado após crash). Nada de `interrupt()` num nó com efeito. Em F1 a “admissão” é só mock em memória — não é fila nem journal.
4. **Dependências:** versões exatas, lockfile do pacote, `npm ci`, sem uso/tráfego LangSmith e sem plataforma LangGraph; ambiente do processo saneado (`LANGSMITH_*`/`LANGCHAIN_*`/`LANGGRAPH_*`) e verificado por teste na fronteira (a biblioteca pode ler env tardiamente).
5. **Persistência:** `MemorySaver` na F1; SQLite apenas na F3, mediante decisão L3 sobre o addon nativo (instalação exige scripts de instalação, incompatível com `--ignore-scripts`) ou alternativa.
6. **Suporte:** F1–F3 são mock/dry-run, sem sessões reais; antes da F4 corrigir e validar a dívida Windows/POSIX, comprovar encerramento de processos e isolamento/permissões no SO alvo. Nenhum SO está autorizado para execução automática pela F0.
7. **Consequências:** nova superfície de dependências; segundo runtime a manter; ganho esperado em grafo explícito, retomada e HITL, a ser medido na F6.

## 8. Pacote de implementação da F1 (proposta; não iniciado)

**Nome:** F1 — esqueleto isolado, contrato v1 fechado e dry-run com executor falso.

**Local (L3):** `scripts/esteira-v3/` — fora de `workspaces` (`apps/*`), ignorado pelo `eslint .` raiz (`scripts/**`), fora da regra `^scripts/esteira/` do detector de controle. Pacote próprio: `package.json`, `tsconfig.json`, lockfile e `.npmrc` locais. **Observações:** (a) qualquer `package.json`/`tsconfig*.json` casa com `tocaControle` do detector vigente e deve ser revisado como controle (ESPECIFICACAO §6.2); (b) novos arquivos sob `scripts/` entram no fingerprint (`esteira.config.json` só ignora estado, evidências, REGISTRO e tickets) e **invalidariam evidência de tickets abertos se fossem mesclados à `develop`** — outro motivo para a adoção ser decisão separada; (c) o QG-1 e o `esteira:testar` vigentes **não** exercitam o pacote.

**Escopo:** (1) contrato v1 do `CONTRATO.md` em zod estrito **e exportado como JSON Schema** com `additionalProperties: false`; (2) `StateGraph` com nós `PREFLIGHT → ADMISSAO(mock) → SELECIONAR → DEV(mock) → VERIFICACAO(mock) → DECIDIR → PARADA | FIM`; (3) ponte tipada para `roteamento`, `anti-loop`, `faixa-delegada`; (4) executor falso rotulado `falso` no resultado; (5) comando `dry-run`; (6) `MemorySaver`.

**Fora do escopo:** SQLite, sessão `claude`/Cursor, subprocesso, Git, rede, escrita fora do pacote, qualquer chamada a `publicacao`/`ativacao`/`executar-bloco`, mudança em controle vigente, segundo backlog.

**Critérios de aceite (consolidados na F0-REAUDITORIA; 11 originais preservados; todos com saída real):**

1. **Comandos próprios do pacote:** `npm --prefix scripts/esteira-v3 ci`, `run typecheck`, `run lint`, `test`, com exit 0 e saída anexada. Fixar TypeScript 5.8.x exato e `engines` Node 24.24.0; executar no caminho real (espaços/acentos). É a primeira prova real de TS5 com zod 4.
2. **Contrato:** Zod/JSON Schema validam estrutura, tipos e limites; o teste varre o schema e exige `additionalProperties: false` em todo objeto. Rejeita campo extra, enum desconhecido, JSON malformado. Correlação, replay (ID emitido, unicidade/histórico do mock), revisão e caminho permitido são **política** separada — testar ambos, inclusive absolutos/traversal. Matriz D completa: comando injetado, referência divergente, eco com id/revisão divergente, `PASS`/`COMPLETED` como resposta. **[L3]** Limites numéricos: o `CONTRATO.md` não os define; ou o Presidente fixa, ou a F1 declara “limites provisórios, não normativos” e testa só a forma.
3. **Paridade das decisões:** fixtures explícitos com esperado **independente e determinístico** (nunca gerado pela mesma função sob teste). Fonte dos IDs: matriz do `PLANO-DE-IMPLEMENTACAO.md`. **Piso:** fixture para os 19 IDs AA–AK3; AK/AK2/AK3 só na parte pura ou como dado (`falha-herdada.mjs` importa `child_process`/`fs`). Inventário classificado para A–I e AL–AQ (aplicável / não aplicável / lacuna justificada); G–Z = não aplicáveis na F1 (inclusive G–I; registrar no inventário sem duplicar). A classificação não permite excluir IDs aplicáveis já cobertos por política pura. A ponte reutiliza regras canônicas sem importações com efeito. O grafo decide igual ao módulo, nunca por regra própria.
4. **Efeito mock uma vez:** porta com chave de idempotência **estável por efeito lógico** (não `blocoId`+tentativa); registro antes/depois. Replay e retomada deixam o contador em 1. Exceção injetada **não** prova durabilidade; F1 não executa processos nem efeitos reais.
5. **Telemetria:** sanear `LANGSMITH_*`/`LANGCHAIN_*`/`LANGGRAPH_*` no ambiente do processo (incluindo herança); espiões de egress (`fetch`/`http`/`https`/`net`/`dns`) instalados antes do import + servidor local controlado; 0 requisições externas (espera >3 s). Sem credenciais reais. Critério = sem uso e sem tráfego (`langsmith` é transitivo). F1 não instala `checkpoint-sqlite` nem `langsmith` direto. Separar aquisição npm (rede autorizada) do runtime offline.
6. **Sem efeitos:** `--permission` nega subprocesso e escrita fora do pacote; registrar resultado como suportado/não suportado com evidência. Rede por espiões + teste hermético (a lista de flags observada do Node 24.24.0 não inclui `--allow-net`); exigir prova de egress externo bloqueado durante o cenário de teste usando ambiente offline/rede isolada autorizado e controle positivo local quando aplicável. Espiões isolados não provam bloqueio físico. A sonda de permissões foi bloqueada pela revisão automática; respeitar a restrição, registrar indisponibilidade sem contornar. Não chamar isso isolamento de SO. Dry-run sem escrita fora do pacote, subprocesso, Git de escrita, publicação/ativação ou estado real. Teste negativo: CLI da F1 se recusa a ligar executor real (D10). Grep complementar, nunca único.
7. **Fontes canônicas intactas:** SHA-256 antes/depois de `FILA.md`, `estado/atual.json`, `esteira.config.json`, `.claude/hooks`, e também `scripts/esteira/**`, `package.json` raiz, `eslint.config.mjs`, `.gitignore` e lockfile raiz. F1 não lê FILA/estado reais — só fixtures fictícios (D11).
8. **Regressão vigente:** `esteira:validar` = ok, 20 skills; `testar-hooks` 192/192; `node --test` 190 testes sem falha nova. Baseline: 188 pass, 1 skip e o intermitente `orquestrado.test.mjs:428` — **permanece registrado** mesmo se passar isolado. Comparar comando, ambiente e duração; N execuções isoladas do 428 com `QG1_MS`/carga (**[L3 ou dono]** fixar N e limiar). Qualquer falha nova, aumento inexplicado ou segurança inconclusiva bloqueia. Baseline de `npm run lint` raiz **antes** da F1 (a F0 não o rodou); lint raiz e do pacote separados. Não relaxar testes, mascarar status nem declarar PASS global.
9. **Isolamento Git:** `git diff --name-only 283aafd..HEAD` contra lista permitida; `git status --ignored` cobre ignorados e arquivos novos; comparar também `git diff` e `git diff --cached` para incluir alterações ainda não commitadas. Verificar o diff integral base..HEAD e o diff da sessão. Itens fora de `scripts/esteira-v3/**` (ADR, registro de homologação) precisam estar na lista. Develop/PILOTO-01 intactos. **[L3]** Autoridade de commit na branch experimental (agentes não commitam).
10. **Supply chain:** versões exatas, lockfile **novo** da F1 (sem `checkpoint-sqlite`), `.npmrc` com `ignore-scripts=true`. Anexar `npm ls --all`, `npm audit` (0 high/critical — limiar **[L3 ou dono]** a confirmar), `npm audit signatures` e inventário de licenças; lista de diretas e transitivas.
11. **Fail-closed:** estado ausente, corrompido ou de versão desconhecida para com motivo, nunca segue. Na F1, “estado” = entrada do contrato + estado do grafo/ponteiros + mock de admissão (não há checkpoint persistido).

**Dependência de F0 → F1:** homologação humana da F0 (condicionada a EST-F0-D03 após QP4) e pendências L3 acima. A F1 não corrige os defeitos POSIX.

## 9. Decisões materiais (nenhuma foi tomada por agente)

| # | Decisão | Nível proposto | Recomendação |
|---|---|---|---|
| D1 / EST-F0-D03 | Homologar a F0 e que evidência vale | L3 / Presidente | **aprovada A**; condicionada à reauditoria — QP4=AJUSTE; aguarda decisão humana |
| D2 / EST-F0-D04 | Local do pacote F1 | L2 na branch; adoção L3 | **aprovada A:** `scripts/esteira-v3/` |
| D3 / EST-F0-D05 | Dependências `@langchain/*`, `zod`, lockfile, telemetria | L2 com segurança; adoção L3 | **aprovada A:** versões exatas; sem uso/tráfego LangSmith |
| D4 / EST-F0-D06 | Defeitos POSIX e teste 428 antes da F4 | L2 | **aprovada A:** registrar dívida; sem segunda demanda nem alterar develop agora; correção em branch experimental/pacote técnico; backport separado; Linux só após provas |
| D5 / EST-F0-D07 | Base `283aafd` × develop | L1 (controles intactos) | **aprovada A:** manter até F1; delta a cada fase; reconciliar antes de F6 |
| D6 / EST-F0-D08 | TypeScript 5.x × 7.x; Node | L2 | **aprovada A:** TS 5.x; Node 24 no experimento |
| D7 / EST-F0-D09 | Addon `better-sqlite3` / SQLite | L3 | **aprovada A:** adiar à F3; MemorySaver na F1 |
| D8 / EST-F0-D10 | Isolamento de SO na F4 | L3 | **aprovada A:** não aceitar risco antecipado; F1–F3 mock/dry-run |
| D9 / EST-F0-D11 | Retenção/redação de checkpoints | L3 | **aprovada A:** política completa antes da F3; dados fictícios desde F1 |

## 10. Limitações da F0

- Falhas do snapshot original não reproduzíveis; correspondência com as 4/3 falhas Linux não provada.
- Causa do teste 428 por hipótese; sem medição por fase; rótulos ocioso/carga sem medição de CPU.
- Impacto do zumbi em produção Linux inferido; nenhuma sessão `claude` real; nenhuma execução em Linux nativo (só Docker/WSL2) nem segunda máquina Windows; A+C não testado; comandos `docker run` não arquivados.
- Spike: n=1 por cenário; só Windows/Node 24; sem Linux, sem Node 20/22; at-least-once do SqliteSaver não se transfere ao MemorySaver da F1.
- `verificar-tela` pulado; QG, apps e hooks reais não exercitados além de `testar-hooks` (que declara usar heurística textual).
- Pareceres: especialistas e Auditores foram agentes reais; 2ª passagem do Auditor em modo somente leitura (sem Shell); sem revisão humana de segurança.
- Evidências em `reports/` só nesta máquina (ignoradas pelo Git); manifesto SHA-256 local.
- A F0 não prova que o LangGraph traz ganho; isso é medido na F6.
- Homologação da F0 **não** registrada enquanto QP4 = AJUSTE (ver `F0-REAUDITORIA.md`).


## 11. Encaminhamento da governança — 18/12/2026 (proposta, não homologação)
O commit 597916d já contém a errata §3.1 (10 falhas e 1 passe em condições adversas não medidas), §3.4/D4 alinhados à D06 e os 11 critérios consolidados §8, além de F0-REAUDITORIA.md. Conferência documental feita no Git, não conferência independente dos logs locais. O parecer QP4 permanece AJUSTE; não fabricar PASS. Ajustes adicionais desta revisão: eliminar divergência da chave de idempotência entre ADR e critério 4, esclarecer suporte por SO, inventário G–I, diffs não commitados e distinção entre espiões de rede e isolamento comprovado. A proposta abaixo resolve as escolhas abertas sem reabrir D03–D11. Sem código F1 nem mudanças na develop.

| ID | Recomendação ao Presidente (A) | Condição |
|---|---|---|
| EST-F0-D12 | Aceite humano condicionado das correções documentais, sem terceira auditoria integral | Conferir mecanicamente errata, §3.4/D4, 11 critérios, manifesto/logs e ausência de conflito novo; registrar QP4=AJUSTE histórico e aceite humano com ressalvas, nunca PASS do Auditor. Se houver lacuna material não resolvida, parar / revisão focal. F1 só após registro formal. |
| EST-F0-D13 | Limites defensivos provisórios e testáveis da F1, não normativos do contrato produtivo | Proposta: envelope e resposta até 64 KiB UTF-8 cada; IDs/slug até 128 caracteres; caminho relativo até 512 caracteres; campos textuais livres até 2.048 caracteres; listas até 32 entradas; validar fronteira e excesso. SHA Git e SHA-256 conforme contrato (formatos completos); regras de orçamento vigentes e esquema fechado jamais alterados. Não truncar silenciosamente; rejeitar e parar. Se algum campo canônico exigir limite distinto, dono justifica e reavalia. |
| EST-F0-D14 | ChatGPT/Pessoa autorizada publica documentação e commits de implementação experimental somente após verificação/homologação; Claude/Cursor entregam diff e evidências, não fazem push autônomo | Autorização de escrita restrita à branch experimental para implementação, sem alterar develop, master ou hooks; sem commit/push antes de aceite aplicável. Não abrir PR/merge/deploy. |
| EST-F0-D15 | Dívida técnica no próprio registro experimental, dono Arquitetura/Confiabilidade, executor Claude/Cursor, verificação independente | Manter referências a §3.4 e F0-REAUDITORIA; corrigir e comprovar antes F4, sem segunda demanda ativa. Registrar casos 428, POSIX, fixture e Docker separadamente, com resultado/limitação. |
| EST-F0-D16 | Regressão: cinco execuções isoladas do 428 antes e cinco depois, mesmos ambiente/comando e coleta de QG1_MS, uso de CPU e duração | Meta 5/5 em condições comparáveis, sem nova falha e sem aumento inexplicado; se falhar, manter classificação de intermitente e diagnóstico inconclusivo, não repetir infinitamente nem aumentar timeout para passar. Comparar também bateria completa e lint raiz; qualquer falha nova ou risco não explicado bloqueia. |
| EST-F0-D17 | Supply chain: 0 vulnerabilidades altas/críticas, inventário e revisão de licenças/assinaturas | Moderadas/baixas registradas com avaliação; assinatura/auditoria indisponível é lacuna, não PASS. Bloquear vulnerabilidade material no escopo, licença incompatível ou origem não verificada; não instalar addon nem scripts F1. |

**Evidência mínima para fechamento:** índice versionado e compacto, sem segredos/dados familiares, identificando SHA da base, ambiente, comandos, exit codes, contagens, arquivos locais e hashes do manifesto (sem versionar logs brutos). O operador verifica hashes localmente e relata o resultado; não afirmar que ChatGPT leu logs privados. Os 11 critérios permanecem de execução futura da F1, não PASS antecipado. As decisões acima ainda aguardam o Presidente.
