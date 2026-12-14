# V2 — Palco dos jogos (tela cheia, toque e vida)

04B aprovado pelo responsável no celular em 06/12/2026. A próxima sessão é [05A — retirada do catálogo](05a-retirada-catalogo.md). Depois, retomar 05 por lotes com DIF-01 a 10 nos jogos ativos.

**Dificuldade progressiva · decisão L3 de 06/12/2026 · DIF-01 a 10 (A/A/A/C/B/A/B/A/A/B).** Esta revisão prevalece sobre regras anteriores de mundos e tempo. Um cenário por título, 15 fases iniciais e dificuldade crescente. Bosque do Crepúsculo nas 15 fases da Trilha, com obstáculos e percursos existentes. Vale da Lua e Reino dos Cristais ficam para expansão. O catálogo exibe apenas conclusão. A seleção e a retomada ficam no jogo.

- Tempo obrigatório em todos os jogos desde a fase 1, inclusive repetições, sem opção de desativar. Usar a mesma regra em todos os motores, com tempo-base calibrado por fase. Iniciar na primeira ação válida. Suspender em pausa, dica, instruções, carregamento ou segundo plano, sem descontar duas vezes pausas sobrepostas. Indicador circular discreto com segundos legíveis, contraste, texto acessível e movimento reduzido.
- Ao zerar, encerrar a tentativa e oferecer nova tentativa ou saída. Sem avanço, bônus ou perda de progresso anterior. Objetivo atingido antes do limite congela o tempo até a confirmação, inclusive em reenvio. Após cada par de expirações consecutivas na mesma fase e pessoa, somar 20% do tempo-base até +60% (2/4/6 expirações). Reinício manual não conta como expiração. Limpar a ajuda após sucesso.
- DIF-07 usa estrelas visuais por fase. Aplicar EST-01 a EST-05 conforme E5-F06 e E5-F04 da especificação de Desenvolvimento.
- DIF-10: desenvolver a contagem compartilhada junto aos lotes visuais do 05. Incluir a Trilha na integração e regressão da mesma entrega. Testar primeira e última fase, limite exato, pausas sobrepostas, 2/4/6/8 expirações, retomada, teclado e confirmação tardia. Homologar tempos e dificuldade por jogo antes de liberar.



**Demanda:** `V2-PALCO` · **Tipo:** evolução de Jogos Digitais · **Governança:** L3 (altera J2D-01, J2D-VIS-02 e estende a ADR-018) · **Estado:** **A1, A2, A3 e os orçamentos (item 6 da ADR-020) APROVADOS** pelo responsável em 2026-12-05; no mesmo dia, a **regra de custo zero** substituiu a arte híbrida por **arte em código, nossa ou de licença gratuita** (PAL-09). Ticket 01 **COMPLETED técnico**, ticket 03 **COMPLETED** (arte em código), ticket 02 **COMPLETED**. Opção A **APROVADA**; ticket corretivo **01B** é o próximo. Ordem atual em [PLANO-UNIFICADO-V2](../../PLANO-UNIFICADO-V2.md).

**Origem:** relato do responsável em 2026-12-05. Os jogos parecem ruins no celular: a raposa não tem vida; no Ligue os pontos e na Trilha das Estrelas o quadro fica azulado ao toque e só depois o personagem se move; esperava-se que o jogo ocupasse a tela inteira, como um jogo de navegador ou de celular.

**Base do diagnóstico:** `develop` `87c7e62` e o Laboratório observado em 2026-12-05. Tudo abaixo foi lido no código ou observado na página, salvo quando marcado como hipótese.

## Diagnóstico (fotografia anterior ao ticket 01)

