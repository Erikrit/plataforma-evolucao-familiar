# EST-F4-D06 — F4 como prova enxuta supervisionada

Data: 2026-12-22. Presidente: Erik. Branch: `experimento/est-v3-langgraph`. Antecedentes: `F4-DECISAO-D05.md` e `F4-VERIFICACAO-D05.md` (BLOCKED).

## Decisão

1. O candidato `bcda48708e961b6bd97613daa5a425c1ca194eaa` fica **congelado**. As falhas registradas na D05 ficam **preservadas**: suíte do pacote 146/147, D16 1/5, suíte integral 199/3/1 e pontos não comprovados. Nada nelas vira PASS.
2. A F4 passa a ser uma **prova supervisionada**, com o Presidente presente, em repositório **descartável** exportado pelo kit, com ticket **fictício** e **sem remoto real**.
3. Nesta prova, o isolamento em Docker **não é pré-requisito** (EST3-D3). Continua obrigatório para o modo sem acompanhamento.
4. **Uma tentativa.** Se falhar, parar e relatar; não abrir ciclo de correção.

## Escopo autorizado

Implementar com TDD a menor fatia que prove pausa e retomada, em `scripts/esteira-v3/src/enxuto/`:

- Grafo `PREPARAR → DEV → CONFERIR → (ESPERAR_PRESIDENTE | FIM)`, com `SqliteSaver` e `interrupt`. `ESPERAR_PRESIDENTE` em nó próprio, sem efeito antes do `interrupt`.
- DEV chama `criarExecutorClaude` (`scripts/esteira/sessoes.mjs`); CONFERIR usa o resultado que ele lê do estado e da evidência. Sem cópia de regras, segunda fila ou reescrita de lock, quota ou launcher. `sessoes.mjs` e os argumentos fixos da sessão não mudam.
- PREPARAR monta por código o pacote de contexto do papel da vez (ticket, trechos citados por ID e linhas, ficha de 1 página, decisões que afetam o ticket), em `.esteira-local/contexto/` do repositório descartável. Teto de 12 KB; acima dele ou com trecho faltando, parar com o motivo.
- Executor e verificador sempre; especialista só quando a dúvida for do tema dele; no máximo 2 pareceres. Testes, roteamento e conferência de evidência são código, sem IA.
- Consumo: só tokens de entrada, saída e cache, custo e turnos, capturados por um `spawnFn` que envolve o original.
- Fonte de verdade do ticket: `atual.json` e o ticket. O SQLite guarda só o passo da execução.
- Dois comandos: `iniciar <ticket>` e `responder <execucao> <opcao>`. Ao pausar, o processo termina. Sem adaptador, sem estado válido ou com resposta fora das opções: parar sem efeito.

## Aceite

1. A sessão real chega a uma dúvida, o processo termina e nenhum Node desta execução fica aberto.
2. Depois de reiniciar o terminal, `responder` retoma do mesmo ponto, sem repetir a sessão concluída.
3. A mesma resposta enviada duas vezes não repete efeito.
4. O relatório traz, por sessão e papel: tamanho do pacote, tokens, turnos e tempo, ou "não medido".
5. O relatório lista os arquivos lidos fora do pacote, se isso for observável.
6. O código novo fica em até cerca de 500 linhas, sem contar testes. Se passar, parar e explicar.

## Limites

Não tocar em PILOTO-01, develop, fila, estado, prazos ou asserções existentes. Sem commit nesta atividade. Esta decisão não homologa a F4, não aceita o candidato congelado e não autoriza o modo sem acompanhamento, merge, deploy ou publicação. Resultado em `F4-PROVA-ENXUTA.md`.
