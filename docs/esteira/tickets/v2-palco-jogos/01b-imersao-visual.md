# 01B — Imersão visual: cena inteira e HUD temático por jogo

**Demanda:** `V2-PALCO` · **Status:** COMPLETED (base `0ed7a35`; revisão de UX aprovada em 2026-12-05) · **Depende de:** ticket 01 técnico **COMPLETED** e ticket 02 **COMPLETED** · **Risco:** médio/alto em responsividade e regressão de partida.

**Origem:** o responsável aprovou a **Opção A — mundo visual próprio para cada jogo** e reprovou a sensação atual de “jogo encaixado numa tela de aplicativo”. Fonte canônica: [V2-PALCO §Revisão de Produto](spec.md#revisão-de-produto--opção-a-imersão-por-jogo-2026-12-05) e [ADR-020](../../../arquitetura/DECISOES.md#adr-020--palco-dos-jogos-partida-em-tela-cheia-sem-o-shell-do-app).

## Problema concreto

O ticket 01 já removeu visualmente o `AppShell` e ocupa `100dvh`, mas `palco.module.css` ainda usa `.topo` e `.controles` como faixas brancas opacas/semitransparentes, que comprimem `.area`. `palco-partida.tsx` usa botão Mantine para **Sair**; `partida-jogo.tsx` usa botões padrão e um `Modal` de dica/Como jogar. Tecnicamente é tela cheia; visualmente ainda parece formulário/aplicativo com tabuleiro.

## Entrega deste ticket (sem refazer motores)

1. **Camadas:** cenário ocupa a viewport completa, inclusive sob os controles; área de tabuleiro preserva proporções e alvos visíveis, sem bordas brancas ou rolagem global.
2. **HUD comum/temas:** manter `NoHud`/portais e contrato de ações, mas permitir tema visual por jogo sem duplicar regra. HUD sobre o mundo, adaptado ao safe-area, retrato/paisagem e colisões com conteúdo.
3. **Sair integrado:** com aparência do jogo, identificável, pelo menos 44×44, `aria-label="Sair do jogo"`, filtros preservados e sem perda de estado confirmado.
4. **Dica/Como jogar:** trocar apresentação genérica da plataforma por painel temático, preservando dica verdadeira, foco, teclado, leitor de tela, fechamento e partida.
5. **Estados imersivos:** abertura/carregamento, erro, pausa/reinício (se disponíveis), confirmação e comemoração não devem quebrar a linguagem visual.
6. **Provas:** Trilha das Estrelas (Pixi) + um jogo DOM (Memória de figuras ou Ligue os pontos); tema específico para cada um, sem adicionar Pixi ao DOM.
7. **Sem mudança funcional:** manter início/conclusão no backend, idempotência, progresso, acesso, pontuação, fases e movimento reduzido.
8. **Não introduzir** efeitos gráficos pagos nem arte sem licença conferida; seguir PAL-09 e PAL-10.

## Aceite mínimo do ticket

- PAL-IM-ACE-01 a 05 aprovados no protótipo executável, com capturas em 320×568, 390×844, 412×915, 844×390 e desktop.
- Sair, Dica e progresso totalmente utilizáveis sem colidir com cena/tabuleiro, inclusive teclado e zoom; sem scrollbar da página, faixas brancas ou `AppShell`.
- Jornada do catálogo até conclusão e volta sem reaparecer UI da plataforma.
- `check:peso-2d`, `e2e:partida-2d` e testes de regressão pertinentes com resultado real.
- **Não declarar a imersão homologada só por passar teste automatizado.** Aceite humano definitivo **PAL-IM-ACE-09** ocorre no ticket 04, no aparelho.

## Plano e dependências

Os tickets **02** e **03 de arte** estão **COMPLETED**. Integrar o HUD aqui, fechar 04 com portão humano e só então distribuir a linguagem visual aos motores no 05. Após a aprovação da Trilha, aplicar a identidade visual própria aos demais motores no **05**; fechar no **07**.

**Operação:** implementar somente após aprovação e integração desta revisão documental. Um ticket por sessão e pela esteira existente; não abrir outro projeto ou outra casca paralela. Commit/publicação conforme governança e instruções dos agentes.

## Conclusão (2026-12-06)

**Status:** COMPLETED · **Fingerprint QG-1:** `sha256:b7a2044ebe91ccec75247d0c94d72f92db95419018be7afc039c93b2ba05edc1` · **QG-2:** PENDENTE_ENTREGA · **Verificador:** PASS · **Revisão:** Padrões 0 violações (2 julgamentos corrigidos); Especificação sem ausências.

- [x] 1 — cenário cobre a tela inteira, também atrás do HUD; o campo/peças ficam na janela que o HUD não cobre (`janela-jogo.ts`, `--hud-topo`/`--hud-base`, `campoNoPalco` com janela).
- [x] 2 — HUD flutuante sem faixas; tema por motor via variáveis CSS (`temas-palco.ts`, contraste AA testado); `NoHud` e portais mantidos; peças do HUD em `hud-palco.tsx`, fora do layout comum (ADR-018).
- [x] 3 — Sair no tema, 44×44, `aria-label="Sair do jogo"`, filtros preservados.
- [x] 4 — Dica/Como jogar em balão temático (`Modal.Root`): foco, Esc, teclado, `role="status"`, dica verdadeira.
- [x] 5 — carregamento, falha, salvamento pendente, acesso, pausa/recomeço e comemoração no tema do jogo.
- [x] 6 — Trilha (noite, cristal) e Ligue os pontos (caderno, sem Pixi) com tema próprio; demais motores no tema padrão até o 05.
- [x] 7 — sem mudança de contrato (início/conclusão, idempotência, progresso); movimento reduzido mantido.
- [x] 8 — arte só em código (CSS/SVG), sem imagem nem efeito pago.
- [ ] Humano (ticket 04): PAL-IM-ACE-02, 04 (leitor de tela real), 05 e 09 no aparelho; zoom real.

**Decisão do responsável (2026-12-06):** `check:peso-2d` trata a rota da partida pelo orçamento PAL-10 de primeira abertura (meta 500 kB, teto 800 kB, com PixiJS); a folga de 2 kB vale para as telas comuns.

Evidências: web 93/93; e2e:partida-2d 23/23 (inclui cena atrás do HUD sem faixas em 6 telas, controles fora do campo, Ligue os pontos em 5 telas, dica pelo teclado); check:peso-2d PASS contra build de `0ed7a35` (telas comuns ~0 B, `/layout` +1381 B, partida 303,5 kB); capturas locais em `docs/esteira/evidencias/V2-PALCO/capturas-01b/`.

Riscos para o 04: janela de área zero (HUD tomando toda a altura) — o toque usa a janela crua e o palco Pixi cai para o palco inteiro; instrução da Trilha cobre o topo do campo em 320 px; jogos DOM ainda rolam na área até o 05.

**mensagemCommit:**

```
feat(jogos): cena inteira sob o HUD e controles com o tema de cada jogo

O cenário cobre a tela atrás de Sair, Dica e controles, sem faixas brancas; HUD,
dica em balão, estados e comemoração ganham o tema da Trilha e do Ligue os pontos
(V2-PALCO 01B). A partida passa a seguir o orçamento de abertura do PAL-10.
```