Os achados D1–D7 descrevem o diagnóstico original, **não** o estado atual do código. O ticket 01 retirou o AppShell, mas manteve faixas brancas e HUD com aparência de aplicativo; a revisão Opção A trata essa diferença de experiência. D8 (worktrees rastreadas) resolvido no ticket 07: cópia removida do Git e `.claude/worktrees/` ignorada.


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
- Arte: **em código, custo zero (regra de negócio, 2026-12-05)**. Cenário e personagem são desenhados por nós em formas vetoriais (Pixi `Graphics`), com a `vida` animando. Só entram elementos **criados pelo projeto** ou de **licença gratuita (CC0)**; nada pago, sem ilustrador contratado, sem contrato de cessão. **Substitui** a arte híbrida aprovada antes no mesmo dia. Imagem gerada por IA fica fora da base; só entraria como detalhe opcional, com registro (PAL-09).
- Aparelho: **PWA instalado na tela inicial** é o alvo. Navegador comum é degradação aceitável.
- **A2, A3 e o item 6 da ADR-020 confirmados em 2026-12-05**, junto com o escopo "Trilha das Estrelas viva" como primeiro entregável.
- Mudança profunda aceita.

## Princípio do produto (2026-12-05)

**PAL-00 · Jogo autônomo.** A biblioteca de jogos deve ser boa o bastante para a criança não precisar de outro lugar para jogar. Cada partida é uma experiência completa e independente do restante do app: ocupa a tela, tem seu ritmo e sua vida própria. **Sair** é o único elo com a plataforma e leva de volta ao catálogo, com categoria e filtros preservados. Nenhuma tela do app interrompe a partida.

## Decisões (L3)

- **A1 · J2D-01 · APROVADA em 2026-12-05.** A partida deixa de ter `AppShell`. Título curto, objetivo, **Como jogar**, **Dica**, **Sair**, pausa e reinício continuam, como HUD sobre o palco.
- **A2 · J2D-VIS-02 · APROVADA em 2026-12-05.** "Começar em repouso" passa a "**idle vivo**": personagens e cenário têm animação ociosa desde a abertura. A criança continua sendo a única fonte de progresso (sem relógio). Com movimento reduzido, pose estática e marcas estáticas.
- **A3 · ADR-018 (estendida pela ADR-020) · APROVADA em 2026-12-05.** Novo pedaço comum `palco`, sob demanda. Jogos de tabuleiro em DOM usam só a moldura CSS, sem PixiJS. Folga de 2 kB nas telas comuns mantida.

## Requisitos

- **PAL-01 · Layout.** A rota `.../jogos/[jogoId]/fases/[fase]/jogar` ganha layout próprio, sem `AppShell`: `position: fixed; inset: 0`, altura `100dvh`, `overflow: hidden`, safe-area, fundo temático.
- **PAL-02 · HUD (revisada pela Opção A).** Controles de Sair, título/progresso, Dica, Como jogar e, quando disponíveis, Pausa/Reiniciar **sobrepostos à cena e integrados ao tema do jogo**, sem faixas brancas permanentes. Alvos de pelo menos 44 px e respeito às safe areas; não cobrir elementos jogáveis. Contrato comum, **identidade visual própria por jogo** (PAL-IM).
- **PAL-03 · Toque.** Na partida: `touch-action: none`, `user-select: none`, `-webkit-touch-callout: none`, `-webkit-tap-highlight-color: transparent`, `overscroll-behavior: none`. Entrada por `pointerdown` em todos os jogos. Contorno de foco só para teclado. Menu de contexto bloqueado na cena.
- **PAL-04 · Tela cheia.** `viewport-fit=cover`, `theme-color` e manifest `standalone`. Fullscreen API no Android por gesto, quando existir. Retrato como principal, paisagem com reflow, sem travar orientação.
- **PAL-05 · Palco Pixi.** Uma `Application` por partida; mundo virtual escalado para cobrir a viewport, com cenário que se estende nas sobras (sem barras pretas); `ResizeObserver` e `orientationchange`; DPR até 2; pausa em `visibilitychange` e `pagehide`; destruição ao sair.
- **PAL-06 · Vida.** Biblioteca procedural `vida`: ociosa (respirar, piscar, balançar cauda e orelhas), easing, antecipação, squash e stretch, sombra, poeira de passos, partículas de coleta, parallax lento, brilho das estrelas. Rig da raposa: corpo, cabeça, orelhas, cauda em 2 a 3 segmentos, quatro pernas com ciclo de marcha e olhos com piscar.
- **PAL-07 · Jogos DOM.** Mesmo contrato de HUD, estados e acessibilidade, mas **cenário/controles temáticos individuais por jogo**; peças com retorno CSS (`transform` e `opacity`), sem PixiJS obrigatório.
- **PAL-08 · Regressão e peso.** `check:peso-2d`, `e2e:partida-2d`, `check:e5` e `smoke:e5` sem regressão. Progresso, saldo e histórico idênticos (J2D-VIS-ACE-03).

