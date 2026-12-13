# 02 — Progressão de Histórias em cenas e Ligue os Pontos

**O que entregar:** Recalibrar narrativas e traçados, com desafio real nos quatro níveis e quinze fases sem descaracterizar as mecânicas aprovadas.

**Bloqueado por:** 01; Fechamento V2-EXPERIENCIA 07 com QG-3 PASS e aceite humano na VPS, conforme fila vigente

**Status:** PENDING — planejado e aprovado; fora da execução até o bloqueio externo e dependências estarem satisfeitos. Não alterar a demanda ativa.

**Costura:** `catalogo-jogos-historias-e5.mjs`, `catalogo-jogos-tracado-e5.mjs`, métricas dos motores ordenacao/tracado; régua progressiva e partidas reais.

**Risco:** medio

**Fonte funcional:** [M03 §18](../../../modulos/03-desenvolvimento-laurinha/ESPECIFICACAO.md#18-piloto-do-conselho--progressão-ajuda-e-controles-p03). Os critérios abaixo especificam evidências de execução da fonte aprovada; não reabrem as decisões anteriores.

## Escopo técnico e limites

Revisar os 60 casos por título e suas variantes com as métricas do §18; conservar Mecânica/IDs, histórico, liberação e padrões de HUD, arte, som e dica. Histórias: encadeamento causal defensável, cenas/intrusos realmente mais relevantes ou mais discrimináveis, adequação de leitura. Pontos: complexidade espacial, sequência, densidade e hitbox; não se limitar a aumentar números ou reduzir espaçamento; preservar tema aprovado. Alterar catálogos/métricas e lógica de carregamento somente se for necessário para expressar o desafio; migrar dois títulos na lista fiscalizada após aprovação completa pela régua. Não reduzir critérios para obter PASS.

## Critérios

- [ ] PIL-P03-01/02 — Todas as variantes de Histórias passam solução/variedade e progressão fase × nível; nenhum encadeamento ambíguo é exigido; documentação de métricas e amostra de fronteiras 1/8/15 em todos níveis.
- [ ] PIL-P03-01/03 — Todas as variantes de Pontos passam solução/variedade e progressão fase × nível; complexidade espacial/numérica mensurável, figuras legíveis e toque/teclado funcionais em 320 px, retrato/paisagem.
- [ ] PIL-P03-01 — Testes não regressão nos títulos que compartilham motor; histórico e liberação permanecem; execução no aparelho registrada nas amostras/fronteiras, tempo conferido conforme DIF/EST, fiscalização estrita dos dois títulos ativada.

## Execução no Claude Code

Depois de satisfeitos os bloqueios e ativado o piloto pela triagem, seguir `/implementar` para este ticket, usando TDD conforme costura, revisão de código, verificador, QG-1 e evidências/fingerprints reais da esteira. QG-2 por ticket somente se acionar `qg2NoTicket`; do contrário QG-2 como entrega no fechamento 19. Não modificar arquitetura ou requisitos fora do recorte; preservar dados fictícios no ensaio e histórico real, sem operação destrutiva. Entregar mensagem de commit e roteiro de homologação aplicável, sem commit/deploy automático.
