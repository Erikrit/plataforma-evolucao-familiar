# 14b — Régua transversal de desafio por mecânica

**Status:** PENDING

**Bloqueado por:** 14a

**Condição de liberação:** 14a concluído. Fatiado do 14a sob a autorização do próprio ticket.

**Risco:** medio (ferramenta de régua e testes; sem catálogo, schema ou autorização).

**Costura:** `lib-regua-jogos.mjs` (métricas por motor) → `lib-regua-niveis.mjs` (piso, marcos e progressão) → testes negativos → baseline.

Decisões vigentes: PIL-P03-09..11 (níveis independentes, desafio real por nível, sem migração de dados fictícios). Matriz e achados de origem: [14a-matriz-desafio.md](14a-matriz-desafio.md). Um ticket por sessão; PILOTO-01 e a esteira manual.

## Critérios de aceite

- [ ] Métricas materialmente ligadas ao desafio real por mecânica, definidas com parecer de Especialista em Jogos e UX/pedagogia (Conselho, registro no ticket): o que conta como decisão, discriminação ou planejamento em cada motor; não confundir quantidade, tempo, aparência ou exigência motora com desafio cognitivo.
- [ ] Piso inicial por nível e marcos 1/3/5/8/15 por mecânica, com faixas justificadas e dados; sem porcentagem universal.
- [ ] Progressão: a métrica principal não cai dentro da trilha e cresce cedo; níveis distintos pelo piso, sem portão de comparação ponto a ponto da mesma fase entre níveis (`progressao-nivel` atual).
- [ ] Casos negativos com teste: cresceu só em contagem, alvo automático, obstáculo irrelevante, variantes equivalentes, início trivial. Não enfraquecer repetição, solução nem progressão de fase.
- [ ] Cobrinha: métrica principal que não fique parada em Médio/Difícil/Expert, ou correção do conteúdo registrada como achado; Quebra-cabeça: métrica de discriminação de formas para o 14.
- [ ] Trilha e Canais seguem PASS na régua nova, ou o achado vira correção antes do 19.
