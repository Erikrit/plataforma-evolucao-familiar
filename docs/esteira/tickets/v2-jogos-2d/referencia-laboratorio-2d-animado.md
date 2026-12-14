# Referência de tela: Laboratório de Jogos, cenário 2D Animado

**Demanda:** `V2-JOGOS-2D` · **Natureza:** observação de tela, **não** fonte de regra. Mecânicas, conteúdo e aceite continuam em [JOGOS-2D-V2.md](../../../modulos/03-desenvolvimento-laurinha/JOGOS-2D-V2.md); em conflito, vale aquele documento.

**Origem:** página privada do Laboratório de Jogos, aberta em 2026-12-05 com o nível **2D Animado** selecionado em cada jogo. A página não exibe número de versão. A referência aprovada em JOGOS-2D-V2.md é a versão 7 (revisão do protótipo `b13e277bbebe92a093654a4faaa623cd1012c3be`); **não foi possível confirmar que a página observada é essa versão**. Os casos de fase batem com os de JOGOS-2D-V2.md (ver §3), o que sugere que sim.

**Fora do recorte:** seletor de qualidade (2D Básico, 3D Leve, 3D Avançado), cabeçalho, comparativo, recomendação e simulador pertencem ao Laboratório, não à partida (J2D-01). O simulador também não serve de evidência de peso: medir conforme a [spec](spec.md#costuras-da-implementação).

## 1. Composição comum da cena

- Moldura retangular arredondada com fundo temático próprio; selo **"2D Animado"** no canto superior esquerdo.
- Contador de progresso visível junto da cena. Posição varia por jogo (ver §2).
- Instrução curta abaixo da cena; botões de ação (dica, reiniciar, som) na linha inferior, à direita.
- Cor sempre com forma, símbolo ou texto (J2D-VIS-01).
- No desktop, a cena ocupa a coluna esquerda; abaixo de cerca de 700 px o Laboratório empilha as colunas. Não há captura em 320 e 390 px: conferir esses tamanhos na implementação (J2D-VIS-ACE-01).

## 2. Cena por jogo (2D Animado)

### Trilha das Estrelas (RAP)

- **Cenário:** floresta noturna em camadas: lua cheia no alto à direita, montanhas com brilho de pôr do sol ao fundo, árvores nas laterais, cristais roxos nos cantos inferiores, chão em tom lilás.
- **Personagem e itens:** raposa laranja no canto inferior esquerdo; cinco estrelas amarelas espalhadas pela área jogável. Posições batem com RAP-04.
- **Contador:** selo "★ 0 / 5" no canto superior direito da cena.
- **Controles:** botão **Jogar demonstração** sobre a cena (a cena começa em repouso, J2D-VIS-02); sob a cena, o texto de controle e dois botões de ícone (pausar e reiniciar), desabilitados até iniciar.
- **Estados observados:** pronta ("Demonstração pronta"). Jogando e pausada não foram exercitadas.

### Jardim dos Cristais (CRI)

- **Cenário:** fundo em gradiente roxo-violeta com círculos translúcidos; grade 5 × 5 numa placa escura arredondada à direita.
- **Peças:** quatro tipos com forma e símbolo distintos, cada um em ladrilho arredondado colorido: ✦ dourado, ◆ azul-água, ✿ rosa, ☾ lilás.
- **Painel à esquerda:** rótulo "Cristais coletados", contador grande "0 / 9" com barra de destaque, três ícones de flor da meta e o texto "Forme uma linha ou coluna com três cristais iguais."
- **Controles:** sob a cena, o texto "Toque em dois cristais vizinhos para trocá-los. Use as setas e Enter no teclado.", botão **Dica** e botão de ícone de reiniciar.
- Corresponde à fase 2 (meta 9, 4 tipos, 5 × 5) de CRI.

### Cobrinha · Nó de Saída (COB)

- **Cenário:** fundo azul-petróleo escuro; grade 8 × 8 numa placa com linhas finas, à esquerda; painel de informação à direita.
- **Cobras:** seis, de corpo em segmentos arredondados contínuos, cauda afilada e olhos na cabeça: roxa, laranja, verde, rosa, azul e dourada. Cada cabeça aponta para a sua saída.
- **Saídas:** setas na borda da grade, em mais de um lado (esquerda, cima, baixo, direita), com a legenda "Saídas nas quatro bordas".
- **Painel:** selo "2D Animado", "Cobras que saíram", contador grande "0 / 6" e "Toque em uma cobra para tentar sair."
- **Controles:** sob a cena, o texto de controle e o botão **Reiniciar tabuleiro**.
- Corresponde à fase 13 (6 cobras) de COB-03.

### Orquestra do Bosque (ORQ)

- **Cenário:** bosque ao entardecer em roxo e azul: lua clara, nuvens, silhuetas de pinheiros; quatro cartões lado a lado sobre um palco oval.
- **Músicos:** Sapo (Tambor, verde), Coruja (Sino, lilás), Coelho (Xilofone, azul), Raposa (Chocalho, laranja). Cada cartão tem a ilustração, o nome do bicho, o instrumento e, no canto, o símbolo ● ◆ ▲ ✦.
- **Contador:** selo "Rodada 1 / 3" no canto superior direito; pontos de rodada abaixo dos cartões.
- **Controles:** mensagem "Toque para ouvir a primeira sequência." e botão **Tocar sequência** dentro da cena; sob a cena, "Os bichos acendem quando tocam. Você pode acompanhar só pelas pistas visuais." e botão **Som ligado**.
- Corresponde à fase 3 de ORQ-03 (primeira rodada de 2 toques).

### Feira do Quintal (FEI)

- **Cenário:** fundo creme-amarelado, tom de feira; três áreas empilhadas.
- **Pedido:** cartão "O pedido da vez" à esquerda com figura e quantidade ("3 maçãs"); à direita, três cartões de produto com ilustração e nome (Maçã, Cenoura, Pera).
- **Cesta:** faixa amarela "Sua cesta", contador "0 na cesta" e a frase "Toque em um item ou arraste até aqui."
- **Contador:** selo verde "Pedido 1 / 3" no canto superior direito.
- **Controles:** "Coloque na cesta as quantidades do pedido."; botão **Conferir pedido** (desabilitado com cesta vazia) e botão de ícone de reiniciar; sob a cena, "Para corrigir a quantidade, toque no item que quer retirar da cesta."
- Corresponde à fase 3 de FEI-03 (primeiro pedido `3M`).

## 3. Conferência com JOGOS-2D-V2.md

**Bate:** meta de 5 estrelas e posições (RAP-04); grade 5 × 5 com meta 9 e 4 tipos na fase 2 (CRI); 6 cobras, cores, setas nas bordas e rótulos (COB); quatro músicos, instrumentos e símbolos, 3 rodadas (ORQ-01); três pedidos, produtos maçã, cenoura e pera, e primeiro pedido `3M` (FEI-03).

**Diverge, a decidir antes de implementar (a spec prevalece até haver decisão do responsável):**

| Item | Laboratório | JOGOS-2D-V2.md |
|---|---|---|
| Orquestra, última faixa de dificuldade ("Concerto") | 4 a 6 toques | Fases 11–15 chegam a 7 toques (fase 15: `5/6/7`) |
| Feira, última faixa ("Cesta cheia") | 7 a 9 itens | Fases 11–15 de 7 a 12 itens |
| Instrução Jardim | "Forme uma linha ou coluna com três cristais iguais." | CRI-01: "Toque em dois cristais vizinhos. Junte três ou mais iguais." |
| Instrução Cobrinha | "Toque em uma cobra para tentar sair." | COB-01: "Toque em uma cobra para ela sair. Libere primeiro quem está na frente." |
| Instrução Orquestra | "Observe a ordem dos bichos e repita a melodia no seu ritmo." | ORQ-01: "Observe os bichos. Depois toque neles na mesma ordem." |
| Instrução Feira | "Coloque na cesta as quantidades do pedido." | FEI-01: "Coloque na cesta o que está no pedido." |
| Rótulos de dificuldade do simulador (Exploração/Rotas/Desafio, Início/Cultivo/Desafio, Primeiras notas/Ensaio/Concerto, Primeiras compras/Feira do dia/Cesta cheia) | Existem no Laboratório | Não são opções na partida (J2D-02): são conteúdo de fase |

As quatro frases de instrução são texto de interface; a spec cita as dela entre aspas. Escolher uma versão por jogo e registrar a decisão no ticket do jogo.

## 4. Como usar

- Ao homologar (ticket 07, J2D-ACE-06), abrir o Laboratório ao lado da partida e comparar cena, posição do contador, controles e estados desta página.
- Ao produzir arte (J2D-VIS-01), usar a cena acima como referência de composição, com ilustrações próprias ou licenciadas e créditos registrados.
- Se o Laboratório for atualizado, refazer a captura e registrar a data e a versão no topo.
