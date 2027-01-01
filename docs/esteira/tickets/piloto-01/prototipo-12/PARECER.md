# Protótipo 12 · Canais do Jardim, revisão v1: registro para o aceite

**Ticket:** [12 — Revisar protótipo de Canais do Jardim](../12-revisar-canais-jardim.md). **Base:** `164e953a127c8ed202d580e774fbc7ff0a12cdc4`. **Data:** 18/12/2026.
**Arquivo:** [Canais-do-Jardim-revisao-v1.html](Canais-do-Jardim-revisao-v1.html), sha256 `060e40901ac5f91243c0615e806dddc99e66423c8a05547789bdc5eecca6ff8b` (34,8 kB).
**Referência aprovada (08/12/2026):** [Canais-do-Jardim.html](../../v2-curadoria/referencias-aprovadas/Canais-do-Jardim.html) e [registro da aprovação](../../v2-curadoria/01-canais-do-jardim.md). O aceite daquela versão **não** vale para esta revisão.

Para jogar, baixe o HTML e abra no navegador do celular. A página não acessa a rede. A **Bancada de avaliação (adulto)**, no fim da página, leva a qualquer fase, liga o "reduzir movimento" e mostra uma solução. Ela existe só para a avaliação e não faz parte do jogo.

## O que mudou em relação à versão aprovada

| Tema | Versão aprovada (08/12) | Revisão v1 |
|---|---|---|
| Teste da montagem | A água corria sozinha a cada giro. | A criança monta e **toca na nascente** (ou em **Soltar água**) para testar. A água percorre os canos trecho a trecho e para onde a montagem deixa. |
| Montagem | Editável. | Continua editável. Mexer numa peça depois do teste seca a água e devolve as gotas: é uma nova tentativa, sem penalidade. |
| Bifurcações | Fases 2 e 3. | Mantidas. Há também bifurcações e um cruzamento **fixos**, com rebites, para mostrar que não giram. |
| Comportas | Previstas no registro, sem existir na versão jogável. | Tocar abre ou fecha. A comporta fechada segura a água sem vazar. Aberta: tábua erguida com seta. Fechada: tábua atravessada com X. A forma diferencia, não só a cor. |
| Reservatório limitado | Não havia. | Medidor de gotas com número. Cada trecho molhado gasta 1 gota e um vazamento desperdiça 2. Se a água acabar, aparece uma gota vazia onde ela parou. |
| Efeitos visíveis | Fluxo contínuo e jato nos vazamentos. | Percurso animado a partir da nascente, jato onde vaza, gota vazia onde acabou, flores no canteiro regado. Com movimento reduzido, o resultado aparece pronto, sem animação. |
| Vitória | Todos os canteiros com água e nenhum vazamento. | Mesma regra, com a água dentro do reservatório. Tela curta "Muito bem!" com **De novo** e **Próxima**. |
| Instruções | "Toque nos canos para girar" ficava fixo no palco. | O palco mostra só o enunciado ("Regue os 3 canteiros"), o medidor e o resultado do teste. O procedimento fica em **Pausa → Como jogar** (PIL-P03-07). |
| Dica | Um texto fixo, igual em qualquer situação. | Dois níveis calculados sobre a montagem atual (J2D-04). O 1º pedido orienta pelo que aconteceu (vazou, acabou, comporta, onde para). O 2º destaca **uma** peça a girar ou uma comporta a abrir ou fechar, sem mostrar a solução inteira. Abrir o Como jogar não conta como dica. |

**Preservado:** tema, arte em cobre, nascente, canteiros, grade 6 × 5, giro por toque e as fases 1 e 2 da versão aprovada, idênticas (o verificador confere).

## Fases de demonstração (exemplos gradualmente mais complexos)

