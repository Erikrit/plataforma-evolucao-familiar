# 01 — Palco-casca: layout, HUD, toque, tela cheia e PWA

**Demanda:** `V2-PALCO` · **Status:** PENDING · **Depende de:** nada (A1 aprovada) · **Risco:** alto.

**Fonte:** [spec](spec.md) e [ADR-020](../../../arquitetura/DECISOES.md).

**Entrega:** Rota de partida sem `AppShell` em `100dvh` com safe-area; HUD (Sair, título, contador, Dica, Pausa, Reiniciar); controle de toque (PAL-03); `viewport-fit`, `theme-color`; Fullscreen API onde existir. Garantir que a comemoração de fase e de trilha e o **Continuar** aparecem dentro do palco, no fluxo compartilhado atual. Prova no Ligue os pontos e na Trilha. **Sem service worker** (fica no 04, onde há arte para guardar).

**Aceite:** PAL-01 a 04; PAL-ACE-01 a 03.

## Execução no Claude Code

Um ticket por sessão. `/implementar` este ticket com `tdd` nas costuras, QG-1, `verificador`, QG-2 e `revisao-codigo`. Preservar progresso, saldo e histórico. Commit e publicação são do humano.
