# 14n — Integridade da régua e desafio espacial de Ligue os Pontos

**Status:** COMPLETED (técnico) — base cc813d3a7f9083736202e8d26df8bd3b12fe3052

**QG-2:** PENDENTE_ENTREGA

**Bloqueado por:** 14b

**Condição de liberação:** 14b concluído; parecer L2 GOV-JOG-19-04..06 no 14b.

**Risco:** medio (medidor/testes de catálogo, sem schema ou autorização).

**Costura:** avaliações de métricas por variante → REGUA_DESAFIO/portão incremental → catálogo real dos Pontos → casos negativos → matriz 14j.

## Achados e entrega

Em `lib-regua-niveis.mjs`, avaliarDesafio só testa null enquanto avaliacao em `lib-regua-jogos.mjs` calcula mínimos por métrica com Math.min; campo ausente pode produzir NaN que não satisfaz comparações de falha. A régua também permite desafio igual depois de F5 quando progressão antiga satisfaz apenas quantidade. Para traçado, `pontos` e `passo` isolados não demonstram PIL-P03-03: mais números em caminho trivial não bastam.

- [x] Validar métricas obrigatórias, secundárias aplicáveis e condições por variante (finitude/ausência), registrar falhas explícitas com ID/dono sem mascarar NaN/métrica ausente em agregação. Novo motor sem medidor é lacuna impeditiva; teste negativo inclusive em fase intermediária/8/15 e variante mais fácil/difícil; não normalizar ausência em zero nem registrar dispensa para dado inválido.
- [x] Manter pisos, marcos e crescimento cedo; comprovar avanço material após F5 ou consolidação breve justificada com situações significativamente distintas. Testar caso de 11 fases finais só com contagem crescente/esforço igual; não dispensar portões antigos de solução, variedade, repetição e progressão. Evitar aumento infinito/artificial e calibração universal; se limite físico comprovado, justificar dimensão alternativa da mesma habilidade.
- [x] Ligue os Pontos: complementar medidor de busca/ordem numérica e desafio espacial (distribuição, escolhas plausíveis, mudanças de direção e percurso), não contar curvas estéticas isoladas. Casos negativos comparativos de mais pontos mas caminho previsível; preservar passo numérico, legibilidade, alvos e controles atuais. Avaliar todas variantes por nível; corrigir conteúdo se defeito comprovado (se grande, ticket específico dependência do 19). Não repetir aceite do 02 por mera mudança do medidor.
- [x] Rodar régua raiz/níveis em todos os ativos; registrar achados novos por ID e dono/ticket, nunca reduzir critério por conveniência ou inflar baseline. Manter 55 registros históricos como referência, retirar ID apenas após correção verificada. QG-1, críticos, revisão, verificador; QG-2 se gatilho. 14j valida jogabilidade e 19 fechamento integral.

Execução isolada na demanda PILOTO-01, preferencialmente antes dos demais lotes de catálogo para prevenir retrabalho, sem tornar 14 dependente de 14n. Não reabrir 14b; sem migração, reset, deploy, mudança de conceito ou novo aceite presidencial sem conflito material.

## Parecer do Conselho — 19/12/2026 (CT curto L2, a pedido do humano; árvore sobre cc813d3)

Consultados Especialista em Jogos, Pedagogia e Desenvolvimento Infantil sobre as calibrações propostas pelo desenvolvimento, com os dados medidos. Nenhum teste com criança ou aparelho. Consolidação da sessão principal, por maioria:

- **Medida `escolhas` (Pontos), fator 1,5:** aceita pelos três como proxy provisório de busca numérica e distribuição espacial (GOV-JOG-19-05): passos, sem o traço de fechamento, em que outro ponto ainda não ligado está a até 1,5× a distância do próximo número. É razão adimensional (escala não muda o valor) e complementa `pontos`, sem substituí-la. A separação mínima de alvos pedida por Desenvolvimento Infantil é a já vigente, sem valor novo: `DISTANCIA_MIN_PONTOS` e a sobreposição continuam falha de solução (PIL-P03-03: alvos não próximos demais). Sensibilidade (pedida por Jogos): fator 1,3 → 8 achados, 1,5 → 2, 2,0 → 0; Expert f3 falha em 1,3 e 1,5. Mantido 1,5, valor aceito; marcos calibrados nele.
- **Marcos de `escolhas`:** aceitos sem ajuste: Fácil 1/1/2/3/4, Médio 2/2/3/5/6, Difícil 4/4/5/7/9, Expert 6/6/7/9/12; piso vale em toda fase (conservador, não excessivo). Expert f2 (5) e f3 (4) são regressão real do catálogo: corrigir no 14m, não baixar piso. Teto de `escolhas` não vira portão (Desenvolvimento Infantil sugeriu referência não bloqueante; Pedagogia, não propor): fica para a revisão profissional.
- **Platô depois da F5:** 4 fases no geral (Pedagogia e Desenvolvimento Infantil; Jogos preferia 5, rejeitando 2 e 3); com a métrica no teto de referência do 14b (motores memória 7, sudoku 6, escolha/Letra Inicial 6, orquestra 7, ordenação 10, cobrinha 5 — este da tabela de marcos do 14b; todos no extremo superior da faixa), até 5 fases (Pedagogia; Desenvolvimento Infantil admitia ~6: escolhido o valor mais conservador), com situações distintas garantidas pelos critérios de repetição e variedade. Depois disso, avanço por outra dimensão da mesma habilidade, nunca baixar critério. Divergência registrada: Jogos pedia que o platô no teto sem secundária só avisasse (L3); a maioria manteve a reprovação depois da tolerância. A divergência é de valor de calibração dentro de GOV-JOG-19-04, não de conceito nem de princípio ou pilar, e Jogos aceitava 4 como segunda opção: fica em L2, com ciência ao Presidente, sem decisão L3 nova. Na Orquestra, span 7 é só do Expert tardio; em span 6 vale a tolerância geral de 4.
- **QP4 (Auditor, mesma data):** PASS com ajustes de redação (aplicados); nenhum L3 novo. Risco: se o 14m não achar figura para o Expert f3, o conflito entre piso de `escolhas` e solução não repetida volta como decisão de produto.
- **Pendências humanas (GOV-JOG-19-08):** revisão profissional (psicopedagogia ou desenvolvimento infantil; terapia ocupacional para motricidade fina) do fator 1,5, dos marcos de `escolhas`, da tolerância de platô e dos tetos, com teste de usabilidade em 5–6 anos; registrar no 19. Nenhuma aprovação profissional ou eficácia declarada.