| Fase | Novidade | Peças (comportas / fixas) | Canteiros | Reservatório | Soluções com limite | Sem limite | Mudanças mínimas a partir do início |
|---|---|---|---:|---:|---:|---:|---:|
| 1 · Girar os trechos | giro (fase 1 aprovada) | 5 (0 / 0) | 1 | 8 | 1 (gasta 6) | 1 | 4 |
| 2 · Bifurcação | ramal para dois canteiros (fase 2 aprovada) | 8 (0 / 0) | 2 | 12 | 1 (10) | 1 | 5 |
| 3 · Comportas | abrir a comporta do caminho e fechar a que leva ao cano quebrado | 7 (2 / 2) | 1 | 8 | 1 (6) | 1 | 5 |
| 4 · Reservatório | o caminho longo, já quase montado, gasta 9 gotas e só há 6: precisa achar o curto | 11 (2 / 3) | 1 | 6 | 1 (5) | 3 (12/9/5) | 3 |
| 5 · Três canteiros | fase 3 aprovada, com trechos compartilhados, comporta e reservatório justo (sobra 1) | 13 (1 / 0) | 3 | 17 | 1 (16) | 1 | 9 |
| 6 · Dois caminhos | o canteiro de cima tem duas entradas: qualquer caminho serve, os dois juntos esgotam a água | 16 (2 / 1) | 2 | 14 | **2** (13/13) | 3 (18/13/13) | 7 |

As contagens vêm do solucionador embutido no próprio HTML. Ele explora todas as montagens que a água alcança e só aceita as que regam todos os canteiros sem vazar e dentro do reservatório. "Sem limite" mostra quantas montagens funcionariam com água infinita, ou seja, o que o reservatório elimina.

## Verificação reprodutível

```
node --test docs/esteira/tickets/piloto-01/prototipo-12/verificar-canais.mjs
CANAIS_NAVEGADOR=1 node --test docs/esteira/tickets/piloto-01/prototipo-12/verificar-canais.mjs
```

Resultado em 18/12/2026, com o arquivo do sha256 acima: **8 de 8 PASS**.

- **Motor:** 6 fases. Todas resolúveis, nenhuma começa resolvida. Toda solução aplicada vence na simulação, com o gasto igual ao do solucionador. As fases 1 e 2 são idênticas às aprovadas. A complexidade cresce: comporta obrigatória na fase 3, reservatório decisivo na fase 4, três canteiros com reservatório justo na fase 5, duas soluções na fase 6. Vazamento gasta água e comporta fechada não vaza.
- **Dica:** o 1º pedido nunca destaca peça. Seguir só o 2º nível, um toque por vez, resolve as 6 fases, o que mostra que a dica sempre aponta progresso.
- **Navegador (Chromium/Playwright + axe-core):** 320 × 640, 390 × 844, 1280 × 800 e paisagem 740 × 360, nas 6 fases. Resultado: 0 violações WCAG 2.0/2.1/2.2 A e AA, 0 alvos menores que 44 × 44 px (a casa da grade tem cerca de 47 px em 320 px), 0 rolagem horizontal e 0 erros de console. Também passaram:
  - cada fase jogada só por toques nas peças e na nascente, até "Muito bem!", com movimento reduzido;
  - teste sem vitória seguido de toque numa peça: a água seca e o reservatório volta cheio;
  - Enter gira o cano em foco e as setas movem o foco entre as peças;
  - Como jogar não marca dica;
  - Dica sem destaque no 1º pedido e com um destaque no 2º.
- **Autocontido:** nenhum recurso de rede. Arte vetorial feita no próprio arquivo (PAL-09: própria, sem atribuição externa, custo zero). Fonte do sistema. 34,8 kB no total, muito abaixo do orçamento PAL-10.

## Acessibilidade e controles

- Cada cano e comporta é um botão com nome falado: "Cano curvo, liga embaixo, à direita, linha 2, coluna 2. Girar." ou "Comporta fechada, linha 3, coluna 4. Abrir." O nome informa se a peça está com água.
- A nascente é um botão ("Nascente: soltar a água. Reservatório com 6 gotas."). O botão **Soltar água** é a alternativa fora do tabuleiro.
- O resultado de cada teste é anunciado em região viva: "0 de 1 canteiro regado. A água acabou."
- Peças fixas não recebem foco e têm rebites para indicar que não giram.
- Teclado: Tab percorre as peças, Enter ou Espaço age, setas movem o foco pela grade.
- Pausa em diálogo, com Continuar, Como jogar e Recomeçar a fase. Abrir a pausa durante o percurso conclui o teste na hora, sem perder o resultado. O mesmo acontece ao ocultar a aba.

## Limites deste protótipo

