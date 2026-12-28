# 14i — Orquestra do Bosque: níveis próprios

**Status:** COMPLETED — 20/12/2026: técnico (QG-1 PASS, revisão, verificador PASS); base 7c1121cd24efad33508a975784da0e2d97a369eb.

**QG-2:** PENDENTE_ENTREGA

**Bloqueado por:** 14b

**Condição de liberação:** 14b concluído (régua de desafio por mecânica vigente). Fatiado do 14a sob a autorização do próprio ticket ("fatiar em subtickets 14b, 14c etc."), sem demanda concorrente.

**Risco:** medio (catálogo/carga de jogos; sem schema, autorização ou dados reais).

**Costura:** catálogo oficial → gerador/configuração por nível → régua estrita → motor real e teste de solução → carga.

Decisões vigentes: PIL-P03-09..11 (níveis independentes, desafio real por nível, sem migração de dados fictícios). Matriz e achados de origem: [14a-matriz-desafio.md](14a-matriz-desafio.md). Um ticket por sessão; PILOTO-01 e a esteira manual.

## Achado

`orquestra-bosque`: deslocamento com teto; satura em 18 toques — repetição 63, fase 28, nível 15.

## Critérios de aceite

- [x] Orquestra do Bosque: Médio, Difícil e Expert com configurações próprias nas 15 fases, sem repetir solução do Fácil nem de outra fase/nível (fim do deslocamento com teto); identidade do jogo preservada, sem pressão de tempo nova.
- [x] Fase 1 de cada nível com o piso do 14b para o motor orquestra; crescimento perceptível nas primeiras fases e sem regressão da métrica principal até a 15.
- [x] Título(s) passam a ser fiscalizados de forma estrita (`regua-niveis-migrados.json`) com zero achados; teste de solução do motor em todas as variantes.
- [x] Caso negativo por motor: configuração que cresce só em contagem, variante equivalente ou início trivial reprova no teste.
- [x] QG-1, revisão e verificador; QG-2 só pelo gatilho; nenhum PASS geral até o 19.

## Complemento 14n (régua, base cc813d3)

O 14n acrescentou à régua o platô depois da F5: no máximo 4 fases seguidas sem avanço da métrica ou de secundária da mesma habilidade, 5 com a métrica no teto de referência do motor (GOV-JOG-19-04; calibração do Conselho 14n, provisória até revisão profissional). Achados novos deste ticket registrados por id em `apps/api/scripts/regua-niveis-migrados.json`: 3 (orquestra-bosque). Corrigir junto com os demais, sem baixar critério: estagnação no teto se resolve com outra dimensão da mesma habilidade, não com contagem.

## Decisões de implementação

- [níveis] 90 conjuntos de três melodias gerados (`npm run orquestra:gerar -w @pef/api`) por matriz. Maior sequência: Médio 4 a 7, Difícil 5 a 7, Expert 6 a 7. Com ela parada, sobem os ecos (nota que volta depois de outra): até 6, 8 e 10. Nenhuma rodada se repete no jogo nem é pedaço de outra da mesma fase.
- [melodia] Seis músicos em toda fase do Médio em diante (HOM-08E-05). Passos de um ou dois graus, no máximo um salto de três; sem escala corrida, vaivém ou motivo de duas notas. A nota repetida em seguida entra da f13 em diante (ORQ-03). É uma regra de gerador: se soa bem, só ouvindo.
- [régua] Pisos, marcos e métricas sem mudança. Duas correções de medidor: `ecos` deixa de contar nota segurada (`SOOO` media 1; o caso negativo mostrou que repetir toques somava desafio) e as mesmas três rodadas em outra ordem passam a ser variante equivalente.
- [Fácil] Só a terceira rodada das f9, f12 e f14 mudou, nas duas variantes, com o mesmo comprimento: ali a sequência a memorizar caía ou parava. Comprimentos e referências de ORQ-03 (f3, f8 e f13) sem mudança. **A ratificar pelo humano.**
- [divergência anterior] ORQ-03 pede 4/4/5 na f9 e 4/5/5 na f10 do Fácil; o catálogo já tinha 3/4/5 e 4/4/5 antes deste ticket, sem decisão registrada. Mantido: ajustar o catálogo ou a especificação é escolha humana.
- [tempo] Tempo-base inalterado; nunca mais toques que na antiga cópia deslocada e ao menos 3 s por toque, descontada a apresentação mais longa.
- [textos] O objetivo das 15 fases vira “Repita as três rodadas na mesma ordem.”, porque vale nos 4 níveis. **A ratificar pelo humano.**

## Conclusão

- Fingerprint QG-1: `sha256:e8c48c85389adfc4f2516a1e354b005fe330760d3c3dbadf5535d237bcc8c6a2` (`docs/esteira/evidencias/PILOTO-01/qg1-2026-12-20T14-55-04-581Z.json`); verificador PASS, inclusive sobre o delta final (textos e FILA).
- Régua: `orquestra-bosque` estrito, 0 achados nos 4 níveis × 15 fases × 2 variantes; portão incremental PASS; diagnóstico geral segue NÃO APROVADO (14k, 14l e 14m), sem PASS geral.
- Solução: as 120 variantes montadas pelo motor real e concluídas na partida do jogo.
- Telas e som: não abertos neste ticket; nenhuma partida com criança ou aparelho.
- Pendências humanas: ratificar o objetivo único e as seis rodadas trocadas do Fácil; ouvir as melodias; decidir f9/f10 do Fácil frente a ORQ-03. Para a calibração: com a maior sequência em 7, os ecos são a única dimensão que sobe no fim do Difícil e do Expert.

**mensagemCommit:**

```
feat(jogos): Orquestra do Bosque com níveis próprios

Médio, Difícil e Expert deixam de repetir fases: 90 conjuntos de melodias dos seis músicos, em que sobe a maior sequência e
depois as notas que voltam. A régua deixa de somar desafio por nota segurada e o título entra na régua estrita; no Fácil, só
a terceira rodada das fases 9, 12 e 14 mudou, porque ali o desafio caía ou parava.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
```

## Deliberação posterior — GOV-JOG-21-01..04 (21/12)

Parecer consolidado em [14m](14m-desafio-fiscalizados.md). Decisões editoriais e técnicas L2 encaminhadas; evidências, ressalvas, reaceites materiais aplicáveis e calibração profissional preservados. Não reabrir este ticket técnico; correções focais no 14s conforme escopo e validação no 14j/19. Não confundir parecer com homologação.
