# 05 — Progressão real da Feira do Quintal

**O que entregar:** Recalibrar os pedidos para combinar produtos e quantidades com dificuldade de contagem/decisão crescente.

**Bloqueado por:** 01

**Status:** PENDING — aguardando dependências internas do PILOTO-01.

**Reserva encerrada:** decisão do Presidente em 16/12/2026 (EST-F0-D01 A); seguir fluxo manual vigente conforme estado e fila. Tickets COMPLETED não são reabertos.

**Faixa delegada:**
- Desenvolvimento decide: nomes e estrutura internos do código; organização dos testes; mensagens de log e diagnóstico; combinação de produtos e quantidades dentro da régua aprovada
- Especialistas: progressão entre fases e níveis → especialista-jogos; dificuldade de contagem por idade → pedagogia; tempo proporcional ao esforço → desenvolvimento-infantil; legibilidade dos pedidos e da cesta → ux-ui
- Presidente: aceite no aparelho; trocar cenário, personagem, mecânica ou regra de estrelas; reduzir a lista fiscalizada ou um critério deste ticket; dinheiro, comércio ou nova regra na Feira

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

Após as dependências internas, com PILOTO-01 ativo, seguir `/implementar` para este ticket, usando TDD conforme costura, revisão de código, verificador, QG-1 e evidências/fingerprints reais da esteira. QG-2 por ticket somente se acionar `qg2NoTicket`; do contrário QG-2 como entrega no fechamento 19. Não modificar arquitetura ou requisitos fora do recorte; preservar dados fictícios no ensaio e histórico real, sem operação destrutiva. Entregar mensagem de commit e roteiro de homologação aplicável, com publicação controlada em develop após portões; sem deploy automático.
