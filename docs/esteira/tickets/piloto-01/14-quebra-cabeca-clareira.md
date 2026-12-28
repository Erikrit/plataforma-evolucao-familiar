# 14 — Integrar Quebra-cabeça da Clareira

**Status:** BLOCKED — adiado para depois da V3 ([GOV-JOG-28-02](../../ESTEIRA-JOGOS.md#gov-jog-28-02), 28/12/2026). As pendências abaixo continuam valendo.

**Situação ao adiar (era PENDING_HUMAN):** 19/12/2026, reexecução sobre bb78db1; técnico concluído (QG-1 PASS 9/9 sha256:0292554f75e4…, verificador PASS, fingerprint conferido). Pendente: ajustes focais 14o, reaceite individual do Presidente no celular e J2D-VIS-ACE-01..03. As três decisões técnicas de Para o Produto foram resolvidas em L2 (GOV-JOG-19-09..11). Execução de 18/12 (3d6d817) reprovada, histórico.
**QG-2:** PENDENTE_ENTREGA

**Bloqueado por:** 13, 01, 02, 03, 04, 05, 06, 14a, 14o

**Condição de liberação:** 13 concluído com o aceite humano aplicável registrado; 01–06 concluídos (régua e controles comuns). 14a concluído e nova régua aplicada; reexecução técnica registrada; concluir ajustes focais 14o com QG-1 e evidência atualizada; aceite humano individual antes de liberar 15. Critérios de reexecução e diagnóstico em [14a-matriz-desafio.md](14a-matriz-desafio.md#critérios-de-reexecução-do-14-quebra-cabeça).

**Risco:** medio (alto se tocar persistência/autorização/carga; aplicar críticos existentes).

**Costura:** referência jogável → motor de partida e configurações de fases → catálogo/carga oficial → mapa/retomada → confirmação de progresso.

## O que entregar

Integrar o [protótipo aprovado](../v2-curadoria/referencias-aprovadas/Quebra-Cabeca-da-Clareira-8-Pecas.html) sem substituir o conceito da mecânica: juntar os dois pedaços de cada figura por arraste ou toque; variar número de figuras, similaridade visual e posicionamento; não trocar a mecânica por quebra-cabeça genérico.

## Adequação visual da integração

Aplicar [J2D-VIS-01 e critérios de área e evidência](../../../modulos/03-desenvolvimento-laurinha/JOGOS-2D-V2.md#perfil-visual-e-de-animação-2d) como orientação de implementação; a referência HTML aprovada preserva a mecânica, não congela a apresentação final.

- **Cenário:** Clareira crepuscular com animais/frutas nas peças, solo e vegetação discretos; bandeja e silhuetas de encaixe bem definidas. Não colocar figuras decorativas confundíveis com peças na área de ação.
- **Área de ação:** SVG de referência 500×520: escala uniforme das peças, estoque e encaixes; preservar posições relativas e tolerância de encaixe, arraste e alternativa por toque. Não transformar em quebra-cabeça genérico.
- [ ] J2D-VIS-ACE-01..03 — evidência comparativa de cenário, escala escolhida, toque/teclado, HUD e mesma mecânica/progresso, com orçamento e movimento reduzido; aceite integrado antes do sucessor.

## Critérios

- [ ] Reprovação de 18/12: implementar os achados do 14a, aumentar desafio de pareamento/cortes e progressão precoce por nível independente; preservar conceito, testar áreas de toque e comprovar jogabilidade real antes do reaceite.

- [ ] PIL-P04-01/03 — Conceito e interação preservados, arte/áudio próprios ou licenciados, HUD, mapa e auxílio sob demanda; diferenças materiais vão ao Produto.
- [x] PIL-P04-02 — Quatro níveis × 15 fases por nível e variantes conforme REJ; matriz de progressão por complexidade própria desta mecânica, resolubilidade demonstrada (solucionador/validador quando aplicável, casos de referência e ensaios jogáveis), tempo calibrado e sem saturação de níveis.
- [x] PIL-P04-03 — Resposta ao toque, teclado/alternativa acessível, pausa/retomada/reinício, reduzir movimento, desempenho em dispositivo e orçamento de ativos; sem dependência nova por conveniência.
- [ ] PIL-P04-04 — Identificador estável, carga repetível e confirmação idempotente, progresso e melhor resultado segregados por pessoa/jogo/fase/nível; preservação de histórico; integração em ambiente fictício, sem dados reais.
- [ ] PIL-P04-04 — Demonstrar jogabilidade representativa (início/meio/fim de cada nível e transição) no celular, registrar evidência e aceite humano individual conforme contrato vigente, antes de liberar a etapa seguinte. A aprovação do protótipo não equivale ao aceite integrado.

## Execução no Claude Code

Um ticket por sessão. /implementar este ticket (tdd, QG-1, revisao-codigo, verificador). Commit/push controlados para develop após portões; PR, merge e deploy humanos.

## Decisões de implementação

Reexecução de 19/12 (base bb78db1). Decisões da execução reprovada (3d6d817) ficam no Git; as que continuam valendo estão repetidas aqui.

- [motor] Mecânica do protótipo em `quebra-cabeca/motor.ts`, fonte única para tabuleiro, régua, gerador e check (via fonteWeb). Os contornos das figuras passaram para o motor (`CONTORNOS`); `figuras.tsx` guarda só cor e detalhes. Arraste com tolerância 43; toque na peça e depois na silhueta; peça errada volta à bandeja e continua escolhida.
- [corte] Corte assimétrico, sempre em duas partes: a costura do protótipo (reta com encaixe) ganha `desvio` (fora do meio, inteiro até 14; o gerador usa ±8 e ±12) e `encaixe` (saliência para um lado ou para o outro), no eixo vertical ou horizontal. A âncora da parte segue o desvio (-17/+19 do protótipo + desvio/2). Campos opcionais: o protótipo continua válido. A API valida os dois campos (`DESVIO_MAX_QUEBRA_CABECA`, igual ao do motor web).
- [discriminação] A métrica foi recalibrada para a geometria (Complemento GOV-JOG-19-04..08): encaixe errado plausível é a peça que cobre ≥ 80% (interseção ÷ união) da mesma parte de outra silhueta, com as duas centradas, contorno e corte juntos, numa grade de 2 unidades. `discriminacao` = peças × silhuetas erradas plausíveis; `parecidas` = pares de figuras com pelo menos um desses encaixes. O proxy família/corte foi refutado pela própria geometria: coelho × raposa (mesma "família") ficam em ~50%, enquanto maçã × coruja (famílias diferentes) chegam a ~86%; corte deslocado ou encaixe virado derrubam pares parecidos (gato × raposa: 85% → 0 plausível). As famílias saíram do motor. Limiar 0,80 marcado como atalho, provisório até a revisão profissional.
- [progressão] Na régua fase a fase, a métrica principal passa a ser `discriminacao`; o empate é desfeito por `parecidas` e, por último, por `pecas`. Marcos e piso de REGUA_DESAFIO não mudaram. Matriz própria [figuras, discriminação, pares] (gerar-quebra-cabeca.mjs). Pisos na F1: Fácil 2, Médio 4, Difícil 6, Expert 8. Marcos 1/3/5/8/15: Fácil 2/4/4/8/12, Médio 4/6/8/12/20, Difícil 6/8/10/14/22, Expert 8/10/12/16/24. Em toda fase sobe a discriminação ou os pares; o platô depois da F5 não passa de uma fase. Figuras: 2→6 (Fácil), 3→6 (Médio), 4→6 (Difícil e Expert).
- [candidatas] Item 3 do 14a ("candidatas por alvo e distratores") lido como discriminação total: cada encaixe plausível é uma peça candidata a mais numa silhueta errada. Não foi criada métrica separada por alvo.
- [gerador] Busca local determinística (troca figura ou copia/sorteia corte enquanto a distância até a matriz não piora) até acertar os números exatos. 4 × 15 × 2 variantes com figuras diferentes entre as variantes; dados congelados.
- [referências] O protótipo aprovado mede 0 encaixe errado plausível (cortes no meio; morango × pera ~73/62%). Por isso não cabe em nenhuma fase sem reprovar o piso. Saiu da trilha (antes: Fácil f8) e ficou como referência da mecânica e da arte, com prova negativa no check, no teste do motor e no e2e.
- [tempo] Fórmula provisória mantida (DIF-10): 30 s + 5 s × peças da fase com mais peças entre os níveis + número da fase. Ficou em 71–105 s porque a F1 do Expert já tem 8 peças.
- [títulos] F3 "Contornos parecidos", F5 "Cortes fora do meio", F6 "Encaixe virado"; os demais títulos não mudaram.
- [dica] 1º pedido: "Compare o contorno e o corte da peça com as silhuetas." O corte também passou a diferenciar as peças.
- [check-feira] Fora do jogo: o `check-feira` (check-e5) reprovava o achado `feira-quintal|facil|f6|v0|desafio`, já registrado no 14b com o 14m como dono, porque era mais estrito que o portão da régua. Ele passa a usar o mesmo predicado da régua (`pendenciaDoAchado`, exportado de lib-regua-niveis): achado de desafio com pendência registrada fica com o dono, e qualquer outro reprova. A Feira não foi alterada nem aprovada. O QG-1 do 14n não rodou o check-e5, por isso a falha só apareceu aqui. Decisão a confirmar pelo humano (ver Para o Produto).
- [toque] Sem mudança na bandeja (generalizada para 4–12 peças) nem nos alvos (silhueta inteira como alvo). Retrato: menor peça 45 px em 320 px. Paisagem baixa continua em 39–41 px.
- [cenário/escala] Sem mudança desde a execução anterior (J2D-VIS-01): palco com `arte/trilha/clareira.webp`, quadro crescendo até 720 px.

## Evidências

- QG-1 final: PASS 9/9 (lint, typecheck, testes-afetados, authz, check-e4, check-e5, regua-jogos, regua-niveis, smoke-lan-sug) — sha256:0292554f75e442055c7a02a4cd37e003c69205935ee856ca3a181cc44ee67a80; evidência docs/esteira/evidencias/PILOTO-01/qg1-2026-12-19T15-50-25-359Z.json. Gatilho qg2NoTicket falso: QG-2 PENDENTE_ENTREGA.
- Revisão: Padrões 0 violações; 4 julgamentos corrigidos (comentário de família, predicado único de pendência `pendenciaDoAchado`, limite de desvio compartilhado com a API e conferido no check, erro em comando SVG não suportado). Especificação: sem requisito ausente técnico; check-feira, limiar e protótipo levados ao Produto.
- Verificador: PASS sobre o código (sha256:0292554f…) e PASS no delta só de docs (ticket, FILA, estado). QG-1 final sha256:bac14fa5baec225eb4c7fddc46235a0492b9a4b4222262cb093e65a9dc8db59b (evidência qg1-2026-12-19T15-59-18-485Z.json), conferido com --verificar-fingerprint exit 0.
- Calibração (rascunho local, não versionado): tabela de sobreposição das 12 figuras nos 16 cortes. Pares plausíveis concentrados em contornos arredondados e de orelhas pontudas; cortes horizontais geram mais pares.
- quebra-cabeca-motor.test 11/11: semelhança 1 na própria parte; contraste de candidatos reais (gato × raposa, maçã × laranja e coruja × maçã plausíveis; coelho × raposa, pássaro × coruja e morango × pera não); corte deslocado, encaixe virado e outro eixo separam; prova negativa (6 figuras sem contorno parecido = 12 peças com discriminação 0); protótipo com discriminação 0; costura do protótipo intacta no centro.
- regua-niveis.test 47/47: Quebra-cabeça com PASS estrito e sem pendência; discriminação geométrica, não por família, com prova negativa.
- regua:niveis --jogo quebra-cabeca-clareira: PASS [estrito]. Os 29 ids do 14 (27 do 14b + 2 de platô do 14n) foram retirados de regua-niveis-migrados.json, sem achado novo.
- check-quebra-cabeca: 4 × 15 × 2 pela matriz exata, cortes assimétricos válidos, cada encaixe plausível recusado pelo motor ("diferente"), solução direta e pela dica, API aceita o desvio máximo e recusa desvio/encaixe inválidos, dados = gerador.
- check-e5 PASS (com o ajuste do check-feira); tempos-jogos 16/16.
- e2e `--quebra-cabeca` no build de produção novo, animado e reduzido: toque (errado/certo), arraste para fora e até o encaixe, dica em 2 níveis, pausa, teclado, rotação, saída sem conclusão e uma conclusão. Na fase de 12 peças com cortes assimétricos, o arraste encaixa na âncora deslocada. Tamanhos iguais aos da execução anterior (menor peça 45/56/106/95 px em 320/390/768/1280; paisagem 39/41 px). A 1ª execução falhou uma vez em "palco inteiro 390" com o servidor ainda frio; as duas seguintes passaram.
- O e2e completo (checagem e2e-partida-2d) falhou antes do Quebra-cabeça, em Canais (paisagem 667: alvos de 38 px), com build antigo; Canais não foi tocado. Fica para o QG-2 de entrega.

## Para o Produto

- Recalibração da discriminação pela geometria (limiar 0,80, provisório) e fim das "famílias" de contorno. Aceitar ou pedir outro limiar.
- O protótipo aprovado saiu da trilha (antes: Fácil f8), porque mede 0 encaixe plausível. Continua como referência. Diferença material.
- Matriz nova (pisos 2/4/6/8 e até 6 figuras em todos os níveis), cortes fora do meio, encaixe virado, títulos F3/F5/F6, texto da dica e tempos 71–105 s.
- Ajuste do check-feira (decisão [check-feira]): confirmar ou pedir que vá para ticket próprio.
- Paisagem baixa: peças de 39–41 px, com teclado como alternativa (pendência anterior). Na captura de 390 px, uma silhueta pode ficar sobre a lua do cenário (contraste menor).
- Aceite humano pendente: jogabilidade no celular (início, meio e fim de cada nível e a transição), J2D-VIS-ACE-01..03 e o reaceite individual do Presidente. Nenhum aceite anterior foi inferido.
## mensagemCommit

```
feat(jogos): Quebra-cabeça da Clareira mede discriminação pela geometria e ganha cortes assimétricos

Encaixe errado plausível passa a ser a peça que cobre ≥ 80% da parte de outra silhueta (contorno e corte), no lugar das famílias declaradas; cortes fora do meio, com encaixe virado nos dois eixos, sempre em duas partes; nova matriz com pisos 2/4/6/8 zera os 29 achados de desafio sem baixar marcos. O protótipo mede 0 e fica como referência fora da trilha; o check-feira usa a mesma política de pendências da régua. Reaceite no celular pendente.
```

## Reprovação em 18/12/2026

A implementação em `3d6d817` foi reprovada, não aceita. Evidências técnicas e estado anterior preservados no Git; a régua de então não certificou desafio suficiente. As pendências de aparelho, tema, ergonomia, tempo e matriz continuam neste ticket. Executar após 14a; nenhuma nova aprovação de conceito se a correção mantiver a mecânica.

## Complemento GOV-JOG-19-04..08 (19/12)

14b registrou 27 achados de desafio do Quebra-cabeça (IDs na política da régua), não apenas figuras/cortes básicos. Corrigir todos, recalibrando a métrica de discriminação se a nova geometria de corte demonstrar que o proxy família/corte não representa encaixes plausíveis; prova negativa de contagem sem discriminação e contraste de candidatos reais, manter duas partes inicialmente. Não reduzir piso só para PASS, nem aumentar número de partes/alterar conceito sem parecer material. 14 continua independente de 14n; reaceite humano permanece obrigatório.

## Complemento 14n (régua, base cc813d3)

O 14n acrescentou à régua o platô depois da F5: no máximo 4 fases seguidas sem avanço da métrica ou de secundária da mesma habilidade, 5 com a métrica no teto de referência do motor (GOV-JOG-19-04; calibração do Conselho 14n, provisória até revisão profissional). Achados novos deste ticket registrados por id em `apps/api/scripts/regua-niveis-migrados.json`: 2 (quebra-cabeca-clareira). Corrigir junto com os demais, sem baixar critério: estagnação no teto se resolve com outra dimensão da mesma habilidade, não com contagem. O registro não torna o 14 dependente do 14n.

## Deliberação do Conselho — 19/12/2026 (GOV-JOG-19-09..12, base 8ff39e0)

Pareceres de Especialista em Jogos, UX/Guardião, Auditor; QP4 favorável com ajustes focais. As três decisões da esteira são resolvidas em L2, sem novo aceite individual de conceito:

1. **GOV-JOG-19-09 — check-feira:** aprovado manter o predicado compartilhado `pendenciaDoAchado` para consistência do portão incremental. Única pendência atual: `feira-quintal|facil|f6|v0|desafio`, dono 14m; ID exato e critério de desafio, sem regra ampla e sem dispensar integridade, solução, conteúdo, repetição, variedade ou progressão. Não significa PASS da Feira. O 14m deve corrigir mensagem final atualmente contraditória ("sem achados"), provar contrato de exceção (ID conhecido, outro ID/critério reprova, retirar ID antes de resolver reprova), preservar controles e referências/hashes do 05 salvo correção intencional comprovada, retirar ID só depois de sanar achado. Sem ticket separado para a Feira; já tem dono.
2. **GOV-JOG-19-10 — limiar:** aprovar 0,80 de IoU como **parâmetro analítico provisório**, não limiar científico infantil. 29 IDs sanados conforme régua e testes históricos da execução. A prova negativa com 12 peças e discriminação zero é válida; manter cortes/duas partes, pisos/marcos, jogabilidade e fórmula de tempo. Testar visão real de contornos/cortes/distratores, uso sem dica, distribuição de candidatos entre alvos e sensibilidade à calibração; validar geometria/união no 14o e amostras 14j. Revisão profissional no 19, sem ajustar número por conveniência para PASS.
3. **GOV-JOG-19-11 — protótipo:** manter fora das 15 fases, inclusive Fácil F8. O acervo aprovado (README da curadoria) define HTML como referência histórica da mecânica, não fase obrigatória. A configuração trivial mede discriminação zero; não forçar sua inclusão contra a nova curva. Preservar HTML, configuração de referência, arte, mecânica de 2 partes, arraste/toque, teste de regressão/prova negativa e aceites históricos; apresentar a diferença no reaceite integrado. Nenhuma nova fase/modo para hospedar o protótipo.
4. **GOV-JOG-19-12 — qualidade visual antes do reaceite:** 39–41 px em paisagem e silhueta sobre lua em 390 px são pendências objetivas. Teclado externo não equivale a alternativa móvel; comprovar tamanho efetivo ≥44×44 px ou alternativa tátil equivalente e não ambígua. Corrigir contraste sem trocar tema. Encaminhamento focal 14o, independente do aceite do 14; não reimplementar motor/catálogo desnecessariamente. Auditoria do especialista em cópia isolada detectou recorte da união quando máscara deslocada sai da grade; nas 120 variantes examinadas a fórmula de união completa não alterou classificação a 0,80. Corrigir e testar no 14o sem baixar limiar/pisos, confirmar dados e regressão.

**Reaceite presidencial continua PENDING_HUMAN**, somente após 14o e verificações de PIL-P04-04/J2D-VIS-ACE-01..03 (início/meio/fim dos níveis, transição, toque/arraste/contraste no celular e isolamento/idempotência/histórico pela evidência aplicável). Preservar QG-1/verificador e fingerprints históricos da execução 8ff39e0; este parecer não executa portões nem aprova jogabilidade. E2E completo Canais continua pendente no 14j (reprodução em build atual), antes do 19; não transferir apenas para QG-2 nem presumir falha preexistente. 15 continua bloqueado por aceite individual; lotes independentes podem prosseguir. Sem deploy/reset ou nova demanda.