- **PAL-09 · Arte e licença (custo zero).**
  - *Regra:* a arte não gera custo. Só valem (a) obra criada pelo projeto, em código, e (b) elemento de licença gratuita que permita uso no projeto, de preferência CC0. Proibido: ilustrador pago, banco de imagens pago, assinatura de ferramenta só para produzir arte.
  - *Cenário:* camadas vetoriais em Pixi (céu em degradê, estrelas, lua, montanhas, pinheiros, cristais, cogumelos) com paralaxe leve, em retrato; a variante de paisagem recompõe as camadas. Sem texto, pessoa real, marca, personagem de terceiros nem estilo de artista nomeado. Revisão humana de adequação infantil.
  - *Personagem:* a raposa é um rig articulado em código (corpo, cabeça, orelhas, olhos, boca, cauda em 3 segmentos, quatro patas), com pivôs declarados e pose neutra; animada pela `vida`. O acabamento (contorno leve, sombreado suave, brilho de lua e de cogumelo) vem de formas e degradês, não de bitmap.
  - *Vida sem camadas de arte:* névoa, vaga-lumes, cintilar, sombra e leve movimento de câmera.
  - *Registro:* `CREDITOS.md` (seção "Imagens dos jogos") lista cada elemento com origem ("autoria própria, em código" ou fonte e licença CC0 conferida na data), sem arquivo de imagem para guardar fora do pacote.
  - *Opcional, não bloqueante:* imagem gerada por IA como detalhe, só se a ferramenta for gratuita ao responsável, com ferramenta, data, pedido e termos registrados. A proteção autoral de imagem de IA é incerta e varia por país (isto não é parecer jurídico); não é base de nenhuma entrega.
  - *Reavaliar* se o projeto sair do uso familiar privado.
- **PAL-10 · Orçamento e estabilidade** (aprovado como ponto de partida; metas e tetos medidos e ajustados no ticket 04; subir um teto só com aprovação do responsável):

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
- **PAL-12 · Cache.** Service worker com cache das cenas e do pedaço do palco depois da primeira abertura (o custo da arte é pago uma vez), com versão e limpeza ao publicar. Entregue no ticket 04, onde a arte existe.

## Aceite

- **PAL-ACE-01** Em 320 × 568, 390 × 844, 412 × 915, 768 × 1024, 1280 × 800 e paisagem 844 × 390, cena e HUD ocupam toda a altura dinâmica, sem rolagem da página e sem cabeçalho do app.
- **PAL-ACE-02** Nenhum realce azul ao toque (conferir por depuração remota no Android). Do `pointerdown` ao primeiro quadro com destino, no máximo um quadro, medido pelo e2e.
- **PAL-ACE-03** PWA instalado no Android e no iPhone: sem barra do navegador, safe-area respeitada, **Sair** leva ao catálogo.
- **PAL-ACE-04** Com a fase aberta e sem tocar, pelo menos três elementos se movem (raposa, estrelas, cenário). O responsável compara com o Laboratório no aparelho.
- **PAL-ACE-05** Movimento reduzido: sem interpolação, estados legíveis.
- **PAL-ACE-06** Na Trilha, fase 13, em Android simples da homologação, cumprir os tetos de quadros de PAL-10 (média ≥ 55 fps, p95 ≤ 25 ms), com os números registrados. O teste técnico do Marco 1 foi aprovado sem medição; aqui ela é obrigatória.
- **PAL-ACE-07** Progresso, saldo e histórico idênticos antes e depois.
- **PAL-ACE-08** Peso e tempo medidos contra os tetos de PAL-10 (cache frio e quente), no build, por script. **Decisão do responsável (2026-12-06, ticket 04):** o peso é asserção do script; o tempo até o controle vale **só pela medição no aparelho** (portão humano do 04 e regressão do 07). O script continua medindo e comparando o tempo com o teto, sem reprovar, porque a emulação sem GPU (WebGL por software, CPU 4×) já passava do teto antes do ticket 04 (3,9 s a frio).
- **PAL-ACE-09** Todo elemento de arte do pacote tem linha em `CREDITOS.md` com origem (autoria própria em código, ou fonte e licença gratuita conferida na data); nenhum elemento pago ou de licença não conferida.
- **PAL-ACE-10** Em celular em pé, a área jogável da Trilha ocupa pelo menos 60% da altura útil (PAL-11).

