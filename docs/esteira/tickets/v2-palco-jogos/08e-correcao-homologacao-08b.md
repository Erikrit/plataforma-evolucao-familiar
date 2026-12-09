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
**Homologação humana:** PENDING_HUMAN — reaceite H6–H11/H7 no aparelho  

**mensagemCommit:** |
  fix(jogos): corrige pausa, Feira, Orquestra e Cobrinha da homologação 08B

  Unifica a pausa no padrão Sudoku (fecha ao Ver trilha), avança a Feira
  num toque, dá 6 notas em melodia no Médio+ e reduz os segmentos da Cobrinha.
