# 14h — Jardim dos Cristais: níveis próprios

**Status:** PENDING

**Bloqueado por:** 14b

**Condição de liberação:** 14b concluído (régua de desafio por mecânica vigente). Fatiado do 14a sob a autorização do próprio ticket ("fatiar em subtickets 14b, 14c etc."), sem demanda concorrente.

**Risco:** medio (catálogo/carga de jogos; sem schema, autorização ou dados reais).

**Costura:** catálogo oficial → gerador/configuração por nível → régua estrita → motor real e teste de solução → carga.

Decisões vigentes: PIL-P03-09..11 (níveis independentes, desafio real por nível, sem migração de dados fictícios). Matriz e achados de origem: [14a-matriz-desafio.md](14a-matriz-desafio.md). Um ticket por sessão; PILOTO-01 e a esteira manual.

## Achado

`jardim-cristais`: deslocamento com teto; satura na meta 24 — repetição 90, fase 23, nível 16.

## Critérios de aceite

- [ ] Jardim dos Cristais: Médio, Difícil e Expert com configurações próprias nas 15 fases, sem repetir solução do Fácil nem de outra fase/nível (fim do deslocamento com teto); identidade do jogo preservada, sem pressão de tempo nova.
- [ ] Fase 1 de cada nível com o piso do 14b para o motor cristais; crescimento perceptível nas primeiras fases e sem regressão da métrica principal até a 15.
- [ ] Título(s) passam a ser fiscalizados de forma estrita (`regua-niveis-migrados.json`) com zero achados; teste de solução do motor em todas as variantes.
- [ ] Caso negativo por motor: configuração que cresce só em contagem, variante equivalente ou início trivial reprova no teste.
- [ ] QG-1, revisão e verificador; QG-2 só pelo gatilho; nenhum PASS geral até o 19.

## Complemento GOV-JOG-19-07 — lacuna de medição

Antes de declarar PASS, suprir a ausência de REGUA_DESAFIO.cristais. Reutilizar simulação real existente em `apps/web/src/componentes/desenvolvimento/jogos/cristais/simulacao-cristais.ts` via fonteWeb quando aplicável: trocas válidas, cascatas e percurso até meta com sementes fixas e limites determinísticos. Prova gulosa de existência não mede desafio; comparar decisões/alternativas de troca e planejamento, sem premiar apenas meta, tempo ou contagem de trocas. Negativos: meta resolvida quase automaticamente/cascata imediata, mesmo esforço com meta inflada e grade sem solução demonstrável. Definir pisos/marcos por nível com dados, prova de solução para cada variante, casos negativos e medidor compartilhado; só então retirar `jardim-cristais|*|f0|v0|desafio`. Sem engine nova ou mudança de conceito. A lacuna do medidor prevalece sobre menção inicial a piso 14b ainda inexistente.
