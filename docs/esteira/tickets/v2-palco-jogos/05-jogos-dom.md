# 05 — Jogos em DOM no palco (absorve o ticket 01a de V2-JOGOS-2D)

04B aprovado pelo responsável no celular em 06/12/2026. Retomar este ticket após [V2-PALCO 05A](05a-retirada-catalogo.md). O próximo lote visual cobre Letra inicial, com DIF/EST no motor de Escolha. O aceite artístico anterior de Adivinha pela pista permanece como registro.

**Dificuldade progressiva · decisão L3 de 06/12/2026 · DIF-01 a 10 (A/A/A/C/B/A/B/A/A/B).** Esta revisão prevalece sobre regras anteriores de mundos e tempo. Um cenário por título, 15 fases iniciais e dificuldade crescente. Bosque do Crepúsculo nas 15 fases da Trilha, com obstáculos e percursos existentes. Vale da Lua e Reino dos Cristais ficam para expansão. O catálogo exibe apenas conclusão. A seleção e a retomada ficam no jogo.

- Tempo obrigatório em todos os jogos desde a fase 1, inclusive repetições, sem opção de desativar. Usar a mesma regra em todos os motores, com tempo-base calibrado por fase. Iniciar na primeira ação válida. Suspender em pausa, dica, instruções, carregamento ou segundo plano, sem descontar duas vezes pausas sobrepostas. Indicador circular discreto com segundos legíveis, contraste, texto acessível e movimento reduzido.
- Ao zerar, encerrar a tentativa e oferecer nova tentativa ou saída. Sem avanço, bônus ou perda de progresso anterior. Objetivo atingido antes do limite congela o tempo até a confirmação, inclusive em reenvio. Após cada par de expirações consecutivas na mesma fase e pessoa, somar 20% do tempo-base até +60% (2/4/6 expirações). Reinício manual não conta como expiração. Limpar a ajuda após sucesso.
- DIF-07 usa estrelas visuais por fase. Aplicar EST-01 a EST-05 conforme E5-F06 e E5-F04 da especificação de Desenvolvimento.
- DIF-10: desenvolver a contagem compartilhada junto aos lotes visuais do 05. Incluir a Trilha na integração e regressão da mesma entrega. Testar primeira e última fase, limite exato, pausas sobrepostas, 2/4/6/8 expirações, retomada, teclado e confirmação tardia. Homologar tempos e dificuldade por jogo antes de liberar.



**Demanda:** `V2-PALCO` · **Status:** COMPLETED em 07/12/2026: todos os lotes visuais homologados no aparelho pelo responsável; QG-2 PENDENTE_ENTREGA (fecha no 07). Fatia 1 de DIF/EST homologada em 06/12/2026. Primeiro lote visual (Traçado + Memória) concluído tecnicamente. Memória foi aprovada em aparelho pelo responsável e Ligue os pontos tem regressão técnica registrada. · **Depende de:** 04B homologado, 01B integrado e 05A para retomar · **Risco:** médio.

**Fonte:** [spec](spec.md) e [ADR-020](../../../arquitetura/DECISOES.md).

**Entrega:** Tema, cena de borda a borda, controles imersivos e retorno em CSS/SVG por motor (PAL-07 + PAL-IM), em lotes, **sem barra superior/inferior genérica**. A tabela histórica de motores e jogos é a do [ticket 01a](../v2-jogos-2d/01a-perfil-jogos-existentes.md), agora absorvido aqui: memória, labirinto, ordenação, sudoku, robô, escolha, cores, contagem, classificação, diferenças e traçado. O recorte vigente segue os lotes de jogos ativos abaixo. Primeiro lote de referência: Ligue os pontos e Memória de figuras (o 01B terá feito a prova de encaixe; **não reimplementar o mesmo HUD/tema**). Seguir com os demais motores em **lotes de 2–3**, validação curta por motor e identidade temática própria, sem reutilizar a mesma arte genérica.

**Aceite:** PAL-07; PAL-ACE-01, 02 e 05; **J2D-VIS-ACE-01 a 03** em cada motor (transferidos do 01a); `check:e5`, `smoke:e5` e `check:peso-2d` sem regressão.

### Aceite de EST-01 a EST-05

