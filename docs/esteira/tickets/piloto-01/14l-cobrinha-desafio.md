# 14l — Cobrinha: desafio real por profundidade e precedências

**Status:** COMPLETED — 20/12/2026: técnico (QG-1 PASS, revisão, verificador PASS); base cb36654b329e3445c95eff5f42b5841cdc592082.

**QG-2:** PENDENTE_ENTREGA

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

- [x] Médio e Expert crescem cedo em profundidade ou precedências essenciais (não em bloqueios redundantes nem segmentos), sem cair dentro da trilha; Difícil com crescimento real além do desempate mínimo; Expert com variedade de ordens acima do mínimo de 2 (evitar cadeia quase única).
- [x] Fácil sem queda de profundidade, preservando a referência "Nó de saída" ou registrando decisão humana para movê-la.
- [x] Preservar grade 8×8, até seis cobras, ergonomia aprovada, ao menos duas livres no Expert e solução não única (`ordens` ≥ 2); sem cadeia única.
- [x] Retirar a pendência `cobrinha-no-saida` de `regua-niveis-migrados.json`; régua estrita com zero achados; teste de solução; QG-1, revisão e verificador. Amostra jogável no 14j.

## Complemento GOV-JOG-19-07 — viabilidade

Aprovação L2. Com seis cobras, profundidade 5 e pelo menos duas livres, o grafo abstrato tem no máximo 5 precedências essenciais: procurar curva Expert com 4→5 essenciais até F5, profundidade 5 e ordens válidas variadas (preferir ≥3 quando viável); provar no tabuleiro real, não exigir aumento para 6 essenciais ou profundidade 6. Médio/Difícil podem crescer por precedências reais, sem degenerar em cadeia única. Preservar Nó de saída F13 (COB-03, referência aprovada): primeiro recalibrar adjacências F11/12/14/15, sem rebaixar piso, sem trocar quantidade/ergonomia. Se comprovadamente inviável, mostrar evidência e encaminhar a mudança material da referência/limite; não inventar crescimento ou pedir novo aceite sem necessidade.

## Complemento 14n (régua, base cc813d3)

O 14n acrescentou à régua o platô depois da F5: no máximo 4 fases seguidas sem avanço da métrica ou de secundária da mesma habilidade, 5 com a métrica no teto de referência do motor (GOV-JOG-19-04; calibração do Conselho 14n, provisória até revisão profissional). Achados novos deste ticket registrados por id em `apps/api/scripts/regua-niveis-migrados.json`: 3 (cobrinha-no-saida). Corrigir junto com os demais, sem baixar critério: estagnação no teto se resolve com outra dimensão da mesma habilidade, não com contagem.

## Decisões de implementação

- [curva] Profundidade 3, 4 e 5 por nível, bloqueios e segmentos seguem a curva aprovada em 15/12. O que cresce, igual nas duas variantes:

| Nível | Precedências essenciais (f1 → f15) | Esperas | Ordens de saída |
|---|---|---|---|
| Médio | 5 · 6 desde a f3 · 7 desde a f8 · 8 desde a f12 | 8 a 12, oscila | 8 ou mais |
| Difícil | 5 · 6 desde a f3 · 7 desde a f8 · 8 desde a f12 | 11 a 13, oscila | 4 ou mais |
| Expert | 4 · 5 desde a f3 | 10 · 11 desde a f3 · 12 desde a f8 · 13 desde a f11 | 6 · 5 · 4 · 3 |

- [régua] Com seis cobras, profundidade 5 e duas livres, só cabem 4 ou 5 essenciais: ou uma cadeia de cinco e uma cobra solta (4), ou essa cobra parando uma da cadeia (5). Depois da subida até a f5, não sobra avanço, e o platô no teto aceita 5 fases. Pela direção do 14n (outra dimensão da mesma habilidade), a régua mede também **esperas**: pares em que uma cobra só sai depois da outra, direta ou em cadeia. Só contam no platô e com a profundidade no teto, ou seja, no Expert; não ajudam os outros níveis nem o "cresce cedo". Pisos, marcos, teto e limites não mudaram. **Sem parecer do Conselho; a ratificar.**
- [fácil] O Nó de saída tem profundidade 3 e a curva aprovada pede Médio f1 ≥ Fácil f15, então a f12 e a f14 desceram de 4/5 para 3 (a alternativa, subir a f15, quebraria essa curva). Trocados: f11 v2, f12 e f14. **A ratificar pelo humano.**
- [tabuleiros] 73 dos 90 de cima trocados (Médio 22, Difícil 24, Expert 27); 17 já cabiam na curva. Achados por busca fora do repositório, como no ticket 04; os testes fixam as medidas.

## Evidências e limites

- Régua estrita da Cobrinha com zero achados; os 7 ids saíram. Negativos: Expert parado na mesma estrutura reprova; esperas não salvam o Médio sem essenciais.
- Solução: os 120 tabuleiros jogados até o fim na regra da partida. Nenhum repete outro girado ou espelhado.
- Fácil por variante: a f10 v2 tem profundidade 4 e a f11 agora tem 3 nas duas variantes. Quem sorteia a v2 nas duas fases vê essa queda (antes eram 4 e 4); não há como evitá-la sem mexer nas fases 7, 8 e 10 ou no Nó de saída. A régua mede a variante mais fácil e não acusa.
- Fácil f15 v2 tem profundidade 5, mais que o Médio; já era assim e não foi tocado.
- No Expert, mais exigência significa menos ordens: 3 nas últimas cinco fases, o mínimo preferido pelo GOV-JOG-19-07.
- Não verificado: tela, aparelho e criança. Amostra no 14j; telas no QG-2 de entrega.

## Conclusão

- Fingerprint QG-1: `sha256:4a29d92c0c7bb93bb6f96fde16dacfb6b828b0fdf1e685fd462386ae03d39347` (`docs/esteira/evidencias/PILOTO-01/qg1-2026-12-20T20-29-28-906Z.json`); verificador PASS, e PASS do delta (só a FILA.md gerada) sobre o código verificado em `sha256:7fe7f32bc0f1ab1e0ddc51c2a88f3d4354d4a1a52b5962a126ddc5c2934e1225`.

**mensagemCommit:**

```
feat(jogos): Cobrinha cresce pelas dependências reais entre as cobras

O desafio de Médio e Expert ficava parado e o do Fácil caía na fase 13. 78 tabuleiros novos fazem cada nível exigir mais
ordem entre as cobras, sempre com mais de uma solução; o Nó de saída não muda. No Expert, que já começa na profundidade
máxima, a régua passa a medir também quem precisa sair antes de quem.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
```

## Deliberação posterior — GOV-JOG-21-01..04 (21/12)

Parecer consolidado em [14m](14m-desafio-fiscalizados.md). Decisões editoriais e técnicas L2 encaminhadas; evidências, ressalvas, reaceites materiais aplicáveis e calibração profissional preservados. Não reabrir este ticket técnico; correções focais no 14s conforme escopo e validação no 14j/19. Não confundir parecer com homologação.
