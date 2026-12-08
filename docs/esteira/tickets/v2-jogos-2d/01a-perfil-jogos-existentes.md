# 01a — Aplicar o perfil 2D Animado aos jogos existentes

**Demanda:** `V2-JOGOS-2D` · **Status:** SUPERSEDED — absorvido pelo [V2-PALCO 05](../v2-palco-jogos/05-jogos-dom.md) em 2026-12-05 · **Risco:** médio.

> Este ticket **não será executado separadamente**: refaria a moldura dos jogos que o palco substitui. Permanece como fonte da tabela de motores e do aceite J2D-VIS-ACE-01 a 03, que o V2-PALCO 05 herda.

**Entrega:** aplicar o [perfil visual comum](../../../modulos/03-desenvolvimento-laurinha/JOGOS-2D-V2.md#perfil-visual-e-de-animação-2d) aos jogos ativos que antecedem o pacote. Reusar o tema Família Viva, os componentes e os renderizadores de cada motor. O ticket vale para todos os jogos ativos anteriores ao lote. A tabela dá a cobertura inicial por motor, extraída do catálogo oficial da `develop` em 2026-12-05.

| Motor | Jogos | Resposta à ação a verificar |
|---|---|---|
| Memória | Memória de figuras | Virada curta e marca persistente de par encontrado. |
| Labirinto | Caminhos e labirintos, Entrega no jardim | Deslocamento em resposta ao comando e destaque de chegada. |
| Ordenação | Histórias em cenas, Forme a palavra, Do menor ao maior | Seleção visível e encaixe na posição reconhecida pelo motor. |
| Sudoku | Sudoku de figuras | Realce da casa selecionada e da inserção confirmada. |
| Robô | Robô com setas | Execução iniciada pelo jogador, com comando atual perceptível. |
| Escolha | Letra inicial, Adivinha pela pista | Realce da alternativa e retorno visual da escolha. |
| Cores | Caminho de cores | A casa acionada recebe retorno visual e mantém seu marcador. |
| Contagem | Conte e toque, Qual tem mais? | Evidenciar o item contado ou o grupo escolhido e seu estado final. |
| Classificação | Separar o lixo, Animais por habitat | Destacar a origem e a caixa de destino após a ação. |
| Diferenças | Encontre as diferenças, Ache o objeto escondido | Realce da região tocada e marca persistente na descoberta. |
| Traçado | Ligue os pontos | Traço visível a cada trecho já aceito pelo motor. |

**Referência de tela:** [composição de cena do Laboratório, 2D Animado](referencia-laboratorio-2d-animado.md#1-composição-comum-da-cena) e uma cena por jogo, para comparar um jogo de cena e um de tabuleiro (aceite abaixo).

**Aceite**

- [ ] J2D-VIS-ACE-01 a 03, exercitados em cada motor. Conferir cena, leitura, foco e pelo menos uma resposta animada ligada a uma ação real. Em movimento reduzido, o mesmo estado final aparece imediatamente e os sinais necessários para ler a partida permanecem perceptíveis.
- [ ] Revisar toque e teclado em 320 e 390 px e no desktop. Garantir estado visual compreensível também quando a cor não é distinguível. Capturar evidência por motor e comparar pelo menos um jogo de cena e um de tabuleiro com o Laboratório.
- [ ] Verificar a regressão de fases, progresso, histórico e saldo com `check:e5` e `smoke:e5`. Conferir o carregamento sob demanda com `check:peso-2d` e validar que efeitos de animação não atrasam a confirmação do jogo.
- [ ] Registrar a situação do Barquinho no Rio. O refinamento de sua cena entra na revisão já prevista no [ticket do Barquinho](../catalogo-marco1-conteudo/11-barquinho-no-rio.md), com novo aceite próprio antes de voltar ao catálogo.

**QG-2:** PASS — entrega sha256:02ad171e73c1f518e6af43bfd79c13daf97a9d3cdf384bdc954f7dfb77dc18d1
