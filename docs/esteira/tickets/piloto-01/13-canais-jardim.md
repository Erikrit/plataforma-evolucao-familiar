# 13 — Integrar Canais do Jardim

**Status:** PENDING_HUMAN — 18/12/2026; técnico concluído (QG-1 PASS, verificador PASS), aceite no celular pendente
**QG-2:** PENDENTE_ENTREGA

**Bloqueado por:** 12, 01, 02, 03, 04, 05, 06

**Condição de liberação:** 12 concluído com o aceite humano aplicável registrado; 01–06 concluídos (régua e controles comuns). O predecessor permanece PENDING_HUMAN até o aceite, não confundir conclusão técnica com liberação desta sequência.

**Risco:** medio (alto se tocar persistência/autorização/carga; aplicar críticos existentes).

**Costura:** referência jogável → motor de partida e configurações de fases → catálogo/carga oficial → mapa/retomada → confirmação de progresso.

## O que entregar

Integrar o [protótipo aprovado](../v2-curadoria/referencias-aprovadas/Canais-do-Jardim.html) sem substituir o conceito da mecânica: conduzir água por trechos, bifurcações, controle de distribuição e planejamento de ordem; usar a revisão aceita em 12, não congelar a versão HTML antiga.

## Critérios

- [x] PIL-P04-01/03 — Conceito e interação preservados, arte/áudio próprios ou licenciados, HUD, mapa e auxílio sob demanda; diferenças materiais vão ao Produto.
- [x] PIL-P04-02 — Quatro níveis × 15 fases por nível e variantes conforme REJ; matriz de progressão por complexidade própria desta mecânica, resolubilidade demonstrada (solucionador/validador quando aplicável, casos de referência e ensaios jogáveis), tempo calibrado e sem saturação de níveis.
- [x] PIL-P04-03 — Resposta ao toque, teclado/alternativa acessível, pausa/retomada/reinício, reduzir movimento, desempenho em dispositivo e orçamento de ativos; sem dependência nova por conveniência.
- [x] PIL-P04-04 — Identificador estável, carga repetível e confirmação idempotente, progresso e melhor resultado segregados por pessoa/jogo/fase/nível; preservação de histórico; integração em ambiente fictício, sem dados reais.
- [ ] PIL-P04-04 — Demonstrar jogabilidade representativa (início/meio/fim de cada nível e transição) no celular, registrar evidência e aceite humano individual conforme contrato vigente, antes de liberar a etapa seguinte. A aprovação do protótipo não equivale ao aceite integrado.

## Execução no Claude Code

Um ticket por sessão. /implementar este ticket (tdd, QG-1, revisao-codigo, verificador). Commit/push controlados para develop após portões; PR, merge e deploy humanos.

## Decisões de implementação

- [motor] Porta fiel do motor da revisão v1 (prototipo-12) para `canais/motor.ts`, fonte única para tabuleiro, régua, gerador e check (via fonteWeb); a API valida só a forma do cenário.
- [progressão] Matriz própria (gerar-canais.mjs): giro → bifurcação → comportas → rota alternativa/reservatório → três canteiros → escolha entre caminhos; Médio+ com comportas desde a fase 1. Métrica principal da régua: decisões (peças a acertar); secundárias: mudanças, comportas, armadilhas, canteiros.
- [referências] Fases 1 e 3 do Fácil = fases 1 e 2 da v1 aprovada; demais geradas com 1–2 soluções, nenhuma resolvida no início, dados congelados.
- [tempo] Provisório (DIF-10): 30 s + 4 s × maior reservatório da fase entre os níveis + número da fase (79–129 s).
- [catálogo] Ativo, ordem 31, 5–12 anos, raciocínio; capa SVG própria (webp 11 kB), ícone, tema CRISTAIS reaproveitado.
- [fora] Bancada de avaliação e `window.__canais` não integrados.

## Evidências

- QG-1 PASS 9/9 (lint, typecheck, testes-afetados, authz, check-e4, check-e5, regua-jogos, regua-niveis, smoke-lan-sug) — sha256:b489fe4c2fe432bd8096a76a14d51b438e9c51f5ca68e4e8776f508647089e01 (após FILA regenerada; verificador PASS no delta).
- check-canais: 120 cenários distintos, solução aplicada vence, dica converge, busca mais lenta 11–15 ms; gerar-canais --conferir OK; canais-motor.test 9/9.
- Revisão: Padrões 0 violações (reset duplicado e altura fixa corrigidos); Especificação sem erro (asserção de escolha entre caminhos acrescentada).
- Verificador PASS, fingerprint conferido.
- Não executado: e2e `jogarCanais` (e2e-partida-2d --canais) — fica para o QG-2 de entrega.

## Para o Produto

- Faixa etária 5–12 anos no catálogo × "4–8 anos" citado no PARECER.
- Jogo ativo no catálogo antes do aceite integrado no celular.
- Matriz, fórmula de tempo, títulos das fases, capa/ícone/tema.

## mensagemCommit

```
feat(jogos): integra Canais do Jardim conforme a revisão v1 aceita

Motor, tabuleiro e 4 níveis × 15 fases × 2 variantes gerados e validados por solucionador e régua estrita; o aceite no celular segue pendente.
```
