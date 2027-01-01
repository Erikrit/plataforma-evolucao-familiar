# 18 — Integrar Semente ao Vento

**Status:** PENDING

**Bloqueado por:** 17, 01, 02, 03, 04, 05, 06

**Condição de liberação:** 17 concluído com o aceite humano aplicável registrado; 01–06 concluídos (régua e controles comuns). O predecessor permanece PENDING_HUMAN até o aceite, não confundir conclusão técnica com liberação desta sequência.

**Risco:** medio (alto se tocar persistência/autorização/carga; aplicar críticos existentes).

**Costura:** referência jogável → motor de partida e configurações de fases → catálogo/carga oficial → mapa/retomada → confirmação de progresso.

## O que entregar

Integrar o [protótipo aprovado](../v2-curadoria/referencias-aprovadas/Semente-ao-Vento.html) sem substituir o conceito da mecânica: cortar cordas para conduzir semente ao vaso; variar posição, restrições, obstáculos e planejamento/coordenação, sem depender de gestos inacessíveis.

## Adequação visual da integração

Aplicar [J2D-VIS-01 e critérios de área e evidência](../../../modulos/03-desenvolvimento-laurinha/JOGOS-2D-V2.md#perfil-visual-e-de-animação-2d) como orientação de implementação; a referência HTML aprovada preserva a mecânica, não congela a apresentação final.

- **Cenário:** Bosque ao entardecer/noite, galho, vegetação e vaso destacados; decoração fora da trajetória, sem sugerir vento/obstáculos inexistentes.
- **Área de ação:** SVG de referência 480×444: ampliar somente renderização com transformação de ponteiro correta; preservar âncoras, corda, gravidade, piso, obstáculos, alcance de corte e trajetórias. Manter alternativa de corte por botão/toque/teclado.
- [ ] J2D-VIS-ACE-01..03 — evidência comparativa de cenário, escala escolhida, toque/teclado, HUD e mesma mecânica/progresso, com orçamento e movimento reduzido; aceite integrado antes do sucessor.

## Critérios

- [ ] PIL-P04-01/03 — Conceito e interação preservados, arte/áudio próprios ou licenciados, HUD, mapa e auxílio sob demanda; diferenças materiais vão ao Produto.
- [ ] PIL-P04-02 — Quatro níveis × 15 fases por nível e variantes conforme REJ; matriz de progressão por complexidade própria desta mecânica, resolubilidade demonstrada (solucionador/validador quando aplicável, casos de referência e ensaios jogáveis), tempo calibrado e sem saturação de níveis.
- [ ] PIL-P04-03 — Resposta ao toque, teclado/alternativa acessível, pausa/retomada/reinício, reduzir movimento, desempenho em dispositivo e orçamento de ativos; sem dependência nova por conveniência.
- [ ] PIL-P04-04 — Identificador estável, carga repetível e confirmação idempotente, progresso e melhor resultado segregados por pessoa/jogo/fase/nível; preservação de histórico; integração em ambiente fictício, sem dados reais.
- [ ] PIL-P04-04 — Demonstrar jogabilidade representativa (início/meio/fim de cada nível e transição) no celular, registrar evidência e aceite humano individual conforme contrato vigente, antes de liberar a etapa seguinte. A aprovação do protótipo não equivale ao aceite integrado.

## Execução no Claude Code

Um ticket por sessão. /implementar este ticket (tdd, QG-1, revisao-codigo, verificador). Commit/push controlados para develop após portões; PR, merge e deploy humanos.

## Complemento de aceite (GOV-JOG-19-01)

Aplicar a régua 14b desde a integração, demonstrar piso e marcos por nível, solução e casos negativos representativos, amostras jogáveis nos quatro níveis (início/meio/fim e pontos de mudança, viewport móvel/desktop); atualizar matriz de todos os ativos finais para 19 e registrar aceite humano individual. Não repetir a auditoria geral nem declarar teste de dispositivo/infantil inexistente.

## GOV-JOG-21-05 — nova metodologia

Aplicar [esteira de jogos](../../ESTEIRA-JOGOS.md) e curadoria 14w: conceito delegado com prova real antes de geração de variantes; antigo protótipo é referência, não prova de JQ1/JQ2. Preservar aceite de integração aplicável.
