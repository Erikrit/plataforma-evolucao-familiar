# 14n — Integridade da régua e desafio espacial de Ligue os Pontos

**Status:** PENDING

**Bloqueado por:** 14b

**Condição de liberação:** 14b concluído; parecer L2 GOV-JOG-19-04..06 no 14b.

**Risco:** medio (medidor/testes de catálogo, sem schema ou autorização).

**Costura:** avaliações de métricas por variante → REGUA_DESAFIO/portão incremental → catálogo real dos Pontos → casos negativos → matriz 14j.

## Achados e entrega

Em `lib-regua-niveis.mjs`, avaliarDesafio só testa null enquanto avaliacao em `lib-regua-jogos.mjs` calcula mínimos por métrica com Math.min; campo ausente pode produzir NaN que não satisfaz comparações de falha. A régua também permite desafio igual depois de F5 quando progressão antiga satisfaz apenas quantidade. Para traçado, `pontos` e `passo` isolados não demonstram PIL-P03-03: mais números em caminho trivial não bastam.

- [ ] Validar métricas obrigatórias, secundárias aplicáveis e condições por variante (finitude/ausência), registrar falhas explícitas com ID/dono sem mascarar NaN/métrica ausente em agregação. Novo motor sem medidor é lacuna impeditiva; teste negativo inclusive em fase intermediária/8/15 e variante mais fácil/difícil; não normalizar ausência em zero nem registrar dispensa para dado inválido.
- [ ] Manter pisos, marcos e crescimento cedo; comprovar avanço material após F5 ou consolidação breve justificada com situações significativamente distintas. Testar caso de 11 fases finais só com contagem crescente/esforço igual; não dispensar portões antigos de solução, variedade, repetição e progressão. Evitar aumento infinito/artificial e calibração universal; se limite físico comprovado, justificar dimensão alternativa da mesma habilidade.
- [ ] Ligue os Pontos: complementar medidor de busca/ordem numérica e desafio espacial (distribuição, escolhas plausíveis, mudanças de direção e percurso), não contar curvas estéticas isoladas. Casos negativos comparativos de mais pontos mas caminho previsível; preservar passo numérico, legibilidade, alvos e controles atuais. Avaliar todas variantes por nível; corrigir conteúdo se defeito comprovado (se grande, ticket específico dependência do 19). Não repetir aceite do 02 por mera mudança do medidor.
- [ ] Rodar régua raiz/níveis em todos os ativos; registrar achados novos por ID e dono/ticket, nunca reduzir critério por conveniência ou inflar baseline. Manter 55 registros históricos como referência, retirar ID apenas após correção verificada. QG-1, críticos, revisão, verificador; QG-2 se gatilho. 14j valida jogabilidade e 19 fechamento integral.

Execução isolada na demanda PILOTO-01, preferencialmente antes dos demais lotes de catálogo para prevenir retrabalho, sem tornar 14 dependente de 14n. Não reabrir 14b; sem migração, reset, deploy, mudança de conceito ou novo aceite presidencial sem conflito material.
