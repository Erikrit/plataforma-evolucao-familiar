# V2 — Jogos 2D animados

> **06/12/2026 · [Revisão vigente](../../esteira/tickets/v2-palco-jogos/04b-fidelidade-visual.md)** — Executar somente V2-PALCO 04B (04b-fidelidade-visual). 04 reprovado visualmente no celular. Aguardar aceite humano da implementação 04B antes de 05 e V2-JOGOS-2D 03–06. Prevalece sobre trechos anteriores sobre ordem, arte, catálogo e orçamento.

**Referência aprovada de produto** — Laboratório de Jogos, versão 7, cenário **2D Animado**. Revisão do protótipo `b13e277bbebe92a093654a4faaa623cd1012c3be`. Os casos de referência abaixo fixam a jogabilidade observada nessa versão. As demais fases são conteúdo a produzir sob as mesmas regras e a homologar no catálogo.

**Recorte da V2** — Trilha das Estrelas, Jardim dos Cristais, Cobrinha · Nó de Saída, Orquestra do Bosque e Feira do Quintal. Feira do Quintal ocupa a vaga de Histórias em Três Cenas no Laboratório. O pacote adiciona cinco jogos ao catálogo da Plataforma e preserva os jogos e o progresso já existentes. Ver [Módulo 03 §13, §15 e §16](ESPECIFICACAO.md) e [Guia de Experiência](../../ux-ui/GUIA-DE-EXPERIENCIA.md). Execução em [V2-JOGOS-2D](../../esteira/tickets/v2-jogos-2d/spec.md).

**Observação de tela** — cena, contadores e controles de cada jogo no 2D Animado, mais as divergências de texto e de faixa entre o Laboratório e este documento: [referência de tela](../../esteira/tickets/v2-jogos-2d/referencia-laboratorio-2d-animado.md). É consulta; este documento prevalece.

## Regras comuns

**J2D-01 · Catálogo e entrada.** Usar o catálogo e a navegação de Desenvolvimento da pessoa. Aplicar Família Viva e JOG-V2-01 a 08. Ícone original com cor própria e nome acessível, quatro por linha a partir de 320 px e cartão **Continuar** conforme o catálogo. Manter categoria, filtros e contagens. A partida tem título, instrução curta, objetivo visível, **Como jogar**, **Dica**, saída e reinício local. **Desde 2026-12-05 (V2-PALCO, ADR-020) a partida é um palco em tela cheia, sem o cabeçalho nem o menu do app:** esses elementos viram HUD sobre o jogo, e **Sair** é o único elo com a plataforma e volta ao catálogo com categoria e filtros. O jogo é autônomo: a criança não precisa de outro lugar para jogar. Ver [V2-PALCO](../../esteira/tickets/v2-palco-jogos/spec.md). O seletor de jogo, qualidade, dispositivo, rede e complexidade do Laboratório pertence ao simulador.

| Jogo | Categoria | Ícone |
|---|---|---|
| Trilha das Estrelas | Coordenação (`coordenacao`) | Raposa e estrela |
| Jardim dos Cristais | Raciocínio lógico (`raciocinio`) | Cristal e folha |
| Cobrinha · Nó de Saída | Raciocínio lógico (`raciocinio`) | Cobra articulada e seta |
| Orquestra do Bosque | Memória e atenção (`memoria_atencao`) | Sapo e tambor |
| Feira do Quintal | Números (`numeros`) | Cesta e maçã |

**J2D-02 · Progressão.** Aplicar DEV-CAT-P03/P04. Cada jogo tem três trilhas com cinco fases cada, em ordem de 1 a 15. Abrir a primeira fase pendente e usar a mesma regra de liberação do catálogo para início, avanço e revisita. Depois de concluir as 15 fases, qualquer fase fica disponível para repetir. As trilhas organizam a dificuldade. A idade da pessoa não bloqueia jogos, inclusive quando o nascimento está ausente (M01 §16, FF-NASC-ACE-03). Os cinco casos do Laboratório entram como conteúdo rastreável de homologação. As referências de Exploração/Cultivo/Desafio abaixo são conteúdo de fase e não opções na tela de partida.

**J2D-03 · Tentativa e confirmação.** Reiniciar limpa somente a tentativa local e devolve a configuração inicial da fase. Sair no meio, recarregar ou trocar de pessoa encerra a tentativa local. Ao voltar, iniciar novamente a fase aplicável e manter tudo que o servidor confirmou. O objetivo alcançado aciona uma única conclusão pela partida compartilhada. Exibir salvamento até confirmação do servidor, reaproveitar a mesma chave em reenvio por erro de rede e orientar a reabrir quando houver conflito de versão. A celebração da V2 aparece após a confirmação. Repetição mantém a primeira data, evita duplicar a descoberta e atualiza o melhor resultado visual por fase conforme EST-01 a EST-05 de E5-F04. O saldo resgatável segue DEV-F03 a DEV-F06. O Histórico pode mostrar a fase confirmada pelos caminhos existentes do Módulo 04.

