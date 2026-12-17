# 14 — Integrar Quebra-cabeça da Clareira

**Status:** PENDING

**Bloqueado por:** 13, 01, 02, 03, 04, 05, 06

**Condição de liberação:** 13 concluído com o aceite humano aplicável registrado; 01–06 concluídos (régua e controles comuns). O predecessor permanece PENDING_HUMAN até o aceite, não confundir conclusão técnica com liberação desta sequência.

**Risco:** medio (alto se tocar persistência/autorização/carga; aplicar críticos existentes).

**Costura:** referência jogável → motor de partida e configurações de fases → catálogo/carga oficial → mapa/retomada → confirmação de progresso.

## O que entregar

Integrar o [protótipo aprovado](../v2-curadoria/referencias-aprovadas/Quebra-Cabeca-da-Clareira-8-Pecas.html) sem substituir o conceito da mecânica: juntar os dois pedaços de cada figura por arraste ou toque; variar número de figuras, similaridade visual e posicionamento; não trocar a mecânica por quebra-cabeça genérico.

## Critérios

- [ ] PIL-P04-01/03 — Conceito e interação preservados, arte/áudio próprios ou licenciados, HUD, mapa e auxílio sob demanda; diferenças materiais vão ao Produto.
- [ ] PIL-P04-02 — Quatro níveis × 15 fases por nível e variantes conforme REJ; matriz de progressão por complexidade própria desta mecânica, resolubilidade demonstrada (solucionador/validador quando aplicável, casos de referência e ensaios jogáveis), tempo calibrado e sem saturação de níveis.
- [ ] PIL-P04-03 — Resposta ao toque, teclado/alternativa acessível, pausa/retomada/reinício, reduzir movimento, desempenho em dispositivo e orçamento de ativos; sem dependência nova por conveniência.
- [ ] PIL-P04-04 — Identificador estável, carga repetível e confirmação idempotente, progresso e melhor resultado segregados por pessoa/jogo/fase/nível; preservação de histórico; integração em ambiente fictício, sem dados reais.
- [ ] PIL-P04-04 — Demonstrar jogabilidade representativa (início/meio/fim de cada nível e transição) no celular, registrar evidência e aceite humano individual conforme contrato vigente, antes de liberar a etapa seguinte. A aprovação do protótipo não equivale ao aceite integrado.

## Execução no Claude Code

Um ticket por sessão. /implementar este ticket (tdd, QG-1, revisao-codigo, verificador). Commit/push controlados para develop após portões; PR, merge e deploy humanos.
