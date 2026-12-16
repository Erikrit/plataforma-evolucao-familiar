# Roteiro do piloto supervisionado (EST3-T06)

> **SUSPENSO — 16/12/2026.** **Decisão do Presidente — 16/12/2026 (EST-F0-D01 A, EST-F0-D02 A):** manter PILOTO-01 no fluxo manual vigente, usando `/esteira` e `/implementar <ticket>` sem `--orquestrado`. Suspender a ativação do controlador anterior e liberar as reservas 03/04/05; não reabrir 03 COMPLETED. A nova infraestrutura LangGraph será construída em `experimento/est-v3-langgraph`, isolada, sem segunda demanda ativa, com Claude Code primeiro e Cursor depois; Codex não integra o desenvolvimento. Preservar critérios, QG, verificador, estado, evidências, bases e aceite final. Nenhuma autorização para merge, deploy ou ativação automática. Se houver lock/journal aberto, recuperar pelo procedimento vigente antes de retomar manualmente.  O restante deste roteiro é histórico e não constitui autorização para executar o bloco.

Bloco de até 3 tickets reservados (03, 04 e 05 do PILOTO-01, conforme `docs/esteira/FILA.md`), com o Presidente presente durante toda a execução. O orquestrador publica no origin real só com a ativação do humano. Merge, PR e deploy continuam humanos.

## 1. Pré-requisitos

- A EST-V3 até a etapa 7 está na `develop`, integrada por PR humano.
- Checkout principal na `develop`, árvore limpa, e `HEAD` igual a `origin/develop`.
- Docker com o Postgres de pé, e banco e API locais como no QG (`scripts/verificar-local.sh` prepara os três). Sem eles, o QG-1 sai BLOCKED e o bloco para.
- `claude --version` responde, e o Claude Code está autenticado.
- Os tickets 03, 04 e 05 têm `**Faixa delegada:**` válida, escrita pelo humano ou pela triagem, nunca pela sessão. O `ticketAtivo` do estado não está com outro ticket em execução (hoje está com o 02): o humano resolve isso antes de começar.
- Não há bloco anterior aberto em `.esteira-local/orquestrador/`, ou seja, sem `lock` e sem `journal.json` de bloco não encerrado.

## 2. Dry-run

```
npm run esteira:executar -- PILOTO-01 --dry-run --publicar
```

Resultado esperado: `plano: ["03-trilha-estrelas", "04-cobrinha", "05-feira"]` e `efeitos: "nenhum"`. Antes da ativação, `publicacao` deve vir como `RECUSADA:REMOTO_NAO_E_ENSAIO`. Se o plano vier diferente, ler o `motivo` de cada ticket em `examinados` e não seguir.

## 3. Ativação

Num terminal interativo do humano, nunca dentro de uma sessão do Claude:

```
npm run esteira:ativar -- PILOTO-01 --max-tickets 3
```

Digitar exatamente `ATIVO O PILOTO PILOTO-01`. O comando grava `.esteira-local/orquestrador/ativacao.json` com a demanda, o teto, a branch `develop`, o SHA de `origin/develop`, a validade de 6 h e um nonce. Repetir o dry-run: `publicacao` deve vir como `CONTROLADOR_ORIGIN_ATIVADO`.

## 4. Execução

```
npm run esteira:executar -- PILOTO-01 --max-tickets 3 --publicar
```

Cada ticket recebe sessões novas, com `/implementar <ticket> --orquestrado`. Depois de cada SUCESSO, o controlador confere fingerprint, verificador e críticos, e então publica um commit por ticket em `origin/develop`.

## 5. O que observar

- A linha `sessão <id> · <papel> · ticket <t> · pid <n>` de cada sessão, e se uma sessão de CONSELHO aparece só para um CT curto.
- Paradas com destino `PRESIDENTE`, que trazem pergunta, opções e requisito. Responder pela governança e retomar explicitamente.
- `git log origin/develop`, que deve ganhar um commit por ticket, sem commit da sessão e sem nada alheio.
- No JSON final: `acao`, `motivo`, `publicacoes`, `sessoesIds`, `cts`, `duvidas` e `ativacao: "CONSUMIDA"`.

## 6. Como parar e como recuperar

