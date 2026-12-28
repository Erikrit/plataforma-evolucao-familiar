# 14m — Desafio dos títulos fiscalizados: Trilha nos quatro níveis, Histórias, Feira e Pontos

**Status:** COMPLETED — 20/12/2026: técnico (QG-1 PASS, revisão, verificador PASS); base b8633b52257bbeca70cd07d92f26f24dd14e03c3. Delta Trilha no 14r.

**QG-2:** PENDENTE_ENTREGA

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

- [ ] ~~Trilha Médio, Difícil e Expert crescem cedo (f1 → f5) em desvios obrigatórios ou em pedras/contorno relevantes, sem precisão motora ou cronômetro; f6–15 e Expert sem regressão; provas de desvio e simulação do 14a/14k verdes.~~ Transferido ao [14r](14r-trilha-passagem-movel.md) com os 3 ids e o GOV-JOG-20-01 (ver Fatiamento).
- [x] Histórias Expert com piso e marcos do 14b (candidatos: posições com mais de uma peça e intrusas plausíveis), distinto do Difícil desde a f1.
- [x] Feira Fácil sem queda de composição na trilha, mantendo o desenho do ticket 05 (nível sobe composição, fase sobe quantidade).
- [x] Ligue os Pontos Expert f2 e f3 com escolhas no piso e no marco (Complemento 14n).
- [x] Retirar as pendências correspondentes de `regua-niveis-migrados.json`; régua estrita com zero achados nesses títulos; QG-1, revisão e verificador; amostras no 14j e aceite humano onde a fase alterada tinha aceite (pendentes no 14j e no humano).

## Fatiamento (20/12/2026)

O delta Trilha (primeiro critério, 3 ids e toda a seção GOV-JOG-20-01) foi para o [14r](14r-trilha-passagem-movel.md), com 14j e 19 dependentes, sem nova demanda nem reabrir 14k. Motivo: a passagem móvel pede estado no tempo no motor puro e na validação da API, render e entrada (toque/teclado) na web, movimento reduzido, pausa, dicas, objetivo por cenário, métrica temporal na régua, varredura das 120 variantes e os 25 casos do 14k, cada um com teste vermelho antes. São várias sessões, e o 14m já cobria três outros títulos.

## Decisões de implementação

- [histórias] Expert f1 a f8 ganham uma intrusa plausível a mais por história: plausíveis por história 1 nas f1–f6 e 2 nas f7–f8 (a f6 mantém também a intrusa não plausível), do mesmo cenário e fora da cadeia; cenas, pistas e nomes ocultos intactos. Candidatos 4, 4, 5, 5, 6, 6, 7, 7 (Difícil 3, 3, 3, 4, 4, 5, 5, 6). Figuras do vocabulário revisado, com objeto para o leitor de tela e Twemoji local.
- [feira] Fácil f6: terceiro pedido [3, 0, 2] → [2, 1, 2] e [0, 3, 2] → [1, 2, 2]: mesmos 15 itens e pico 5, composição 4 → 5. Hash do Fácil atualizado de propósito no check-feira; referências FEI-03 (f3, f8, f13) intactas.
- [check-feira] GOV-JOG-19-09: contrato da exceção com a f6 antiga (id conhecido fica com o dono; outro id e lista vazia reprovam; id corrigido e ainda registrado reprova) e mensagem final condicionada aos achados com dono.
- [pontos] Expert f2: tulipa → cogumelo a 12 pontos (escolhas 8, curvas 10, sem repetir solução). Expert f3: duas figuras novas a 14 pontos, Escola 🏫 (curvas 13, escolhas 9) e Borboleta 🦋 (14, 7), porque nenhuma existente cumpria escolhas ≥ 6, curvas ≥ Difícil e solução não repetida (conferido de novo nesta sessão).
- [trilha] Fatiada ao 14r (ver Fatiamento).

## Evidências

