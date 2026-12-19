# 14b — Régua transversal de desafio por mecânica

**Status:** PENDING

**Bloqueado por:** 14a

**Condição de liberação:** 14a concluído. Fatiamento aprovado em L2 pela Governança (GOV-JOG-19-01..03, parecer no 14a, 19/12/2026).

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

## Insumo aprovado pelos especialistas (L2, GOV-JOG-19-01..03)

Calibrar pisos/marcos com dados da variante mais fácil e negativos controlados, sem impor uma métrica universal. Sugestões de dimensões por motor a validar:

| Motor/títulos | Dimensões que precisam demonstrar decisões efetivas |
|---|---|
| Memória | semelhança entre candidatos, carga de memória e opções plausíveis, não só pares |
| Labirinto/Entrega | bifurcações relevantes, caminhos falsos, planejamento até o destino |
| Ordenação/Histórias | relações semânticas, intrusas plausíveis e operações necessárias, não só cenas |
| Sudoku | deduções necessárias e solução única, não só vazios; estratégias apropriadas |
| Letra inicial | discriminação e distratores fonológicos/visuais plausíveis |
| Cristais | escolhas de troca/combinação, planejamento e alcance da meta |
| Orquestra | alternância, estrutura, repetição e memória de sequência, não só toques |
| Pontos | mudanças de direção, curvas, vizinhança e forma, não só pontos |
| Feira | composição e escolhas de seleção/conferência, não só itens |
| Canais | conectividade, decisões e ramificações reais |
| Trilha | desvios obrigatórios reais, alternativas e rota solucionável; F1–2 acolhimento, F3–5 crescimento (14k) |
| Quebra-cabeça | discriminação de contornos e candidatos plausíveis, não só peças; compatibilizar evidências do 14 sem repetir aceite por mera troca de métrica |
| Cobrinha | grafo efetivo, precedências essenciais, profundidade, opções livres durante estados alcançáveis e variedade de ordens válidas; não exigir aumento do número de cobras |

Cobrinha: testar todas variantes e comparar marcos 1/3/5/8/15, manter seis cobras M/D/E, grade 8×8, condições aprovadas de ergonomia, limites de segmentos, ao menos duas livres no Expert e evitar cadeia única. Provar que a métrica diferencia dificuldade real, não segmentos/arestas decorativas ou transitivas. Se insuficiente, gerar correção de catálogo própria antes de 19; não modificar catálogo no 14b. O 14j comprova a interação. Trilha F3–5 será corrigida em 14k; 14b deve detectar o caso antigo sem obstáculo relevante, não exigir catálogo já corrigido para desenvolver o medidor. Portão incremental e negativos explícitos, sem PASS geral enquanto achados pendentes.