- **Não é a integração.** Não há HUD da plataforma, contador de tempo, estrelas, mapa, retomada nem as 15 fases por nível. Isso é do ticket 13 (PIL-P04-02/04), depois deste aceite.
- A **Bancada de avaliação** e o gancho `window.__canais` existem só para o aceite e os testes. Não vão para a integração do ticket 13.
- O medidor de gotas e a tela "Muito bem!" são simplificações locais. Na integração, a comemoração usa o componente compartilhado (JOG-V2-03) e as estrelas seguem EST.
- Não verificado por máquina, fica para o aceite no aparelho: leitor de tela real, toque em celular físico, ampliação de texto a 200% e se a criança entende o objetivo e quer avançar.

## Decisões para o aceite humano

1. **Ordem de abertura das comportas.** O registro original da fase 3 cita "ordem de abertura das comportas". Na v1, a ordem em que a criança mexe nas comportas não muda o resultado. A decisão é *quais* comportas ficam abertas quando a água é solta, e o reservatório impede abrir tudo. Uma ordem que importe exigiria soltar a água várias vezes na mesma tentativa, com o reservatório dividido entre as soltas. Opções:
   - (a) aceitar como está;
   - (b) pedir uma v2 com soltas sucessivas e ordem significativa, mais difícil de entender aos 4–8 anos.
2. **Custo da água.** 1 gota por trecho e 2 por vazamento, com número e barra visíveis. Opções: (a) manter; (b) esconder o número e deixar só a barra.
3. **Teste por toque na nascente, sem fluxo imediato.** Esta é a mudança central em relação à versão aprovada. O registro original diz "tocar na comporta libera a água". Na v1, quem libera é a comporta da nascente, com volante, ou o botão Soltar água. As comportas do caminho só abrem e fecham, e o efeito aparece no próximo teste. Opções: (a) manter; (b) tocar numa comporta do caminho também soltar a água; (c) mostrar uma prévia sem gastar água enquanto a criança monta.
4. **Peças fixas** (bifurcação e cruzamento com rebites). Opções: (a) manter como recurso para guiar o desenho das fases; (b) tornar tudo girável.
5. **As seis fases como referência de progressão** para a matriz de 4 níveis × 15 fases do ticket 13: giro → bifurcação → comportas → reservatório → trechos compartilhados → escolha entre caminhos.

O aceite deve citar a versão (revisão v1 e o sha256 acima). Correções pedidas geram nova versão com novo hash, antes de liberar o ticket 13.

## Roteiro de aceite no celular (dados fictícios, sem conta)

1. Abrir o HTML no celular, em retrato. Jogar as fases 1 a 6 sem a bancada.
2. Fase 1: entender o objetivo sem ler instruções? Tocar na nascente, ver até onde a água chega, corrigir e testar de novo.
3. Fase 3: perceber a diferença entre comporta aberta e fechada e o efeito de cada uma.
4. Fase 4: completar primeiro o caminho longo, ver a água acabar e encontrar o caminho curto.
5. Fase 6: resolver por um caminho, apertar **De novo** e resolver pelo outro.
6. Dica 1× (só orientação) e 2× (uma peça destacada). Pausa → Como jogar → Continuar.
7. Virar para paisagem. Ligar o "reduzir movimento" do sistema ou da bancada e conferir que o resultado aparece sem animação.
8. Registrar: versão/sha256, aparelho, o que confundiu, decisões 1–5 e o aceite ou as correções pedidas.

## Aceite humano — 18/12/2026

**Decisão do humano responsável:** revisão v1 (sha256 `060e40901ac5f91243c0615e806dddc99e66423c8a05547789bdc5eecca6ff8b`) jogada no celular e **aprovada**, sem correções pedidas. A aprovação vale para a v1 como está, isto é, com a opção (a) das decisões 1 a 4 e a progressão da decisão 5:

1. Ordem das comportas: vale *quais* comportas ficam abertas ao soltar a água, sem ordem no tempo.
2. Custo da água: 1 gota por trecho e 2 por vazamento, com número e barra visíveis.
3. A água é solta pela nascente (volante) ou pelo botão Soltar água; as comportas do caminho só abrem e fecham.
4. Peças fixas com rebites mantidas.
5. As seis fases são a referência de progressão para a matriz do ticket 13.

Não registrado pelo humano: modelo do aparelho e pontos de confusão. Leitor de tela e texto a 200% continuam para o ticket 19. A aprovação do protótipo não equivale ao aceite integrado do ticket 13 (PIL-P04-04).
