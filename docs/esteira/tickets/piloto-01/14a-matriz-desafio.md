# 14a — Matriz de desafio, progressão e acesso aos níveis

Base do diagnóstico: `8feb241` mais as correções do 14a (níveis independentes e Trilha das Estrelas). Catálogo avaliado `sha256:54a2897f…` (16 ativos × 4 níveis × 15 fases = 960 configurações, 1.920 variantes). A contagem é do HEAD do 14a, não da baseline histórica do ticket 01 (13/12: 14 ativos, 1.797 achados).

Reproduzir:

- Linhas por nível/fase, variante mais fácil, achados: `npm run regua:niveis -w @pef/api -- --jogo <id>`
- Relatório estruturado: `npm run regua:niveis -w @pef/api -- --json`
- Trilha, desvio real na simulação: `node --test apps/api/scripts/estrelas-desvio-catalogo.test.mjs` e `node --test apps/web/scripts/estrelas-desvio.test.mjs`

Evidência de cada linha: o comando `--jogo <id>` acima (parâmetros e métricas por variante) e, para a Trilha, os dois testes de desvio. Risco: alto = baixa dificuldade confirmada; médio = sem prova de desafio percebido; baixo = prova técnica completa.

Classificação: **PASS** quando a régua e a prova de desafio do motor passam. **FAIL** quando há defeito reproduzível. **NÃO DEMONSTRADO** quando a régua passa mas falta prova de desafio percebido: métrica principal parada, amostra jogável ou aceite. Régua PASS sozinha não vale PASS: a Trilha passava na régua com o toque direto resolvendo a coleta.

## Matriz por jogo

Marcos = valor da métrica principal na variante mais fácil das fases 1/3/5/8/15 de cada nível (F, M, D, E).

| Jogo | Motor | Métrica principal | Marcos 1/3/5/8/15 | Achados da régua | Risco | Classificação | Encaminhamento |
|---|---|---|---|---|---|---|---|
| memoria | memoria | pares | F 2/3/4/6/10 · M 5/6/7/8/10 · D 6/7/8/10/10 · E 7/8/10/10/10 | repetição 90, fase 23, nível 16 | alto | FAIL | 14c |
| labirinto | labirinto | decisoes | F 1/3/5/8/15 · M 6/8/10/13/15 · D 9/11/13/15/15 · E 11/13/15/15/15 | repetição 90, fase 23, nível 16 | alto | FAIL | 14d |
| entrega-jardim | labirinto | decisoes | igual a labirinto | repetição 90, fase 23, nível 16 | alto | FAIL | 14d |
| forme-palavra | ordenacao | cenas | F 3/4/5/6/9 · M 5/6/7/8/9 · D 6/7/8/9/9 · E 7/8/9/9/9 | repetição 90, fase 23, nível 16 | alto | FAIL | 14e |
| menor-maior | ordenacao | cenas | F 3/4/5/6/10 · M 5/6/7/9/10 · D 7/8/9/10/10 · E 8/9/10/10/10 | repetição 90, fase 23, nível 16 | alto | FAIL | 14e |
| sudoku-figuras | sudoku | vazias | F 4/6/8/16/25 · M 12/16/20/23/25 · D 18/21/23/25/25 · E 21/23/25/25/25 | repetição 90, fase 23, nível 16 | alto | FAIL | 14f |
| letra-inicial | escolha | opcoes | F 2/3/4/6/8 · M 5/6/6/8/8 · D 6/7/8/8/8 · E 7/8/8/8/8 | repetição 90, fase 23, nível 16 | alto | FAIL | 14g |
| jardim-cristais | cristais | meta | F 6/10/12/15/24 · M 12/15/18/21/24 · D 16/18/21/24/24 · E 18/21/24/24/24 | repetição 90, fase 23, nível 16 | alto | FAIL | 14h |
| orquestra-bosque | orquestra | toques | F 7/9/11/12/18 · M 11/12/13/15/18 · D 12/14/15/18/18 · E 14/15/18/18/18 | repetição 63, fase 28, nível 15 | alto | FAIL | 14i |
| quebra-cabeca-clareira | quebra-cabeca | pecas | F 4/4/6/8/10 · M 6/6/8/8/10 · D 6/6/8/8/10 · E 6/6/8/8/12 | nenhum | alto | FAIL (Presidente, 18/12) | 14 |
| cobrinha-no-saida | cobrinha | quantidade | F 4/4/4/5/6 · M 6/6/6/6/6 · D 6/6/6/6/6 · E 6/6/6/6/6 | nenhum | médio | NÃO DEMONSTRADO | 14b, 14j |
| historias-cenas | ordenacao | cenas | F 2/3/4/5/8 · M 3/4/5/6/8 · D 4/4/5/6/8 · E 4/5/6/6/8 | nenhum | médio | NÃO DEMONSTRADO | 14j |
| ligue-pontos | tracado | pontos | F 5/7/9/14/30 · M 6/9/12/18/30 · D 8/12/16/22/30 · E 10/14/18/24/30 | nenhum | médio | NÃO DEMONSTRADO | 14j |
| feira-quintal | feira | itens | F 4/11/12/17/29 · M 7/12/14/18/30 · D 8/13/15/19/30 · E 10/14/16/20/33 | nenhum | médio | NÃO DEMONSTRADO | 14j |
| canais-jardim | canais | decisoes | F 5/8/9/10/14 · M 8/9/10/12/15 · D 9/10/11/13/16 · E 10/11/12/14/17 | nenhum | médio | NÃO DEMONSTRADO (aceite 13 histórico; e2e-partida-2d falhou no Canais no 14a) | 14j |
| trilha-estrelas | estrelas | desvios | F 0/0/0/1/1 · M 1/1/1/2/2 · D 2/2/2/2/3 · E 3/3/3/3/3 | nenhum | baixo | PASS técnico no 14a; amostra no navegador no 14j | 14j |

