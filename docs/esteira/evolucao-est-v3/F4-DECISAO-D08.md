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

**2026-12-28: em andamento, parada na Parte A.** O hook da esteira recusou `git merge` à sessão do Claude Code; a junção depende do Presidente. A simulação (`git merge-tree`) mostrou só os três conflitos esperados.

- Feito: este registro e `docs/agents/ficha.md` (item B3).
- Depende da junção: itens B1 e B2, porque `orquestrado.md` só existe na develop, a sincronização, as checagens e o verificador.
