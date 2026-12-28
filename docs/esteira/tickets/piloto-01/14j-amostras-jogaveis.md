# 14j — Amostras jogáveis e prova de desafio dos ativos

**Status:** PENDING

**Bloqueado por:** 14, 14b, 14c, 14d, 14e, 14f, 14g, 14h, 14i, 14k, 14l, 14m, 14n, 14o, 14r, 14s, 14w

**Condição de liberação:** GOV-JOG-21-05: 14w concluído com escopo e dependências reconciliados.  14 reaceito, 14b–14i, 14k, 14l, 14m, 14n, 14o, 14r e 14s concluídos. Aprovação L2 GOV-JOG-19-01..03.

**Risco:** baixo (verificação; correções viram tickets próprios).

**Costura:** web local → partidas reais por nível → registro de interação → matriz do 14a atualizada.

Decisões vigentes: PIL-P03-09..11 (níveis independentes, desafio real por nível, sem migração de dados fictícios). Matriz e achados de origem: [14a-matriz-desafio.md](14a-matriz-desafio.md). Um ticket por sessão; PILOTO-01 e a esteira manual.

## Critérios de aceite

- [ ] Amostras jogáveis no navegador, viewport móvel e desktop, nos quatro níveis (início, meio, fim e pontos de mudança) de todos os ativos, com interação e limitações de dispositivo registradas; sem afirmar teste com criança ou aparelho físico não executado.
- [ ] Trilha das Estrelas: toque direto atrás da pedra para e pede desvio; trajeto livre pode ser direto; controles responsivos em toque e teclado.
- [ ] Prova de desafio dos NÃO DEMONSTRADO da matriz (Cobrinha, Histórias, Ligue os Pontos, Feira) e regressão de Canais; cada jogo sai PASS ou com achado em ticket de correção antes do 19.
- [ ] `e2e-partida-2d` verde de ponta a ponta. No 14a (19/12, build novo) ele parou no Canais com asserções de layout que variam entre execuções ("cenário não preenche o palco" em paisagem-844 e "reservatório, Soltar água e resultado fora da tela" em 1280), depois de Cobrinha, Orquestra, Feira e Canais reduzido=false passarem; diagnosticar (instabilidade ou regressão do 13) e corrigir, com a etapa jogável da Trilha incluída no e2e.
- [ ] Matriz do 14a atualizada com a classificação final; nenhuma lacuna ou PASS geral falso.

## Complemento QP4 — 19/12

- Retestar o Quebra-cabeça reaceito com a régua 14b (sem duplicar aceite se não houver regressão), Trilha F1/2 acolhimento e F3/5 desvio escolhido em ambas variantes e Cobrinha pelo grafo/decisões reais. Sem inferir PASS pela quantidade de cobras.
- A falha de Canais deve ser reproduzida e diagnosticada; não presumir preexistência ou instabilidade. Todo FAIL comprovado deve gerar correção com dono, evidência/teste, dependência direta de 19 e matriz atualizada. Só fechar verificação com achados rastreados; não declarar PASS geral com correções pendentes. E2E verde obrigatório.
- 15–18 que ainda não estiverem ativos neste lote têm aferição equivalente nos próprios tickets, com matriz final no 19.

## Complemento GOV-JOG-19-04..08

Aplicar régua revisada após 14n, inclusive prova de desafio após F5, Pontos com busca/forma e Cobrinha com dependências reais; Cristais com medidor/simulação do 14h. Demonstrar em partidas que os pisos/platôs não correspondem a interação trivial, conferir F1/3/5/8/15 em amostras representativas; considerar F1–2 aberta só conforme RAP-04 e distinção zero de distrator vs ausência de decisão em Memória/Letra Inicial. Validar E2E Canais e retestar todos os ativos. Pendência profissional não se resolve por teste de navegador; registrar amostras aptas à revisão qualificada no 19.

## Complemento GOV-JOG-19-09..12

Conferir Quebra-cabeça pós-14o/reaceite (pareamento real, dificuldade sem dicas, candidatos por alvo, contraste, toque e ambos os tamanhos de paisagem) e amostras aptas à revisão profissional do limiar provisório. Regressão completa Canais em build atual, inclusive paisagem 667 com relato de 38 px; não presumir que build antigo explica falha. Feira: zero achado e mensagem coerente após 14m.

## Complemento GOV-JOG-19-13 — Memória

Conferir 14c: pares normais e figura↔silhueta inequívocos (sem vazamento de nome ou formas indistinguíveis), progressão real f1/3/5/8/15 nos quatro níveis e ausência de equivalência por troca de face/ordem, limite 10 pares, toque e legenda acessível, estados/rotação/dicas. Não inferir avaliação infantil ou aprovação profissional.

## Complemento GOV-JOG-20-01 — Trilha

Após 14r (delta Trilha fatiado do 14m), retestar 25 casos e a cobertura dos quatro níveis; passagem fechada não permite atravessar/coletar, aberta é transitável após ação intencional, zona de espera segura, janela legível sem reação fina, normal/reduzido, tecla/toque, troca de destino em movimento, pausa/retomada, retrato/paisagem. Confirmar objetivo e dica coerentes e amostras de curva/solução. Busca amostrada ≠ prova formal; não dar PASS por timeout ou somente contagem. Manter E2E integral e evidência sem inventar testes humanos.

## Complemento GOV-JOG-21-01..04

Validação agrupada dos refinamentos L2 e reaceites materiais aplicáveis, sem repetir decisão de textos: Memória sombras/legendas; Labirintos/Entrega caminhos falsos/dica; ordenação limites/sobras/legibilidade e curadoria regional/ortografia; Sudoku tempo/deduções; Letra Inicial sílaba/fonologia; Cristais nenhuma vitória em uma troca, referências e calibração; Orquestra ORQ-03/áudio/sinais estáticos e rodadas alteradas; Cobrinha ambas variantes Fácil/Expert esperas reais; Histórias intrusas sem cadeia alternativa, Feira F6 e Pontos reconhecimento. Conferir 14s provas e check visual/E2E tempo em build atual, Canais E2E integral, 14r passagens. Roteiro consolidado de amostras ao Produto, sem alegar aprovação pedagógica profissional. Se dúvida editorial/defeito comprovado, corrigir com evidência/dono antes 19.
