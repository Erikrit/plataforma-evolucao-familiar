# EST-F4-D08 — A sessão começa pelo pacote de contexto

Data: 2026-12-28. Presidente: Erik. Branch: `experimento/est-v3-langgraph`. Antecedentes: `F4-PROVA-ENXUTA.md` (achado 1) e `F4-DECISAO-D07.md`.

## Decisão

Fazer a sessão começar pelo pacote de contexto e parar de reler o que ele já traz.

### Parte A — juntar a develop

1. `git fetch` e `git merge origin/develop`, sem push.
2. Conflitos esperados em `scripts/esteira/`: `arvore-processos.mjs`, `arvore-processos.test.mjs` e `executar-bloco.test.mjs`. As duas branches corrigiram o mesmo problema; fica a versão desta branch nos três. Outro conflito: parar e mostrar ao Presidente.
3. O grafo antigo (`src/grafo`) está congelado e não muda, mesmo com nomes antigos de agentes.
4. Antes do commit da junção, tudo passando: `npm run esteira:validar`, `npm run esteira:testar:orquestrador` e, em `scripts/esteira-v3`, typecheck, `test/enxuto.test.ts` e `test/isolamento.test.ts`.

### Parte B — menos leitura e menos agentes

1. **Pacote primeiro.** Em `.claude/skills/implementar/orquestrado.md`: se o ticket aponta para `.esteira-local/contexto/<ticket>.md`, ler primeiro esse pacote. Ele substitui a leitura do ticket, dos requisitos citados, da ficha e das decisões. Não abrir essas fontes de novo, nem `projeto.md`, `rastreador.md`, `GLOSSARIO.md` ou `esteira.config.json`, salvo se faltar algo; nesse caso, só o trecho. Do `atual.json`, ler só o que for gravar.
2. **Sem os 2 revisores no ticket pequeno.** No mesmo arquivo: em ticket de risco baixo, com até 60 linhas de código alteradas e fora de saúde, criança, permissão, segurança e banco, pular `revisao-codigo`. QG-1 e verificador continuam obrigatórios. Só no modo orquestrado.
3. **Ficha do projeto real.** Criar `docs/agents/ficha.md`, até 60 linhas, apontando para as fontes e sem regra nova. O pacote exige esse arquivo.
4. Rodar `esteira:sincronizar` e `esteira:validar`.
5. Não aumentar `src/enxuto`. Se parecer necessário, parar e explicar.

## Verificação

Um verificador, uma vez, com a regra BLOQUEIA / LIMITE CONHECIDO da D07 e uma rodada de correção no máximo.

## Meta da prova

O Presidente roda a prova, no mesmo ticket `01-saudacao`. A sessão real não é aberta por agente.

| | Prova de 2026-12-22 | Meta da D08 |
|---|---|---|
| Turnos | 68 | até 48 |
| Custo informado pelo CLI | US$ 1,37 | até US$ 0,96 |
| QG-1 e verificador | PASS | PASS |

É uma tentativa. Se não atingir, registrar o número e seguir, sem nova rodada de ajuste.

## Situação

**2026-12-28: Partes A e B feitas; verificador PASS, sem achado BLOQUEIA e sem rodada de correção. Prova rodada pelo Presidente: terminou em `FIM`/`SUCESSO`, mas a meta de turnos e custo não foi atingida. Pela decisão, fica o número e não há nova rodada de ajuste.**

**Parte A.** O hook da esteira recusou `git merge` à sessão do Claude Code. A junção está em `e266b61`, com autoria do Presidente, e já está no remoto. Conflitos: só os três esperados, com a versão desta branch. `scripts/esteira-v3`, onde fica o grafo congelado, não mudou na junção. As checagens abaixo rodaram depois do commit da junção, não antes.

**Parte B.**

- B1 e B2: em `.claude/skills/implementar/orquestrado.md`. O item "Retomada após CT" foi ajustado para não mandar reler a fonte que o pacote já traz.
- B2, como contar as 60 linhas: incluídas mais removidas desde a base do ticket, com testes e arquivos novos. É a leitura mais restrita; na dúvida, a sessão revisa.
- B3: `docs/agents/ficha.md`, 41 linhas; entrou no commit da junção.
- B4: espelhos sincronizados e validador sem erro.
- B5: `src/enxuto` não mudou (599 linhas).

