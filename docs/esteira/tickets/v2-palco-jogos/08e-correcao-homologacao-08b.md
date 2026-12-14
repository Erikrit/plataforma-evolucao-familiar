# 08E — Correção: achados da homologação 08B

**Demanda:** V2-PALCO · **Status:** COMPLETED · **Depende de:** 08B (homologação parcial REPROVADA) · **Risco:** medio.

**Base:** `8bace98` · **Branch:** `develop`

**Origem:** retorno humano do responsável pelo Produto em 2026-12-08 (aparelho não informado). Referência visual/comportamental da pausa: **Sudoku** (08B-H4 PASS).

## Achados

1. **Pausa + Ver trilha (Estrelas, 08B-H7):** ao pausar e abrir Ver trilha, o painel de opções da pausa permanece visível sob/sobre o mapa.
2. **Pausa nos 2D (Jardim, Cobrinha, Orquestra, Feira — 08B-H8..H11):** fundo branco e botões desorganizados; alinhar ao padrão que funciona no Sudoku (camada do palco, overlay, ações empilhadas legíveis).
3. **Ligue os pontos (08B-H6):** ainda com layout antigo (não alinhado ao padrão visual/HUD dos demais ativos).
4. **Feira (08B-H11):** ao **Conferir pedido** com sucesso, ir direto à próxima fase (ou comemoração/próximo passo do fluxo); hoje exige um segundo toque em Próxima fase.
5. **Orquestra (08B-H10):** a partir do Médio, 6 imagens; notas musicais nomeadas (dó, ré, mi, fá…) formando melodia coerente — não toques aleatórios.
6. **Cobrinha (08B-H9):** mais segmentos no corpo; a cada 5 fases o comprimento sobe; reduzir o tamanho visual das casas/segmentos para caber mais no tabuleiro.

## O que entregar

- Fechar a pausa (ou esconder o painel) antes/ao abrir o mapa pela ação Ver trilha; regressão na Trilha e amostra 2D.
- Unificar a pausa própria dos motores 2D (estrelas/cristais/cobrinha/orquestra/feira) com o padrão Sudoku: overlay escuro, conteúdo legível, botões empilhados, portal na `.camada`.
- Atualizar o layout de Ligue os pontos ao padrão vigente do palco/HUD dos jogos DOM ativos.
- Na Feira, sucesso de Conferir pedido dispara a transição de conclusão/próxima fase sem clique extra.
- Orquestra: conteúdo/calibração por nível (6 alvos no Médio+) e sequência melódica com rótulos de notas.
- Cobrinha: curva de comprimento a cada 5 fases + escala menor; manter régua/solucionabilidade e e2e quando aplicável.

**Costura:** `partida-jogo` / `useCamadaDoPalco` / Modais de pausa por motor; catálogo/regras Orquestra e Cobrinha; smoke-e5 e e2e-partida-2d afetados.

## Critérios

- [x] HOM-08E-01 — Em Estrelas: Pausar → Ver trilha fecha/oculta o painel de pausa; só o mapa fica acionável
- [x] HOM-08E-02 — Em Jardim, Cobrinha, Orquestra e Feira: pausa sem tela branca; botões organizados como no Sudoku (retrato)
- [x] HOM-08E-03 — Ligue os pontos com layout alinhado ao padrão DOM vigente (HUD/placa/pausa)
- [x] HOM-08E-04 — Feira: Conferir pedido correto avança sem segundo clique em Próxima fase
- [x] HOM-08E-05 — Orquestra a partir do Médio: 6 imagens; notas dó–ré–mi–fá… em melodia (não aleatório)
- [x] HOM-08E-06 — Cobrinha: comprimento sobe a cada 5 fases; segmentos menores cabem no tabuleiro
- [ ] HOM-08E-07 — Reaceite humano no aparelho dos lotes H6–H11 (e H7) após a correção

## Execução no Claude Code

`/implementar` este ticket antes do 08D. Usar Sudoku como referência da pausa. Não alterar o contrato de níveis/persistência do 08A/08B além do necessário para conteúdo Orquestra/Cobrinha.