- Validar resultados exatamente em 50% e 75% do tempo-base e logo acima de cada limiar. Com tempo extra, confirmar uma estrela ao concluir acima do tempo-base e dentro do limite adaptado.
- Validar conclusão rápida após dica, expiração, abandono e reinício. O limite de dica vale para a tentativa que a usou.
- Repetir com desempenho menor, igual e maior. Conferir melhor avaliação persistida, primeira descoberta única e saldo resgatável intacto, inclusive em reenvios e conclusões concorrentes. Cobrir a exibição no jogo e a distinção dos itens coletados na Trilha.

## Execução no Claude Code

Um ticket por sessão. `/implementar` este ticket (tdd, QG-1, revisao-codigo, verificador; QG-2 só se casar com qg2NoTicket). Preservar progresso, saldo e histórico. Commit e publicação são do humano.

## Complemento obrigatório — identidade própria (2026-12-05)

**Pré-requisito:** ticket 01B e portão 04B homologados. **Opção A aprovada:** não reaplicar uma casca única com a mesma cor em onze motores. Compartilhar semântica e acessibilidade de Sair, Dica, Como jogar, progresso, pausa/reinício e estados, mas desenhar **paleta, cenário, aparência de controles e resposta visual coerentes por jogo**. Usar CSS/SVG/elementos próprios ou gratuitos com licença conferida, sem Pixi desnecessário nos jogos DOM. Abrir lotes por motor com demonstração real, capturas em retrato/paisagem e PAL-IM-ACE antes de avançar. O primeiro lote de prova (Ligue os pontos e Memória) **não** representa aprovação automática dos demais.

Ordem após 05A, com aceite artístico por título e validação por lote:

1. Escolha: Letra inicial.
2. Labirinto: Caminhos e labirintos e Entrega no jardim.
3. Ordenação: Histórias em cenas, Forme a palavra e Do menor ao maior.
4. Sudoku de figuras, entregue na dupla com Do menor ao maior. Robô com setas sai do catálogo no 05B.

Traçado e Memória já foram tratados no primeiro lote. Contagem, Cores, Classificação e Diferenças deixam de ter jogos ativos após 05A e saem dos lotes visuais. Resolver apresentação por jogo.id e compartilhar comportamento por motor.

## Fatia 1 — DIF e EST em Trilha, Ligue os pontos e Memória (2026-12-06)

**Estado:** COMPLETED · **QG-1:** PASS · **QG-2:** PASS no ticket (gatilho `qg2NoTicket`: schema, migração, carga) · **Verificador:** PASS · **Fingerprint:** `sha256:d51debc2204a913aba112316a3115694a31bd62595c94747157d6438f34706af` · **Homologação:** APROVADA pelo responsável em 06/12/2026 para a entrega `dd9e746`.

Executar o primeiro lote visual do PALCO 05: regressão de Ligue os pontos (Traçado) e identidade de Memória de figuras conforme protótipo aprovado pelo responsável. A aprovação foi comunicada sem novos valores para os tempos-base nem decisão específica sobre a classificação de **Como jogar** como dica.

Entregue: tempo da tentativa com a mesma regra nos três títulos (largada na 1ª ação; pausa, dica, escolha de fase e segundo plano suspendem, sem dupla contagem); tempo esgotado encerra a tentativa com Tentar de novo e Sair; +20% do tempo-base a cada duas expirações seguidas, até +60%, zerado no sucesso (contagem no servidor); avaliação de 1 a 3 estrelas por fase (50%/75% do tempo-base, uma com dica), melhor resultado persistido, idempotente em reenvio e concorrência; saldo resgatável intacto. Pausa nova nos jogos DOM com tempo. Migração `20261206120000_tempo_estrelas_fase` só acrescenta colunas; fases concluídas antes ficam sem avaliação até a próxima conclusão.

Evidências: `smoke:e5` 75 checagens; `test:regras-tempo` 13; `cronometro-jogo` 8; `e2e:tempo-jogos` 3 cenários; `e2e:partida-2d` 26/26; `check:peso-2d` sem regressão; verificar-tela nas partidas do Ligue os pontos e da Memória sem achado (320/390/1280).

### Tempos-base iniciais (provisórios, `apps/api/prisma/tempos-jogos.mjs`)