## Tickets (um por sessão)

| # | Entrega | Depende de | Gate |
|---|---|---|---|
| 01 | Palco-casca: tela cheia, toque, sem AppShell — **COMPLETED técnico** | nada | PAL-ACE-01 a 03 (visual da Opção A segue em 01B) |
| **01B** | **Correção da imersão Opção A (PENDING)**: cenário sob HUD, identidade temática, Sair/Dica e estados sem UI da plataforma | 01 **COMPLETED** + 02 **COMPLETED** | PAL-IM-ACE-01 a 05; portão humano no 04 |
| 02 | Campo retrato + palco Pixi da Trilha — **COMPLETED** | 01 COMPLETED | **Concluir QG-2 existente**, régua nos dois formatos e PAL-ACE-01, 02, 10 |
| 03 | Arte vetorial/rig da raposa em código — **COMPLETED**; acabamento humano só no 04 | concluído | PAL-ACE-09, pesos e licença já verificados tecnicamente |
| 04 | Trilha viva e **portão humano de imersão** (PAL-IM-ACE-09) | 01B, 02 e 03 concluídos | PAL-ACE-04 a 06 e 08, PAL-IM-ACE-01 a 09 e **aceite do responsável no aparelho** |
| [05A](05a-retirada-catalogo.md) | Retirar oito jogos da vitrine antes do novo layout | Decisão CAT-01 A | Carga repetível e histórico preservado |
| 05 | Jogos DOM ativos com identidade por jogo; absorve 2D 01a | 04B homologado e 05A concluído para retomar | PAL-ACE-01, 02, 05 e J2D-VIS-ACE-01 a 03 por motor |
| 06 | Barquinho no palco. **Adiado** até o aceite próprio dele. | aceite do Barquinho | n/a |
| 07 | Higiene D8 e **regressão técnica** do palco em aparelhos; NÃO repetir QG-3 integral | 05 | PAL-ACE-01 a 07, PAL-IM-ACE por amostra; QG-3 integral só no V2-EXPERIENCIA 07 |

**O que mudou na revisão de ordem (2026-12-05):**
- O antigo ticket 05 deste pacote (jogos novos no palco) **foi removido**: duplicava os tickets 03 a 06 de `V2-JOGOS-2D`, que continuam donos desses jogos e passam a depender do ticket 04 daqui.
- O ticket 01a de `V2-JOGOS-2D` (perfil 2D Animado nos jogos existentes) **foi absorvido pelo ticket 05**: fazê-lo antes refaria depois a mesma moldura.
- O antigo ticket 02 foi dividido em 02, 03 e 04: o campo em pé e o palco são técnicos e testáveis sem imagens; a arte é o item de maior prazo e roda em paralelo; só o 04 junta tudo e tem o portão.
- O cache (PAL-12) saiu do 01 para o 04: antes disso não há arte para guardar.
- O Barquinho está desativado; migrá-lo agora seria trabalho sem uso.

**Ordem de execução, incluindo as demandas vizinhas:**

1. **Feito**: 01, 02 e 03 concluídos; não refazê-los.
2. **AGORA — 01B**: aplicar HUD temático/cena sem faixas **depois de 02 validado**, evitando duas sessões alterarem o palco ao mesmo tempo.
3. **04 — portão PAL-IM-ACE-09:** Trilha viva no celular com aceite explícito e medições de desempenho.
4. **05**: motores DOM por lotes de 2–3, após o portão, seguido do **07** (regressão técnica, não QG-3 global).
5. Depois disso, V2-JOGOS-2D 03–07; **fechamento integral exclusivo V2-EXPERIENCIA 07**. Ver [PLANO-UNIFICADO-V2](../../PLANO-UNIFICADO-V2.md).
5. `V2-JOGOS-2D` 03, 04, 05 e 06 (quatro jogos novos, já no palco), depois o 07 (homologa e ativa os cinco).
6. `V2-EXPERIENCIA` 07 (fecha o Marco 1).

