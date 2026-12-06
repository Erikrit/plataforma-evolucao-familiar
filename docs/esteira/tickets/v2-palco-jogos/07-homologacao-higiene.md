# 07 — Higiene, homologação do palco em aparelho e registro

> **06/12/2026 · [Revisão vigente](04b-fidelidade-visual.md)** — Executar somente V2-PALCO 04B (04b-fidelidade-visual). 04 reprovado visualmente no celular. Aguardar aceite humano da implementação 04B antes de 05 e V2-JOGOS-2D 03–06. Prevalece sobre trechos anteriores sobre ordem, arte, catálogo e orçamento.

**Demanda:** `V2-PALCO` · **Status:** PENDING · **Depende de:** 05 · **Risco:** alto.

**Fecha entrega:** sim

**Fonte:** [spec](spec.md) e [ADR-020](../../../arquitetura/DECISOES.md).

**Entrega:** Remover `.claude/worktrees` do versionamento (achado D8) com `.gitignore` e sem carregar duplicatas; medir FPS/peso e validar regressões de toque, teclado, movimento reduzido e amostra DOM/2D em Android/PWA (iPhone quando disponível). Conferir progresso e saldo (PAL-08) e PAL-IM. **Não repetir o QG-3 integral:** este ticket é gate **técnico do palco**, e o portão humano da Trilha foi feito no 04. A homologação integrada na VPS é propriedade única de **V2-EXPERIENCIA 07**.

**Aceite:** PAL-08; PAL-ACE-01 a 07 e PAL-IM-ACE por amostragem. A limpeza D8 pode ocorrer antes, como alteração isolada e com validação de arquivos, sem aguardar jogos DOM.

## Execução no Claude Code

Um ticket por sessão. `/implementar` este ticket (tdd, QG-1, revisao-codigo, verificador; QG-2 só se casar com qg2NoTicket). Preservar progresso, saldo e histórico. Commit e publicação são do humano.

## Complemento de homologação — experiência completa (2026-12-05)

Além das regressões existentes, exigir PAL-IM-ACE-01 a 10 em uma amostra representativa dos jogos DOM e 2D. Confirmar identidade própria, ausência de faixas brancas e modais com aparência de plataforma, HUD acessível e temático, cenas adaptadas ao celular e jornada sem saída inesperada ao aplicativo. O resultado humano deve ser explícito e separado do QG técnico. Histórico, pontuação e autorização não se alteram.