| Fase | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Memória (20 s + 12 s/par) | 44 | 56 | 56 | 68 | 68 | 80 | 80 | 92 | 92 | 104 | 104 | 116 | 116 | 128 | 140 |
| Ligue os pontos (20 s + 4 s/ponto; 5 s de 2 em 2) | 40 | 44 | 48 | 52 | 56 | 60 | 68 | 76 | 84 | 92 | 120 | 130 | 145 | 155 | 170 |
| Trilha (40 s + 3 s × fase + 5 s/pedra) | 43 | 46 | 49 | 52 | 55 | 63 | 71 | 79 | 82 | 85 | 88 | 91 | 94 | 97 | 100 |

### Roteiro de homologação (no celular)

1. Em cada título, abrir a fase 1: o anel mostra o tempo-base e fica parado até o primeiro toque válido.
2. Jogar alguns segundos, abrir Dica, Pausar e trocar de aplicativo: o tempo não anda em nenhum deles.
3. Deixar o tempo zerar: aparece "O tempo acabou" com Tentar de novo e Sair; nada do progresso confirmado se perde.
4. Esgotar duas vezes seguidas na mesma fase: a nova tentativa abre com +20%; quatro, +40%; seis ou mais, +60%. Recomeçar pela pausa não conta.
5. Concluir rápido sem dica (até metade do tempo-base): 3 estrelas; concluir com dica: 1 estrela, e a melhor avaliação anterior continua.
6. Na Trilha, conferir que as estrelas de avaliação (comemoração e Escolher fase) não se confundem com as cinco estrelas coletadas.
7. Conferir que o saldo de estrelas das recompensas não muda depois de jogar.
8. Julgar se cada tempo-base da tabela está justo por fase; os valores ajustados viram a calibração do DIF-10.
9. Decidir: abrir "Como jogar" nos jogos DOM conta como dica (mesmo balão) e limita a 1 estrela. Manter assim ou separar?

### Riscos e atalhos (comentados no código)

- Limite da tentativa é o da última abertura por pessoa e fase: o reenvio tardio de uma repetição com tempo extra, depois de reabrir, pode voltar como tempo esgotado (a primeira conclusão é protegida).
- Expiração sem rede não conta para o acréscimo.
- O servidor confia no tempo ativo e no uso de dica informados pelo cliente; `/expirar` com chaves novas soma expirações.
- Migração aplicada só no banco local (editada antes de versionar, checksum local ajustado); a VPS recebe pela primeira vez.

**mensagemCommit:**

```
feat(jogos): tempo da tentativa e estrelas por fase em três títulos

Trilha das Estrelas, Ligue os pontos e Memória ganham tempo obrigatório com
pausas, expiração e acréscimo de até 60%, e avaliação de 1 a 3 estrelas com o
melhor resultado persistido. Tempos-base provisórios, a calibrar na homologação.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
```

### Aceite artístico do lote Traçado + Memória (06/12/2026)

Protótipo de **Memória de figuras** aprovado pelo responsável. Usar o [HTML jogável](referencia-05-memoria/Memoria-de-figuras.html) como referência de composição e interação e o [cenário WebP](referencia-05-memoria/mesa-memoria.webp) como recurso de produção. O cenário WebP é o mesmo embutido no HTML.

- Preservar a mesa de madeira, a janela com luar, a lanterna quente e as cartas verde-petróleo. Replicar o contraste e a linguagem dos controles da referência.
- Reutilizar o motor, as figuras do catálogo, o cronômetro e a avaliação por fase. O HTML usa emojis de amostra e duas densidades de tabuleiro para demonstrar o visual.
- Comparar a implementação e o protótipo com 4 e 20 cartas em retrato e paisagem. Validar legibilidade, alvos de toque, foco, marca persistente de par e movimento reduzido.
- Em **Ligue os pontos**, verificar a regressão da referência entregue no 01B e das regras DIF/EST.

### Primeiro lote visual — Traçado e Memória

**Estado:** COMPLETED · **QG-1:** PASS · **QG-2:** PENDENTE_ENTREGA · **Verificador:** PASS · **Fingerprint:** `sha256:fcc6c0c94c9cd79dfaf75af9672245eec5ac4ded3d636fc7bebe52e4b068d591` · **Homologação:** Memória de figuras aprovada pelo responsável em 07/12/2026 na entrega `7fe49cd`. A verificação de Ligue os pontos consta nas evidências técnicas, sem relato humano específico. · **Base:** `394af0f` em `develop`.