Se o portão do 04 não passar, replanejar a arte antes de seguir; os tickets 05 e seguintes esperam.

## Riscos

- O iPhone não tem Fullscreen API; o ganho vem do PWA e do `dvh`.
- Arte em código: o risco é o acabamento parecer inferior ao Laboratório pintado. Mitigação: formas com sombreado e brilho, paralaxe, partículas e a animação da `vida`; o portão do 04 mede o sentimento no aparelho. Se não passar, o plano B também respeita o custo zero: refinar o rig e o cenário em código ou usar elementos CC0; contratar ilustrador só com decisão e orçamento do responsável.
- Orçamento de PAL-10 é mais estrito que a estimativa do Laboratório (0,65 a 2,4 MB); se a arte não couber, subir o teto só com aprovação do responsável.
- Os jogos novos de `V2-JOGOS-2D` (tickets 03 a 06) e a ativação (07) esperam o ticket 04 desta demanda; do contrário nascem na casca antiga.
- A arte (ticket 03) é feita pela esteira em código; não depende de terceiros. O responsável revisa a adequação infantil e o sentimento no aparelho (portão do 04).

## Execução no Claude Code

Com a Opção A aprovada, **iniciar apenas após a revisão documental ser integrada**, pelo ticket **01B** (o 01 já está concluído tecnicamente). Os tickets 02 (campo) e 03 (arte) podem avançar separadamente conforme dependências; 04 consolida e exige aceite humano no aparelho. Um ticket por sessão. Commit e publicação conforme governança.

## Revisão de Produto — Opção A: imersão por jogo (2026-12-05)

**Decisão L3: APROVADA explicitamente pelo responsável do Produto.** Cada jogo deve parecer uma experiência **autônoma**, com **mundo visual próprio** e controles de jogo **integrados ao cenário**. Esta revisão complementa PAL-00 e substitui a leitura de PAL-02 como "faixas superiores/inferiores obrigatórias". O aceite técnico do ticket 01 **não equivale** ao aceite da imersão visual. **Estado: especificação/revisão aprovada, implementação desta revisão NÃO INICIADA;** a etapa seguinte é homologar a correção em protótipo executável antes de replicar.

### Objetivo verificável: "não parece um aplicativo com jogo encaixado"

A cena cobre a viewport, inclusive **atrás de Sair, Dica, fase, ajuda e outros controles**. A jogabilidade permanece na área segura e visível, mas nenhuma barra opaca de navegador/plataforma, moldura branca ou cartão centralizado divide a tela em "aplicativo acima, jogo abaixo". **Cenário de borda a borda não significa esticar ou cortar o tabuleiro:** cenário cobre a área; o campo lógico mantém proporção e elementos interativos inteiros, centralizados e adaptados ao retrato/paisagem.

### Requisitos adicionais da revisão (PAL-IM)