**J2D-04 · Controle e leitura.** Toque e teclado têm o mesmo resultado. Usar foco visível, rótulos acessíveis e símbolos ou formas além da cor. Mostrar progresso e feedback curto junto da ação, sem modal para tentativa normal de jogo. Dica calculada no estado atual em dois níveis, com orientação primeiro e indicação de próxima ação depois. Dica, observação, nova tentativa e ajuda de adulto têm o mesmo efeito no progresso. Com movimento reduzido, substituir transições e partículas por mudança estática de estado e preservar o tempo de leitura das sequências. Pausar ou cancelar animações fora da partida, ao ocultar a aba e ao desmontar a tela, conforme o tipo de atividade. Se a cena 2D falhar ao carregar, mostrar mensagem curta, opção de tentar carregar novamente e saída disponível. Celebrar com as regras do componente compartilhado da V2.

**J2D-05 · Arte.** Aplicar o perfil visual comum abaixo e as descrições de cada jogo. O layout original do Laboratório fixa a referência da Cobrinha e a leitura das rotas.

## Perfil visual e de animação 2D

Em 2026-12-05, o responsável pelo Produto estendeu o perfil **2D Animado** do Laboratório v7 às partidas dos jogos já existentes. O padrão vale para os jogos ativos da Plataforma, os cinco novos e o **Barquinho no Rio** quando sua revisão for retomada. A experiência de catálogo e celebração segue Família Viva e JOG-V2-01 a 08.

- **J2D-VIS-01 · Cena.** Usar fundo temático próprio de cada jogo, com camadas de cenário, área jogável e controles que se leem à primeira vista. Em grades e jogos de cartas, a arte fica no fundo e na moldura, com espaço visual para as peças. Em jogos com deslocamento, o personagem ou veículo, a rota e o objetivo têm silhuetas distintas. Usar cor acompanhada por forma, símbolo ou texto. Servir ilustrações e efeitos próprios ou licenciados localmente e registrar seus créditos.
**Aplicação de J2D-VIS-01 às integrações do PILOTO-01 (13–18) — decisão do Presidente em 18/12/2026, refinamento L2 pelo Conselho.** A Trilha das Estrelas homologada é a referência de identidade e acabamento (natureza, floresta/clareira, céu noturno ou crepuscular, lua e estrelas, madeira/dourado nos controles); cada título tem cenário próprio coerente com sua mecânica. A ambientação deve preencher o palco, inclusive a sobra da janela jogável e atrás do HUD, sem deixar somente um quadro de ação sobre fundo liso/degradê genérico. Moldura e superfície de contraste podem permanecer quando úteis à leitura, integradas ao cenário. Decoração não é obstáculo, alvo nem parte da interação. Usar assets locais existentes quando adequados ou arte própria/licenciada, com PAL-09/PAL-10 e ADR-018/020; não duplicar arte, instalar nova engine ou biblioteca por estética.

**Área de ação:** aproveitar a janela real livre do HUD, reutilizando a medição existente do palco (`data-janela-jogo`, PAL-IM-02/ADR-020) e preferindo a maior escala uniforme que caiba sem cortar, deformar ou sobrepor conteúdo (min(largura útil/largura lógica, altura útil/altura lógica), reservados controles internos/status/padding); o fundo decorativo absorve espaço excedente. Pode aumentar a área visual por escala CSS/SVG/Canvas e adaptar a disposição dos controles em retrato/paisagem, se o impacto for baixo: preservar proporção, coordenadas, grade/mundo lógico, hitboxes efetivas e conversões de ponteiro (SVG CTM/Canvas bounding rect), parâmetros físicos, tolerâncias, regras, dificuldade, níveis/fases/variantes, tempo, estrelas e registros. Não tornar o palco todo clicável nem impor formato quadrado a todos os jogos. Se aumentar exigiria mudar geometria/motor/regras, dependências ou custo significativo, manter a área de ação aprovada com cenário ampliado; consultar o Presidente somente se houver necessidade material sem solução compatível.