Memória de figuras usa o cenário WebP aprovado nas 15 fases. O número no verso permite seguir as dicas do catálogo. A frente mostra a figura local e seu nome, e o par encontrado mantém um visto. A placa exibe fase e pares, com pausa junto ao relógio e dica junto à mesa. O menu de pausa preserva o bloqueio da seleção de fase. Como jogar abre a dica já usada pela fatia 1 e a contagem continua suspensa até sair da pausa.

Evidências: QG-1 (lint, typecheck, testes afetados, `check:e4`, `check:e5`); `smoke:e5` 75 checagens após recarga oficial; `check:peso-2d` 307,3 kB na primeira abertura (meta 500); `e2e:tempo-jogos` 5 cenários, com 4 e 20 cartas nos seis tamanhos. QG-2 fica para o fechamento da entrega.

### Roteiro de homologação (no celular)

1. Abrir Memória de figuras, fases 1 e 15, em retrato e paisagem: mesa de madeira, janela com luar, lanterna, cartas verde-petróleo, número no verso, figura e nome na frente, visto no par.
2. Conferir placa (fase e pares), pausa junto ao relógio e dica junto à mesa. Em Como jogar, o tempo continua parado até Continuar.
3. Com a trilha ainda incompleta, a pausa não oferece Escolher fase.
4. Abrir Ligue os pontos e conferir se o caderno e o traço continuam como na referência do 01B, com o tempo da fatia 1.
5. Julgar se a mesa parece o protótipo aprovado.

**mensagemCommit:**

```
feat(jogos): dá à Memória a mesa aprovada no palco

Memória de figuras passa a usar o cenário e os controles do protótipo, com
cartas, visto do par e pausa na mesa. O motor, o tempo e o Ligue os pontos
permanecem.
```

### Lote visual — Letra inicial

**Estado:** COMPLETED · **QG-1:** PASS · **QG-2:** PENDENTE_ENTREGA · **Verificador:** PASS · **Fingerprint:** `sha256:2b1ebaedf512203576f1f37cbc1495641989ba86cd67ebe52652aac50029b8ce` · **Homologação:** PASS — responsável, 07/12/2026 · **Base:** `ce6a51e` em `develop`.

Após 05A, Letra inicial ganhou a gráfica aprovada, DIF/EST no motor de Escolha compartilhado e o cartaz da letra. Nomes continuam ocultos até o acerto, com rótulo acessível. Tempos-base provisórios: 25 s + 5 s por opção (35–65 s). Adivinha pela pista permanece fora deste lote (arte só como evidência do aceite).

### Aceite artístico de Letra inicial e Adivinha pela pista (07/12/2026)

O responsável aprovou [Letra inicial](referencia-05-escolha/Letra-inicial.html) e [Adivinha pela pista](referencia-05-escolha/Adivinha-pela-pista.html). Usar [gráfica](referencia-05-escolha/grafica.webp) para Letra inicial. A arte de Adivinha pela pista fica como evidência do aceite original.

Aplicar DIF/EST ao motor de Escolha compartilhado. Preservar as 15 fases, variantes, figuras e dicas de catálogo. Tempos e emojis dos HTMLs são demonstrativos. Manter nomes ocultos visualmente até o acerto, com rótulos acessíveis. Comparar abertura, escolha, dica e conclusão com a referência de Letra inicial. Em retrato e paisagem, validar letras e sílabas, alvos legíveis e fases de 2 a 8 figuras. Homologar Letra inicial no aparelho na rodada conjunta com Caminhos e labirintos e Entrega no jardim.

**Lote Letra inicial — Estado:** COMPLETED · **QG-1:** PASS · **QG-2:** PENDENTE_ENTREGA · **Verificador:** PASS · **Fingerprint:** `sha256:2b1ebaedf512203576f1f37cbc1495641989ba86cd67ebe52652aac50029b8ce` · **Homologação:** PASS — responsável, 07/12/2026 · **Base:** `ce6a51e` em `develop`.

### Roteiro de homologação (no celular) — Letra inicial

1. Abrir Letra inicial, fases 1 e 15, em retrato e paisagem: gráfica, cartaz com a letra/sílaba, figuras sem nome até o acerto.
2. Conferir que o tempo só começa na primeira escolha; Dica e Pausa suspendem; Como jogar na pausa.
3. Errar uma figura: marca temporária; acertar: nome aparece e a conclusão segue com estrelas.
4. Julgar se a gráfica e o cartaz parecem o protótipo aprovado.

