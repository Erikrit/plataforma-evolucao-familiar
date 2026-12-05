# 05 — Jogos em DOM no palco (absorve o ticket 01a de V2-JOGOS-2D)

**Demanda:** `V2-PALCO` · **Status:** PENDING · **Depende de:** 04 aprovado · **Risco:** médio.

**Fonte:** [spec](spec.md) e [ADR-020](../../../arquitetura/DECISOES.md).

**Entrega:** Moldura, fundo temático e retorno em CSS por motor (PAL-07), em lotes. A tabela de motores e jogos cobertos é a do [ticket 01a](../v2-jogos-2d/01a-perfil-jogos-existentes.md), agora absorvido aqui: memória, labirinto, ordenação, sudoku, robô, escolha, cores, contagem, classificação, diferenças e traçado. Primeiro lote: Ligue os pontos e Memória de figuras.

**Aceite:** PAL-07; PAL-ACE-01, 02 e 05; **J2D-VIS-ACE-01 a 03** em cada motor (transferidos do 01a); `check:e5`, `smoke:e5` e `check:peso-2d` sem regressão.

## Execução no Claude Code

Um ticket por sessão. `/implementar` este ticket com `tdd` nas costuras, QG-1, `verificador`, QG-2 e `revisao-codigo`. Preservar progresso, saldo e histórico. Commit e publicação são do humano.
