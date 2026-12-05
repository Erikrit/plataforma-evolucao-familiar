# 07 — Higiene, homologação do palco em aparelho e registro

**Demanda:** `V2-PALCO` · **Status:** PENDING · **Depende de:** 05 · **Risco:** alto.

**Fonte:** [spec](spec.md) e [ADR-020](../../../arquitetura/DECISOES.md).

**Entrega:** Remover `.claude/worktrees` do versionamento (achado D8); medir fps e peso; homologar com o responsável, em Android e iPhone instalados, a Trilha e uma amostra dos jogos em DOM; confirmar progresso e saldo (PAL-08). Feito **antes** dos quatro jogos novos para achar defeitos do palco cedo.

**Aceite:** PAL-08; PAL-ACE-01 a 07.

## Execução no Claude Code

Um ticket por sessão. `/implementar` este ticket com `tdd` nas costuras, QG-1, `verificador`, QG-2 e `revisao-codigo`. Preservar progresso, saldo e histórico. Commit e publicação são do humano.
