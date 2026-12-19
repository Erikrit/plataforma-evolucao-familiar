# 14m — Desafio dos títulos fiscalizados: Trilha M/D/E, Histórias Expert e Feira Fácil

**Status:** PENDING

**Bloqueado por:** 14b, 14k

**Condição de liberação:** 14b concluído; 14k concluído (mesmo catálogo da Trilha). Correção aberta por FAIL demonstrado na régua 14b (ticket 14b: "Trilha e Canais seguem PASS na régua nova, ou o achado vira correção antes do 19"; GOV-JOG-19-01: correções comprovadas antes do 19).

**Risco:** medio (catálogos de títulos já aceitos; sem schema, autorização ou dados reais). Mudança em fase aceita pelo Presidente pede o aceite aplicável.

**Costura:** catálogo de cada título → régua estrita 14b → teste de solução/simulação existente → amostra no 14j.

## Achados (régua 14b, base bfaecd5)

Reproduzir: `npm run regua:niveis -w @pef/api -- --jogo <id>`.

| Jogo | Achado | Ids |
|---|---|---|
| trilha-estrelas | Médio, Difícil e Expert: desvios 1 → 1, 2 → 2 e 3 → 3 da f1 à f5, pedras e contorno sem crescer (o percurso cresce, mas distância não é desafio) | `trilha-estrelas\|medio\|f5\|v0\|cresce-cedo`, `…\|dificil\|f5…`, `…\|expert\|f5…` |
| historias-cenas | Expert começa igual ao Difícil (candidatos 3) e fica abaixo dos marcos 4/5/6/7 nas f1/3/5/8 | `historias-cenas\|expert\|f1\|v0\|piso`, `…\|f3\|v0\|marco`, `…\|f5\|v0\|marco`, `…\|f8\|v0\|marco` |
| feira-quintal | Fácil: composição cai de 5 para 4 da f5 para a f6 | `feira-quintal\|facil\|f6\|v0\|desafio` |

## Critérios

- [ ] Trilha Médio, Difícil e Expert crescem cedo (f1 → f5) em desvios obrigatórios ou em pedras/contorno relevantes, sem precisão motora ou cronômetro; f6–15 e Expert sem regressão; provas de desvio e simulação do 14a/14k verdes.
- [ ] Histórias Expert com piso e marcos do 14b (candidatos: posições com mais de uma peça e intrusas plausíveis), distinto do Difícil desde a f1.
- [ ] Feira Fácil sem queda de composição na trilha, mantendo o desenho do ticket 05 (nível sobe composição, fase sobe quantidade).
- [ ] Retirar as pendências correspondentes de `regua-niveis-migrados.json`; régua estrita com zero achados nesses títulos; QG-1, revisão e verificador; amostras no 14j e aceite humano onde a fase alterada tinha aceite.

## Complemento GOV-JOG-19-07

Aprovado L2 por 8 achados (3 Trilha, 4 Histórias, 1 Feira). Não alterar conceito, cronômetro, estrelas/identidade ou referências aceitas por conveniência. Trilha: evidência de desvio/relevância real, não contar pedra decorativa ou distância; Histórias: candidatos plausíveis sem perder coerência narrativa; Feira: composição sem queda e contagem efetiva, não mais cliques. Se correção exceder escopo seguro de uma sessão, fatiar apenas achados concretos e ligar 14j/19. Preservar aceites anteriores como históricos; exigir reaceite apenas de mudanças materiais aplicáveis.

## Complemento 14n (régua, base cc813d3)

O 14n acrescentou a Ligue os Pontos a dimensão `escolhas` (passos com outro ponto ainda não ligado a até 1,5× a distância do próximo número; GOV-JOG-19-05) e registrou 2 achados por id em `apps/api/scripts/regua-niveis-migrados.json`: Expert f2 (escolhas 5, piso 6) e f3 (4, marco 6), caminho mais previsível que o da f1. Corrigir preservando passo numérico, legibilidade, alvos, curvas não abaixo do Difícil na mesma fase e sem repetir solução de outro nível. Na f3 nenhuma figura existente cumpre tudo isso a 14 pontos (conferido no 14n): exige figura nova ou redistribuição das figuras do Expert. Na f2 há candidata existente: trocar a tulipa (5 escolhas a 12 pontos) pelo cogumelo (8, curvas 10, sem solução repetida a 12 pontos), a conferir na régua. Sem novo aceite do 02 por mera mudança de medidor.

## Complemento GOV-JOG-19-09 — check-feira (19/12)

Aprovação da consistência do portão incremental: manter o predicado único `pendenciaDoAchado`, somente ID exato de desafio reconhecido, nenhuma dispensa de integridade ou demais verificações. Corrigir a mensagem final contraditória ("sem achados") quando houver achado registrado; registrar estado não aprovado e dono. Teste de contrato: conhecido fica pendente, novo ID/critério reprova, retirar ID prematuramente reprova; após correção, zero achado e registro removido (lista vazia tratada). Corrigir apenas composição F6 e deltas comprovados, atualizar hash Fácil intencionalmente se necessário, sem apagar assert de referência, tetos/fases e progressão. Nenhum PASS da Feira pelo ajuste no 14. 14j/19 verificam.