- Régua: historias-cenas, feira-quintal e ligue-pontos PASS estrito, 0 achados; restam só os 3 ids da Trilha com dono 14r; portão incremental PASS.
- check-feira PASS, com o contrato GOV-JOG-19-09; test:regua-niveis 119/119.
- QG-1 PASS (lint, typecheck, testes-afetados, authz, check-e4, check-e5, regua-jogos, regua-niveis, smoke-lan-sug): `sha256:bff1352ff05b7d94c35b67a22904ed14e61fde53d6a58347df153ac5b3250cf9` (`docs/esteira/evidencias/PILOTO-01/qg1-2026-12-20T23-54-34-920Z.json`). Revisão: Padrões sem violação, Especificação sem ausência (divergências menores corrigidas). Verificador PASS.
- Fora do QG: `check:catalogo-visual` falha por assert em arquivo web não tocado (/Sequência/), anterior a este ticket.
- Pendente humano: intrusas novas de Histórias Expert, f6 do Fácil da Feira (fase aceita na V2) e figuras Escola, Borboleta e cogumelo do Pontos Expert; amostras no 14j.

**mensagemCommit:** feat(jogos): Histórias, Feira e Pontos voltam a crescer no desafio

## Complemento GOV-JOG-19-07

Aprovado L2 por 8 achados (3 Trilha, 4 Histórias, 1 Feira). Não alterar conceito, cronômetro, estrelas/identidade ou referências aceitas por conveniência. Trilha: evidência de desvio/relevância real, não contar pedra decorativa ou distância; Histórias: candidatos plausíveis sem perder coerência narrativa; Feira: composição sem queda e contagem efetiva, não mais cliques. Se correção exceder escopo seguro de uma sessão, fatiar apenas achados concretos e ligar 14j/19. Preservar aceites anteriores como históricos; exigir reaceite apenas de mudanças materiais aplicáveis.

## Complemento 14n (régua, base cc813d3)

O 14n acrescentou a Ligue os Pontos a dimensão `escolhas` (passos com outro ponto ainda não ligado a até 1,5× a distância do próximo número; GOV-JOG-19-05) e registrou 2 achados por id em `apps/api/scripts/regua-niveis-migrados.json`: Expert f2 (escolhas 5, piso 6) e f3 (4, marco 6), caminho mais previsível que o da f1. Corrigir preservando passo numérico, legibilidade, alvos, curvas não abaixo do Difícil na mesma fase e sem repetir solução de outro nível. Na f3 nenhuma figura existente cumpre tudo isso a 14 pontos (conferido no 14n): exige figura nova ou redistribuição das figuras do Expert. Na f2 há candidata existente: trocar a tulipa (5 escolhas a 12 pontos) pelo cogumelo (8, curvas 10, sem solução repetida a 12 pontos), a conferir na régua. Sem novo aceite do 02 por mera mudança de medidor.

## Complemento GOV-JOG-19-09 — check-feira (19/12)

Aprovação da consistência do portão incremental: manter o predicado único `pendenciaDoAchado`, somente ID exato de desafio reconhecido, nenhuma dispensa de integridade ou demais verificações. Corrigir a mensagem final contraditória ("sem achados") quando houver achado registrado; registrar estado não aprovado e dono. Teste de contrato: conhecido fica pendente, novo ID/critério reprova, retirar ID prematuramente reprova; após correção, zero achado e registro removido (lista vazia tratada). Corrigir apenas composição F6 e deltas comprovados, atualizar hash Fácil intencionalmente se necessário, sem apagar assert de referência, tetos/fases e progressão. Nenhum PASS da Feira pelo ajuste no 14. 14j/19 verificam.

## GOV-JOG-20-01 — Barreira móvel e desafio efetivo (20/12/2026, base 00416d4)

Direção autorizada pelo Presidente: criar desafio de observação/planejamento com **barreira móvel que bloqueia a passagem quando fechada e só permite atravessar quando aberta**, além de pedras estáticas. O objetivo textual acompanha o cenário real. Conselho (Jogos, UX/pedagogia, Guardião e Auditor) favorável à direção material já autorizada, detalhamento L2 condicionado à prova de solução e acessibilidade; não é aceite técnico/humano. Não criar jogo, mundo ou novo motor. Executar no 14m; não reabrir 14k.

### Escopo e progressão

