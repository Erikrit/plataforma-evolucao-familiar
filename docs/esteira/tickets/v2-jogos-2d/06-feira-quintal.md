# 06 — Feira do Quintal

**Demanda:** `V2-JOGOS-2D` · **Status:** COMPLETED · **Risco:** médio.

**Fonte:** [regras, conteúdo e aceite FEI](../../../modulos/03-desenvolvimento-laurinha/JOGOS-2D-V2.md#feira-do-quintal).

**Referência de tela:** [cena de Feira do Quintal no Laboratório, 2D Animado](referencia-laboratorio-2d-animado.md#feira-do-quintal-fei). Observação para comparar na homologação, não regra; divergências de texto e de faixa com a fonte, a decidir, em [§3](referencia-laboratorio-2d-animado.md#3-conferência-com-jogos-2d-v2md).

**Entrega:** integrar seleção de produtos, cesta editável e conferência por tipo ao contrato de tabuleiro, ao catálogo e à sessão compartilhada. Versionar e validar 15 fases de acordo com a matriz da fonte. Registrar arte original, cenas de referência e resultados da régua.

- [x] FEI-ACE — Conferir erro com total igual e tipos diferentes, troca de rodada, remoção por teclado e contagem única ao arrastar.
- [x] Validar toque, teclado, movimento reduzido, dica, saída durante a partida e uma única conclusão no fluxo existente.
- [x] Verificar o jogo no build 2D sob demanda e deixar a ativação do lote para o ticket 07.

**Base:** `c62dfb0`  
**QG-1:** PASS — `sha256:3b0b187df8cc66cff0dcdb8152918d5be08040cc0649f4609c939c41316e0fac`  
**QG-2:** PASS — entrega sha256:02ad171e73c1f518e6af43bfd79c13daf97a9d3cdf384bdc954f7dfb77dc18d1
**Verificador:** PASS  
**Fingerprint:** `sha256:3b0b187df8cc66cff0dcdb8152918d5be08040cc0649f4609c939c41316e0fac`  
**Homologação humana:** PENDING_HUMAN — aparelho / ativação no ticket 07.

**mensagemCommit:** |
  feat(jogos): integrar Feira do Quintal ao tabuleiro 2D

  Motor, 15 fases com as referências FEI-03, Palco sob demanda e checagens
  FEI-ACE; permanece inativo até a ativação do lote no ticket 07.

### Aceite de protótipo — 07/12/2026

O responsável aprovou o [protótipo jogável](referencia-04-06/Feira-do-Quintal.html). Usar como referência visual e de interação na implementação, seguindo a ordem da fila. O WebP do cenário está embutido no HTML.