Evidências: QG-1 (fingerprint `2b1ebaed…`); `smoke:e5` 75; `check:peso-2d` 307,8 kB; `e2e:tempo-jogos` 10/10 (cartaz + 2/4/6/8 figuras); `e2e:partida-2d` 26/26.

**mensagemCommit:**

```
feat(jogos): dá à Letra inicial a gráfica do palco

Letra inicial passa a usar o cenário e o cartaz do protótipo, com tempo da
tentativa e estrelas por fase no motor de Escolha. Os demais motores
seguem nos próximos lotes.
```

### Aceite artístico do lote Labirinto (07/12/2026)

Implementar Caminhos e labirintos + Entrega no jardim no PALCO 05. Depois homologar no celular os três títulos juntos: Letra inicial, Caminhos e labirintos e Entrega no jardim.

- [Caminhos e labirintos](referencia-05-labirinto/Caminhos-e-labirintos-raposa.html) usa [jardim lunar](referencia-05-labirinto/jardim-lunar.webp) e a raposa da Trilha para chegar ao portão.
- [Entrega no jardim](referencia-05-labirinto/Entrega-no-jardim-raposa-sem-bolsa.html) usa [jardim postal](referencia-05-labirinto/jardim-postal.webp) e a mesma raposa, sem bolsa. Passar pelas entregas antes de chegar à caixa postal.
- Reutilizar o atlas aprovado da Trilha, o motor de Labirinto e as regras DIF/EST. Preservar mapas, variantes e objetivos oficiais. Comparar os dois títulos em retrato e paisagem, nas fases 1 e 15. Conferir a silhueta da raposa nas casas menores, direção do movimento, dica, identificação da saída e entregas.

O lote Labirinto pode iniciar com o aceite artístico já registrado. Na rodada conjunta, executar os roteiros dos três títulos e registrar o resultado por jogo.

### Lote visual — Labirinto (Caminhos e labirintos + Entrega no jardim)

**Estado:** COMPLETED · **QG-1:** PASS · **QG-2:** PENDENTE_ENTREGA · **Verificador:** PASS · **Fingerprint:** `sha256:a7095ae6f4ec820adab4b2dc364b9707d9e77df040572d9629d087de3e50684b` · **Homologação:** APROVADA para Caminhos e labirintos e Entrega no jardim em 07/12/2026 (`ba7e031`) · **Base:** `8c23c33` em `develop`.

Os dois títulos usam o motor de Labirinto e mostram a raposa da Trilha (atlas do 04B), que vira para o lado em que anda, entre sebes. Caminhos e labirintos usa o jardim lunar e o portão ⚑. Entrega no jardim usa o jardim postal, as entregas ✉️ e a caixa postal 📬, e só conclui depois das entregas. O cenário vem do tema por jogo.id. O visual postal vem das entregas do conteúdo. Robô com setas segue sem tempo e no tema padrão. A placa mostra a fase, a pausa fica junto ao relógio, Como jogar e Escolher fase ficam na pausa, e Dica fica em verde. A dica tracejada aparece na casa e na seta. O primeiro passo dá a largada no tempo; esbarrar na sebe não conta. Mapas, variantes e objetivos do catálogo ficaram intactos.

Tempos-base provisórios: 20 s + 1 s por casa livre do maior mapa, iguais nos dois títulos.

| Fase | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Caminhos e Entrega | 31 | 35 | 43 | 51 | 59 | 69 | 79 | 91 | 103 | 117 | 131 | 145 | 159 | 173 | 173 |

Evidências:
- QG-1 (`qg1-2026-12-07T04-15-31-459Z.json`).
- `smoke-e5` PASS no mesmo fingerprint, depois de `db:carga-oficial` no banco local (`checagem-smoke-e5-jogos-2026-12-07T04-15-46-868Z.json`).
- Declaradas: `e2e:tempo-jogos` 15/15, `e2e:partida-2d` 26/26 e `check:peso-2d` 308,4 kB (meta 500), rodadas contra um build paralelo em :3002, porque o :3000 local está com um build antigo.
- `e2e:tempo-jogos` novo cobre Entrega no jardim ponta a ponta e os dois títulos nas fases 1 e 15 em 320×568, 390×844, 412×915, 768×1024, 1280×800 e 844×390.

