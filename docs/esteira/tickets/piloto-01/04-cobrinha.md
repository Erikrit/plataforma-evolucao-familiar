# 04 — Progressão e interação simultânea válida da Cobrinha

**O que entregar:** Calibrar o raciocínio de bloqueios e permitir que saídas independentes não travem globalmente toda a partida.

**Bloqueado por:** 01; Fechamento V2-EXPERIENCIA 07 com QG-3 PASS e aceite humano na VPS, conforme fila vigente

**Status:** PENDING — planejado e aprovado; fora da execução até o bloqueio externo e dependências estarem satisfeitos. Não alterar a demanda ativa.

**Costura:** `catalogo-jogos-cobrinha-v2.mjs`, `jogos/cobrinha/partida.ts`, `tabuleiro.tsx`, cena e testes de solução/e2e.

**Risco:** medio

**Fonte funcional:** [M03 §18](../../../modulos/03-desenvolvimento-laurinha/ESPECIFICACAO.md#18-piloto-do-conselho--progressão-ajuda-e-controles-p03). Os critérios abaixo especificam evidências de execução da fonte aprovada; não reabrem as decisões anteriores.

## Escopo técnico e limites

Preservar HOM-08F-03, o Médio começando com seis, o Fácil já aceito e as validações de toque/cena. Medir dependências, profundidade, opções livres e geometria da solução. Investigar o bloqueio global `emSaida`: separar estado de saídas em andamento da presença/colisão e do clique; implementar uma solução que permita aceitar outra saída independente sem atravessar cobra presente/obstáculo ou concluir prematuramente. Toque não pode se perder por esperar só o término de animação; se houver conflito real, devolver feedback específico. Checar pausa/reinício/conclusão única, alvos em cabeça/corpo/cauda e recorte. Não usar concorrência indiscriminada de animações sem testar a consistência lógica.

## Critérios

- [ ] PIL-P03-01/05 — Os 4×15 casos e variantes passam solução, dependências e progressão (Médio começa com seis; Difícil não volta a ser mais fácil na mesma fase); amostras no aparelho em 1/8/15 por nível; título migrado para fiscalização estrita.
- [ ] PIL-P03-08 — Reproduzir e automatizar saída A em animação seguida de toque em B com escape livre e distinto: B é atendida sem aguardar saída visual de A. Cobra bloqueada real não atravessa obstáculo; toques repetidos na mesma não removem duas vezes nem contabilizam duas conclusões.
- [ ] PIL-P03-08 — Pausar/reiniciar durante saídas, testar movimento reduzido, toque cabeça/corpo/cauda, teclado, bloqueio/feedback, saída recortada e conclusão única após servidor. Preservar progresso/estrelas; atualizar e2e afetado sem enfraquecer asserts.

## Execução no Claude Code

Depois de satisfeitos os bloqueios e ativado o piloto pela triagem, seguir `/implementar` para este ticket, usando TDD conforme costura, revisão de código, verificador, QG-1 e evidências/fingerprints reais da esteira. QG-2 por ticket somente se acionar `qg2NoTicket`; do contrário QG-2 como entrega no fechamento 19. Não modificar arquitetura ou requisitos fora do recorte; preservar dados fictícios no ensaio e histórico real, sem operação destrutiva. Entregar mensagem de commit e roteiro de homologação aplicável, sem commit/deploy automático.
