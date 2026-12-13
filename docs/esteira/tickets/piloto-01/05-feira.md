# 05 — Progressão real da Feira do Quintal

**O que entregar:** Recalibrar os pedidos para combinar produtos e quantidades com dificuldade de contagem/decisão crescente.

**Bloqueado por:** 01; Fechamento V2-EXPERIENCIA 07 com QG-3 PASS e aceite humano na VPS, conforme fila vigente

**Status:** PENDING — planejado e aprovado; fora da execução até o bloqueio externo e dependências estarem satisfeitos. Não alterar a demanda ativa.

**Costura:** `catalogo-jogos-feira-v2.mjs`, motor feira, régua e e2e da partida.

**Risco:** medio

**Fonte funcional:** [M03 §18](../../../modulos/03-desenvolvimento-laurinha/ESPECIFICACAO.md#18-piloto-do-conselho--progressão-ajuda-e-controles-p03). Os critérios abaixo especificam evidências de execução da fonte aprovada; não reabrem as decisões anteriores.

## Escopo técnico e limites

Preservar o ciclo de pedido/conferência e identidade visual. Variar a combinação de tipos e quantidades conforme o desafio, não elevar apenas a contagem de toques; pedidos legíveis, soluções alcançáveis, e tempo coerente com o esforço. Não adicionar mecânicas de dinheiro/comércio ou novas regras não aprovadas. Migrar Feira para a fiscalização quando todos os casos passarem.

## Critérios

- [ ] PIL-P03-01/06 — Os 4×15 casos e variantes passam solução/variedade e progressão por combinação/complexidade do pedido; sem repetição da configuração final ou ganho puramente por toques/tempo.
- [ ] PIL-P03-06 — Validar cesta, pedidos, tipos e conferência no aparelho (fases 1/8/15 de cada nível e fronteiras), sem perder legibilidade, andamento, progresso ou regras de estrelas; recalibrar tempo de acordo com o trabalho exigido.
- [ ] PIL-P03-01 — Fiscalização estrita ativa para Feira; regressão da partida comum e e2e de Feira preservados.

## Execução no Claude Code

Depois de satisfeitos os bloqueios e ativado o piloto pela triagem, seguir `/implementar` para este ticket, usando TDD conforme costura, revisão de código, verificador, QG-1 e evidências/fingerprints reais da esteira. QG-2 por ticket somente se acionar `qg2NoTicket`; do contrário QG-2 como entrega no fechamento 19. Não modificar arquitetura ou requisitos fora do recorte; preservar dados fictícios no ensaio e histórico real, sem operação destrutiva. Entregar mensagem de commit e roteiro de homologação aplicável, sem commit/deploy automático.