- Incorporar os **25 casos relatados no 14k**, ponto de partida e não limite da auditoria: Fácil (9), M (7), D (3), E (6); reproduzir e varrer as 120 variantes dos 4×15, incluindo pedra móvel e troca de alvo durante o trajeto. F1–2 do Fácil sem obstáculo (acolhimento) e F3–5 com desvio fixo validado no 14k preservados; nas demais variantes corrigir falhas efetivas, não redesenhar por conveniência. Introduzir passagem móvel nas variantes com problema em faixas adequadas (Fácil a partir de meio da trilha se necessária, com a primeira janela muito folgada; M/D/E conforme piso e curva). Na transição f5→f6 não aceitar regressão do desafio. A exigência anterior RAP-04 de móvel só em F11–15 torna-se referência editorial da pedra existente, não veto à barreira nas faixas autorizadas; não antecipar timing para F1–5 Fácil. Todas as variantes com falha precisam solução comprovada; barreira não decorativa, com passagem obrigatória onde usada.
- Reaproveitar o motor puro e a pedra móvel/obstáculos fixos existentes quando demonstrável; se necessário configuração opcional mínima de passagem no mesmo motor/contrato API, sem schema/engine/dependência nova. A geometria deve criar corredor obrigatório com uma estrela necessária além dele; fechar de fato ao raio da raposa, sem bypass pelas bordas ou coleta à distância através do bloqueio. Não adicionar pedras aleatórias só para aumentar contagem.
- Estado aberto/fechado deriva do tempo ativo e da mesma geometria usada em simulação, colisão, render, dica, validação e régua. Fechado: parar antes da barreira em zona segura, cancelar destino bloqueado, feedback curto e ação intencional para atravessar quando aberta; toque/teclado equivalentes. Proibir teleporte/empurrão para o outro lado, atravessar sólido, esmagamento, aprisionamento e perda de estrelas/progresso. Janela permanece funcional até travessia iniciada sair em segurança, sem admitir nova travessia quando fechada. Ciclo previsível e duração finita, abertura >= tempo necessário para cruzar (velocidade real/geométrica, margem confortável), folga de aproximação e espera nos dois lados. Não exigir reação de milissegundos, janela estreita, espera longa ou sequência impossível. Novo comando no momento de passar; não resolver atravessia automaticamente por destino antigo. Manter desvio escolhido/ordem de coleta como desafio; não confundir passagem legítima no momento certo com atalho de cinco toques cegos.
- Progressão: Fácil amplo e previsível, Médio acrescenta decisões de ordem/rota, Difícil/Expert crescem por combinação de desvios, travessias obrigatórias e alternativas reais, não por velocidade, precisão motora, contar obstáculos ou aumentar espera. Calibrar com GOV-JOG-19-04, marcos e condições existentes, sem baixar piso ou retirar dimensões reais. Preservar tempo/estrelas (DIF/EST): demonstrar conclusão com folga incluindo espera necessária; calibrar tempo-base pela regra vigente, não diminuir para fabricar desafio. Se contrato global precisa mudar, encaminhar somente conflito material comprovado.
- UI: barreira visivelmente fechada/aberta (movimento/forma + indicação legível, não cor isolada), sem cronômetro extra, HUD novo ou instrução fixa. Movimento reduzido mantém oportunidade equivalente e indicação discreta dos estados, sem reflexo fino; pausa/foco perdido congela ciclo, reinício restaura; dica 1 orienta esperar abertura/contornar, dica 2 indica caminho/ponto de espera ou estrela alcançável, sem mandar cruzar fechado.
- Objetivo: não ratificar isoladamente texto antigo de f3–5 nos quatro níveis. Texto comum: **"Recolha as cinco estrelas encontrando um caminho seguro."** Se o objetivo for contextual por cenário e houver barreira: **"Recolha as cinco estrelas. Atravesse a passagem quando estiver aberta."** Sem barreira, não mencionar abertura; sem pedras, não mencionar pedras. Procedimento em Como jogar/dica; feedback contextual "Passagem fechada. Espere abrir." Não criar novo subsistema de texto.

### Evidências e critério de saída