Riscos:
- Na fase 15 (15×23), em 320×568 e no celular deitado, as casas ficam perto de 10 px, como no protótipo aprovado. Conferir a silhueta da raposa no aparelho.
- O catálogo segue dizendo "destino" e "ponto de entrega"; a tela diz "portão" e "caixa postal".
- Com uma entrega pendente, a mensagem diz "Faltam 1", igual ao protótipo.

### Roteiro de homologação (no celular): Caminhos e labirintos e Entrega no jardim

1. Abrir Caminhos e labirintos nas fases 1 e 15, em retrato e paisagem. Conferir o jardim lunar, a raposa, as sebes e o portão. Na fase 15, a raposa precisa ser reconhecível nas casas pequenas.
2. Andar pelas setas: a raposa vira para o lado em que anda. Esbarrar na sebe mostra um aviso e não dá a largada. O primeiro passo dá a largada no tempo.
3. Pedir Dica: a casa e a seta do próximo passo ficam tracejadas. Pausa e Dica suspendem o tempo.
4. Abrir Entrega no jardim nas fases 1 e 15: jardim postal, entregas ✉️ e caixa postal 📬. Chegar à caixa antes das entregas não conclui. Depois das entregas, a fase conclui com estrelas.
5. Julgar se os dois jardins parecem os protótipos aprovados. Registrar o resultado por jogo, junto com o de Letra inicial.

**mensagemCommit:**

```
feat(jogos): leva a raposa ao jardim em Caminhos e Entrega

Caminhos e labirintos e Entrega no jardim passam a usar os jardins e a raposa
da Trilha aprovados, com tempo da tentativa e estrelas por fase no motor de
Labirinto. Tempos-base provisórios, a calibrar na homologação conjunta.
```

Implementar Histórias em cenas + Forme a palavra no PALCO 05 com as referências aprovadas e DIF/EST no motor de Ordenação. Do menor ao maior segue na próxima dupla. Registrar o resultado pendente de Letra inicial.

### Aceite artístico da dupla de Ordenação (07/12/2026)

O responsável aprovou [Histórias em cenas](referencia-05-ordenacao/Historias-em-cenas.html), com [cinema de papel](referencia-05-ordenacao/cinema.webp), e [Forme a palavra](referencia-05-ordenacao/Forme-a-palavra.html), com [oficina de tipos](referencia-05-ordenacao/oficina.webp). Os WebPs foram extraídos dos HTMLs aprovados.

Aplicar DIF/EST ao motor de Ordenação para os dois títulos desta entrega. Preservar as 15 fases, variantes e regras do catálogo, incluindo peças excedentes e desfazer. Os símbolos dos protótipos são demonstrativos. Comparar as fases 1 e 15 em retrato e paisagem. Cobrir oito cenas entre dez e nove letras entre doze, encaixes legíveis, toque, teclado e correção da ordem. Homologar os dois títulos no aparelho.

### Lote visual — Ordenação (Histórias em cenas + Forme a palavra)

**Estado:** COMPLETED · **QG-1:** PASS · **QG-2:** PENDENTE_ENTREGA · **Verificador:** PASS · **Fingerprint:** `sha256:d6c65d7ab02701edc273a27c93817cd4501c53089ec224814bb0ecbf0d969140` · **Homologação:** APROVADA pelo responsável em 07/12/2026 para Histórias em cenas e Forme a palavra (`cc101f2`). · **Base:** `0ca3e28` em `develop`.

Histórias em cenas usa o cinema de papel; Forme a palavra usa a oficina de tipos. Os dois compartilham o motor de Ordenação com tempo e estrelas. Peças excedentes, Desfazer, teclado e nomes ocultos do catálogo ficaram intactos. Do menor ao maior segue no tema padrão, sem tempo, até a próxima dupla. A placa mostra a fase; pausa, Como jogar e Escolher fase ficam na pausa; Dica fica em verde.

Tempos-base provisórios: 20 s + 10 s por peça do maior conjunto (inclusive excedentes).

| Fase | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Histórias em cenas | 40 | 50 | 50 | 60 | 60 | 60 | 70 | 70 | 80 | 80 | 80 | 90 | 90 | 100 | 100 |
| Forme a palavra | 50 | 60 | 60 | 70 | 70 | 70 | 80 | 80 | 80 | 90 | 90 | 90 | 100 | 100 | 110 |

