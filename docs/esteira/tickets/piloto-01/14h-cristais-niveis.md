# 14h — Jardim dos Cristais: níveis próprios

**Status:** COMPLETED — 20/12/2026: técnico (QG-1 PASS, revisão, verificador PASS); base 7d56e07c832f82d230c1b32e3b43ba0de921bb8d.

**QG-2:** PENDENTE_ENTREGA

**Bloqueado por:** 14b

**Condição de liberação:** 14b concluído (régua de desafio por mecânica vigente). Fatiado do 14a sob a autorização do próprio ticket ("fatiar em subtickets 14b, 14c etc."), sem demanda concorrente.

**Risco:** medio (catálogo/carga de jogos; sem schema, autorização ou dados reais).

**Costura:** catálogo oficial → gerador/configuração por nível → régua estrita → motor real e teste de solução → carga.

Decisões vigentes: PIL-P03-09..11 (níveis independentes, desafio real por nível, sem migração de dados fictícios). Matriz e achados de origem: [14a-matriz-desafio.md](14a-matriz-desafio.md). Um ticket por sessão; PILOTO-01 e a esteira manual.

## Achado

`jardim-cristais`: deslocamento com teto; satura na meta 24 — repetição 90, fase 23, nível 16.

## Critérios de aceite

- [x] Jardim dos Cristais: Médio, Difícil e Expert com configurações próprias nas 15 fases, sem repetir solução do Fácil nem de outra fase/nível (fim do deslocamento com teto); identidade do jogo preservada, sem pressão de tempo nova.
- [x] Fase 1 de cada nível com o piso do 14b para o motor cristais; crescimento perceptível nas primeiras fases e sem regressão da métrica principal até a 15.
- [x] Título(s) passam a ser fiscalizados de forma estrita (`regua-niveis-migrados.json`) com zero achados; teste de solução do motor em todas as variantes.
- [x] Caso negativo por motor: configuração que cresce só em contagem, variante equivalente ou início trivial reprova no teste.
- [x] QG-1, revisão e verificador; QG-2 só pelo gatilho; nenhum PASS geral até o 19.

## Complemento GOV-JOG-19-07 — lacuna de medição

Antes de declarar PASS, suprir a ausência de REGUA_DESAFIO.cristais. Reutilizar simulação real existente em `apps/web/src/componentes/desenvolvimento/jogos/cristais/simulacao-cristais.ts` via fonteWeb quando aplicável: trocas válidas, cascatas e percurso até meta com sementes fixas e limites determinísticos. Prova gulosa de existência não mede desafio; comparar decisões/alternativas de troca e planejamento, sem premiar apenas meta, tempo ou contagem de trocas. Negativos: meta resolvida quase automaticamente/cascata imediata, mesmo esforço com meta inflada e grade sem solução demonstrável. Definir pisos/marcos por nível com dados, prova de solução para cada variante, casos negativos e medidor compartilhado; só então retirar `jardim-cristais|*|f0|v0|desafio`. Sem engine nova ou mudança de conceito. A lacuna do medidor prevalece sobre menção inicial a piso 14b ainda inexistente.

## Decisões de implementação

