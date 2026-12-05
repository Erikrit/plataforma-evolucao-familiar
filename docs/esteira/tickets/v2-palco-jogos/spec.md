# V2 — Palco dos jogos (tela cheia, toque e vida)

**Demanda:** `V2-PALCO` · **Tipo:** evolução de Jogos Digitais · **Governança:** L3 (altera J2D-01, J2D-VIS-02 e estende a ADR-018) · **Estado:** **A1 APROVADA** pelo responsável em 2026-12-05 (ADR-020). A2 e A3 estão propostas dentro do mandato "faça da melhor forma possível" e serão confirmadas no `/sabatina`, antes do ticket 02. O ticket 01 depende só de A1.

**Origem:** relato do responsável em 2026-12-05. Os jogos parecem ruins no celular: a raposa não tem vida; no Ligue os pontos e na Trilha das Estrelas o quadro fica azulado ao toque e só depois o personagem se move; esperava-se que o jogo ocupasse a tela inteira, como um jogo de navegador ou de celular.

**Base do diagnóstico:** `develop` `87c7e62`. Tudo abaixo foi lido no código, salvo quando marcado como hipótese.

## Diagnóstico

| ID | Achado | Onde |
|---|---|---|
| D1 | A partida é uma **página**, não um palco. Fica dentro do `AppShell` (cabeçalho e menu), do `main` de 40 rem com padding, do `Container size="sm"` e de `.partida` com mais padding. Acima da cena ficam título, subtítulo e botões; abaixo, textos. | `navegacao-app.tsx`, `globals.css`, `jogar/page.tsx`, `jogos.module.css` |
| D2 | A cena da Trilha tem proporção fixa 400:344 e `max-width: 40rem`. Em 390 × 844 ocupa cerca de 35 a 40% da altura (cálculo, não medição em aparelho). O Barquinho limita o canvas a 30 rem e a 50% da altura da janela. | `estrelas.module.css`, `barquinho.module.css`, `tabuleiro-barquinho.tsx` |
| D3 | Não há infraestrutura de tela cheia: nenhum `dvh`/`svh`, `safe-area-inset`, `overscroll-behavior`, Fullscreen API, `viewport-fit` nem `export viewport`. O manifest já é `standalone`, mas o cabeçalho do app continua aparecendo. | `apps/web/src` |
| D4 | Não há controle de toque de jogo: nenhum `-webkit-tap-highlight-color`; `user-select: none` só em dois lugares; o grupo da partida recebe foco programático e `.grupo:focus-visible` desenha contorno azul de 3 px. O Ligue os pontos usa `onClick` no SVG. Hipótese forte para o quadro azul: realce de toque do Android e contorno de foco. O código **não** tem atraso lógico: `pointerdown` vira destino no mesmo quadro; confirmar em aparelho. | `jogos.module.css`, `estrelas.module.css`, `tabuleiro-tracado.tsx` |
| D5 | A raposa é feita de cerca de seis formas. Em repouso (`balanco = 0`) fica congelada. Andando, sobe e desce 1,2 unidade e as pernas oscilam 1,8. Sem cauda, orelha, olho, sombra, poeira, antecipação ou respiração. As estrelas só mudam de `alpha`. O cenário é estático e a coleta é um único anel. | `estrelas/renderizador-pixi.ts` |
| D6 | A especificação pede "começar em repouso" (J2D-VIS-02) e retorno "breve", sempre pensando em movimento reduzido e peso. O resultado é um jogo silencioso e parado. É causa de produto, não só de código. | `JOGOS-2D-V2.md` |
| D7 | O Barquinho mede o canvas uma vez, sem `ResizeObserver`. Girar a tela desalinha. A Trilha já observa o tamanho. | `tabuleiro-barquinho.tsx` |
| D8 | O commit `87c7e62` versionou `.claude/worktrees/base-v2-jogos-02/` (cópia do repositório, cerca de 3,4 MB) e a pasta não está ignorada. | `git show --stat 87c7e62` |
| D9 | **Não confirmado:** o código do Laboratório de Jogos (a página não expõe scripts) e o comportamento real no aparelho. | n/a |

## Decisões do responsável (2026-12-05)

- Alcance: **todos os jogos** passam a usar o palco.
- Arte: **vetorial articulada por código** (PixiJS `Graphics`), sem recurso externo. A Trilha já usa arte em código; o que muda é o nível do rig e da animação.
- Aparelho: **PWA instalado na tela inicial** é o alvo. Navegador comum é degradação aceitável.
- Mudança profunda aceita.

## Princípio do produto (2026-12-05)

**PAL-00 · Jogo autônomo.** A biblioteca de jogos deve ser boa o bastante para a criança não precisar de outro lugar para jogar. Cada partida é uma experiência completa e independente do restante do app: ocupa a tela, tem seu ritmo e sua vida própria. **Sair** é o único elo com a plataforma e leva de volta ao catálogo, com categoria e filtros preservados. Nenhuma tela do app interrompe a partida.

## Decisões (L3)

- **A1 · J2D-01 · APROVADA em 2026-12-05.** A partida deixa de ter `AppShell`. Título curto, objetivo, **Como jogar**, **Dica**, **Sair**, pausa e reinício continuam, como HUD sobre o palco.
- **A2 · J2D-VIS-02 · proposta, a confirmar no `/sabatina`.** "Começar em repouso" passa a "**idle vivo**": personagens e cenário têm animação ociosa desde a abertura. A criança continua sendo a única fonte de progresso (sem relógio). Com movimento reduzido, pose estática e marcas estáticas.
- **A3 · ADR-018 (estendida pela ADR-020) · proposta, a confirmar no `/sabatina`.** Novo pedaço comum `palco`, sob demanda. Jogos de tabuleiro em DOM usam só a moldura CSS, sem PixiJS. Folga de 2 kB nas telas comuns mantida.