## Achados reproduzíveis

1. **Deslocamento com teto (9 jogos, FAIL).** Médio, Difícil e Expert reaproveitam fases do Fácil deslocadas, por exemplo `memoria|medio|f1|v1|repeticao: repete a solução de facil fase 6 variante 1`, e saturam no teto da fase 15 do Fácil. A métrica principal para de crescer: Memória Expert fica em 10 pares da fase 5 à 15; Labirinto Difícil em 15 decisões da fase 8 à 15. Isso é baixa dificuldade confirmada: correção obrigatória antes do 19, com níveis próprios por motor, como o ticket 03 fez na Trilha.
2. **Orquestra (FAIL).** Mesmo padrão, com 28 regressões de fase entre trilhas.
3. **Trilha das Estrelas (corrigida no 14a).** Antes, a raposa deslizava pela borda de qualquer pedra, então um toque direto na estrela contornava sozinho. Em 79 das 110 variantes com pedras, um jogador que só toca nas estrelas (a mais perto primeiro) concluía a fase. Em 69 havia ainda uma ordem de coleta com todos os trechos retos livres: a pedra não mudava a rota. Depois da correção, as duas contagens são 0 de 110. Agora só o raspão desliza (trajeto a mais de 60° da direção do centro); de frente, a raposa para e a criança escolhe o desvio. O gerador garante um piso de desvios obrigatórios por nível: Fácil 6–15 com 1, Médio 1→2, Difícil 2→3, Expert 3. Da fase 6 do Fácil em diante, nenhuma variante é concluída tocando só nas estrelas, e o teste de catálogo confere na simulação cada trecho que a régua dá como bloqueado. Fácil 1–5 continua clareira sem pedras, como pede a RAP-04 (desafio de percurso e ordem de coleta); mudar isso é alteração da especificação.
4. **Quebra-cabeça (FAIL humano; régua PASS).** Só há cortes retos ao meio (`v`/`h`). O Fácil fica em 4 peças da fase 1 à 3, e Médio e Difícil têm os mesmos marcos (6/6/8/8/10). A régua mede quantidade e desempates de "parecidas/horizontais", não a discriminação das formas. Critérios de reexecução do 14, abaixo.
5. **Cobrinha (NÃO DEMONSTRADO).** A métrica principal fica parada em 6 no Médio, Difícil e Expert inteiros; a régua aprova só por desempate (bloqueios, profundidade, segmentos). Precisa de métrica de desafio do motor (14b) e de amostra jogável (14j) antes de PASS.
6. **Progressão entre níveis na régua.** `lib-regua-niveis.mjs` ainda reprova a mesma fase entre níveis ponto a ponto (`progressao-nivel`). A PIL-P03-10 pede piso inicial por nível, crescimento cedo dentro da trilha e níveis distintos, sem esse portão ponto a ponto. Ajustar no 14b sem enfraquecer repetição, solução nem progressão de fase.

## Contrato comum de níveis (corrigido no 14a)

- Servidor (`regras-niveis.ts`, `servico-jogos.ts`): todo nível com trilha completa (configuração em todas as fases) fica liberado desde o início. A fase 2 em diante segue bloqueada pela própria trilha (`FASE_BLOQUEADA`), também por URL ou API. Nível sem trilha completa responde 404 e não aparece como liberado. Nível inválido responde 400.
- Convite "Jogar no …" só ao concluir a trilha inteira do nível jogado (`proximoNivelAposTrilha`); não há anúncio de desbloqueio.
- Retomada: o nível aberto por último (campo `ultimaAberturaEm` existente; sem estado novo) e, sem abertura, o primeiro disponível.
- Web: a regra REJ-02 duplicada em `lib/mapa-fases.ts` saiu; seletor, mapa e comemoração usam o que o servidor devolve.
- Dados fictícios: sem migração, backfill ou recálculo (PIL-P03-11); progresso, estrelas e idempotência inalterados.

