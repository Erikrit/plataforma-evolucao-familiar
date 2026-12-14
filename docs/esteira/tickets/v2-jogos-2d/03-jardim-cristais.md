# 03 — Jardim dos Cristais

**Demanda:** `V2-JOGOS-2D` · **Status:** COMPLETED técnico (base `c463c83`) · **Homologação humana:** REPROVADA (07/12/2026) · **Risco:** médio.

**Fonte:** [regras, conteúdo e aceite CRI](../../../modulos/03-desenvolvimento-laurinha/JOGOS-2D-V2.md#jardim-dos-cristais).

**Referência de tela:** [cena de Jardim dos Cristais no Laboratório, 2D Animado](referencia-laboratorio-2d-animado.md#jardim-dos-cristais-cri). Observação para comparar na homologação, não regra; divergências de texto e de faixa com a fonte, a decidir, em [§3](referencia-laboratorio-2d-animado.md#3-conferência-com-jogos-2d-v2md).

**Entrega:** integrar troca de vizinhos, combinações, gravidade, reposição e dica ao contrato de tabuleiro, ao catálogo e à sessão compartilhada. Versionar e validar 15 fases de acordo com a matriz da fonte. Registrar arte original, cenas de referência e resultados da régua.

- [x] CRI-ACE — Validar série de cascatas, tabuleiro sem jogadas, contagem de célula compartilhada e geração reproduzível sob os limites da fase.
- [x] Validar toque, teclado, movimento reduzido, dica, saída durante a partida e uma única conclusão no fluxo existente.
- [x] Verificar o jogo no build 2D sob demanda e deixar a ativação do lote para o ticket 07.

## Resultado

- **Jogo:** `jardim-cristais`, mecânica `cristais`, categoria `raciocinio`, **inativo** (`ativo: false`) até o ticket 07. Catálogo em `apps/api/prisma/catalogo-jogos-cristais-v2.mjs`, composto em `catalogos-oficiais.mjs`. Motor no servidor valida grade, tipos e meta; sem tráfego de jogadas.
- **Partida:** `cristais/` segue a Trilha: simulação pura (troca ortogonal, combinação ≥3, cascata com contagem única, gravidade, reposição, reembaralhamento preservando contador), controlador, cena PixiJS sob demanda e tabuleiro. Instrução CRI-01; setas/WASD movem o foco; Enter/Espaço e toque selecionam; dica 1 orienta, dica 2 realça um par válido; movimento reduzido estabiliza sem realce prolongado.
- **Fases:** 1–5 grade 5×5 / 4 tipos / metas 6–12; 6–10 6×6 / 5 / 12–18; 11–15 6×6 / 6 / 18–24. 15×2 variantes congeladas; régua e `check:e5` com percurso até a meta.
- **CRI-ACE:** `simulacao-cristais.test.mjs` e `check:e5` cobrem diagonal/sem combinação, cruz de 5, cascata, tabuleiro sem jogadas, dica 2, trava em resolução e vitória única.
- **Fluxo comum:** `e2e:partida-2d` 29/29 — falha de carga, dica em dois níveis (Esc fecha o painel), teclado no foco, toque concluindo a fase, com e sem movimento reduzido; saída pelo shell compartilhado.
- **Arte:** original em código (formas/cores distintas por tipo); Pixi só ao abrir o jogo (ADR-018).
- **Julgamento para homologação:** “queda visível” = realce ~280 ms + snap da grade após estabilizar (sem interpolação célula a célula). Comparar com o Laboratório no ticket 07.
- **Revisão:** Padrões 0 violações (julgamentos leves: espelho régua/simulação; nome `celula` em px). Especificação: CRI cobertos; queda animada fica no julgamento acima.
- **QG-1:** PASS — `sha256:bb9c0c294b0dc100c19b35db0a255aaaa3d8407e1ad3fcbc15f01fe287c615f2`.
- **QG-2:** PASS — entrega sha256:02ad171e73c1f518e6af43bfd79c13daf97a9d3cdf384bdc954f7dfb77dc18d1
- **Verificador:** PASS. e2e `checagem-e2e-partida-2d-2026-12-07T17-47-06-509Z.json`.

**mensagemCommit:**

```text
feat(jogos): Jardim dos Cristais com 15 fases, inativo até o lote

Match-3 de vizinhos ortogonais com cascata, dica em dois níveis e Pixi
só ao abrir (ADR-018). Catálogo e régua cobrem a matriz CRI; ativação
fica no ticket 07.
```

### Reprovação em aparelho

Teste via URL. O palco divergiu da Trilha, o arraste não funcionou e o contador ficou escondido. A correção e o aceite estão no [03A](03a-jardim-cristais-hud-arraste.md).
