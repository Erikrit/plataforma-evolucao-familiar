# 06 — Ajuda sob demanda e coerência dos controles nos jogos ativos

**O que entregar:** Retirar orientações procedimentais fixas, manter o conteúdo essencial do desafio e tornar controles (especialmente Entrega no Jardim) ágeis e coerentes com o padrão.

**Bloqueado por:** 02, 03, 04, 05; Fechamento V2-EXPERIENCIA 07 com QG-3 PASS e aceite humano na VPS, conforme fila vigente

**Status:** PENDING — planejado e aprovado; fora da execução até o bloqueio externo e dependências estarem satisfeitos. Não alterar a demanda ativa.

**Costura:** `partida-jogo.tsx`, HUD/pausa, tabuleiros ativos, `direcoes-grade.ts`, `tabuleiro-labirinto.tsx`, `labirinto.module.css`.

**Risco:** medio

**Fonte funcional:** [M03 §18](../../../modulos/03-desenvolvimento-laurinha/ESPECIFICACAO.md#18-piloto-do-conselho--progressão-ajuda-e-controles-p03). Os critérios abaixo especificam evidências de execução da fonte aprovada; não reabrem as decisões anteriores.

## Escopo técnico e limites

Inventariar todos os títulos ativos e motor de cada um. Registrar os textos/estados que são instrução permanente, enunciado, feedback ou acessibilidade antes de remover. Mover orientação procedimental para ajuda sem retirar informação indispensável (ex.: pedido, história, alvo). Corrigir dicas antecipadas; manter feedback/estado e leitor de tela. Usar Dica/Como jogar com instrução básica e ajuda gradual do estado, pausa/retomada e consequência de estrelas vigentes.

Na Entrega, revisar setas, contraste, alvos, hitbox, toque e teclado em retrato/paisagem; reutilizar tokens/componentes do HUD quando pertinentes à interação, sem descaracterizar tema. Testar sequências rápidas válidas, parede, chegada/entrega, sem perder ação, progresso ou permitir movimento ilegal; avaliar Labirintos pelo reaproveitamento. Regressão de Cobrinha do 04 e controles comuns. Corrigir outras divergências objetivas encontradas na inspeção de ativos ou documentar impedimento/decisão real; não exigir redesign dos conformes. Novos jogos P04 seguem o mesmo padrão nos tickets de integração.

## Critérios

- [ ] PIL-P03-07 — Inventário verificável todos ativos por motor com status; instruções/ajudas procedimentais somente sob demanda, enunciado indispensável e feedback/estado/acessibilidade úteis preservados. Capturar exemplos iniciais e durante partida, Dica/Como jogar e retorno.
- [ ] PIL-P03-07 — Dica reage ao estado atual e não revela solução no primeiro pedido, instruções não consomem progresso; pausa/retomada de tempo, movimento reduzido e regras de estrelas vigentes preservados pelos testes.
- [ ] PIL-P03-08 — Entrega no Jardim e Labirintos com setas coerentes, legíveis e acionáveis em 320 px/retrato/paisagem, teclado e sequência rápida válida; colidir com parede não atravessa, completar entrega conclui uma vez. Conferir os demais ativos e regressão Cobrinha.
- [ ] PIL-P03-01/08 — Roteiro técnico e no aparelho com versão, fase, nível, variante, cobertura, evidências e lacunas reais; cinco jogos corrigidos permanecem com fiscalização estrita. Não antecipar portão integral do ticket 19.

## Execução no Claude Code

Depois de satisfeitos os bloqueios e ativado o piloto pela triagem, seguir `/implementar` para este ticket, usando TDD conforme costura, revisão de código, verificador, QG-1 e evidências/fingerprints reais da esteira. QG-2 por ticket somente se acionar `qg2NoTicket`; do contrário QG-2 como entrega no fechamento 19. Não modificar arquitetura ou requisitos fora do recorte; preservar dados fictícios no ensaio e histórico real, sem operação destrutiva. Entregar mensagem de commit e roteiro de homologação aplicável, sem commit/deploy automático.
