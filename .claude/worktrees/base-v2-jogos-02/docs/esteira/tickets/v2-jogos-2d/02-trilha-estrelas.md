# 02 — Trilha das Estrelas

**Demanda:** `V2-JOGOS-2D` · **Status:** aguarda 01 · **Risco:** médio.

**Fonte:** [regras, conteúdo e aceite RAP](../../../modulos/03-desenvolvimento-laurinha/JOGOS-2D-V2.md#trilha-das-estrelas).

**Referência de tela:** [cena de Trilha das Estrelas no Laboratório, 2D Animado](referencia-laboratorio-2d-animado.md#trilha-das-estrelas-rap). Observação para comparar na homologação, não regra; divergências de texto e de faixa com a fonte, a decidir, em [§3](referencia-laboratorio-2d-animado.md#3-conferência-com-jogos-2d-v2md).

**Entrega:** integrar movimento contínuo, colisão, coleta, pausa e pedras móveis ao contrato de tabuleiro, ao catálogo e à sessão compartilhada. Versionar e validar 15 fases de acordo com a matriz da fonte. Registrar arte original, cenas de referência e resultados da régua.

**Costura do ticket 01:** associar o tabuleiro em `partida-jogo.tsx` com `tabuleiroSobDemanda` (`tabuleiro-sob-demanda.tsx`), que já trata falha de carga com nova tentativa. Estender `e2e:partida-2d` (`apps/web/scripts/e2e-partida-2d.mjs`) a este jogo e medir com `check:peso-2d` contra o build da base.

- [ ] RAP-ACE — Provar o caminho para as cinco estrelas em cada fase. Exercitar a partida comum com este primeiro tabuleiro e comparar as três cenas de referência.
- [ ] Validar toque, teclado, movimento reduzido, dica, saída durante a partida e uma única conclusão no fluxo existente.
- [ ] Verificar o jogo no build 2D sob demanda e deixar a ativação do lote para o ticket 07.
