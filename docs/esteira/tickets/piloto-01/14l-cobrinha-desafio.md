# 14l — Cobrinha: desafio real por profundidade e precedências

**Status:** PENDING

**Bloqueado por:** 14b

**Condição de liberação:** 14b concluído (régua de desafio vigente). Correção aberta por FAIL demonstrado na régua 14b, conforme GOV-JOG-19-03 ("abrir correção específica somente se FAIL demonstrado"), sem nova decisão presidencial salvo conflito material com pilares ou com o conceito aprovado.

**Risco:** medio (catálogo da Cobrinha e testes focais; sem schema, autorização ou dados reais).

**Costura:** catálogo da Cobrinha → régua estrita 14b (`profundidade`, `essenciais`, `ordens`) → teste de solução → amostra no 14j.

## Achado (régua 14b, base bfaecd5)

Reproduzir: `npm run regua:niveis -w @pef/api -- --jogo cobrinha-no-saida`.

- Médio: profundidade 3 da f1 à f15 e precedências essenciais 6 → 6 da f1 à f5: o desafio não cresce cedo (`cobrinha-no-saida|medio|f5|v0|cresce-cedo`).
- Fácil: profundidade cai na f13 (4 → 3, referência "Nó de saída") e na f15 (4 → 3).
- Difícil passa só pelo desempate (essenciais 5 → 6).
- Expert parado da f1 à f15: profundidade 5 e essenciais 5 em todas as fases (`cobrinha-no-saida|expert|f5|v0|cresce-cedo`); bloqueios 10 → 12 são só arestas transitivas, segmentos 31 → 48, e `ordens` = 2 em 12 das 15 fases (quase uma ordem fixa).

## Critérios

- [ ] Médio e Expert crescem cedo em profundidade ou precedências essenciais (não em bloqueios redundantes nem segmentos), sem cair dentro da trilha; Difícil com crescimento real além do desempate mínimo; Expert com variedade de ordens acima do mínimo de 2 (evitar cadeia quase única).
- [ ] Fácil sem queda de profundidade, preservando a referência "Nó de saída" ou registrando decisão humana para movê-la.
- [ ] Preservar grade 8×8, até seis cobras, ergonomia aprovada, ao menos duas livres no Expert e solução não única (`ordens` ≥ 2); sem cadeia única.
- [ ] Retirar a pendência `cobrinha-no-saida` de `regua-niveis-migrados.json`; régua estrita com zero achados; teste de solução; QG-1, revisão e verificador. Amostra jogável no 14j.