Evidências:
- QG-1 (`qg1-2026-12-07T12-41-39-331Z.json`).
- `smoke-e5` 77/77 PASS no mesmo fingerprint, depois de `db:carga-oficial` (`checagem-smoke-e5-jogos-2026-12-07T12-39-47-855Z.json`).
- `e2e:tempo-jogos` 20/20, `e2e:partida-2d` 26/26 e `check:peso-2d` 309,0 kB (meta 500), no build em :3000.
- `e2e:tempo-jogos` cobre Forme a palavra ponta a ponta (largada, ordem errada, Desfazer, estrelas) e os dois títulos nas fases 1 e 15 em seis telas.

Riscos:
- Na fase 15 (8 cenas / 9 letras), em 320×568 as peças ficam no mínimo de 44 px; conferir legibilidade no aparelho.
- Destaque visual da dica nível 2 é extra em relação ao motor textual antigo.
- Tempos-base provisórios, a calibrar na homologação (DIF-10).

### Resultado — Letra inicial

Homologação humana de Letra inicial aprovada pelo responsável em 07/12/2026 (entrega `2b1ebaed`). Caminhos e labirintos e Entrega no jardim já tinham sido aprovados em 07/12/2026 (`ba7e031`).

### Roteiro de homologação (no celular): Histórias em cenas e Forme a palavra

1. Abrir Histórias em cenas nas fases 1 e 15, em retrato e paisagem: cinema de papel, enunciado, espaços e cenas. Na fase 15, oito peças com intrusas e nomes ocultos.
2. Colocar uma peça: o tempo dá a largada. Encher fora de ordem mostra o aviso; Desfazer devolve as peças. Concluir rápido sem dica: 3 estrelas.
3. Pedir Dica duas vezes: o segundo nível aponta a próxima peça. Pausa e Dica suspendem o tempo.
4. Abrir Forme a palavra nas fases 1 e 15: oficina de tipos, letras em madeira. Na fase 15, nove letras com excedentes. Teclado (setas, Enter, Backspace) e toque.
5. Julgar se cinema e oficina parecem os protótipos. Registrar o resultado por jogo e o de Letra inicial, se ainda pendente.

**mensagemCommit:**

```
feat(jogos): leva Histórias e Forme a palavra ao cinema e à oficina

Histórias em cenas e Forme a palavra passam a usar os cenários aprovados, com
tempo da tentativa e estrelas por fase no motor de Ordenação. Tempos-base
provisórios, a calibrar na homologação. Do menor ao maior fica para a próxima
dupla.
```

Próximo: homologar no aparelho esta dupla (e Letra inicial, se ainda pendente). Depois, Do menor ao maior na próxima dupla de Ordenação.

### Dupla Do menor ao maior e Sudoku de figuras

O responsável aprovou o [protótipo Sudoku de figuras](referencia-05-sudoku/Sudoku-de-figuras.html) em 07/12/2026. Usar a [oficina de azulejos](referencia-05-sudoku/sudoku-ok.webp) como cenário e comparar as grades 4×4 e 6×6 em retrato e paisagem. O responsável também aprovou [Do menor ao maior v2](referencia-05-ordenacao/Do-menor-ao-maior-v2.html), com [pista das placas](referencia-05-ordenacao/pista-aprovada.webp). Implementar a dupla com DIF/EST e verificar as fases 1 e 15 em retrato e paisagem, incluindo dez números de cinco dígitos e Sudoku 6×6.

### Lote visual — Do menor ao maior + Sudoku de figuras

**Estado:** COMPLETED · **QG-1:** PASS · **QG-2:** PENDENTE_ENTREGA · **Verificador:** PASS · **Fingerprint:** `sha256:273ea3d0022b6acd5d579b11ac3cb7160e5156585a7fb029a5107c5344f6f595` · **Homologação:** PASS — responsável, 07/12/2026 · **Base:** `00120a3` em `develop`.

