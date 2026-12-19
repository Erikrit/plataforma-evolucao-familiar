# 14b — Régua transversal de desafio por mecânica

**Status:** COMPLETED (técnico) — base bfaecd5229d4900601ad732a5d1ef9ff831635dd

**QG-2:** PENDENTE_ENTREGA

**Bloqueado por:** 14a

**Condição de liberação:** 14a concluído. Fatiamento aprovado em L2 pela Governança (GOV-JOG-19-01..03, parecer no 14a, 19/12/2026).

**Risco:** medio (ferramenta de régua e testes; sem catálogo, schema ou autorização).

**Costura:** `lib-regua-jogos.mjs` (métricas por motor) → `lib-regua-niveis.mjs` (piso, marcos e progressão) → testes negativos → baseline.

Decisões vigentes: PIL-P03-09..11 (níveis independentes, desafio real por nível, sem migração de dados fictícios). Matriz e achados de origem: [14a-matriz-desafio.md](14a-matriz-desafio.md). Um ticket por sessão; PILOTO-01 e a esteira manual.

## Critérios de aceite

- [x] Métricas materialmente ligadas ao desafio real por mecânica, definidas com parecer de Especialista em Jogos e UX/pedagogia (Conselho, registro no ticket): o que conta como decisão, discriminação ou planejamento em cada motor; não confundir quantidade, tempo, aparência ou exigência motora com desafio cognitivo.
- [x] Piso inicial por nível e marcos 1/3/5/8/15 por mecânica, com faixas justificadas e dados; sem porcentagem universal.
- [x] Progressão: a métrica principal não cai dentro da trilha e cresce cedo; níveis distintos pelo piso, sem portão de comparação ponto a ponto da mesma fase entre níveis (`progressao-nivel` atual).
- [x] Casos negativos com teste: cresceu só em contagem, alvo automático, obstáculo irrelevante, variantes equivalentes, início trivial. Não enfraquecer repetição, solução nem progressão de fase.
- [x] Cobrinha: métrica principal que não fique parada em Médio/Difícil/Expert, ou correção do conteúdo registrada como achado; Quebra-cabeça: métrica de discriminação de formas para o 14.
- [x] Trilha e Canais seguem PASS na régua nova, ou o achado vira correção antes do 19.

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

## Parecer do Conselho — 19/12/2026 (L2; base bfaecd5)

Consultados Especialista em Jogos, Pedagogia (com olhar de UX de aprendizagem) e Desenvolvimento Infantil, sobre a proposta com as séries reais da variante mais fácil dos 16 ativos. Nenhum teste com criança ou aparelho. Consolidação da sessão principal, por maioria e pelos dados:

- **Princípio (unânime):** a métrica mede a decisão do motor, nunca quantidade, tempo, aparência ou exigência motora. A secundária só desempata se for da mesma habilidade.
- **Cresce cedo (unânime):** basta f5 > f1. Exigir já em f3 pune o Fácil.
- **Platô:** depois de crescer, o platô ao fim da trilha é consolidação aceita (Desenvolvimento Infantil e Pedagogia); a régua exige só f5 > f1 e não cair. Correção do verificador: nível que começa alto também cresce até a f5, pois começar no teto não é consolidar (Cobrinha e Trilha Expert viraram achado).
- **Acolhimento 0:** o Fácil pode ter piso 0 só onde o acolhimento está aprovado: Trilha F1–2 (GOV-JOG-19-02), Memória e Letra Inicial nas f1–2. Nos demais motores, o Fácil tem ao menos uma decisão desde a f1.
- **Ligue os Pontos:** a métrica é `pontos` (busca do próximo número) e `passo` desempata (Pedagogia e Desenvolvimento Infantil). `curvas` mede a aparência e cai em figuras arredondadas: é a métrica errada, não um achado de conteúdo. Jogos preferia `passo`, mas ele só vale 1 ou 2 e não dá marcos.
- **Feira:** a métrica é `composicao`, e `pico` (contagem) desempata. É o desenho aprovado no ticket 05: o nível sobe a composição e a fase sobe a quantidade. Pedagogia e Desenvolvimento Infantil o tratam como legítimo; Jogos pedia exceção L3. A decisão humana do 05 já cobre o desenho, por isso não se abre nova L3.
- **Cobrinha:** a métrica é `profundidade` e `essenciais` desempata (Jogos). Nenhuma das duas conta arestas transitivas nem segmentos. `ordens` ≥ 2 continua como condição. O caso atual é achado de correção (unânime): 14l.
- **Cristais:** lacuna sem simulador (Pedagogia e Desenvolvimento Infantil); a pressão provisória meta ÷ trocas, proposta por Jogos, não foi adotada. A pendência vai para o 14h.
- **Sudoku:** a queda de deduções é achado de catálogo (unânime), no 14f.
- **Orquestra:** o piso tem de ser estritamente crescente, então o Expert entra com 6; o Expert f1 com 5 vira achado, no 14i.
- **Tetos de referência** (Desenvolvimento Infantil, para os lotes 14c–14i, sem portão): span 6 (7 só no Expert tardio), pares confundíveis 6–7, distratores fonológicos 5–6, cadeia de deduções 5–6, candidatos de ordenação 8–10.
- **Pendências humanas apontadas pelos pareceres:** calibração fina com profissional (psicopedagogia ou desenvolvimento infantil). Os pareceres marcaram como L3 o platô no teto, o acolhimento 0, os tickets de correção e o simulador de Cristais, mas os três últimos já estão cobertos pelo GOV-JOG-19-02/03 e pela decisão do ticket 05. Sem decisão L3 nova: a régua não dispensa crescimento inicial em nenhum nível.