## Decisões de implementação

- [integridade] Métrica da régua (principal, secundárias, dimensões e condições aplicáveis) ausente ou não finita em qualquer variante vira achado `integridade` por variante, antes do mínimo agregado; a fase não é comparada e o critério não aceita pendência. `compararProgressao` também reprova métrica não finita (raiz e progressão de fase).
- [integridade] Ligue os Pontos: passo inválido deixa de virar 0 (vira NaN, com a falha de solução); pontos inválidos não medem curvas nem escolhas.
- [platô] `avaliarPlato`: avanço é a métrica ou secundária acima da última fase que avançou (oscilar não conta); `PLATO_MAX_FASES` 4 e `PLATO_MAX_FASES_TETO` 5, com `teto` por motor vindo dos tetos de referência do 14b. Valores do Conselho acima, provisórios.
- [pontos] `escolhas` como `dimensoes` de `tracado` em REGUA_DESAFIO (marcos próprios, piso em toda fase), sem trocar a métrica `pontos`; `--marcos` mostra as dimensões.
- [catálogo] Não corrigido no 14n: Expert f3 não tem figura existente que cumpra escolhas ≥ 6, curvas ≥ Difícil e solução não repetida a 14 pontos; os 2 achados vão ao 14m.
- [pontos] Direção e percurso: `escolhas` já conta a alternativa em outra direção (o rival pode estar de qualquer lado); `curvas` segue só na progressão de fase e no teste de níveis (ticket 02), nunca isolada como desafio (GOV-JOG-19-05). Julgamento da revisão de especificação mantido conforme o Conselho.
- [achados] 33 achados novos registrados por id com dono (31 de platô nos tickets de cada jogo, 2 de Pontos no 14m); os 55 históricos ficam. Nenhum piso reduzido.

## Evidências

- QG-1 PASS (lint, typecheck, testes-afetados, regua-jogos 76/76, regua-niveis 47/47; exit 0): fingerprint `sha256:0c486a9445c1324491609f00a1735bf4fff3e8928b165b8b6d419d7159be4312`, `docs/esteira/evidencias/PILOTO-01/qg1-2026-12-19T13-56-46-461Z.json` (reexecutado após gerar a FILA; verificador PASS sobre esse delta).
- Diagnóstico `npm run regua:niveis -w @pef/api -- --estrito`: portão incremental PASS, 0 novos, nenhum achado de integridade, 88 achados de desafio com dono (55 históricos + 33 novos); diagnóstico geral NÃO APROVADO (sem PASS geral até o 19).
- Conselho (Jogos, Pedagogia, Desenvolvimento Infantil) e QP4 do Auditor PASS sobre a calibração; revisão em dois eixos: Padrões sem violação, Especificação só com julgamentos (registrados); verificador PASS, e PASS sobre o delta da FILA.
- QG-2: PENDENTE_ENTREGA (gatilho `qg2NoTicket` sem arquivos).
- Não verificado: nenhum teste com criança ou aparelho; fator 1,5, marcos de `escolhas` e platô 4/5 são calibração provisória até a revisão profissional (GOV-JOG-19-08, no 19). Catálogo dos Pontos não alterado: Expert f2/f3 no 14m.

## mensagemCommit

```
feat(jogos): régua confere cada métrica e mede o desafio espacial de Ligue os Pontos

Métrica ausente ou não finita em qualquer variante vira achado de integridade sem dispensa; depois da fase 5 só vale consolidação breve (4 fases, 5 no teto do motor); Ligue os Pontos ganha a dimensão escolhas, que não sobe com mais pontos num caminho previsível. Calibração do Conselho, provisória até revisão profissional; 33 achados novos com ticket dono.
```
