# V2 — Palco dos jogos (tela cheia, toque e vida)

**Demanda:** `V2-PALCO` · **Tipo:** evolução de Jogos Digitais · **Governança:** L3 (altera J2D-01, J2D-VIS-02 e estende a ADR-018) · **Estado:** **A1 APROVADA** pelo responsável em 2026-12-05 (ADR-020). A2 e A3 estão propostas dentro do mandato "faça da melhor forma possível" e serão confirmadas no `/sabatina`, antes do ticket 02. O ticket 01 depende só de A1.

**Origem:** relato do responsável em 2026-12-05. Os jogos parecem ruins no celular: a raposa não tem vida; no Ligue os pontos e na Trilha das Estrelas o quadro fica azulado ao toque e só depois o personagem se move; esperava-se que o jogo ocupasse a tela inteira, como um jogo de navegador ou de celular.

**Base do diagnóstico:** `develop` `87c7e62` e o Laboratório observado em 2026-12-05. Tudo abaixo foi lido no código ou observado na página, salvo quando marcado como hipótese.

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
| D9 | **Laboratório observado no Chrome em 2026-12-05:** o cenário é **uma ilustração pintada em um WebP de 134 kB** sobre dois `<canvas>` de 880 × 470; a raposa e as estrelas são desenhadas por cima; não usa PixiJS; também é uma caixa dentro da página (750 × 401 px no desktop) com o realce de toque padrão. A distância de qualidade vem da **arte**, não do layout. As imagens foram geradas por IA, com origem não rastreada. **Não confirmado:** comportamento no aparelho. | Laboratório (página privada) |

## Decisões do responsável (2026-12-05)

- Alcance: **todos os jogos** passam a usar o palco.
- Arte: **híbrida, aprovada em 2026-12-05**, desde que atenda às necessidades do sistema (orçamento, licença, retrato). Cenário ilustrado em WebP; personagem articulado e efeitos animados em código. **Substitui** a escolha anterior de arte só vetorial, que não alcança o acabamento do Laboratório (D9).
- Origem das imagens: o responsável está aberto a recomendações; o protótipo foi feito por IA. Ver PAL-09.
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

- **PAL-09 · Arte e licença.**
  - *Cenário:* WebP, composto em retrato 9:16 (mestre de 1080 × 1920) com variante de paisagem por corte ou recomposição. Sem texto na imagem, sem pessoa real, marca, personagem de terceiros nem estilo de artista nomeado no pedido. Revisão humana de adequação infantil.
  - *Personagem:* partes separadas com transparência (cabeça, corpo, orelhas, cauda em 2 a 3 segmentos, pernas) ou spritesheet, animadas pelo rig da `vida`; consistência conferida contra uma ficha do personagem.
  - *Vida sem cenário em camadas:* névoa, vaga-lumes, cintilar das estrelas, sombra e leve movimento de câmera, para não depender de arte separada em planos.
  - *Origem:* ferramenta cujos termos permitam uso comercial; registrar em `CREDITOS.md` (seção "Imagens dos jogos") ferramenta, data, pedido usado e termos conferidos, e guardar os originais fora do pacote. A proteção autoral de imagem gerada por IA é incerta e varia por país (isto não é parecer jurídico): preferir ativos CC0 para elementos genéricos (partículas, ícones) e reservar a IA para cenário e personagem. Se o projeto sair do uso familiar privado, reavaliar e, se preciso, substituir por ilustrador.
- **PAL-10 · Orçamento e estabilidade** (proposto; teto e meta medidos no ticket 02):

  | Medida | Meta | Teto |
  |---|---|---|
  | Telas comuns (catálogo e demais) | sem aumento | +2 kB gzip (ADR-018, mantido) |
  | Primeira abertura de um jogo 2D, transferido, cache frio | 500 kB | 800 kB |
  | Cena (WebP retrato) | 150 a 200 kB | 250 kB |
  | Personagem (partes ou spritesheet) | 60 kB | 80 kB |
  | Tempo até o controle, Android simples, 10 Mbps, cache frio | 2 s | 3 s |
  | Tempo até o controle, cache quente | 0,7 s | 1 s |
  | Quadros | média ≥ 60 fps | média ≥ 55 fps; p95 do quadro ≤ 25 ms; nenhum quadro acima de 100 ms em 60 s |
  | Memória de texturas por jogo | 32 MB | 48 MB |

  O PixiJS sob demanda (cerca de 112 kB gzip) conta dentro da primeira abertura. **Governador de qualidade:** se o p95 do quadro passar de 33 ms por 3 s, rebaixar a resolução (2 → 1,5 → 1) e desligar partículas, sem mudar a regra do jogo.