- **PAL-IM-01 — Identidade por jogo.** Cada jogo possui paleta, cenário, elementos de apoio, microanimações e linguagem temática coerentes com sua mecânica. O sistema compartilha o **comportamento** de acessibilidade, saída, dica, pausa, reinício, progresso e estados, mas **não** uma casca visual universal. Não recriar motores nem impor Pixi a tabuleiros DOM.
- **PAL-IM-02 — HUD dentro do mundo.** Sair (visível e identificável), Dica, Como jogar, progresso/fase e controles pertinentes são elementos **sobrepostos à cena**; usar composição de HUD responsiva e superfícies temáticas discretas quando necessário ao contraste. **Eliminar as faixas brancas permanentes** de `palco.module.css`; as ações não devem reduzir o tabuleiro a uma área entre barras. HUD não pode cobrir alvo, personagem, texto fundamental ou gesto essencial.
- **PAL-IM-03 — Dicas diegéticas.** A dica aparece como componente do próprio mundo (p. ex. balão, carta, placa, personagem), sem a aparência padrão de `Modal`/formulário da plataforma. Mantém texto acessível, botão Fechar/dispensar, foco controlado, teclado, leitor de tela, modo movimento reduzido e conteúdo correto. Em modo restrito/erro a interação não se perde.
- **PAL-IM-04 — Sair integrado e seguro.** Controle acessível visível desde a abertura, com nome acessível "Sair do jogo", alvo mínimo **44 × 44 CSS px**, respeito às safe areas e navegação de volta ao catálogo com categoria e filtros. Saída não informa progresso salvo enquanto o servidor não confirmou; não bloqueia saída indevidamente em falha, mas explica estado pendente se houver.
- **PAL-IM-05 — Continuidade da experiência.** Carregamento, instruções, dicas, pausa/reinício quando existirem, confirmação, falhas recuperáveis e comemoração de fase/trilha usam a mesma linguagem visual do jogo; **não** retornam ao cabeçalho/rodapé do aplicativo ou a formulários genéricos entre fases. A identidade persiste da entrada até o retorno.
- **PAL-IM-06 — Resposta viva e legível.** O mundo fornece feedback imediato e inteligível ao toque, acerto/erro, dicas e conclusão; animação ociosa não resolve objetivos sozinha nem impõe tempo/pressão. `prefers-reduced-motion` elimina movimento não essencial mantendo estados claros. Não esconder foco do teclado/leitor de tela.
- **PAL-IM-07 — Responsividade real.** Retrato é prioritário, paisagem deve ser utilizável. Respeitar `100dvh`, safe areas, zoom e diferenças entre navegador/PWA; nunca prometer ocultar barra do sistema por Fullscreen API (especialmente iPhone). Uma cena pode ter áreas decorativas extras para preencher viewport, **sem diminuir a área jogável para acomodar controles**.
- **PAL-IM-08 — Arquitetura mínima.** Contratos `iniciarJogo`/`concluirJogo`, idempotência, regras dos motores, progresso, estrelas e autorização permanecem iguais. Reutilizar o contrato de HUD com variação de tema por jogo; não duplicar lógica de navegação, autenticação ou salvamento. Arte apenas autoria própria em código ou licença gratuita conferida, conforme PAL-09; sem cópia de jogos ou imagens do Poki.
- **PAL-IM-09 — Trilha como portão.** Construir e homologar a **Trilha das Estrelas** no aparelho real (Android/PWA; iPhone quando disponível) antes da propagação por motor. A aprovação é **visual + interativa + técnica**, com comparação antes/depois do mesmo jogo, não apenas e2e ou screenshot.
- **PAL-IM-10 — Experiência de erro/retomada.** Sem conexão, sem permissão, carregamento lento, falha ao salvar e tentativa repetida devem preservar clareza sem afirmar sucesso falso; botões de recuperação devem manter a aparência temática e acessibilidade.

### Contrato visual comum versus arte por jogo

**Comum (uma implementação):** safe area, viewport, responsividade, camadas, posicionamento sem colisões, navegação e filtros de retorno, APIs de dica/pausa/estado, teclado/toque, regras de contraste, feedback de carregamento/erro, teste de peso e movimento reduzido.

**Variável por jogo:** cena, paleta, cenário/objetos, personagem quando aplicável, animações, aparência dos controles, efeitos e linguagem das dicas/comemorações. Tema não pode mudar a semântica das ações; um controle reconhecível não precisa parecer botão Mantine.

### Homologação obrigatória (PAL-IM-ACE)