## Régua de desafio (vigente em `REGUA_DESAFIO`, lib-regua-niveis.mjs)

Mínimos da variante mais fácil nas fases 1/3/5/8/15. O primeiro valor é o piso; pisos estritamente crescentes F < M < D < E.

| Motor | Métrica (secundárias) | Fácil | Médio | Difícil | Expert | Calibração |
|---|---|---|---|---|---|---|
| memoria | `semelhanca` (—) | 0/1/2/3/6 | 2/3/4/5/6 | 4/4/5/6/7 | 5/5/6/7/7 | série real f1; acolhimento F1–2 |
| labirinto | `decisoes` (becos) | 1/2/3/5/9 | 4/6/8/10/12 | 7/9/11/12/13 | 9/11/12/13/14 | Jogos |
| ordenacao | `candidatos` (semNomes, semPista) | 1/2/3/4/5 | 2/3/4/5/8 | 3/3/4/6/9 | 4/5/6/7/10 | Jogos, limitado pela série aprovada de Histórias F/M/D |
| sudoku | `deducoes` (—) | 1/1/2/2/4 | 2/2/3/4/5 | 3/3/4/5/6 | 4/4/5/6/6 | Jogos; teto 6 |
| escolha | `parecidas` (semelhanca) | 0/1/2/3/5 | 2/3/5/6/6 | 4/5/6/6/6 | 6/6/6/6/6 | série f1; teto 6 |
| orquestra | `span` (ecos) | 3/4/4/5/6 | 4/5/5/6/7 | 5/5/6/6/7 | 6/6/6/7/7 | Pedagogia; piso E estrito |
| tracado | `pontos` (passo) | 5/6/8/12/20 | 6/8/10/16/24 | 8/10/14/20/28 | 10/12/16/22/30 | série aprovada (ticket 02) com folga |
| feira | `composicao` (pico) | 3/4/5/5/7 | 6/6/6/7/8 | 7/7/7/8/9 | 8/8/8/9/9 | série aprovada (ticket 05); teto 9 |
| canais | `decisoes` (mudancas, comportas, armadilhas) | 5/8/9/10/14 | 8/9/10/12/15 | 9/10/11/13/16 | 10/11/12/14/17 | série aceita (ticket 13) |
| estrelas | `desvios` (pedras, contorno) | 0/1/1/1/1 | 1/1/1/2/2 | 2/2/2/2/3 | 3/3/3/3/3 | GOV-JOG-19-02 (F1–2 acolhimento; desvio a partir da F3) |
| quebra-cabeca | `discriminacao` (parecidas) | 2/2/2/4/4 | 4/4/4/6/8 | 6/6/6/8/8 | 8/8/8/8/8 | insumo para o 14 (Jogos), que pode recalibrar com parecer |
| cobrinha | `profundidade` (essenciais); condições: `ordens` ≥ 2 em todo nível, `livres` ≥ 2 no Expert | 1/1/2/2/3 | 3/3/3/3/3 | 4/4/4/4/4 | 5/5/5/5/5 | Jogos e Desenvolvimento Infantil (teto 5); GOV-JOG-19-03 |
| cristais | — | — | — | — | — | lacuna: simulador no 14h |