- Catalogar IDs exatos dos 25 casos do 14k e novos achados reproduzidos; corrigir no 14m, reexecutar todas variantes/níveis, mantendo 14k e demais amostras. Casos negativos: toque só nas estrelas (inclusive repetir toque e trocar destino parado/em trânsito, tempos de quadro/malhas diferentes, instante antes/depois de abertura), janela inexistente/estreita, barreira decorativa, atalho pela borda/coleta através/empurrão, fechamento/pausa/retomada, configuração inválida, variantes equivalentes. Busca temporal amostrada deve incluir estado/tempo do ciclo e coletadas; declarar limites e não confundir timeout com prova. Não afrouxar prova estática do 14a/14k. 
- Provar geometria: fechada, componentes necessários separados no raio real e sem coleta do outro lado; aberta, roteiro com ponto de espera+travessia real no motor, ambos sentidos, diferentes instantes iniciais, perdas de quadros, normal/reduzido. Testar caminho completo, cinco estrelas e solução com folga no tempo existente; pareamento simulação/render e validação API; sem congelar por sempre esperar/pressionar tecla. Provar que há decisão deliberada (desvio ou travessia escolhida), não só cinco toques sem observar; clique direto em passagem já aberta pode ser legítimo quando exigir escolha consciente, mas não auto-resolução indiferente ao estado; manter exigência anterior de desvio onde aprovada. Não declarar impossibilidade matemática por busca amostrada. Regra/métrica temporal e IDs por variante, novos testes em vermelho antes de corrigir; manter gates de solução, integridade, progressão, variedade e zero achados estrito, sem dispensar IDs novos. QG1/críticos/revisão/verificador; QG2 por gatilho, 14j amostras em navegador/toque/teclado/retrato/paisagem/reduzido e E2E integral; 19 fechamento. Sem teste com criança inventado.
- 14m mantém demais achados de Histórias, Feira, Pontos. Se escopo comprovadamente excessivo, fatiar apenas delta Trilha com dono explícito, 14j/19 dependentes, sem nova demanda ou reabrir 14k.

## Reauditoria do Conselho — GOV-JOG-21-01..04 (21/12/2026, base 8bd4d8c)

QP4 favorável com correções focais, sem novo aceite de produto ou PASS geral; pareceres Jogos, UX/Pedagogia/Desenvolvimento Infantil e Auditor/Guardião. Direção resolve escolhas editoriais e calibração L2 dentro da fonte; aceites de jogo e revisão profissional não são substituídos por estes pareceres.

