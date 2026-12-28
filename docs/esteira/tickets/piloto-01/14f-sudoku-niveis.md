# 14f — Sudoku de Figuras: níveis próprios

**Status:** COMPLETED — 20/12/2026: técnico (QG-1 PASS, revisão, verificador PASS); base 37462b230dd439141148f71a6a45277a8a8950c8.

**QG-2:** PENDENTE_ENTREGA

**Bloqueado por:** 14b

**Condição de liberação:** 14b concluído (régua de desafio por mecânica vigente). Fatiado do 14a sob a autorização do próprio ticket ("fatiar em subtickets 14b, 14c etc."), sem demanda concorrente.

**Risco:** medio (catálogo/carga de jogos; sem schema, autorização ou dados reais).

**Costura:** catálogo oficial → gerador/configuração por nível → régua estrita → motor real e teste de solução → carga.

Decisões vigentes: PIL-P03-09..11 (níveis independentes, desafio real por nível, sem migração de dados fictícios). Matriz e achados de origem: [14a-matriz-desafio.md](14a-matriz-desafio.md). Um ticket por sessão; PILOTO-01 e a esteira manual.

## Achado

`sudoku-figuras`: deslocamento com teto; satura em 25 casas vazias — repetição 90, fase 23, nível 16.

## Critérios de aceite

- [x] Sudoku de Figuras: Médio, Difícil e Expert com configurações próprias nas 15 fases, sem repetir solução do Fácil nem de outra fase/nível (fim do deslocamento com teto); identidade do jogo preservada, sem pressão de tempo nova.
- [x] Fase 1 de cada nível com o piso do 14b para o motor sudoku; crescimento perceptível nas primeiras fases e sem regressão da métrica principal até a 15.
- [x] Título(s) passam a ser fiscalizados de forma estrita (`regua-niveis-migrados.json`) com zero achados; teste de solução do motor em todas as variantes.
- [x] Caso negativo por motor: configuração que cresce só em contagem, variante equivalente ou início trivial reprova no teste.
- [x] QG-1, revisão e verificador; QG-2 só pelo gatilho; nenhum PASS geral até o 19.

## Complemento 14n (régua, base cc813d3)

O 14n acrescentou à régua o platô depois da F5: no máximo 4 fases seguidas sem avanço da métrica ou de secundária da mesma habilidade, 5 com a métrica no teto de referência do motor (GOV-JOG-19-04; calibração do Conselho 14n, provisória até revisão profissional). Achados novos deste ticket registrados por id em `apps/api/scripts/regua-niveis-migrados.json`: 3 (sudoku-figuras). Corrigir junto com os demais, sem baixar critério: estagnação no teto se resolve com outra dimensão da mesma habilidade, não com contagem.

## Decisões de implementação

- [curva] Deduções encadeadas (variante mais fácil), fases 1 → 15: Médio 2 → 6, Difícil 3 → 6, Expert 4 → 7. `METRICAS` e `REGUA_DESAFIO` não mudaram; o Expert passa em 1 o teto de referência 6 nas fases 11 a 15.
- [único lugar] Segunda dimensão da mesma habilidade, contra a estagnação no teto: rodadas em que nenhuma casa se resolve sozinha e é preciso procurar onde a figura cabe. Médio nenhuma, Difícil 0 → 2, Expert 0 → 3. Conferida em teste, não pela régua. Nenhuma grade exige chute.
- [casas vazias] De 11 a 25 nos três níveis, uma a mais por fase: nunca mais que na antiga cópia deslocada. O que separa os níveis é o raciocínio.
- [tempo] Tempo-base inalterado (um por fase, calculado do Fácil). "Sem pressão nova" é em relação à cópia anterior, como no 14c, 14d e 14e: no Médio f1 são 11 casas em 52 s (eram 12). **Calibração humana.**
- [grades] `apps/api/scripts/gerar-sudoku-niveis.mjs`, 90 grades 6×6 congeladas em `catalogo-jogos-sudoku-niveis-dados.mjs`; nenhuma equivale a outra por troca de figuras, linhas, colunas ou blocos.
- [figuras] Os dez conjuntos 6×6 já aceitos no Fácil, em rodízio: na mesma fase, cada nível mostra um conjunto diferente. Sem ilustração nova.
- [Fácil] Só f6 v2 e f11 v1: uma casa dada trocada por outra, mesma solução e mesma contagem, porque ali a dedução caía (2 → 1 e 4 → 3).
- [textos] Título "Mosaico de figuras" (era "Sudoku 4×4/6×6") e objetivo sem contar casas: são compartilhados pelos 4 níveis e mentiriam nos de cima. **A ratificar pelo humano.**
- [régua] `contarDeducoes` virou `deduzirSudoku`, exportada: mesma contagem, com os candidatos lidos uma vez por rodada.

## Conclusão

- Fingerprint QG-1: `sha256:ddbc7b9862cf49dc59dd3f5191355ba0e30bbeac9e5307738f03a1fe48fe3826` (`docs/esteira/evidencias/PILOTO-01/qg1-2026-12-20T10-54-27-536Z.json`); verificador PASS. A primeira execução ficou BLOCKED só em `authz` (API local não subiu); repetida com o banco de pé.
- Régua: `sudoku-figuras` estrito, 0 achados nos 4 níveis × 15 fases × 2 variantes; portão incremental PASS; diagnóstico geral segue NÃO APROVADO (achados de outros jogos), sem PASS geral.
- Solução: as 120 variantes montadas pelo motor real e resolvidas sem ver a solução, cada uma com uma só.
- Telas: não abertas neste ticket; a mesa 6×6 é a mesma do Fácil. Conferir no QG-2 de entrega.
- Pendências humanas: ratificar título e objetivo; calibrar o tempo dos níveis de cima; calibração provisória até a revisão profissional (19).

**mensagemCommit:**

```
feat(jogos): Sudoku de figuras com níveis próprios

Médio, Difícil e Expert deixam de repetir fases do Fácil: 90 grades novas, em que sobe a cadeia de dedução e nenhuma exige
chute. No Fácil, duas grades trocam uma casa dada para o desafio não cair, e o título passa à régua estrita.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
```

## Deliberação posterior — GOV-JOG-21-01..04 (21/12)

Parecer consolidado em [14m](14m-desafio-fiscalizados.md). Decisões editoriais e técnicas L2 encaminhadas; evidências, ressalvas, reaceites materiais aplicáveis e calibração profissional preservados. Não reabrir este ticket técnico; correções focais no 14s conforme escopo e validação no 14j/19. Não confundir parecer com homologação.