Critérios por nível: `piso` (f1), `marco` (f3/5/8/15), `desafio` (não cai de uma fase para a seguinte, e condições do motor), `cresce-cedo` (f5 > f1, ou empate com secundária que cresce, em todo nível). Sai `progressao-nivel`. Achado de desafio com ticket dono fica em `pendencias` (`regua-niveis-migrados.json`) pelo **id exato**: achado novo no mesmo jogo, mesmo do mesmo critério, reprova; id corrigido aparece como pendência sem achado. Nunca PASS geral; conteúdo, solução, variedade, repetição e progressão de fase não podem ser registrados assim.

### Dados medidos (base bfaecd5, `npm run regua:niveis -w @pef/api -- --marcos`)

Medido/mínimo nas fases 1/3/5/8/15 da variante mais fácil.

| Jogo · métrica | Fácil | Médio | Difícil | Expert |
|---|---|---|---|---|
| memoria · semelhanca | 0/0 1/1 2/2 3/3 7/6 | 2/2 3/3 4/4 6/5 7/6 | 4/4 5/4 6/5 7/6 7/7 | 5/5 6/5 7/6 7/7 7/7 |
| labirinto, entrega-jardim · decisoes | 1/1 3/2 5/3 8/5 15/9 | 6/4 8/6 10/8 13/10 15/12 | 9/7 11/9 13/11 15/12 15/13 | 11/9 13/11 15/12 15/13 15/14 |
| historias-cenas · candidatos | 1/1 2/2 3/3 4/4 7/5 | 2/2 3/3 4/4 5/5 8/8 | 3/3 3/3 4/4 6/6 9/9 | **3/4 4/5 5/6 6/7** 10/10 |
| forme-palavra · candidatos | 2/1 3/2 4/3 5/4 8/5 | 4/2 5/3 6/4 7/5 8/8 | 5/3 6/3 7/4 8/6 **8/9** | 6/4 7/5 8/6 8/7 **8/10** |
| menor-maior · candidatos | 2/1 3/2 4/3 5/4 9/5 | 4/2 5/3 6/4 8/5 9/8 | 6/3 7/3 8/4 9/6 9/9 | 7/4 8/5 9/6 9/7 **9/10** |
| sudoku-figuras · deducoes | 1/1 2/1 2/2 2/2 6/4 | **1/2** 2/2 4/3 6/4 6/5 | 3/3 3/3 6/4 6/5 6/6 | **3/4** 6/4 6/5 6/6 6/6 |
| letra-inicial · parecidas | 0/0 1/1 2/2 3/3 7/5 | 2/2 3/3 5/5 7/6 7/6 | 4/4 6/5 7/6 7/6 7/6 | 6/6 7/6 7/6 7/6 7/6 |
| orquestra-bosque · span | 3/3 4/4 4/4 5/5 6/6 | 4/4 5/5 5/5 6/6 7/7 | 5/5 5/5 6/6 7/6 7/7 | **5/6** 6/6 7/6 7/7 7/7 |
| ligue-pontos · pontos | 5/5 7/6 9/8 14/12 30/20 | 6/6 9/8 12/10 18/16 30/24 | 8/8 12/10 16/14 22/20 30/28 | 10/10 14/12 18/16 24/22 30/30 |
| feira-quintal · composicao | 3/3 4/4 5/5 5/5 7/7 | 6/6 6/6 6/6 7/7 8/8 | 7/7 7/7 7/7 8/8 9/9 | 8/8 8/8 8/8 9/9 9/9 |
| canais-jardim · decisoes | 5/5 8/8 9/9 10/10 14/14 | 8/8 9/9 10/10 12/12 15/15 | 9/9 10/10 11/11 13/13 16/16 | 10/10 11/11 12/12 14/14 17/17 |
| trilha-estrelas · desvios | 0/0 **0/1 0/1** 1/1 1/1 | 1/1 1/1 1/1 2/2 2/2 | 2/2 2/2 2/2 2/2 3/3 | 3/3 3/3 3/3 3/3 3/3 |
| cobrinha-no-saida · profundidade | 1/1 2/1 3/2 3/2 3/3 | 3/3 3/3 3/3 3/3 3/3 | 4/4 4/4 4/4 4/4 4/4 | 5/5 5/5 5/5 5/5 5/5 |
| quebra-cabeca-clareira · discriminacao | **0/2 0/2** 4/2 4/4 4/4 | **0/4** 4/4 4/4 **0/6** 8/8 | **4/6 4/6 4/6 4/8** 24/8 | **0/8** 12/8 **0/8** 12/8 8/8 |