- **PAL-11 · Campo no celular em pé** (hipótese a validar no ticket 02). A Trilha usa campo 4:3; num celular em pé ele ocuparia cerca de um terço da altura. Proposta: no retrato usar o campo **transposto** (x e y trocados, formato 3:4), que preserva distâncias e, portanto, a solução de cada fase; a régua valida os dois formatos. Plano B: campo 4:3 centralizado, com o cenário preenchendo o resto da tela.
- **PAL-12 · Cache.** Service worker com cache das cenas e do pedaço do palco depois da primeira abertura (o custo da arte é pago uma vez), com versão e limpeza ao publicar. Definido no ticket 01 e exercitado no 02.

## Aceite

- **PAL-ACE-01** Em 320 × 568, 390 × 844, 412 × 915, 768 × 1024, 1280 × 800 e paisagem 844 × 390, cena e HUD ocupam toda a altura dinâmica, sem rolagem da página e sem cabeçalho do app.
- **PAL-ACE-02** Nenhum realce azul ao toque (conferir por depuração remota no Android). Do `pointerdown` ao primeiro quadro com destino, no máximo um quadro, medido pelo e2e.
- **PAL-ACE-03** PWA instalado no Android e no iPhone: sem barra do navegador, safe-area respeitada, **Sair** leva ao catálogo.
- **PAL-ACE-04** Com a fase aberta e sem tocar, pelo menos três elementos se movem (raposa, estrelas, cenário). O responsável compara com o Laboratório no aparelho.
- **PAL-ACE-05** Movimento reduzido: sem interpolação, estados legíveis.
- **PAL-ACE-06** Na Trilha, fase 13, em Android simples da homologação, cumprir os tetos de quadros de PAL-10 (média ≥ 55 fps, p95 ≤ 25 ms), com os números registrados. O teste técnico do Marco 1 foi aprovado sem medição; aqui ela é obrigatória.
- **PAL-ACE-07** Progresso, saldo e histórico idênticos antes e depois.
- **PAL-ACE-08** Peso e tempo medidos contra os tetos de PAL-10 (cache frio e quente), no build, por script.
- **PAL-ACE-09** Toda imagem do pacote tem linha em `CREDITOS.md` com ferramenta, data, pedido e termos conferidos.
- **PAL-ACE-10** Em celular em pé, a área jogável da Trilha ocupa pelo menos 60% da altura útil (PAL-11).

## Tickets (um por sessão)

| # | Entrega | Gate |
|---|---|---|
| 01 | Palco-casca: layout, HUD, toque, tela cheia, PWA e cache (PAL-12). Prova no Ligue os pontos e na Trilha. | PAL-ACE-01 a 03 |
| 02 | Palco Pixi, biblioteca `vida`, arte da cena e da raposa (PAL-09) e campo em pé (PAL-11) na Trilha das Estrelas. | PAL-ACE-04 a 06, 08 a 10 e **aprovação do sentimento pelo responsável no aparelho** |
| 03 | Barquinho e os demais jogos PixiJS no palco, com resize. | PAL-ACE-01, 06 |
| 04 | Jogos DOM por motor (memória, sudoku, ordenação, cores, contagem, classificar, diferenças, traçado, labirinto, robô, escolha, sequência). | PAL-ACE-01, 02, 05 |
| 05 | Jardim dos Cristais, Cobrinha, Orquestra e Feira já nascem no palco (ajusta os tickets 03 a 06 de `V2-JOGOS-2D`). | J2D-ACE e PAL-ACE |
| 06 | Higiene (D8), homologação em aparelho e registro. | PAL-ACE-07 |

**Ordem:** 01 → 02 → (aprovação do responsável) → 03 → 04 → 05 → 06. Se a aprovação do 02 não vier, replanejar a arte antes de escalar.

## Riscos

- O iPhone não tem Fullscreen API; o ganho vem do PWA e do `dvh`.
- Arte gerada por IA: consistência do personagem entre poses e licença incerta (PAL-09). Plano B: ilustrador ou Rive para o personagem, decidido depois do 02 com o resultado na mão.
- Orçamento de PAL-10 é mais estrito que a estimativa do Laboratório (0,65 a 2,4 MB); se a arte não couber, subir o teto só com aprovação do responsável.
- O lote `V2-JOGOS-2D` (ticket 07, ativação) deve esperar o 02 desta demanda; do contrário os jogos novos nascem na casca antiga.

## Execução no Claude Code

1. `/sabatina` com este documento: confirmar A2 e A3 e fechar as escolhas de arte e de orientação.
2. `/planejar` para gerar os tickets 01 a 06 em `docs/esteira/tickets/v2-palco-jogos/`.
3. `/implementar` um ticket por sessão, na ordem acima. Commit e publicação são do humano.