## Critérios de reexecução do 14 (Quebra-cabeça)

1. Cortes assimétricos e plausíveis por figura (não só reta ao meio), com duas partes por figura no início; mais partes só com parecer material.
2. Discriminação real: pares de contorno parecido entre figuras do mesmo cenário desde cedo no Médio e acima; o encaixe errado é plausível e recusado com aviso.
3. Decisões de pareamento crescendo na trilha: peças candidatas por alvo e distratores aumentam sem depender só da contagem de peças.
4. Fase 1 de cada nível com exigência coerente com o nome: o Fácil acessível mas não trivial; Médio e Difícil distintos nos marcos 1/3/5/8/15.
5. Bandeja e alvos legíveis, com alvo de toque de pelo menos 44 px ou solução acessível equivalente aprovada.
6. Prova: teste de discriminação de formas no próprio 14 (ou a métrica do 14b, se já vigente), régua estrita e amostra jogável nos quatro níveis; aceite individual do Presidente. Nenhum aceite anterior é inferido. O 14 não espera o 14b.

## Lotes derivados (sem ciclo; todos antes do 19)

| Ticket | Escopo | Depende de |
|---|---|---|
| 14 | Quebra-cabeça: reexecução pelos critérios acima e aceite do Presidente | 14a |
| 14b | Régua transversal: métricas de desafio por mecânica com Especialista em Jogos e UX/pedagogia, piso inicial e marcos 1/3/5/8/15, casos negativos, fim do portão ponto a ponto entre níveis | 14a |
| 14c | Memória: níveis próprios | 14b |
| 14d | Labirinto e Entrega no Jardim: níveis próprios | 14b |
| 14e | Forme a Palavra e Menor e Maior: níveis próprios | 14b |
| 14f | Sudoku de Figuras: níveis próprios | 14b |
| 14g | Letra Inicial: níveis próprios | 14b |
| 14h | Jardim dos Cristais: níveis próprios | 14b |
| 14i | Orquestra do Bosque: níveis próprios | 14b |
| 14j | Amostras jogáveis no navegador (móvel e desktop, quatro níveis, início/meio/fim/pontos de mudança) e prova dos NÃO DEMONSTRADO; regressão de Canais e Trilha | 14b, 14c–14i |

15–18 continuam dependentes do aceite do 14 e já nascem sob o contrato de níveis independentes e sob a régua do 14b.

## Limitações

Nenhum teste com criança ou aparelho físico foi feito. As amostras no navegador dos jogos ficam no 14j. A métrica `desvios` mede trechos retos bloqueados de frente (80% do raio de bloqueio, mais rígido que os ~87% da simulação) e não mede a pedra que rola.

## Deliberação posterior (19/12/2026)

Parecer GOV-JOG-19-01..03 registrado no [14a](14a-recalibracao-jogos.md#parecer-da-governança--19122026-l2-base-3dd36f9), sem alterar os resultados históricos da matriz. Trilha: PASS técnico para variantes com pedras; desafio inicial F1–5 NÃO DEMONSTRADO; 14k corrige F3–5 após 14b, F1–2 acolhimento. Cobrinha: permanece NÃO DEMONSTRADO, 14b/14j; abrir correção apenas por evidência. 14j depende também de 14 e 14k. 15–18 devem usar a régua de 14b; 19 inclui todos os subtickets, inclusive futuros achados comprovados.

## Atualização 14b e Governança (19/12, base 970474e)

Diagnóstico 14b preservado: 55 IDs de desafio com dono (27 Quebra-cabeça, 3 ordenação, 6 Sudoku, 1 Cristais/lacuna, 3 Orquestra, 3 Trilha Fácil, 4 Cobrinha, 8 Trilha M/D/E/Histórias Expert/Feira Fácil). Cobrinha e títulos de 14m têm FAIL de desafio, não mais mera lacuna. Canais/Pontos sem achado nessa execução não equivalem a homologação; Pontos exige completar medidor espacial e negativos (14n). Memória, Labirinto/Entrega e Letra Inicial continuam com falhas anteriores de repetição. Parecer GOV-JOG-19-04..08 no 14b: 14l/14m aprovados, 14n correção de medidor/integridade, 14h simulador. 14j e 19 dependem de 14l/14m/14n; 15 depende de 14n. Sem novo PASS ou teste real nesta revisão.
