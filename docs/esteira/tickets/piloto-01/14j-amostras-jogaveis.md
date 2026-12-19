# 14j — Amostras jogáveis e prova de desafio dos ativos

**Status:** PENDING

**Bloqueado por:** 14b, 14c, 14d, 14e, 14f, 14g, 14h, 14i

**Condição de liberação:** 14b e 14c–14i concluídos. Fatiado do 14a sob a autorização do próprio ticket.

**Risco:** baixo (verificação; correções viram tickets próprios).

**Costura:** web local → partidas reais por nível → registro de interação → matriz do 14a atualizada.

Decisões vigentes: PIL-P03-09..11 (níveis independentes, desafio real por nível, sem migração de dados fictícios). Matriz e achados de origem: [14a-matriz-desafio.md](14a-matriz-desafio.md). Um ticket por sessão; PILOTO-01 e a esteira manual.

## Critérios de aceite

- [ ] Amostras jogáveis no navegador, viewport móvel e desktop, nos quatro níveis (início, meio, fim e pontos de mudança) de todos os ativos, com interação e limitações de dispositivo registradas; sem afirmar teste com criança ou aparelho físico não executado.
- [ ] Trilha das Estrelas: toque direto atrás da pedra para e pede desvio; trajeto livre pode ser direto; controles responsivos em toque e teclado.
- [ ] Prova de desafio dos NÃO DEMONSTRADO da matriz (Cobrinha, Histórias, Ligue os Pontos, Feira) e regressão de Canais; cada jogo sai PASS ou com achado em ticket de correção antes do 19.
- [ ] `e2e-partida-2d` verde de ponta a ponta. No 14a (19/12, build novo) ele parou no Canais com asserções de layout que variam entre execuções ("cenário não preenche o palco" em paisagem-844 e "reservatório, Soltar água e resultado fora da tela" em 1280), depois de Cobrinha, Orquestra, Feira e Canais reduzido=false passarem; diagnosticar (instabilidade ou regressão do 13) e corrigir, com a etapa jogável da Trilha incluída no e2e.
- [ ] Matriz do 14a atualizada com a classificação final; nenhuma lacuna ou PASS geral falso.
