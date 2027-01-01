# 13 — Integrar Canais do Jardim

**Status:** COMPLETED — 18/12/2026; aceite visual/integrado do Presidente registrado em 18/12/2026 sobre a correção J2D-VIS-01 publicada em 7829686 (base e204aae; QG-1 PASS sha256:ef48c293…, e2e-partida-2d PASS, verificador PASS). Libera o 14.
**QG-2:** PENDENTE_ENTREGA

**Bloqueado por:** 12, 01, 02, 03, 04, 05, 06

**Condição de liberação:** 12 concluído com o aceite humano aplicável registrado; 01–06 concluídos (régua e controles comuns). O predecessor permanece PENDING_HUMAN até o aceite, não confundir conclusão técnica com liberação desta sequência.

**Risco:** medio (alto se tocar persistência/autorização/carga; aplicar críticos existentes).

**Costura:** referência jogável → motor de partida e configurações de fases → catálogo/carga oficial → mapa/retomada → confirmação de progresso.

## O que entregar

Integrar o [protótipo aprovado](../v2-curadoria/referencias-aprovadas/Canais-do-Jardim.html) sem substituir o conceito da mecânica: conduzir água por trechos, bifurcações, controle de distribuição e planejamento de ordem; usar a revisão aceita em 12, não congelar a versão HTML antiga.

## Adequação visual da integração

