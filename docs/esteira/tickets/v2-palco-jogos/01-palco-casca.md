# 01 — Palco-casca: layout, HUD, toque, tela cheia e PWA

**Demanda:** `V2-PALCO` · **Status:** COMPLETED (base `a484a0e`) · **Depende de:** nada (A1 aprovada) · **Risco:** alto.

**Fonte:** [spec](spec.md) e [ADR-020](../../../arquitetura/DECISOES.md).

**Entrega:** Rota de partida sem `AppShell` em `100dvh` com safe-area; HUD (Sair, título, contador, Dica, Pausa, Reiniciar); controle de toque (PAL-03); `viewport-fit`, `theme-color`; Fullscreen API onde existir. Garantir que a comemoração de fase e de trilha e o **Continuar** aparecem dentro do palco, no fluxo compartilhado atual. Prova no Ligue os pontos e na Trilha. **Sem service worker** (fica no 04, onde há arte para guardar).

**Aceite:** PAL-01 a 04; PAL-ACE-01 a 03.

## Execução no Claude Code

Um ticket por sessão. `/implementar` este ticket com `tdd` nas costuras, QG-1, `verificador`, QG-2 e `revisao-codigo`. Preservar progresso, saldo e histórico. Commit e publicação são do humano.

## Conclusão (2026-12-05)

**Fingerprint QG-1:** `sha256:dda4ecd3f9746cd63e94361bab61744dad6a5e917ae8e19b14c8f573180435ee` · **QG-2:** PENDENTE_ENTREGA · **Verificador:** PASS (a 1ª passada pegou a tela cheia no `pointerdown`; passou para `pointerup`).

- [x] PAL-01 — palco `fixed`, `100dvh`, safe-area, sem `AppShell` (`palco-partida.tsx`, `palco.module.css`).
- [x] PAL-02 — HUD em faixas por `NoHud`; alvos >= 44 px; controles sobem em paisagem baixa.
- [x] PAL-03 — sem realce, seleção, menu de contexto e foco por toque; Ligue os pontos por `pointerdown`. Jogos DOM: `touch-action: pan-y` na área até o 05 (atalho comentado).
- [x] PAL-04 — `viewport-fit=cover` só na partida, `theme-color`, tela cheia por gesto (`lib/palco-partida.ts`).
- [x] PAL-ACE-01 — e2e nas seis telas. PAL-ACE-02 automático: 0 quadro do toque ao ponto ligado.
- [ ] Humano: realce no Android real, PWA no Android e iPhone (PAL-ACE-03), primeiro toque em tela cheia no Android.

Evidências: npm test web 62/62; e2e:partida-2d 13/13; check:peso-2d máx +855 B; axe sem violações. `smoke:e5` falha por dado do banco local (Trilha ativa).

**mensagemCommit:**

```
feat(jogos): partida em tela cheia no palco, sem a casca do app

A partida ocupa a altura dinâmica com HUD (Sair, título, contador, Dica,
pausa e reinício), sem realce de toque e com tela cheia por gesto no
Android (PAL-01 a PAL-04). Prova no Ligue os pontos e na Trilha.
```

## Revisão de UX de 2026-12-05 — sem reabrir o ticket técnico

**Status técnico permanece COMPLETED; experiência de imersão NÃO APROVADA.** O palco fixo de `100dvh` foi entregue, mas as faixas brancas e botões genéricos do HUD ainda comunicam aplicativo. A correção é responsabilidade do **novo ticket 01B**, não refazer o 01. PAL-IM-ACE-01 a 05 e aceite humano da Trilha governam a passagem adiante. Ver [spec de imersão](spec.md#revisão-de-produto--opção-a-imersão-por-jogo-2026-12-05).
