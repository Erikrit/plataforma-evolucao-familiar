# 14g — Letra Inicial: níveis próprios

**Status:** COMPLETED — 20/12/2026: técnico (QG-1 PASS, revisão, verificador PASS); base 31f54e9c59633b436dadc30c9678a493f17e7883.

**QG-2:** PENDENTE_ENTREGA

**Bloqueado por:** 14b

**Condição de liberação:** 14b concluído (régua de desafio por mecânica vigente). Fatiado do 14a sob a autorização do próprio ticket ("fatiar em subtickets 14b, 14c etc."), sem demanda concorrente.

**Risco:** medio (catálogo/carga de jogos; sem schema, autorização ou dados reais).

**Costura:** catálogo oficial → gerador/configuração por nível → régua estrita → motor real e teste de solução → carga.

Decisões vigentes: PIL-P03-09..11 (níveis independentes, desafio real por nível, sem migração de dados fictícios). Matriz e achados de origem: [14a-matriz-desafio.md](14a-matriz-desafio.md). Um ticket por sessão; PILOTO-01 e a esteira manual.

## Achado

`letra-inicial`: deslocamento com teto; satura em 8 opções — repetição 90, fase 23, nível 16.

## Critérios de aceite

- [x] Letra Inicial: Médio, Difícil e Expert com configurações próprias nas 15 fases, sem repetir solução do Fácil nem de outra fase/nível (fim do deslocamento com teto); identidade do jogo preservada, sem pressão de tempo nova.
- [x] Fase 1 de cada nível com o piso do 14b para o motor escolha; crescimento perceptível nas primeiras fases e sem regressão da métrica principal até a 15.
- [x] Título(s) passam a ser fiscalizados de forma estrita (`regua-niveis-migrados.json`) com zero achados; teste de solução do motor em todas as variantes.
- [x] Caso negativo por motor: configuração que cresce só em contagem, variante equivalente ou início trivial reprova no teste.
- [x] QG-1, revisão e verificador; QG-2 só pelo gatilho; nenhum PASS geral até o 19.

## Complemento 14n (régua, base cc813d3)

O 14n acrescentou à régua o platô depois da F5: no máximo 4 fases seguidas sem avanço da métrica ou de secundária da mesma habilidade, 5 com a métrica no teto de referência do motor (GOV-JOG-19-04; calibração do Conselho 14n, provisória até revisão profissional). Achados novos deste ticket registrados por id em `apps/api/scripts/regua-niveis-migrados.json`: 2 (letra-inicial). Corrigir junto com os demais, sem baixar critério: estagnação no teto se resolve com outra dimensão da mesma habilidade, não com contagem.

## Decisões de implementação

- [níveis] O nível sobe o que é preciso ouvir: Médio a letra contra a de som vizinho (f1 a f8) e a sílaba de duas letras (f9 a f15); Difícil a sílaba de duas letras; Expert a sílaba de três letras, com ao menos duas figuras que só se separam na terceira (CAS, entre cavalo e cabra).
- [curva] Começos parecidos (variante mais fácil), fases 1 → 15: Médio 2 → 7, Difícil 4 → 7, Expert 6 → 7. `METRICAS` e `REGUA_DESAFIO` não mudaram; os três passam em 1 o teto de referência 6.
- [platô] No teto, o que sobe é a semelhança de grupo com a resposta (só animais, só coisas de casa): até 6, 8 e 12.
- [régua] O vocabulário e os grupos de figuras ganharam figuras novas e o grupo ferramentas. Nos outros 15 jogos, as 900 configurações dão as mesmas medidas; no Fácil de Letra inicial, só a semelhança da f2 v1 (0 → 1) e da f14 v1 (7 → 8) mudou, sem achado.
- [tempo] Tempo-base inalterado; nenhuma fase tem mais figuras que a antiga cópia deslocada.
- [palavras] Léxico curado em `apps/api/scripts/gerar-letra-niveis.mjs`, com os outros nomes de cada figura: a que também começaria como o pedido fica fora da mesa. C e G brandos e CH ficam fora dos níveis de cima. **Revisão humana das palavras e figuras.**
- [textos] Títulos e objetivo deixam de contar figuras e de separar letra de sílaba, porque valem nos 4 níveis. **A ratificar pelo humano** (o conteúdo jogável do Fácil está idêntico).
- [figuras] 4 ilustrações Twemoji 17.0.3 (carneiro, canguru, panda, pomba) pelo procedimento de `ORIGEM.md`.
- [tela] O e2e de tempo ganhou a mesa cheia do Expert, com sílaba de três letras no cartaz.

## Conclusão

- Fingerprint QG-1: `sha256:7dbf8a0b482b9c319db5f80e55504ff1d2e758fb5b56ccbb29323432d2fa3fc7` (`docs/esteira/evidencias/PILOTO-01/qg1-2026-12-20T12-14-51-727Z.json`); verificador PASS, inclusive sobre o delta final (frase do registro da régua e FILA).
- Régua: `letra-inicial` estrito, 0 achados nos 4 níveis × 15 fases × 2 variantes; portão incremental PASS; diagnóstico geral segue NÃO APROVADO (achados de outros jogos), sem PASS geral.
- Solução: as 120 variantes montadas pelo motor real e resolvidas só com o cartaz e o nome das figuras.
- Telas: não abertas neste ticket. A mesa nova do e2e de tempo (Expert f15) não foi executada; rodar no QG-2 de entrega.
- Pendências humanas: ratificar títulos e objetivo; revisar palavras, outros nomes regionais e figuras; calibração provisória até a revisão profissional (19).

**mensagemCommit:**

```
feat(jogos): Letra inicial com níveis próprios

Médio, Difícil e Expert deixam de repetir fases do Fácil: 90 pedidos novos, em que sobe o que é preciso ouvir, da letra de
som vizinho à sílaba de três letras. O conteúdo do Fácil fica intacto e o título passa à régua estrita.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
```

## Deliberação posterior — GOV-JOG-21-01..04 (21/12)

Parecer consolidado em [14m](14m-desafio-fiscalizados.md). Decisões editoriais e técnicas L2 encaminhadas; evidências, ressalvas, reaceites materiais aplicáveis e calibração profissional preservados. Não reabrir este ticket técnico; correções focais no 14s conforme escopo e validação no 14j/19. Não confundir parecer com homologação.