## Requisitos

- **PAL-01 · Layout.** A rota `.../jogos/[jogoId]/fases/[fase]/jogar` ganha layout próprio, sem `AppShell`: `position: fixed; inset: 0`, altura `100dvh`, `overflow: hidden`, safe-area, fundo temático.
- **PAL-02 · HUD.** Faixa superior compacta (Sair, título, contador) e controles de Dica, Pausa e Reiniciar. Alvos de pelo menos 44 px. Não cobre a área jogável. Encolhe em paisagem baixa.
- **PAL-03 · Toque.** Na partida: `touch-action: none`, `user-select: none`, `-webkit-touch-callout: none`, `-webkit-tap-highlight-color: transparent`, `overscroll-behavior: none`. Entrada por `pointerdown` em todos os jogos. Contorno de foco só para teclado. Menu de contexto bloqueado na cena.
- **PAL-04 · Tela cheia.** `viewport-fit=cover`, `theme-color` e manifest `standalone`. Fullscreen API no Android por gesto, quando existir. Retrato como principal, paisagem com reflow, sem travar orientação.
- **PAL-05 · Palco Pixi.** Uma `Application` por partida; mundo virtual escalado para cobrir a viewport, com cenário que se estende nas sobras (sem barras pretas); `ResizeObserver` e `orientationchange`; DPR até 2; pausa em `visibilitychange` e `pagehide`; destruição ao sair.
- **PAL-06 · Vida.** Biblioteca procedural `vida`: ociosa (respirar, piscar, balançar cauda e orelhas), easing, antecipação, squash e stretch, sombra, poeira de passos, partículas de coleta, parallax lento, brilho das estrelas. Rig da raposa: corpo, cabeça, orelhas, cauda em 2 a 3 segmentos, quatro pernas com ciclo de marcha e olhos com piscar.
- **PAL-07 · Jogos DOM.** Mesma moldura e fundo temático; peças com retorno em CSS (`transform` e `opacity`); sem PixiJS.
- **PAL-08 · Regressão e peso.** `check:peso-2d`, `e2e:partida-2d`, `check:e5` e `smoke:e5` sem regressão. Progresso, saldo e histórico idênticos (J2D-VIS-ACE-03).

## Aceite

- **PAL-ACE-01** Em 320 × 568, 390 × 844, 412 × 915, 768 × 1024, 1280 × 800 e paisagem 844 × 390, cena e HUD ocupam toda a altura dinâmica, sem rolagem da página e sem cabeçalho do app.
- **PAL-ACE-02** Nenhum realce azul ao toque (conferir por depuração remota no Android). Do `pointerdown` ao primeiro quadro com destino, no máximo um quadro, medido pelo e2e.
- **PAL-ACE-03** PWA instalado no Android e no iPhone: sem barra do navegador, safe-area respeitada, **Sair** leva ao catálogo.
- **PAL-ACE-04** Com a fase aberta e sem tocar, pelo menos três elementos se movem (raposa, estrelas, cenário). O responsável compara com o Laboratório no aparelho.
- **PAL-ACE-05** Movimento reduzido: sem interpolação, estados legíveis.
- **PAL-ACE-06** Pelo menos 55 fps médios na Trilha, fase 13, em Android simples da homologação, com o número registrado. O teste técnico do Marco 1 foi aprovado sem medição; aqui ela é obrigatória.
- **PAL-ACE-07** Progresso, saldo e histórico idênticos antes e depois.

## Tickets (um por sessão)

| # | Entrega | Gate |
|---|---|---|
| 01 | Palco-casca: layout, HUD, toque, tela cheia e PWA. Prova no Ligue os pontos e na Trilha. | PAL-ACE-01 a 03 |
| 02 | Palco Pixi, biblioteca `vida` e raposa articulada na Trilha das Estrelas. | PAL-ACE-04 a 06 e **aprovação do sentimento pelo responsável no aparelho** |
| 03 | Barquinho e os demais jogos PixiJS no palco, com resize. | PAL-ACE-01, 06 |
| 04 | Jogos DOM por motor (memória, sudoku, ordenação, cores, contagem, classificar, diferenças, traçado, labirinto, robô, escolha, sequência). | PAL-ACE-01, 02, 05 |
| 05 | Jardim dos Cristais, Cobrinha, Orquestra e Feira já nascem no palco (ajusta os tickets 03 a 06 de `V2-JOGOS-2D`). | J2D-ACE e PAL-ACE |
| 06 | Higiene (D8), homologação em aparelho e registro. | PAL-ACE-07 |

**Ordem:** 01 → 02 → (aprovação do responsável) → 03 → 04 → 05 → 06. Se a aprovação do 02 não vier, replanejar a arte antes de escalar.

## Riscos

- O iPhone não tem Fullscreen API; o ganho vem do PWA e do `dvh`.
- Arte procedural tem teto de qualidade. Plano B: Rive para personagens, decidido depois do 02 com o resultado na mão.
- O lote `V2-JOGOS-2D` (ticket 07, ativação) deve esperar o 02 desta demanda; do contrário os jogos novos nascem na casca antiga.

## Execução no Claude Code

1. `/sabatina` com este documento: confirmar A2 e A3 e fechar as escolhas de arte e de orientação.
2. `/planejar` para gerar os tickets 01 a 06 em `docs/esteira/tickets/v2-palco-jogos/`.
3. `/implementar` um ticket por sessão, na ordem acima. Commit e publicação são do humano.