| ID | Critério de aceite observável | Evidência exigida |
|---|---|---|
| PAL-IM-ACE-01 | Em 320×568, 390×844, 412×915, 768×1024, 1280×800 e 844×390, a cena cobre a viewport **atrás** do HUD; sem barras brancas, `AppShell`, moldura de formulário ou scroll da página | Capturas e verificação por viewport automatizada; inspecionar Android/iPhone reais |
| PAL-IM-ACE-02 | Sair, Dica e progresso parecem parte do **mundo da Trilha**; controles mantêm identidade própria nos outros jogos, não um template universal | Capturas comparativas e aceite humano explícito |
| PAL-IM-ACE-03 | Sem colisão ou oclusão entre HUD e peças, personagem, dicas, objetivo ou áreas tocáveis; alvo mínimo 44×44 e safe areas respeitadas em retrato/paisagem | Inspeção visual + e2e de interação nos tamanhos extremos |
| PAL-IM-ACE-04 | Dica e Como jogar surgem em painel/balão temático; funcionam com toque, teclado, foco e leitor de tela e fecham sem perder a partida | Teste manual de acessibilidade, navegação e recuperação |
| PAL-IM-ACE-05 | A partir da miniatura: jogo → dica → jogar → concluir → comemorar → continuar/repetir → sair; a interface do aplicativo **não reaparece durante o percurso** | Teste humano ponta a ponta com gravação/capturas em aparelho |
| PAL-IM-ACE-06 | Sair volta ao catálogo preservando filtros e não corrompe progresso; salvar e confirmar seguem no servidor; revogação, offline e retries não geram conquistas falsas | E2E + API/smokes de regressão |
| PAL-IM-ACE-07 | Tema ocioso vivo e feedback imediato; movimento reduzido e teclado preservados; sem toque azul, scroll acidental nem bloqueio de controles | Testes de toque, preferência reduzida, teclado e aparelho real |
| PAL-IM-ACE-08 | Respeita PAL-10 (peso/FPS/memória/latência) sem dependência Pixi para DOM; cena em aparelho simples não sacrifica jogabilidade | Saída medida de `check:peso-2d`, `e2e:partida-2d`, `check:e5`, `smoke:e5`, medições de FPS |
| PAL-IM-ACE-09 | O responsável experimenta a Trilha em PWA instalada e declara separadamente: **"parece um jogo próprio"**, **"os controles fazem parte do jogo"**, **"é confortável jogar"** (APROVADO ou REPROVADO, com achados) | Registro explícito de homologação humana; não inferir aceite a partir de CI |

**Critério de bloqueio:** CI verde, conformidade de `100dvh` ou ausência de `AppShell` **não bastam** para aprovar PAL-IM-ACE-09. Se a sensação ainda for "tela de aplicativo com jogo encaixado", reprovar e corrigir a Trilha antes de levar o padrão aos demais jogos.

### Adendo à ordem de trabalho (não duplicar o ticket 01)

- **01B — Imersão visual da casca (PENDING, [ticket](01b-imersao-visual.md)):** manter o ticket 01 **COMPLETED tecnicamente**; o 02 já está **COMPLETED**. Remover barras e HUD genérico, criar overlay temático e dica integrada para Trilha + um DOM. Sem reimplementar fullscreen, sessão ou motor; gate PAL-IM-ACE-01 a 05.
- **02 e 03** podem preparar adaptação do campo e arte da Trilha em paralelo ao 01B, mas a integração do HUD precisa estar harmonizada antes do 04.
- **04 (PORTÃO HUMANO)** absorve PAL-IM-ACE-01 a 09 para a Trilha viva, em aparelho real. Nenhuma propagação a outros motores antes do aceite explícito.
- **05** adapta cada motor DOM em lotes com **identidade temática própria** e regressão de PAL-IM-ACE; reutilizar o comportamento comum, não a mesma pintura de fundo.
- **07** faz a homologação transversal e limpa artefatos obsoletos de `.claude/worktrees` conforme D8.

**Fora do escopo:** aumentar número de jogos/fases, trocar tabela de estrelas, redesenhar autorização, introduzir sons obrigatórios, anúncios, ranking, microserviços ou dependência paga. Não alterar `apps/` nem iniciar a execução desta revisão até a documentação ser aceita para implementação.

### Instruções durante a partida

Em todos os jogos, concentrar instruções de mecânica, regras e orientações da fase em **Dica** ou **Como jogar**, abertos sob demanda. A tela de partida pode exibir título curto, fase, progressos, controles, conteúdo necessário ao desafio (como números, perguntas ou pedidos) e feedback imediato. O HUD e o tabuleiro não exibem tutoriais, regras ou instruções persistentes, inclusive em primeiro acesso. Aplicar a regra a jogos existentes e futuros.