**GOV-JOG-21-01 — ratificação de refinamentos L2**
- 14c Memória: títulos/objetivo neutros e instruções de sombra aprovados; não exibir nome que entrega o par. Preservar 10 pares, referência, curadoria e prova de toque/leitor de tela/contraste no 14j.
- 14d Labirinto: objetivo sem “seguindo o corredor” e “Para que lado?” aprovados; Entrega distinta por pontos fora da rota direta. Provar caminhos falsos nos dois motores e dica gradual.
- 14e Forme a palavra e Do menor ao maior: textos neutros, limite de intervalo e sobras plausíveis aprovados, dentro do motor (excluir igualdade aos limites conforme gerador, pedido inequívoco). Números até 5 algarismos e letras sem repetição são limites editoriais do piloto, não capacidade por idade; validar legibilidade, 10 alvos + sobras, sinônimos/figuras, ortografia e desafio real. Curadoria de 90 palavras não significa que todas já foram validadas humanamente.
- 14f Sudoku: título de fase “Mosaico de figuras” e objetivo neutro aprovados, sem renomear título do catálogo por conveniência; deduções sem chute, duas variantes do Fácil corrigidas, teto analítico Expert 7 provisório. Tempo de 52s para 11 casas no Médio inicial pede calibração focal no 14s; manter regra DIF/EST, não criar timer por nível.
- 14g Letra inicial: títulos/objetivos sem número específico, progressão de letra/som a sílaba, novas figuras e teto analítico 7 provisório aprovados. Curadoria fonológica/ortográfica, regionalidade/sinônimos e imagens inequívocas com especialistas no 14j/revisão qualificada; conferir que prefixo não é tratado automaticamente como sílaba, sem exigir áudio ou leitura acima do objetivo.
- 14h Cristais: objetivo “Junte cristais iguais até completar a meta.” e título F7 “Cores do jardim”, antecipações como principal e decisões/iscas como complemento aprovados provisoriamente; zero antecipação no Fácil F1–4 não é zero desafio, pois deve haver decisão desde F1. Grade/tipos/metas e referências permanecem como norte. 20 variantes alteradas, incl. F2; preservar referências históricas, não inferir novo aceite. Revalidar condições reais de duas jogadas e corrigir achado abaixo antes da homologação.
- 14i Orquestra: objetivo “Repita as três rodadas na mesma ordem.”, seis terceiras rodadas trocadas do Fácil e correção de ecos aprovados como refinamento; F3/8/13 referências preservadas. Calibração span/eco provisória; ouvir melodias e validar sem som/movimento reduzido. ORQ-03 F9/F10 divergência concreta: corrigir catálogo à fonte, não rebaixar especificação.
- 14l Cobrinha: aprovar `esperas` (precedências transitivas reais, não soma de arestas redundantes) só no platô Expert com profundidade no teto, preservando dois livres, ≥3 ordens preferíveis, 6 cobras, referência F13, negativos e marcos. Ajustes F11/12/14 do Fácil dentro da mecânica, sujeitos a verificação das duas variantes e reaceite aplicável; queda F10v2 4→F11v2 3 e F15v2 5 são casos concretos de amostra, não baixar a régua nem impor comparação ponto a ponto entre níveis. Corrigir se prova de queda material/frustração ou quebra da regra aprovada; preservar Nó de saída F13.
- 14m Histórias: novas intrusas Expert são refinamento, sem alterar cadeia, teto ou pista; validar coerência visual/semântica e nenhuma segunda ordem/alternativa igualmente defensável (não contar intrusa rotulada por estilo). Feira Fácil F6 muda só terceiro pedido, total 15/pico5, referências F3/8/13 intactas, composição cresce; aprovado L2, reaceite de fase alterada onde aplicável. Pontos Expert F2/3 cogumelo/Escola/Borboleta dentro do conceito; validar legibilidade, reconhecimento e busca espacial. Nenhum reaceite de figura individual por mera troca editorial.

**GOV-JOG-21-02 — 14r:** fatiamento da Trilha ratificado L2, já autorizado em GOV-JOG-20-01, 25 casos + varredura de 120, barreira efetiva, regras e 3 IDs transferidos preservados. Não reabrir 14m/14k.

**GOV-JOG-21-03 — resíduos verificáveis:** criar 14s, independente de aceite 14, com correções focais de Cristais (seis vitórias em uma troca reproduzidas em cópia do simulador real), Orquestra ORQ-03, calibração de tempo Sudoku e checks/E2E obsoletos. Nenhum portão dispensado; prova de E2E em build atual. 14r segue primeiro na fila; 14s pode prosseguir se bloqueio independente. 14j/19 dependem de 14s; 15 aguarda 14 reaceito, 14r/14s e nova régua antes de expansão. Sem nova demanda, reabrir ticket concluído ou refazer catálogo por conveniência; fatiar somente por causa concreta.

**GOV-JOG-21-04 — aceites e evidência:** 14 Quebra-cabeça continua PENDING_HUMAN, único aceite intermediário atualmente bloqueante do 15/14j; amostras e reaceites materiais dos jogos corrigidos (Cristais F2/referências, Cobrinha Fácil, Feira F6, Orquestra rodadas etc.) concentrados no roteiro 14j/19 com evidência, sem solicitar ratificação textual item a item. Se mudança estrutural inevitável contrariar conceito, limite/tempo/recompensa ou referência obrigatória, escalar precisamente com alternativas. Profissional qualificado para calibração antes de uso público/dados reais, não afirmar adequação definitiva e não bloquear testes fictícios por falta dessa revisão. Nenhum novo teste humano ou aceite de jogabilidade foi executado pelo Conselho.
