# 03 — Progressão real da Trilha das Estrelas

**O que entregar:** Variar percursos e obstáculos do Bosque do Crepúsculo com complexidade demonstrável e progressão por fase e nível, sem trocar cenário ou mecânica.

**Bloqueado por:** 01; Fechamento V2-EXPERIENCIA 07 com QG-3 PASS e aceite humano na VPS, conforme fila vigente

**Status:** PENDING — planejado e aprovado; fora da execução até o bloqueio externo e dependências estarem satisfeitos. Não alterar a demanda ativa.

**Costura:** `catalogo-jogos-estrelas-v2.mjs`, motor estrelas e régua; partida 2D no aparelho.

**Risco:** medio

**Fonte funcional:** [M03 §18](../../../modulos/03-desenvolvimento-laurinha/ESPECIFICACAO.md#18-piloto-do-conselho--progressão-ajuda-e-controles-p03). Os critérios abaixo especificam evidências de execução da fonte aprovada; não reabrem as decisões anteriores.

## Escopo técnico e limites

Praticar a métrica/solução composta do motor: trajetória efetiva, alternativas e desvio de obstáculos que realmente dificultam, não simplesmente contagem de pedras. Comparar a variante mais fácil e eliminar as repetições que simulam desafio maior. Conservar personagem e HUD; não criar mundo novo. Migrar o título na lista fiscalizada quando todos os casos passarem. Se houver lacuna de métrica ou necessidade de ajuste de geometria, ajustar com testes de resolubilidade e regressão.

## Critérios

- [ ] PIL-P03-01/04 — Todas as 4×15 fases e variantes são distintas nos critérios de desafio, resolúveis, e passam progressão nos dois eixos; obstáculos relevantes e dificuldades mensuráveis sem percurso impossível.
- [ ] PIL-P03-04 — Bosque do Crepúsculo, personagem, regras de tempo/estrelas, controles e retomada permanecem; conferir amostras/fases de fronteira 1/8/15 por nível, incluindo movimento reduzido e retrato/paisagem.
- [ ] PIL-P03-01 — Fiscalização estrita ativa para Trilha das Estrelas; não regressão em jogos/serviços afetados e registro de evidências reais.

## Execução no Claude Code

Depois de satisfeitos os bloqueios e ativado o piloto pela triagem, seguir `/implementar` para este ticket, usando TDD conforme costura, revisão de código, verificador, QG-1 e evidências/fingerprints reais da esteira. QG-2 por ticket somente se acionar `qg2NoTicket`; do contrário QG-2 como entrega no fechamento 19. Não modificar arquitetura ou requisitos fora do recorte; preservar dados fictícios no ensaio e histórico real, sem operação destrutiva. Entregar mensagem de commit e roteiro de homologação aplicável, sem commit/deploy automático.