Em negrito, abaixo do mínimo. Os achados de "não cai" e "cresce cedo" estão em `--jogo <id>` e na lista de pendências.

### Achados registrados (55, todos com dono antes do 19)

14 Quebra-cabeça 27 · 14e Forme a Palavra 2 e Menor e Maior 1 · 14f Sudoku 6 · 14h Cristais 1 (sem métrica) · 14i Orquestra 3 · 14k Trilha Fácil f3–5 3 · 14l Cobrinha 4 (Médio e Expert não crescem cedo; Fácil cai na f13 e na f15) · 14m Trilha M/D/E 3, Histórias Expert 4, Feira Fácil 1. Memória, Labirinto, Entrega e Letra Inicial passam no desafio, mas seguem FAIL por repetição (14c, 14d, 14g). Canais e Ligue os Pontos passam sem achado.

## Decisões de implementação

- [métrica] As métricas novas (`candidatos`, `deducoes`, `span`, `composicao`, `discriminacao`, `essenciais`, `ordens`) entram como `extras` em `lib-regua-jogos.mjs`; a principal de `METRICAS` e a régua da raiz ficam iguais (não enfraquecer a progressão de fase).
- [cobrinha] O grafo da Cobrinha é recalculado na régua (`grafoCobrinha`), com a mesma regra de raio de `tabuleiro-cobrinha.ts`, para não mudar o código de produto no 14b.
- [política] Pendência registrada por id exato de achado (revisão de especificação: casar por jogo e critério escondia achado novo); ids da linha de base de critério retirado vão para `retirados`. A linha de base de 13/12 não foi regravada.
- [cobrinha] `ordens` ≥ 2 em todo nível e `livres` ≥ 2 no Expert viram condições da régua (achado `desafio` com regra `ordens`/`livres`), não só teste.
- [tempo] O teste antigo "dados congelados do catálogo são a saída do gerador" da Trilha leva ~6 min do `test:regua-niveis`; não alterado no 14b.
- [descoberta] Achados sem dono viram 14l (Cobrinha) e 14m (Trilha M/D/E, Histórias Expert, Feira Fácil); 14j e 19 passam a depender deles.

## Evidências

- QG-1 PASS (lint, typecheck, testes-afetados, regua-jogos, regua-niveis): fingerprint `sha256:81c4df23552c0507048cf337494411dedd001ebab8cf50aa2ffbba10873e54bf`, `docs/esteira/evidencias/PILOTO-01/qg1-2026-12-19T12-41-07-730Z.json` (reexecutado após gerar a FILA; verificador PASS sobre esse delta).
- Revisão em dois eixos: Padrões sem violação (julgamentos aplicados: atalho no grafo da Cobrinha, nomes); Especificação apontou pendências largas, condições da Cobrinha e dados das faixas — corrigidos.
- Verificador: FAIL (Expert da Cobrinha parado, dispensado "no teto") → correção (sem dispensa; achados do Expert da Cobrinha e da Trilha com dono) → PASS sobre o delta, mesmo fingerprint.
- Diagnóstico: `npm run regua:niveis -w @pef/api` → portão incremental PASS, 0 novos, 55 achados de desafio com dono; diagnóstico geral NÃO APROVADO (sem PASS geral).
- Não verificado: nenhum teste com criança ou aparelho; pisos e marcos são calibração analítica do Conselho, sujeita a revisão profissional humana. Cristais sem métrica de desafio até o 14h.

## mensagemCommit

```
feat(jogos): régua de desafio por mecânica com piso e marcos por nível

Cada motor passa a ser medido pela decisão real (desvios, profundidade, deduções, span…), com piso e marcos 1/3/5/8/15 por nível e sem comparar a mesma fase entre níveis. Os 55 achados de desafio ficam com ticket dono (14l Cobrinha e 14m Trilha/Histórias/Feira novos).
```

## Reauditoria do Conselho — 19/12/2026 (GOV-JOG-19-04..08; base 970474e)

QP4 favorável à conclusão técnica histórica de 14b e ao fatiamento 14l/14m, com ajustes obrigatórios no planejamento; não certificar adequação pedagógica ou PASS geral. Direção consolidou pareceres de Jogos, análise pedagógica/UX e Auditor/Guardião. Decisões L2, dentro de PIL-P03-01/03/09..11 e GOV-JOG-19-01..03:

- **GOV-JOG-19-04 — Curva e acolhimento:** manter marcos 1/3/5/8/15, crescimento real até F5 de cada nível, inclusive Expert. Não impor F3 como aumento universal; RAP-04 mantém seu requisito explícito F3. Platô de uma dimensão é aceitável somente com progresso de outra dimensão material da mesma habilidade, ou consolidação breve, fundamentada e com situações genuinamente distintas, sem estagnação longa F5–15. Não dispensar a regra canônica de crescimento real; manter solução, variedade, progressão e negativas existentes. Piso zero de semelhança/distratores em Memória/Letra Inicial é apenas métrica específica (a decisão de memória/identificação continua obrigatória desde F1); não ampliar exceção de familiarização sem decisão da Trilha F1–2. Tetos/faixas são estimativas analíticas de planejamento, não limiares científicos por idade.
- **GOV-JOG-19-05 — Pontos e Feira:** a contagem de pontos e passo numérico não comprovam sozinhos PIL-P03-03. Curvas isoladas também não: complementar régua com busca/ordenação e distribuição espacial, decisões de direção/alternativas plausíveis, sem premiar precisão motora, alvos pequenos ou decoração. Provar negativos com mais pontos mas percurso trivial. Feira mantém desenho 05 aprovado (nível sobe composição, fase sobe quantidade); pico só conta como evidência se representar contagem/seleção efetiva e não cliques repetidos. Não reabrir aceites históricos ou alterar tempo/estrelas por conveniência.
- **GOV-JOG-19-06 — Integridade e evidência:** em avaliarDesafio, métrica/condição ausente ou não finita (NaN etc.) pode escapar das comparações numéricas; exigir falha explícita por variante, antes de agregar mínimos, testes negativos e sem converter ausência em 0. Mínimos por dimensão são conservadores, não uma variante única. Novo motor sem medidor não pode ser aprovado. Criar 14n para essa correção transversal e Pontos/platô; manter os 55 achados históricos sem baixar piso para obter PASS. 14j retesta todos os ativos e 19 exige diagnóstico zero; 15 depende também de 14n.
- **GOV-JOG-19-07 — Correções 14l/14m e Cristais:** aprovar ambas por FAIL demonstrado. Cobrinha com 6, grade 8×8, ≥2 livres no Expert e ordens válidas preservadas; viabilidade da curva antes de alterar catálogo, sem exigir profundidade 6 ou aumentar cobras. Com seis nós e profundidade 5/duas livres, máximo abstrato de precedências essenciais é 5; buscar início em 4 e crescimento para 5 com diversidade, ou outra métrica material demonstrada. Preservar referência Nó de saída F13; escalar mudança material só se indispensável. Cristais 14h usa simulação existente e medidor de decisões real, não meta/trocas isoladas.
- **GOV-JOG-19-08 — Revisão humana:** calibração fina com profissional qualificado (psicopedagogia/desenvolvimento infantil) continua pendente; registrar responsável e evidência representativa no 19, distinguindo aceite de software em teste restrito de adequação pedagógica definitiva. Não bloquear desenvolvimento por essa pendência; não declarar aprovação profissional/eficácia ou liberar uso público/dados reais sem cumprir as condições de revisão e segurança. Presidente decide apenas conflito material, alteração de conceito ou aceites já previstos. Sem nova sabatina.

QP4 não substitui QG; 14b permanece COMPLETED técnico no SHA histórico. 55 IDs com dono conferidos; demais FAIL anteriores de repetição mantidos. Os ajustes novos em 14n/14h/14l/14m e os critérios de 14j/19 não herdam PASS. Nenhum teste com criança/aparelho executado nesta reauditoria.

## Complemento GOV-JOG-19-13 — Memória (19/12)

A régua de Memória passa a admitir, **quando implementado no 14c**, a secundária `sombras` (pares válidos objeto↔silhueta da mesma identidade) em METRICAS e REGUA_DESAFIO, mantendo `pares` principal da fase, `semelhanca` principal do desafio, pisos/marcos/teto e limite de 10 pares. A dimensão é discriminação/recuperação da memória, não mero flag. Regras de validação, negativos e acessibilidade detalhadas no 14c; não reabrir 14b nem declarar novo PASS.