**Evidência por integração:** comparar apresentação/área útil com a referência e registrar escolhido (ampliação proporcional ou área preservada, com motivo); capturas em 320/390/768/1280 px, retrato e paisagem baixa; controles e alvos de toque acessíveis, mínimos do Guia (44×44 px quando aplicável, alternativa equivalente sem ambiguidade), foco/teclado, arraste/toque e dicas, rotação do aparelho sem perda de estado, pausa/retomada/reinício, contraste, movimento reduzido e desempenho/orçamento conforme PAL. Repetir casos representativos de interação no tamanho inicial e ampliado, mesma entrada/resultado do motor, confirmação/progresso sem duplicar. Quando o jogo ainda não está integrado, comparar projeções da mesma implementação, não fingir evidência antes/depois real. Aplicar J2D-VIS-ACE-01..03; QG-1, verificador, checagens focais e aceite individual continuam obrigatórios (PIL-P04-04); QG-2 por gatilho vigente e QG-2/QG-3 integrais no 19. Não reabrir conceitos, fases ou títulos já aceitos sem achado concreto. Esta regra é aplicação do perfil vigente, não novo motor nem nova demanda.

- **J2D-VIS-02 · Movimento.** *(Revisado e aprovado em 2026-12-05, V2-PALCO A2.)* Ao abrir, personagens e cenário têm animação ociosa viva (respirar, piscar, brilho, movimento lento do cenário), com contador circular discreto e segundos desde a fase 1, iniciado na primeira ação válida conforme [E5-F04](ESPECIFICACAO.md), sem avanço automático; com movimento reduzido, pose estática. A ação da criança recebe retorno breve e legível, como encaixe de peça, virada de carta, realce de seleção, percurso ou marca de acerto. O efeito reforça o resultado calculado pelo motor e mantém a próxima ação disponível conforme as regras da partida. Símbolos, contorno e texto dão retorno estático com **reduzir movimento**. Em jogos cujo movimento integra a regra, mostrar posições discretas e sinais legíveis sem interpolação. Pausar ou descartar efeitos ao sair, ocultar a aba ou trocar de fase. Áudio da partida: regra geral e exceções em [Ritmo e áudio](#ritmo-e-áudio); comemorações compartilhadas seguem JOG-V2-05.
- **J2D-VIS-03 · Integração.** Manter identificação, categorias, fases, progressão, controles, mecânicas e registros dos títulos existentes. Aplicar o perfil com os renderizadores atuais, incluindo os componentes React/CSS dos tabuleiros e o PixiJS do Barquinho no Rio. ADR-018 e ADR-020 regem recursos 2D sob demanda e o orçamento da partida. Na revisão do Barquinho, deixar casco e direção visíveis, distinguir margens, pedras e folhas, sinalizar o desvio e manter a indicação de chegada disponível. Preservar a correnteza como regra da partida e usar apenas efeitos visuais vinculados ao controle e às interações. A ativação depende do aceite específico da revisão.

| ID | Resultado verificável |
|---|---|
| J2D-VIS-ACE-01 | Cada jogo oferece fundo e peças coerentes com seu tema, com objetivo, seleção e retorno de ação legíveis por toque e teclado. Conferir em 320/390/1280 px e usar o Laboratório v7 como referência de acabamento. |
| J2D-VIS-ACE-02 | Após abertura, ação e retorno ao estado ocioso, a partida apresenta os estados esperados. Com movimento reduzido, preserva leitura e controle. A partida é silenciosa **salvo jogos listados em [Ritmo e áudio](#ritmo-e-áudio)**; a celebração compartilhada continua após confirmação. |
| J2D-VIS-ACE-03 | Repetir o mesmo percurso antes e depois da revisão produz o mesmo resultado de jogo e progresso. Catálogo e telas comuns preservam o carregamento sob demanda e a folga definida na ADR-018. |

## Trilha das Estrelas

**RAP-01 · Instrução** — “Guie a raposa e recolha as cinco estrelas.” Uma cena noturna em camadas, raposa laranja em destaque, estrelas brilhantes e pedras com silhueta legível. A raposa vira na direção do movimento e mostra caminhada quando se move. A estrela apanhada desaparece, soma uma unidade ao indicador `0–5` e tem realce curto.

**RAP-02 · Controle e colisão.** Toque/clique no chão define o destino. A raposa percorre o trajeto, sem teletransporte, e outro toque muda o destino. Setas ou WASD controlam a direção e substituem o destino anterior. Limitar deslocamento à área jogável. Pedras bloqueiam a travessia e a raposa pode se afastar ou seguir pela borda da pedra. Se um toque alcançar ponto bloqueado, manter a posição segura e permitir novo destino. Os itens só contam ao se aproximar da raposa e contam uma única vez. Capturar teclado apenas com foco no jogo e limpar teclas ao pausar ou perder foco.

**RAP-03 · Estados.** Pronta → jogando ↔ pausada → objetivo atingido. Pausar congela posição, pedras e efeitos. No modo de movimento reduzido a pedra móvel muda de posição em passos durante a partida, com indicação do próximo trecho ocupado e sem deslizamento. Retomar após ação da criança e reiniciar a partir do ponto inicial com cinco estrelas disponíveis. A coleta da quinta estrela encerra a fase. O controle de ritmo desta especificação está em [Ritmo e áudio](#ritmo-e-áudio). Dica 1 orienta a contornar pedras e observar o caminho. Dica 2 indica uma estrela ainda disponível que seja alcançável no cenário.

**RAP-04 · Conteúdo.** Usar coordenadas normalizadas em relação à área jogável e um cenário com caminho para todas as estrelas. Referência do Laboratório, com origem no alto à esquerda:

- Raposa em `(.11,.81)`. Estrelas em `(.18,.67), (.33,.29), (.51,.53), (.71,.31), (.85,.68)`.
- Exploração sem pedras. Rotas com `(x,y,raio)` `(.42,.40,.053), (.65,.65,.067), (.77,.50,.047)`.
- Desafio usa as três pedras fixas e uma pedra móvel na horizontal com centro `x=.55+sin(t*1.2)*.22, y=.77`, raio `.046` e `t` em segundos ativos. Esses valores são referências da cena, ajustáveis com revisão visual quando a área útil variar.

| Fases | Composição | Dificuldade a verificar |
|---|---|---|
| 1–2 | Cinco estrelas e área aberta, familiarização com o controle. Variar largada e distribuição; F1 usa a Exploração de referência. | F1 ensina o controle; F2 varia percurso sem exigir precisão/tempo punitivos. |
| 3–5 | Cinco estrelas; introduzir pelo menos uma pedra fixa relevante desde F3, com desvio escolhido, passagem ampla e rota segura, crescendo até F5. | Desvio efetivo e decisões de percurso, não apenas distância ou número de pedras. Nenhuma variante resolve integralmente só tocando nas estrelas. GOV-JOG-19-02 (14k). |
| 6–10 | Cinco estrelas e 1, 2, 3, 3 e 3 pedras fixas. A fase 8 não usa mais as Rotas de referência: uma das pedras era decorativa, o que a PIL-P03-04 proíbe (M03 §18). Decisão do Presidente de 15/12/2026, PILOTO-01 ticket 03. | Aumentar necessidade de contorno e distância da rota segura com a mesma escala de mapa. |
| 11–15 | Cinco estrelas, pedras fixas e uma móvel. A fase 13 não usa mais o Desafio de referência, pelo mesmo motivo e pela mesma decisão da fase 8. | Variar alcance e posição de passagem da pedra. Aumentar contornos e manter espaço de espera seguro. |

**RAP-ACE** — Toque e teclado alcançam as cinco estrelas. Uma estrela nunca conta duas vezes. Um toque do outro lado da pedra exige contorno ou novo destino. Pausar e retomar preservam posição, coleta e posição da pedra móvel. Todas as cinco estrelas ficam alcançáveis nas 15 fases, inclusive com movimento reduzido. A vitória só é entregue uma vez ao motor comum.

### RAP-05 · Passagens móveis (GOV-JOG-20-01, 20/12/2026)

Direção do Presidente: além das pedras estáticas, barreira móvel abre e fecha passagem obrigatória; a raposa só cruza quando aberta. Aplicar às variantes com desafio insuficiente do 14k/14m, nos quatro níveis, mantendo acolhimento Fácil F1–2 e desvio fixo F3–5. A faixa F11–15 de RAP-04 refere-se à pedra móvel original; barreiras podem aparecer antes nas fases de dificuldade adequada, com janela folgada e segurança, sem antecipar para Fácil F1–5. Reutilizar motor e geometria normalizada. Fechada bloqueia integralmente (inclusive bordas e coleta), aberta permite roteiro seguro; zona de espera, ciclo legível, sem empurrão/teleporte/perda de estrelas, sem fechamento sobre personagem. Pausa/reduzido e toque/teclado equivalentes; decisão intencional para cruzar e desafio de ordem/rota, não reflexo, velocidade ou espera punitiva. Não alterar regra compartilhada de tempo/estrelas. Objetivo comum "Recolha as cinco estrelas encontrando um caminho seguro."; onde contextualizado com barreira, "Recolha as cinco estrelas. Atravesse a passagem quando estiver aberta."; ajuda/feedback sob demanda e estado útil. RAP-ACE inclui prova espacial/temporal de solução e negativas de cinco toques cegos, transição em trânsito, bordas, coleta, reinício/pausa e redução de movimento; critérios completos em [14m](../../esteira/tickets/piloto-01/14m-desafio-fiscalizados.md).

## Jardim dos Cristais

**CRI-01 · Instrução** — “Toque em dois cristais vizinhos. Junte três ou mais iguais.” Tabuleiro quadrado em um jardim, cristais com forma/símbolo e cor distintos. Borda de seleção, realce breve de combinação, queda visível e contador de cristais da meta. As setas mudam o foco e Enter ou Espaço seleciona. Toque ou clique selecionam e alternam a seleção.

**CRI-02 · Jogada.** Selecionar dois vizinhos ortogonais e simular a troca. Só confirmar quando a troca produz sequência horizontal ou vertical de pelo menos três do mesmo tipo. Troca inválida restaura o tabuleiro anterior e explica como combinar. Toque no mesmo cristal limpa seleção. Ao selecionar um cristal distante, ele vira a nova seleção. Após uma troca válida, remover a união das combinações, contar cada célula uma única vez, aplicar gravidade por coluna, repor pelo topo e resolver todas as novas combinações da queda. Travar comandos de troca durante a resolução. Somar todas as peças removidas na jogada e limitar a apresentação do contador à meta. Depois de estabilizar, concluir se atingiu a meta. Nunca concluir no meio de uma cascata.

**CRI-03 · Configuração.** Cada abertura e cada reembaralhamento deve gerar tabuleiro sem combinação inicial e com pelo menos uma troca válida. Quando acabar a cascata e não houver troca válida, repor tabuleiro e preservar o contador. Limitar tentativas de geração e usar uma configuração reserva válida para a fase. Registrar configuração que permita reproduzir o caso de teste (tabuleiro/semente e reposições). O reinício da tentativa restaura o início da fase com contador zero. Dica 1 orienta a procurar duas iguais com espaço para uma terceira, sem destacar a resposta. Dica 2 realça dois vizinhos de uma troca válida no estado atual.

| Fases | Grade | Tipos | Metas de cristais na ordem |
|---|---|---|---|
| 1–5 | 5×5 | 4 | 6, 9, 10, 11, 12 |
| 6–10 | 6×6 | 5 | 12, 14, 15, 16, 18 |
| 11–15 | 6×6 | 6 | 18, 20, 21, 23, 24 |

Referências do Laboratório nas fases 2, 8 e 13. A régua considera variedade da disposição, número de tipos, meta e disponibilidade inicial de trocas. Usar tabuleiros iniciais ou sementes curados, com ao menos um percurso verificável até a meta por fase.

**CRI-ACE** — Troca diagonal ou sem combinação preserva tabuleiro e contador. Uma cruz com cinco cristais comuns conta cinco. Uma cascata soma cada remoção na sequência. Tabuleiro sem jogadas recebe uma configuração válida e mantém o contador. Dica avançada corresponde a troca válida mesmo após reposição. Clique duplo durante a queda não gera segunda jogada. Testar vitória por combinação única e por cascata.

## Cobrinha · Nó de Saída

**COB-01 · Instrução** — “Toque em uma cobra para ela sair. Libere primeiro quem está na frente.” Grade 8×8 aberta, sem paredes internas, com saídas indicadas por setas na borda. Cobras de comprimento fixo, com corpo em segmentos arredondados contínuos, cauda afilada e olhos na cabeça orientados para a saída. Usar cor e indicação de direção, com nome, posição e foco acessíveis. O desenho mantém o jogo original do Laboratório. As fases têm entre quatro e seis cobras e saídas em mais de um lado. Nas larguras em que oito células de 44 px não cabem, manter o toque direto na grade e oferecer botões de 44 × 44 px ou mais para acionar as mesmas cobras, com nome e indicação de direção. Manter a grade visível e sem rolagem horizontal.

**COB-02 · Um toque libera uma cobra.** Toque/clique em **qualquer segmento** tenta a saída completa. Setas movem o foco da grade e Enter ou Espaço tenta a mesma ação. A direção é o vetor do pescoço para a cabeça. Projete as células em linha reta da célula seguinte à cabeça até a borda, inclusive, sem dar volta no mapa. Cada seta mostra para onde aquela cabeça vai. Se o caminho já começa na borda e aponta para fora, a rota tem zero células internas.

- **Rota ocupada:** verificar antes de animar. Identificar o primeiro ocupante do caminho, destacar a cobra escolhida e o bloqueador e explicar, por exemplo, “A roxa está na frente da laranja”. Se um conteúdo inválido trouxer o próprio corpo na rota, bloquear e reprovar o conteúdo na régua. Posição, contador e comprimentos permanecem iguais.
- **Rota livre:** a cabeça avança em linha reta e cada segmento ocupa a posição anterior de seu antecessor. Manter comprimento lógico até a cauda cruzar a borda. Travar tentativas concorrentes durante a saída. Remover a cobra toda e somar uma saída após o último segmento. Com movimento reduzido, fazer a mesma transição de estado de uma vez. Toda mudança na ocupação acontece na saída completa.
- **Vitória e reinício:** vitória depois da última cauda sair. **Reiniciar fase** restaura exatamente as posições, setas e contador da abertura, cancelando saídas e realces em curso. A partida é por turnos e todo deslocamento decorre de um toque válido. Dica 1 ensina a seguir a seta e procurar bloqueio. Dica 2 aponta uma cobra que já tem caminho livre.

**COB-03 · Referência obrigatória.** Fase 13. A ordem de cada lista é cabeça → cauda. Índice `linha × 8 + coluna`, de 0 a 63, a partir do canto superior esquerdo.

| Cobra | Segmentos | Seta na borda |
|---|---|---|
| Azul | `43,44,45,53,61,62,54,55,47,46` | esquerda, 40 |
| Roxa | `0,8,16,17,25,33,32,40,41` | cima, 0 |
| Dourada | `56,48,49,57,58,59,51,50,42` | baixo, 56 |
| Laranja | `9,10,18,26,27,35,34` | esquerda, 8 |
| Verde | `19,20,12,13,21,29,28,36` | esquerda, 16 |
| Rosa | `15,14,22,23,31,30,38,39` | direita, 15 |

Caso de homologação: laranja bloqueada pela roxa. Após sair a roxa, a laranja fica livre. A azul cruza células antes ocupadas por dourada e roxa. A verde só fica livre depois da laranja e da roxa. Uma ordem possível para QA é **roxa → laranja → verde → dourada → azul → rosa**. A regra aceita qualquer ordem cujas rotas estejam livres no momento do acionamento.

| Fases | Cobras | Meta de dependências editoriais |
|---|---|---|
| 1–5 | 4 em cada fase | Apresentar mais de uma saída livre. Introduzir um bloqueio direto e depois dois bloqueios com direções diferentes. |
| 6–10 | 5 em cada fase | Introduzir cadeias em que uma cobra depende de outra que também está bloqueada. Aumentar profundidade ou quantidade de bloqueios distintos. |
| 11–15 | 6 em cada fase | Usar rotas com dois bloqueadores, mais interdependências e saídas nos quatro lados. Preservar o caso roxa/laranja na fase 13. |

Conferir caminhos ortogonais, sem sobreposição, direção válida, comprimento fixo e saídas claras. Para verificar solução, calcular dependências olhando a rota inicial de cada cobra. Remover a cada passo uma cobra cuja lista de bloqueadores está vazia, retirar sua referência das demais e repetir até esvaziar a grade. Se restarem cobras e nenhuma puder sair, reprovar. Usar profundidade da cadeia e número de bloqueios para graduar as configurações. Toda fase mantém o mesmo tabuleiro aberto e a mesma ação de saída completa.

**COB-ACE** — Testar laranja bloqueada antes da roxa e saída completa em um toque depois. Acionar uma cobra pelo corpo e pela cauda produz o mesmo resultado da cabeça. Bloqueio distante ou na última célula da borda impede qualquer avanço parcial. Toques repetidos durante saída não contam duas vezes. As seis saídas da referência ficam visíveis em quatro lados. Reiniciar durante a animação deixa a grade original intacta. Validar a referência e os outros 14 tabuleiros com o verificador.

## Orquestra do Bosque

**ORQ-01 · Instrução** — “Observe os bichos. Depois toque neles na mesma ordem.” Palco de bosque, quatro botões reconhecíveis pelo animal, instrumento e símbolo. Iluminar um músico por vez, com pausa perceptível entre dois sinais (mesmo músico incluso). Indicar a rodada atual e quantos toques foram acertados, sem mostrar a ordem durante a resposta. Usar [Ritmo e áudio](#ritmo-e-áudio) para decidir a emissão sonora.

| Código | Animal e instrumento | Símbolo |
|---|---|---|
| S | Sapo, tambor | ● |
| O | Coruja, sino | ◆ |
| C | Coelho, xilofone | ▲ |
| R | Raposa, chocalho | ✦ |

**ORQ-02 · Estados.** Pronta → apresentação → resposta → rodada concluída ou nova tentativa. **Mostrar sequência** inicia o primeiro quadro. Somente após o último quadro habilitar resposta. Aceitar cada toque no botão focado e validar contra a posição corrente. Em erro, interromper resposta, manter a rodada e oferecer **Tentar de novo**, que mostra a mesma sequência e zera os acertos dessa rodada. **Repetir sequência** também zera o cursor da rodada e reapresenta a mesma ordem, sem penalidade. Rodada correta habilita **Próxima rodada** por ação explícita. Três rodadas corretas concluem a fase. Reinício volta à primeira. Cancelar sinais pendentes ao sair, reiniciar ou ocultar a aba. Se interromper a demonstração, oferecer reapresentação da rodada desde o começo.

**ORQ-03 · Conteúdo.** Configurar três sequências explícitas por fase. Na referência, cada músico recebe um sinal por cerca de 410 ms com intervalo de 230 ms. Manter distinção entre sinais e uma marca estática no modo de movimento reduzido. Dica 1 orienta a observar animal e símbolo. Dica 2 aponta o botão para rever a sequência desta rodada. O quadro de resposta continua sem mostrar a ordem.

| Fases | Comprimentos por rodada | Sequências de referência |
|---|---|---|
| 1–5 | `2/2/3; 2/3/3; 2/3/4; 3/3/4; 3/4/4` | Fase 3: `SO / CSR / OCSR` |
| 6–10 | `3/4/4; 3/4/5; 3/4/5; 4/4/5; 4/5/5` | Fase 8: `COR / SCOR / OSRCO` |
| 11–15 | `4/5/5; 4/5/6; 4/5/6; 5/6/6; 5/6/7` | Fase 13: `ROCS / CRSRO / SCOSRC` |

Para fases com comprimentos iguais, variar quantidade de músicos, repetições e distância na ordem visual. Introduzir repetições não consecutivas e depois consecutivas nas fases avançadas. Usar três sequências distintas em cada fase. Verificar que o mesmo músico consecutivo continua distinguível no roteiro visual.

**ORQ-ACE** — Toque durante apresentação é descartado. Errar no segundo toque recupera a mesma rodada desde o primeiro. Repetição preserva ordem e não avança. A fase termina após a terceira rodada resolvida. O modo visual com movimento reduzido é suficiente para memorizar e reproduzir a sequência. Aba oculta e saída não deixam sinais pendentes. Com a exceção de áudio autorizada: cada sinal da apresentação e cada toque válido na resposta emitem o tom do músico; silêncio do sistema ou preferência de silenciar anula o áudio sem mudar a jogabilidade.

## Feira do Quintal

**FEI-01 · Instrução** — “Coloque na cesta o que está no pedido.” Cena de feira com lista ilustrada, banca e cesta. Mostrar maçã, cenoura e pera com silhueta, nome e quantidade legíveis. Cada clique, toque ou tecla de ativação num produto acrescenta uma unidade. Também aceitar arrastar da banca para a cesta quando disponível no desktop. A mesma ação não pode acrescentar por clique e soltura. Acionar uma unidade da cesta remove aquela unidade e mantém foco navegável.

**FEI-02 · Conferência.** **Conferir pedido** compara contagem de cada tipo, inclusive os não pedidos (quantidade esperada zero). O mesmo total com itens errados não passa. Em erro, manter o conteúdo da cesta, informar com singular/plural corretos o que falta ou sobra e permitir corrigir. Exibir um ajuste por vez na ordem maçã, cenoura, pera, como no protótipo. Limite de 12 unidades por cesta, com orientação para remover uma unidade se estiver cheia. Pedido exato bloqueia nova edição e habilita **Próximo pedido**. Próximo pedido começa com cesta vazia. O terceiro pedido exato conclui a fase. Reiniciar volta ao primeiro pedido e esvazia a cesta. Dica 1 orienta a comparar a figura do pedido com a figura da cesta. Dica 2 aponta um tipo com falta ou sobra.

**FEI-03 · Conteúdo.** Pedidos ilustrados com as quantidades ao lado de cada produto. O item em falta continua visível durante toda a edição da cesta.

| Fases | Composição dos três pedidos | Referência (M = maçã, C = cenoura, P = pera) |
|---|---|---|
| 1–5 | Começar com um tipo por pedido e total de até quatro. Introduzir dois tipos no terceiro pedido. | Fase 3: `3M / 4C / 2M+2P` |
| 6–10 | Usar totais de cinco a sete e combinações de dois tipos nos pedidos finais. | Fase 8: `5P / 3M+2P / 4C+3P` |
| 11–15 | Usar totais de sete a 12. Terminar com três tipos e aumentar o total entre configurações comparáveis. | Fase 13: `4M+3C / 3P+5M / 4P+3C+2M` |

Versionar os pedidos como quantidades inteiras por tipo, com soma de 1 a 12, zero implícito para itens ausentes. Curar três pedidos distintos por fase. Variar os tipos e distribuir as combinações para que contar só o total nunca baste como estratégia ao longo da trilha.

**FEI-ACE** — Para pedido de 2 maçãs e 2 peras, 4 maçãs falham. Tirar duas maçãs e acrescentar duas peras permite conferir com sucesso. Item de tipo ausente exige remoção. Arrastar fora da cesta mantém a quantidade. Toque e teclado permitem concluir os três pedidos. Depois de um pedido correto, clique repetido não avança duas rodadas.

## Ritmo e áudio

**Regra geral (JOG-V2-05):** a partida é silenciosa; o som compartilhado da V2 toca só nas comemorações de fase e de trilha.

**Exceções autorizadas pelo responsável pelo Produto (2026-12-08):** som **durante a partida** só nos jogos explicitamente listados abaixo. Cada novo título exige nova autorização de Produto antes de emitir áudio na partida. Demais jogos do pacote e do catálogo continuam silenciosos na partida.

| Jogo | Som na partida | Estado |
|---|---|---|
| Orquestra do Bosque | Autorizado | **Implementado** (`som-orquestra.ts`; ticket 07) |
| Trilha das Estrelas, Jardim dos Cristais, Cobrinha · Nó de Saída, Feira do Quintal | Não autorizado | Partida silenciosa |

- **Trilha das Estrelas** — aplicar E5-F04 em todas as fases no Bosque do Crepúsculo. Calibrar o tempo conforme os obstáculos. Sem áudio na partida.
- **Orquestra do Bosque** — *(exceção 2026-12-08.)* Durante a apresentação e a resposta, emitir um tom curto e distinto por músico (S/O/C/R), alinhado ao realce visual, instrumento e símbolo. O tom reforça a sequência; não substitui o retorno visual. Respeitar o modo silencioso do sistema e a preferência de silenciar já usada nas comemorações (mesmo lembrete no aparelho). Pausar, sair, ocultar a aba ou reiniciar cancela tons pendentes. A comemoração de fase/trilha continua pelas regras JOG-V2-05.

## Aceite integrado

| ID | Verificação |
|---|---|
| J2D-ACE-01 | Catálogo mostra os cinco títulos, ícones e categorias no tema V2. Continuar, filtro, retorno e acesso sem data de nascimento seguem o catálogo vigente. Layout em 320/390/1280 px. |
| J2D-ACE-02 | Carga repetível registra 15 fases por jogo e respeita a ativação da revisão humana. Jogo existente, progresso, saldo e histórico são preservados. Comparar a mesma fase no início, no avanço, na revisita e na última etapa de cada trilha. |
| J2D-ACE-03 | API exige acesso autorizado em cenários de duas famílias, pessoa desativada e revogação durante a partida. Abrir fase bloqueada por URL/API respeita a ordem vigente. |
| J2D-ACE-04 | Validar rede interrompida com reenvio e mesma chave, resposta de versão desatualizada e reenvios concorrentes. Confirmar uma descoberta por fase, registro de versão e comemoração somente após resposta confiável. |
| J2D-ACE-05 | Toque, teclado, foco, símbolos, ajuda e movimento reduzido nos cinco jogos. Conferir áudio e ritmo contra a seção correspondente. Validar saída durante animação, troca de aba, remontagem e novo foco. |
| J2D-ACE-06 | Revisão no celular de cada jogo ao lado do Laboratório, incluindo a saída da Cobrinha, coleta da raposa, combinação dos cristais, repetição da Orquestra e correção de cesta. Registrar versão, aparelho, resultado e aceite com dados fictícios. |
| J2D-ACE-07 | Aplicar a régua a todas as 75 fases. Medir peso dos recursos por jogo, bytes com cache frio/quente, tempo até controle disponível e estabilidade de quadros em aparelho da homologação. Aplicar ADR-018 e comprovar que catálogo e demais telas não baixam PixiJS ou recursos dos jogos. |

### Padrão de palco e validação visual (07/12/2026)

A Trilha das Estrelas homologada é referência de composição e controles para jogos antigos e novos. Reutilizar a organização de HUD, safe areas e estados, com arte própria por título. Jogos novos exigem protótipo interativo aprovado antes de implementar. Divergências nos jogos existentes são avaliadas na regressão do PALCO 08 e no fechamento da V2.

## Atualização de contrato (18/12/2026)

J2D-02 mantém ordem das fases dentro de cada nível; M03 PIL-P03-09..11 prevalece: quatro níveis disponíveis desde a entrada, trilhas independentes, curva própria e desafio verificável, sem bloqueio entre níveis. A antiga divisão de três trilhas de cinco fases não configura níveis adicionais. Ver [14a](../../esteira/tickets/piloto-01/14a-recalibracao-jogos.md).