**QG-1:** PASS — `sha256:b6f40e710b84ca9a99ac42066c22e6c66a6c08eb982e5a7251b26c3ec210399f`  
**QG-2:** PENDENTE_ENTREGA  
**Verificador:** PASS  
**Fingerprint:** `sha256:b6f40e710b84ca9a99ac42066c22e6c66a6c08eb982e5a7251b26c3ec210399f`  
**Homologação humana:** PARCIAL — H7/H8/H11 PASS; H6/H9/H10 reprovados. Correções no [08F](08f-reaceite-jogos.md).  

### Roteiro de reaceite (aparelho) — HOM-08E-07

Conta fictícia com acesso à criança de teste. Abrir cada jogo abaixo; usar Sudoku como referência visual da pausa. Paisagem e retrato em pelo menos um 2D e um DOM.

## 08E-H6 — Ligue os pontos (layout)
- **Preparação:** conta fictícia; jogo Ligue os pontos
- **Aparelho:** modelo / navegador (a preencher no retorno)
- **Passos:** 1. Abrir Fácil e jogar uma fase. 2. Pausar e observar HUD/placa/pausa. 3. Comparar com o padrão dos demais DOM ativos.
- **Esperado:** layout alinhado ao HUD/placa/pausa vigentes; sem aparência “antiga”
- **Status:** REPROVADO — tema antigo
- **Retorno:** quem / quando / resultado / observação

## 08E-H7 — Estrelas (pausa + Ver trilha)
- **Preparação:** conta fictícia; Estrelas no palco
- **Aparelho:** modelo / navegador
- **Passos:** 1. Pausar. 2. Tocar Ver trilha. 3. Interagir só com o mapa.
- **Esperado:** painel de pausa some; só o mapa fica acionável
- **Status:** PASS — pausa e Ver trilha
- **Retorno:** quem / quando / resultado / observação

## 08E-H8 — Jardim (pausa)
- **Preparação:** conta fictícia; Jardim
- **Aparelho:** modelo / navegador
- **Passos:** 1. Pausar em retrato. 2. Conferir fundo e botões. 3. Continuar / Ver trilha / Sair.
- **Esperado:** overlay escuro como no Sudoku; botões empilhados legíveis; sem tela branca
- **Status:** PASS — pausa
- **Retorno:** quem / quando / resultado / observação

## 08E-H9 — Cobrinha (pausa + comprimento)
- **Preparação:** conta fictícia; Cobrinha Fácil e amostra em fases 5/10
- **Aparelho:** modelo / navegador
- **Passos:** 1. Pausar e conferir overlay. 2. Jogar até sentir o corpo crescer a cada 5 fases. 3. Observar se os segmentos cabem no tabuleiro.
- **Esperado:** pausa no padrão Sudoku; comprimento sobe a cada 5 fases; segmentos menores
- **Status:** REPROVADO — pausa aprovada; toques impedem o teste de jogabilidade
- **Retorno:** quem / quando / resultado / observação

## 08E-H10 — Orquestra (pausa + Médio+)
- **Preparação:** conta fictícia; Orquestra com Médio desbloqueado (ou progresso fictício)
- **Aparelho:** modelo / navegador
- **Passos:** 1. Pausar e conferir overlay. 2. Abrir Médio (ou superior). 3. Contar imagens/notas e ouvir a sequência.
- **Esperado:** pausa ok; 6 imagens; notas dó–ré–mi–fá… em melodia (não aleatório)
- **Status:** REPROVADO — Médio sem aumento visível; identidade e áudio precisam de revisão
- **Retorno:** quem / quando / resultado / observação

## 08E-H11 — Feira (pausa + Conferir pedido)
- **Preparação:** conta fictícia; Feira
- **Aparelho:** modelo / navegador
- **Passos:** 1. Pausar e conferir overlay. 2. Montar pedido correto e tocar Conferir pedido.
- **Esperado:** pausa ok; sucesso avança à próxima fase/comemoração sem segundo toque em Próxima fase
- **Status:** PASS — pausa e Conferir pedido
- **Retorno:** quem / quando / resultado / observação

**mensagemCommit:** |
  fix(jogos): corrige pausa, Feira, Orquestra e Cobrinha da homologação 08B

  Unifica a pausa no padrão Sudoku (fecha ao Ver trilha), avança a Feira
  num toque, dá 6 notas em melodia no Médio+ e reduz os segmentos da Cobrinha.