Do menor ao maior usa a pista das placas: enunciado e faixa azuis, placas douradas e algarismos alinhados no motor de Ordenação (variante `menor`). Sudoku de figuras usa a oficina de azulejos: mosaico verde-petróleo com casas creme, casas fixas em verde-claro, blocos marcados e bandeja de figuras. A primeira casa vazia já vem escolhida. Apagar casa e a mensagem ficam na faixa de controles, junto da Dica, como no rodapé do protótipo. Em paisagem, a bandeja fica numa coluna ao lado do mosaico. Colocar ou apagar uma figura dá a largada no tempo. Placa com a fase, pausa junto ao relógio, Como jogar e Escolher fase na pausa.

Tempos-base provisórios: Do menor ao maior com a regra da Ordenação (20 s + 10 s por número); Sudoku com 20 s + 8 s por casa vazia da maior grade.

| Fase | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Do menor ao maior | 50 | 50 | 60 | 60 | 70 | 70 | 80 | 80 | 90 | 90 | 100 | 100 | 110 | 110 | 120 |
| Sudoku de figuras | 52 | 60 | 68 | 76 | 84 | 116 | 132 | 148 | 164 | 180 | 188 | 196 | 204 | 212 | 220 |

Evidências:
- QG-1 (`qg1-2026-12-07T14-20-36-856Z.json`).
- `smoke-e5` PASS no mesmo fingerprint, depois de `db:carga-oficial` no banco local (`checagem-smoke-e5-jogos-2026-12-07T14-20-53-197Z.json`).
- Declaradas: `e2e:tempo-jogos` 25/25, `e2e:partida-2d` 26/26 e `check:peso-2d` 309,0 kB (meta 500), contra build paralelo em :3002 e API em :3003. O :3000 local tem build antigo e a API :3001 só aceita essa origem.
- `e2e:tempo-jogos` cobre o Sudoku ponta a ponta (largada, Apagar casa, estrelas) e os dois títulos nas fases 1 e 15 em seis telas (inclui dez números de cinco algarismos e o 6×6).

Riscos:
- No celular deitado (844×390), as casas do 6×6 ficam com cerca de 37 px, porque a altura limita o mosaico. Isso passa do mínimo de 24 px da WCAG 2.2 AA, mas fica abaixo da meta de 44 px. O e2e exige 36 px só nessa tela.
- Tempos-base provisórios, a calibrar na homologação (DIF-10).
- Apagar casa e a mensagem dependem das áreas de grade que `palco.module.css` define para o tema `sudoku`.

### Roteiro de homologação (no celular): Do menor ao maior e Sudoku de figuras

1. Abrir Do menor ao maior nas fases 1 e 15, em retrato e paisagem: pista, enunciado azul e placas douradas. Na fase 15, dez números de cinco algarismos legíveis.
2. Colocar o primeiro número: o tempo dá a largada. Ordem errada mostra o aviso; Desfazer devolve a placa. Concluir rápido sem dica: 3 estrelas.
3. Abrir Sudoku de figuras nas fases 1 (4×4) e 15 (6×6), em retrato e paisagem: oficina de azulejos, casas fixas em verde, blocos marcados, primeira casa vazia já escolhida.
4. Tocar uma figura: o tempo dá a largada. Apagar casa esvazia a casa. Dica aponta a casa. Pausa e Dica suspendem o tempo. Concluir: estrelas.
5. No 6×6 com o celular deitado, julgar se as casas estão fáceis de tocar.
6. Julgar se pista e azulejos parecem os protótipos. Registrar o resultado por jogo e o de Letra inicial, se ainda pendente.

**mensagemCommit:**

```
feat(jogos): leva Do menor ao maior à pista e o Sudoku aos azulejos

Do menor ao maior e Sudoku de figuras passam a usar os cenários aprovados, com
tempo da tentativa e estrelas por fase. Tempos-base provisórios, a calibrar na
homologação. Apagar casa fica na faixa de controles, junto da Dica.
```

### Revisão de catálogo (07/12/2026)

Robô com setas foi retirado do lote visual por sobreposição percebida com os jogos de percurso do jardim. [PALCO 05B](05b-retirada-robo.md) desativa o título. Seu protótipo fica arquivado. O substituto entra na curadoria com título a definir.

### Homologação final do ticket (07/12/2026)

O responsável aprovou no aparelho Letra inicial, Do menor ao maior e Sudoku de figuras. Com isso, todos os títulos ativos do palco DOM estão homologados e o ticket fica COMPLETED. QG-2 segue PENDENTE_ENTREGA e roda no [07](07-homologacao-higiene.md).
