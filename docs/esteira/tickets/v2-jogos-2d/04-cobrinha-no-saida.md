# 04 — Cobrinha · Nó de Saída

**Demanda:** `V2-JOGOS-2D` · **Status:** COMPLETED · **Risco:** médio.

**Fonte:** [regras, conteúdo e aceite COB](../../../modulos/03-desenvolvimento-laurinha/JOGOS-2D-V2.md#cobrinha--nó-de-saída).

**Referência de tela:** [cena de Cobrinha · Nó de Saída no Laboratório, 2D Animado](referencia-laboratorio-2d-animado.md#cobrinha--nó-de-saída-cob). Observação para comparar na homologação, não regra; divergências de texto e de faixa com a fonte, a decidir, em [§3](referencia-laboratorio-2d-animado.md#3-conferência-com-jogos-2d-v2md).

**Entrega:** integrar toque único, rota até a borda, bloqueio, saída animada e reinício ao contrato de tabuleiro, ao catálogo e à sessão compartilhada. Versionar e validar 15 fases de acordo com a matriz da fonte. Registrar arte original, cenas de referência e resultados da régua.

- [x] COB-ACE — Executar o caso roxa/laranja, inclusive toque pelo corpo e pela cauda, e o verificador de dependências para todos os tabuleiros.
- [x] Validar toque, teclado, movimento reduzido, dica, saída durante a partida e uma única conclusão no fluxo existente.
- [x] Verificar o jogo no build 2D sob demanda e deixar a ativação do lote para o ticket 07.

**Base:** `94ad768`  
**QG-1:** PASS — `sha256:c65339bdd35b401979e1d3459388b9a5267205d94fcc1bfd28973a09d47f71b2`  
**QG-2:** PASS — entrega sha256:02ad171e73c1f518e6af43bfd79c13daf97a9d3cdf384bdc954f7dfb77dc18d1
**Verificador:** PASS  
**Fingerprint:** `sha256:c65339bdd35b401979e1d3459388b9a5267205d94fcc1bfd28973a09d47f71b2`  
**Homologação humana:** PASS — responsável aprovou no aparelho em 07/12/2026. Ativação do lote permanece no ticket 07.

**mensagemCommit:** |
  feat(jogos): integrar Cobrinha · Nó de Saída ao tabuleiro 2D

  Motor, 15 fases com a referência COB-03, Palco sob demanda e checagens
  COB-ACE; permanece inativo até a ativação do lote no ticket 07.

### Revisão de protótipo — 07/12/2026

Primeira versão reprovada pela forma das cobras e pela lista lateral. [Versão v2](referencia-04-06/Cobrinha-No-de-Saida-v2.html) demonstra cabeça, corpo e cauda, direção pela cabeça e toque direto no tabuleiro.  Rever os alvos dos segmentos e o foco na cabeça em tela estreita sem a lista lateral.

### Nova revisão da Cobrinha

O responsável reprovou a v2. [Protótipo v3](referencia-04-06/Cobrinha-No-de-Saida-v3.html) apresenta corpos contínuos e curvos, cabeças expressivas, setas coloridas nas saídas e saída interpolada.

### Aceite do protótipo

O responsável aprovou a [Cobrinha v4](referencia-04-06/Cobrinha-No-de-Saida-v4.html) em 07/12/2026. A referência final registra cobras mais finas, direção indicada pela cabeça, sem setas e sem a mancha amarela junto aos olhos.