| Checagem (Windows) | Resultado |
|---|---|
| `npm run esteira:validar` | ok, também depois da Parte B |
| `npm run esteira:testar:orquestrador` | 71/71 na segunda execução |
| `scripts/esteira-v3`: typecheck | sem erro |
| `test/enxuto.test.ts` e `test/isolamento.test.ts` | 27/27 |

Na primeira execução, a suíte do orquestrador deu 70/71, com as suítes da EST-V3 rodando em paralelo. Falhou "retomada automática — TIMEOUT pelo prazo da config", que dá 2 s à sessão falsa. Sem nada em paralelo, o teste passou 3 vezes sozinho e uma na suíte inteira. Causa provável: carga da máquina; a mensagem da falha não foi guardada. O teste não mudou.

**Desvios da decisão.** O commit da junção foi enviado ao remoto, e a decisão dizia sem push. Ele também leva a ficha e a primeira versão deste registro, que são da Parte B.

### Limites conhecidos (verificador)

O verificador não repetiu as suítes; os números acima são da sessão executora.

1. **Dispensa declarada pela própria sessão.** Nenhum código confere as 60 linhas nem as áreas excluídas. QG-1 e verificador continuam como barreira.
2. **Correção depois da dispensa.** O texto não manda recontar as linhas se o verificador der FAIL e a correção crescer.
3. **`--decidir-duvida`.** A pergunta e as opções não vão no pacote; a sessão as lê em `ticketAtivo.duvida`.
4. **Pacote antigo.** Só `src/enxuto` gera o pacote. Um ticket com o ponteiro, executado por `sessoes.mjs`, poderia ler um pacote velho. Hoje nenhum ticket do repositório tem o ponteiro.
5. **Fonte imprecisa na ficha.** "Dependência nova é decisão humana" vem da skill `implementar`, não de `projeto.md`.
6. **Edição do ticket.** Gravar no ticket pode exigir a leitura de parte dele, com algum custo em turnos.

## Resultado da prova

Rodada pelo Presidente em 2026-12-28, uma tentativa, com a Parte B no commit `490660c`. Execução `b76fa53d-7171-4ec9-8dc3-f8b791dbda0a`, em `_f4-prova-d08`.

| | Prova de 2026-12-22 | Meta da D08 | Prova da D08 | Variação | Meta |
|---|---|---|---|---|---|
| Turnos | 68 | até 48 | **54** | −21% | não atingida |
| Custo informado pelo CLI | US$ 1,37 | até US$ 0,96 | **US$ 1,20** | −13% | não atingida |
| QG-1 e verificador | PASS | PASS | PASS | | atingida |
| Tempo das sessões | 3 min 22 s | — | 2 min 10 s | −35% | |
| Tokens de saída | 19.882 | — | 13.786 | −31% | |
| Cache lido / criado | 1.016.954 / 122.549 | — | 759.491 / 103.006 | −25% / −16% | |

| Por sessão | Sessão 1 (até a dúvida) | Sessão 2 (até o fim) |
|---|---|---|
| Turnos, antes → agora | 16 → 15 | 52 → 39 |
| Custo, antes → agora | US$ 0,39 → US$ 0,42 | US$ 0,98 → US$ 0,78 |
| Pacote | 2.309 bytes | 2.669 bytes |
| Arquivos lidos fora do pacote, antes → agora | 8 → 6 | 13 → 11 |
| Subagentes | nenhum | só `verificador`; antes, também os 2 revisores |

Conferido depois, no repositório da prova: QG-1 e verificador PASS no mesmo fingerprint, que ainda confere com a árvore; decisão do Presidente (`Olá!`) gravada no requisito, no ticket e no estado, com a frase de precedência; dispensa da revisão registrada com 22 linhas, número que confere; lock liberado.

### Leitura do resultado

- **B2 funcionou como escrito.** Os 2 revisores não foram chamados, e quase toda a queda está na sessão 2, a única em que eles entravam.
- **B1 funcionou em parte.** `projeto.md` e `rastreador.md` deixaram de ser lidos. O ticket, `docs/requisitos.md` e o `atual.json` ainda foram lidos nas duas sessões; `docs/decisoes.md` e `esteira.config.json`, na segunda. A sessão 1, em que só o B1 poderia ajudar, ficou praticamente igual.
- **Limites da medida.** É uma execução de cada lado, sem repetição: parte da diferença pode ser variação normal. A lista de leituras junta a sessão e o verificador, e não diz se a leitura foi do arquivo inteiro ou de um trecho; por isso não prova que a sessão descumpriu o B1.