Aplicar [J2D-VIS-01 e critérios de área e evidência](../../../modulos/03-desenvolvimento-laurinha/JOGOS-2D-V2.md#perfil-visual-e-de-animação-2d) como orientação de implementação; a referência HTML aprovada preserva a mecânica, não congela a apresentação final.

- **Cenário:** Jardim ao luar, vegetação discreta nas bordas, água turquesa distinguível, nascente/canos/comportas/canteiros claros. Reutilizar a ambientação local coerente com a Trilha e recursos compartilhados; reduzir o aspecto de placa verde isolada sem sacrificar contraste.
- **Área de ação:** SVG 500×420: ampliar a projeção uniformemente apenas se couber HUD e ações; manter dimensões lógicas, CEL, posições, alvos e caminhos. Em paisagem baixa, manter controles laterais; não alterar motor, reservatório ou matriz.
- [x] J2D-VIS-ACE-01..03 — evidência comparativa de cenário, escala escolhida, toque/teclado, HUD e mesma mecânica/progresso, com orçamento e movimento reduzido; aceite integrado antes do sucessor. Aprovado pelo Presidente em 18/12/2026.

**Aceite parcial do Presidente (18/12/2026):** na integração publicada em `de52295fc7508020a9de367de14e9b7c347409eb`, jogabilidade aprovada com ressalva: fundo verde sem cenário temático e ação concentrada no quadro. Corrigir apenas apresentação, com possibilidade de ampliação proporcional de baixo impacto autorizada; não repetir aceite de conceito do 12 nem modificar motor/catálogo/fases/tempos/estrelas. A validação visual e regressão focal da correção e o registro do aceite aplicável em celular permanecem pendentes; manter PENDING_HUMAN até resolver, sem liberar 14. Evidências técnicas históricas abaixo não comprovam a correção futura.

## Critérios

- [x] PIL-P04-01/03 — Conceito e interação preservados, arte/áudio próprios ou licenciados, HUD, mapa e auxílio sob demanda; diferenças materiais vão ao Produto.
- [x] PIL-P04-02 — Quatro níveis × 15 fases por nível e variantes conforme REJ; matriz de progressão por complexidade própria desta mecânica, resolubilidade demonstrada (solucionador/validador quando aplicável, casos de referência e ensaios jogáveis), tempo calibrado e sem saturação de níveis.
- [x] PIL-P04-03 — Resposta ao toque, teclado/alternativa acessível, pausa/retomada/reinício, reduzir movimento, desempenho em dispositivo e orçamento de ativos; sem dependência nova por conveniência.
- [x] PIL-P04-04 — Identificador estável, carga repetível e confirmação idempotente, progresso e melhor resultado segregados por pessoa/jogo/fase/nível; preservação de histórico; integração em ambiente fictício, sem dados reais.
- [x] PIL-P04-04 — Demonstrar jogabilidade representativa (início/meio/fim de cada nível e transição) no celular, registrar evidência e aceite humano individual conforme contrato vigente, antes de liberar a etapa seguinte. A aprovação do protótipo não equivale ao aceite integrado. Aceite integrado do Presidente em 18/12/2026 sobre 7829686.

## Execução no Claude Code

Um ticket por sessão. /implementar este ticket (tdd, QG-1, revisao-codigo, verificador). Commit/push controlados para develop após portões; PR, merge e deploy humanos.

## Decisões de implementação

- [motor] Porta fiel do motor da revisão v1 (prototipo-12) para `canais/motor.ts`, fonte única para tabuleiro, régua, gerador e check (via fonteWeb); a API valida só a forma do cenário.
- [progressão] Matriz própria (gerar-canais.mjs): giro → bifurcação → comportas → rota alternativa/reservatório → três canteiros → escolha entre caminhos; Médio+ com comportas desde a fase 1. Métrica principal da régua: decisões (peças a acertar); secundárias: mudanças, comportas, armadilhas, canteiros.
- [referências] Fases 1 e 3 do Fácil = fases 1 e 2 da v1 aprovada; demais geradas com 1–2 soluções, nenhuma resolvida no início, dados congelados.
- [tempo] Provisório (DIF-10): 30 s + 4 s × maior reservatório da fase entre os níveis + número da fase (79–129 s).
- [catálogo] Ativo, ordem 31, 5–12 anos, raciocínio; capa SVG própria (webp 11 kB), ícone, tema CRISTAIS reaproveitado.
- [fora] Bancada de avaliação e `window.__canais` não integrados.
- [cenário] Correção J2D-VIS-01: palco inteiro com `arte/labirinto/jardim-lunar.webp` (arte local já servida, lua, sebes e flores nas bordas, mesma identidade da Trilha); gramado do SVG mais escuro com luar e vinheta, moldura de madeira dourada, reservatório e resultado em placas escuras. Sem arte nova.
- [escala] Ampliação proporcional escolhida: causa da ação concentrada era a coluna da grade do tamanho do conteúdo (jardim com 300 px em qualquer tela). Coluna na largura do palco; teto 820 px e reserva de 8rem para reservatório, Soltar água e resultado. viewBox, CEL, posições, alvos e paisagem baixa inalterados.

## Evidências

- QG-1 PASS 9/9 (lint, typecheck, testes-afetados, authz, check-e4, check-e5, regua-jogos, regua-niveis, smoke-lan-sug) — sha256:b489fe4c2fe432bd8096a76a14d51b438e9c51f5ca68e4e8776f508647089e01 (após FILA regenerada; verificador PASS no delta).
- check-canais: 120 cenários distintos, solução aplicada vence, dica converge, busca mais lenta 11–15 ms; gerar-canais --conferir OK; canais-motor.test 9/9.
- Revisão: Padrões 0 violações (reset duplicado e altura fixa corrigidos); Especificação sem erro (asserção de escolha entre caminhos acrescentada).
- Verificador PASS, fingerprint conferido.
- Não executado: e2e `jogarCanais` (e2e-partida-2d --canais) — fica para o QG-2 de entrega.

## Evidências da correção visual (base e204aae)

- Antes: jardim com 300 px em 320, 390, 768 e 1280 px, sobre degradê verde liso. Depois: ≥304 px em 320, ≥370 em 390, ~760 em 768, ~740 em 1280×900; cenário cobre o palco atrás do HUD.
- e2e `jogarCanais` + `verificarCenaCanais` (animado e reduzido): cenário, alvos ≥44 px, reservatório/Soltar água/resultado na tela sem rolagem em 320/390/768/1280 e paisagem 667×375 e 844×390 com controles laterais; rotação sem perder o giro; dica, pausa, teclado, saída e uma conclusão preservados.
- QG-1 PASS 5/5 (lint, typecheck, testes-afetados, check-e4, check-e5) — sha256:ef48c293c67703529d5001083306653d1a44a6dd1185f05526da209571eb55ce; checagem e2e-partida-2d PASS 31/31 no build de produção, mesmo fingerprint.
- Orçamento: arte reaproveitada (112 kB, teto de cenário 800 kB), sem peso novo no bundle.
- Revisão: Padrões 0 violações; Especificação com lacunas de evidência corrigidas. Verificador PASS, fingerprint conferido.
- Limitação: em 640×320 as casas ficam com 42 px (já antes da correção); alternativa por teclado.
- Aceite humano: "ticket 13 canal do jardim aprovado" — Presidente, 18/12/2026, sobre a correção publicada em 7829686 (J2D-VIS-ACE-01..03 e PIL-P04-04).

## Para o Produto

- Faixa etária 5–12 anos no catálogo × "4–8 anos" citado no PARECER.
- Jogo ativo no catálogo antes do aceite integrado no celular.
- Matriz, fórmula de tempo, títulos das fases, capa/ícone/tema.

## mensagemCommit

Publicação técnica: 7829686. Registro do aceite:

```
docs(jogos): registra aceite integrado de Canais do Jardim

Correção visual ao luar aprovada pelo Presidente; ticket 13 concluído e 14 liberado.
```

Correção visual (publicada):

```
fix(jogos): Canais do Jardim ao luar e jardim na largura do palco

O jardim ficava com 300 px em qualquer tela (coluna da grade do tamanho do conteúdo) sobre fundo liso; agora usa a arte local do jardim lunar no palco inteiro e amplia proporcionalmente, sem mudar motor, fases ou progresso.
```