- **Parar:** Ctrl+C. O controlador encerra a sessão em curso, preserva o WIP e mantém o lock até a recuperação. A ativação é consumida.
- **Encerramento da árvore:** em timeout, Ctrl+C ou parada, o controlador encerra a árvore de processos da sessão: no Windows, `taskkill /PID <pid> /T /F` no PID raiz e nos descendentes fotografados antes; nos demais sistemas, o grupo de processos. Depois consulta a árvore pelo PID raiz e pelos PIDs registrados. Processo vivo para em `FILHO_SOBREVIVENTE` com os PIDs; consulta sem resposta para em `ARVORE_NAO_CONFIRMADA`. Nos dois casos não há retomada, e `--recuperar-sessao` reconsulta a árvore antes de liberar.
- **Timeout com retomada automática:** depois de um TIMEOUT de sessão DEV, o controlador abre sozinho uma única sessão `/implementar <ticket> --orquestrado --retomar`, se o processo terminou e a árvore foi confirmada encerrada, se nada do ticket foi publicado no journal, se as alterações da árvore estão só no escopo do ticket e se há orçamento. A retomada conta sessão e tempo. Segundo TIMEOUT no mesmo ticket, crash, filho sobrevivente ou qualquer condição falsa param para o humano, como abaixo.
- **Sessão interrompida** (Ctrl+C, timeout sem retomada, queda): `npm run esteira:executar -- PILOTO-01 --recuperar-sessao <execucaoId> --justificativa "<texto>"`. A sessão é declarada não concluída e o contador não volta. Para retomar, é preciso nova ativação (passo 3) e o mesmo comando de execução.
- **`RECUPERACAO`** (commit possível sem push confirmado): ative de novo e rode `npm run esteira:executar -- PILOTO-01 --recuperar-publicacao <execucaoId> --justificativa "<texto>"`. O publicador é idempotente: só faz o push, nunca outro commit.
- **`ATIVACAO_REMOTO_MOVIDO`** ou develop remota avançou: alguém publicou durante o bloco. Não forçar e não integrar. O humano reconcilia e, se for o caso, abre um bloco novo com nova ativação.
- **`ATIVACAO_ADULTERADA`:** o arquivo de ativação mudou durante o bloco. Parar o piloto e investigar antes de qualquer retomada.

## 7. Métricas a registrar

Registrar no relatório do piloto ao fim do T06, não no estado:

- Chamadas ao Presidente: quantas houve e por quê (motivo da parada, tema e requisito).
- Dúvidas resolvidas pela faixa delegada (decididas no ticket) e por CT curto, com os pareceres usados.
- Sessões por ticket (DEV e CONSELHO) e CTs por ticket, tirados de `sessoesIds` e `cts`.
- Tempo por ticket, da primeira sessão à publicação, tirado do journal.
- Paradas, recuperações e testes não executados, inclusive os resultados negativos.

## 8. Resultado do bloco de 15/12

- **Ticket 03 (`03-trilha-estrelas`):** a sessão DEV parou por TIMEOUT aos 30 min, o prazo único da época. O ticket foi concluído à mão no commit `4afd290` da `develop`.
- **Decisões:** 7 tomadas dentro da faixa delegada e 2 escaladas ao Presidente, ambas legítimas (temas da lista do Presidente).
- **Achados que viraram ajuste da EST-V3:**
  - o prazo único de 30 min era curto para DEV e longo para CONSELHO;
  - o journal registrou `"ms": 0` para a sessão encerrada por TIMEOUT, e o tempo real não entrou no orçamento do bloco;
  - um TIMEOUT limpo parava o bloco sem nenhuma retomada.
- **Ajustes:**
  - `orquestrador.msSessaoPorPapel` em `esteira.config.json`, com DEV 75 min e CONSELHO 15 min (o diagnóstico usa o prazo do DEV), congelado no início do bloco; teto de 4 h e demais limites sem mudança;
  - o tempo real até o encerramento entra no orçamento em TIMEOUT, Ctrl+C e queda;
  - retomada automática única por ticket (seção 6).

## 9. Próximo bloco: 04 e 05

Mesmos passos 1 a 6, com o teto em 2 tickets. O 03 já está publicado e fora do plano.

```
npm run esteira:executar -- PILOTO-01 --dry-run --publicar
npm run esteira:ativar -- PILOTO-01 --max-tickets 2
npm run esteira:executar -- PILOTO-01 --max-tickets 2 --publicar
```

No dry-run, o resultado esperado é `plano: ["04-cobrinha", "05-feira"]`. Se o plano vier diferente, não seguir. Um journal do bloco de 15/12 ainda aberto em `.esteira-local/orquestrador/` precisa estar encerrado antes. Como a configuração mudou, retomar aquele journal dá `CONFIG_DIVERGENTE`.
