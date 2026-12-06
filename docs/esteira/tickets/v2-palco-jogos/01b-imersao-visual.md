# 01B — Imersão visual: cena inteira e HUD temático por jogo

**Demanda:** `V2-PALCO` · **Status:** PENDING (revisão de UX aprovada em 2026-12-05) · **Depende de:** ticket 01 técnico **COMPLETED** e ticket 02 **validado/QG-2 encerrado** (não editar o palco em paralelo ao 02) · **Risco:** médio/alto em responsividade e regressão de partida.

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

O ticket **02 já está IN_VALIDATION**; **não iniciar este 01B enquanto seu QG-2 estiver pendente**. O ticket **03 de arte está COMPLETED**. Depois de 02 validado, integrar o HUD aqui, fechar 04 com portão humano e só então distribuir a linguagem visual aos motores no 05. Após a aprovação da Trilha, aplicar a identidade visual própria aos demais motores no **05**; fechar no **07**.

**Operação:** implementar somente após aprovação e integração desta revisão documental. Um ticket por sessão e pela esteira existente; não abrir outro projeto ou outra casca paralela. Commit/publicação conforme governança e instruções dos agentes.