- [medidor] `apps/web/.../cristais/medidor-cristais.ts`, sobre a simulação do jogo. Joga a fase pela melhor troca à vista (quedas só com peças visíveis; peça nova é desconhecida). `antecipacoes` = jogadas em que a combinação imediata engana e é preciso prever a queda; `decisoes` = jogadas em que as trocas válidas não rendem o mesmo para o que falta da meta; `iscas` = trocas que parecem as melhores e não são. Empate entre melhores trocas: vale o menor valor. Limites: 30 jogadas e 3000 estados; acima disso, falha de solução e de integridade.
- [régua] `REGUA_DESAFIO.cristais`: `antecipacoes`, com decisões e iscas no desempate; marcos 1/3/5/8/15 Fácil 0/0/1/1/2, Médio 1/1/2/2/3, Difícil 2/2/3/3/4, Expert 3/3/3/3/4; teto 4; condições de ao menos 1 decisão e 2 jogadas em toda fase. A primeira versão usava `decisoes` como principal; a revisão de especificação mostrou que ela acompanhava o número de jogadas, e foi trocada. Em `METRICAS`, a principal passa de `meta` a `antecipacoes`; meta, tipos e tamanho só desempatam e não caem. **Calibração analítica desta sessão, sem parecer do Conselho, inclusive o zero de antecipação no Fácil f1 a f4 (há sempre uma decisão); provisória até a revisão profissional (19).**
- [níveis] 90 tabuleiros 6×6 gerados (`npm run cristais:gerar -w @pef/api`, alguns minutos) por matriz. Metas: Médio 10 a 24, Difícil 12 a 24, Expert 16 a 24, nunca acima da antiga cópia deslocada. Na f11 a f15 do Expert a meta fica em 24 e sobem só as iscas (8 a 17).
- [Fácil] Grade, tipos e metas de CRI-03 intactos. O título só entra estrito com os 4 níveis sem achado, e 20 das 30 variantes do Fácil ficavam abaixo da curva ou fechavam numa jogada só: 11 mudaram só a semente das peças que caem (f3 v1 e v2, f4 v1, f6 v1, f11 v1 e v2, f12 v1, f13 v1 e v2, f14 v1 e v2) e 9 mudaram o tabuleiro (f1, f2 e f5 v1 e v2, f6 v2, f12 v2, f15 v1). Das referências do Laboratório, f8 está intacta, f13 mantém os tabuleiros e f2 mudou. **A ratificar pelo humano.**
- [variedade] A régua compara o desenho do tabuleiro sem o nome dos tipos: trocar uma cor por outra ou espelhar não é variante nova.
- [tempo] Tempo-base inalterado (um por fase, pela meta do Fácil); ao menos 10 s por jogada nos três níveis de cima.
- [textos] O objetivo das 15 fases vira “Junte cristais iguais até completar a meta.” (o número aparece no contador) e a f7 passa de “Cinco cores” a “Cores do jardim”, porque valem nos 4 níveis. **A ratificar pelo humano.**
- [simulação] `temCombinacao` ficou mais direta e `trocarCelulas`/`trocasValidas` foram extraídas; a regra do jogo é a mesma (testes da web).
- [proposta] `apps/web/scripts/_cristais-gerado.json`, `_gerar-catalogo-cristais.mjs` e `_recurar-cristais-1-5.mjs` são restos do ticket 03 de V2-JOGOS-2D e, se rodados, regravam o catálogo antigo. Fora do escopo: remover em ticket próprio.

## Conclusão

- Fingerprint QG-1: `sha256:19fd020e7fb78a3a27a9f8c0768350f02fd4db88ba04ee52646a09fff3817781` (`docs/esteira/evidencias/PILOTO-01/qg1-2026-12-20T14-17-17-980Z.json`); verificador PASS, inclusive sobre o delta final (FILA e um comentário).
- Régua: `jardim-cristais` estrito, 0 achados nos 4 níveis × 15 fases × 2 variantes; portão incremental PASS; diagnóstico geral segue NÃO APROVADO (achados de outros jogos), sem PASS geral.
- Solução: as 120 variantes montadas pelo motor real e concluídas na simulação do jogo.
- Telas: não abertas neste ticket; nenhuma partida com criança ou aparelho.
- Pendências humanas: ratificar o objetivo único e o título da f7; as 20 variantes trocadas do Fácil, inclusive a f2, referência do Laboratório; pisos e marcos sem parecer do Conselho e o zero de antecipação no Fácil f1 a f4.
- Para a revisão da calibração: nos níveis de cima, `decisoes` (só desempate) quase sempre iguala `jogadas`, e as iscas variam muito entre variantes da mesma fase.

**mensagemCommit:**

```
feat(jogos): Jardim dos Cristais com níveis próprios

Médio, Difícil e Expert deixam de repetir fases do Fácil: 90 tabuleiros novos, em que sobe o número de jogadas em que é
preciso prever a queda das peças. A régua passa a medir esse desafio na simulação do jogo e o título entra na régua estrita;
no Fácil, 20 variantes abaixo da curva mudaram, com as mesmas metas.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
```

## Deliberação posterior — GOV-JOG-21-01..04 (21/12)

Parecer consolidado em [14m](14m-desafio-fiscalizados.md). Decisões editoriais e técnicas L2 encaminhadas; evidências, ressalvas, reaceites materiais aplicáveis e calibração profissional preservados. Não reabrir este ticket técnico; correções focais no 14s conforme escopo e validação no 14j/19. Não confundir parecer com homologação.
