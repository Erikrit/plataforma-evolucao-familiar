# Perfil mínimo dos jogos digitais — referência de projeto

> **PV3-05 (28/12/2026):** [planejamento futuro](../../produto/v3/PLANO-ESTRATEGICO.md) sem quota fixa de 15 fases por nível. As referências F1/F15, faixas, limites e medições abaixo continuam baseline V2; o realinhamento V3-F0 deve revisar a régua e os marcos proporcionais antes de implementar quantidades variáveis. Não alterar idades, teto/piso ou catálogo atual por esta decisão; validação profissional permanece pendente.

> **Vale só para jogos digitais.** A idade vem do **nível**: **Fácil e Médio** = 7–9 anos; **Difícil** = 10–12; **Expert** = 13–15 (GOV-JOG-28-03). As 15 fases de um nível são da mesma idade. **Faixa etária** (5–6, 7–9, 10–12) é termo exclusivo das Atividades Reais e continua igual. Neste documento, "faixa" sozinha quer dizer a idade do nível.

**Estado: APROVADO PELO PRESIDENTE (22/12/2026), hipóteses pendentes de validação profissional.** Revisão 5 (28/12/2026): a idade passa a vir do nível (§3); os valores do §1 não mudaram. A revisão 4 trouxe as correções objetivas das [revisões finais](#revisões-finais-após-a-aprovação-22122026). Pela decisão do Presidente de 22/12/2026, cada faixa ganha um nível mínimo como referência dos especialistas. Também em 22/12, o Presidente trocou as faixas da régua dos **jogos digitais** para **7–9, 10–12 e 13–15**. Isso revê a [DEV-CAT-P02](ESPECIFICACAO.md) só para os jogos; as Atividades Reais seguem em 5–6, 7–9 e 10–12. **O app não muda**: não há filtro por idade, sugestão de nível, ajuste automático, campo ou consulta nova, e a P04 segue valendo. A decisão pode ser revista. Autores: Desenvolvimento Infantil e Pedagogia. Fontes: Pesquisa Científica. Motores: Especialista em Jogos. Auditor de Produto: **AJUSTE** na revisão 1 e na revisão 4 (§1, §3 e §5), com os erros corrigidos. Desenvolvimento Infantil e Pedagogia revisaram a coluna 13–15. Ninguém testou com crianças. A faixa descreve a **oferta**, não a criança: não mede capacidade nem diagnostica.

## 1. Mínimo de cada faixa

Cada valor é uma hipótese de projeto sobre o que a criança no **início** da faixa faz com conforto. No jogo, é o **teto de exigência** dos níveis daquela faixa. Onde a célula traz **A → B**, A é o teto da F1 do primeiro nível da faixa e B, o da F15 do último; entre elas, o valor sobe sem passar de B. Marcas: **FONTE**, a fonte sustenta o valor; **HIP-T**, a fonte sustenta só a tendência; **HIP**, sem fonte.

| Dimensão | 7–9 (Fácil e Médio) | 10–12 (Difícil) | 13–15 (Expert) | Marca |
|---|---|---|---|---|
| Passos à frente | 2 | 3 | 4 | HIP; tarefas de torre não transferem para tabuleiro visível com Desfazer |
| Itens na memória | 3 | 4 | 4 | HIP-T ([Gathercole 2004](https://doi.org/10.1037/0012-1649.40.2.177); a memória visual chega perto do nível adulto, 3 a 4 itens, por volta dos 10, [Riggs 2006](https://doi.org/10.1016/j.jecp.2006.03.009)) |
| Regras ao mesmo tempo | 2 | 2–3 | 3 | HIP-T (alternar regras é difícil até ~13, [Davidson 2006](https://doi.org/10.1016/j.neuropsychologia.2006.02.006)) |
| Leitura | frase curta com apoio visual | 1–2 frases ou 2 condições | parágrafo curto | HIP-T até 12 anos (alfabetização no 1º e 2º anos, [BNCC](https://basenacionalcomum.mec.gov.br/images/BNCC_EI_EF_110518_versaofinal_site.pdf)); HIP em 13–15 |
| Números | até 999 → até 9.999 | até 99.999 | naturais maiores e decimais finitos | FONTE curricular (EF02MA01, EF03MA01, EF04MA01, EF06MA01, [BNCC](https://basenacionalcomum.mec.gov.br/images/BNCC_EI_EF_110518_versaofinal_site.pdf)) |
| Toque: menor lado do alvo a 320 px | arrastar é opcional; meta 48 px | tocar e arrastar; meta 44 px | tocar e arrastar; meta 44 px | **Obrigatório: ≥ 24 px**, FONTE ([WCAG 2.5.8](https://www.w3.org/TR/WCAG22/#target-size-minimum)); metas por faixa, HIP-T: abaixo da meta não reprova, mas a ficha declara e o Auditor confere erros de toque ([Anthony 2012](https://doi.org/10.1145/2396636.2396671), [Vatavu 2015](https://doi.org/10.1016/j.ijhcs.2014.10.007)) |
| Duração de uma fase | ≤ ~5 min | ≤ ~8 min | ≤ ~10 min | HIP-T até 12 anos ([Betts 2006](https://doi.org/10.1080/09297040500488522)); HIP em 13–15. O tempo-base não é duração medida |
| Ajuda do adulto | explica na 1ª vez | quando a criança pede | nenhuma esperada | HIP-T: andaime ([Wood, Bruner e Ross 1976](https://doi.org/10.1111/j.1469-7610.1976.tb00381.x)); o adulto não decide a jogada |

As fontes são tarefas de laboratório com amostras estrangeiras: pares na mesa não são span, e profundidade não equivale a passos. A PNA foi revogada em 2023 e não é citada.

## 2. Sinais durante a partida

Os sinais servem para revisar a **fase**, nunca para avaliar a criança. Valem como padrão em mais de uma fase. São HIP, com enquadramento no fluxo ([Hamari 2016](https://doi.org/10.1016/j.chb.2015.07.045), estudantes mais velhos).

- **Fácil demais:** age sem olhar e acerta quase sempre; passa fases sem erro, pausa ou Dica; faz outra coisa enquanto joga.
- **Adequado:** olha antes de tocar; erra e muda a tentativa; consegue dizer por que escolheu; usa a Dica às vezes e segue.
- **Difícil demais:** toca ao acaso; repete o erro depois da Dica; pede que o adulto jogue; não sabe dizer o objetivo depois da demonstração; abandona.
- **Cansaço não é dificuldade:** se erra o que já fazia ou se agita, a resposta é pausar.

## 3. Regra editorial única

> **O nível diz a idade; a fase diz o avanço dentro dela.** Em todas as 15 fases, cada dimensão fica **no máximo** no valor da faixa do nível no §1 e no máximo do motor na ficha. Fica também **no mínimo** no piso de desafio do motor na ficha, para que o tocador ingênuo não vença (GOV-JOG-21-05). Um jogo pode declarar na ficha que **não atende** um nível, com motivo; o Presidente vê isso ao aprovar a ficha, sem consulta à parte.

| Nível | Idade | Papel |
|---|---|---|
| Fácil | 7–9 | Entrada: a F1 serve a quem acabou de fazer 7 anos |
| Médio | 7–9 | Consolidação: piso e identidade próprios, curva interna coerente até o teto da faixa, sem exigir superioridade ponto a ponto sobre o Fácil (PIL-P03-09..10) |
| Difícil | 10–12 | Do começo ao teto de 10–12 |
| Expert | 13–15 | Do começo ao teto de 13–15 |

A idade é **referência para criar e calibrar**, não trava: os quatro níveis seguem abertos a todos (PIL-P03-09), sem filtro nem sugestão automática. A criança de 5–6 pode jogar, mas nenhum jogo novo é desenhado para ela.

**O que esta regra substitui.** Até a revisão 4, a idade vinha da fase: 1–5, 6–10 e 11–15 do Fácil, com Médio, Difícil e Expert sem idade. Essa divisão nasceu em 26/11/2026 (DEV-CAT-P03), antes de existirem os quatro níveis (08/12/2026), e não foi revista quando eles entraram. O termo **bloco** sai de uso; os grupos de cinco fases só organizam o mapa. `pequenos/medios/grandes` (`apps/api/prisma/trilhas-jogos.mjs`) são ids técnicos desses grupos, sem relação com a idade.

## 4. Ficha obrigatória antes do protótipo (1 página)

| Campo | Conteúdo |
|---|---|
| Habilidade | Verbo observável e o que o jogo não ensina |
| Níveis | Idade de cada nível; níveis **não atendidos**, com motivo; fases avaliadas |
| Pré-requisito | Leitura, números e conceitos por nível; ajuda do adulto (ler sim, decidir não) |
| Medida do motor | Por medida: função ou arquivo que a calcula, mínimo e máximo por faixa e valor previsto; mais toque a 320 px e leitura da instrução. Dimensões que não se aplicam levam o motivo |
| Estratégia e atalho | Como se resolve com a habilidade e qual atalho venceria sem ela |
| Sinais | Fácil, adequado e difícil demais, próprios do jogo |
| O Presidente reprova se… | o tocador ingênuo vence; uma fase passa o teto da idade do nível sem exceção declarada; o desafio cresce só em quantidade; numa partida aparece um sinal de difícil demais na idade do nível |

## 5. Situação do catálogo publicado (medida em 28/12/2026, `04b2c51a`)

**O catálogo ainda não segue a regra do §3.** Nenhum jogo é recalibrado agora; a correção fica para a curadoria (14w), depois da V3 (GOV-JOG-28-02). Valores da variante mais fácil, por `npm run regua:niveis -w @pef/api -- --marcos`.

- **O Fácil atravessa idades.** Na métrica principal da régua, a F15 do Fácil exige mais que a F1 do Difícil em 12 dos 16 jogos. Nos outros quatro, empata em Jardim dos Cristais e Feira do Quintal e fica abaixo em Trilha das Estrelas e Cobrinha.
- **Os saltos ficam no meio do Fácil.** Sudoku: a grade passa de 4×4 para 6×6 na F6, com 8 → 12 casas vazias. Canais do Jardim: a primeira armadilha aparece na F8.

| Jogo e medidas (teto: 7–9 · 10–12 · 13–15) | Situação |
|---|---|
| **Memória** · pares / semelhança / sombras: 7/4/0 · 10/7/0 · a definir | Fácil: F1 2/0/0, F5 4/2/0, F10 7/4/0, F15 10/7/0. **Cabe em 7–9 na F10 e passa do teto na F15.** O Médio passa: já tem sombras na F5 (6/4/2). A instrução tem 3 frases e passa a leitura de 7–9 |
| **Do menor ao maior** · números / maior valor: 7/999 → 9.999 · 10/99.999 · a definir | Fácil: F1 até 9, F5 até 99, F6 até 293, F10 até 2.610, F15 até 94.553 com 10 números. **Começo fácil demais pelo currículo e F15 acima do teto de 7–9.** A instrução tem 3 frases e passa a leitura de 7–9 |
| **Cobrinha 14y** (laboratório) · cobras / profundidade / livres: 6–10 / 3 a 5 / ≥ 2 · 10–16 / 5 a 9 / ≥ 1 · a definir (mínimo a máximo na faixa) | O Fácil tem 10/13/16 cobras, profundidade 7/8/9 e livres 1/1/2 em F1/F8/F15: **é dificuldade de 10–12, e não de 7–9.** A direção aprovada em 22/12 não muda; na curadoria, decidir em que nível ela entra. A casa 8×8 mede 35,2 px: passa o obrigatório e fica abaixo da meta |

**Teste informal (28/12/2026):** uma criança de 7 anos achou fáceis as primeiras fases e difícil a partir da 8, em Trilha das Estrelas, Canais do Jardim e Sudoku; nível não informado. É uma criança só: pista, não validação. Se foi no Fácil, a dificuldade **não era esperada** por esta regra e coincide com os saltos acima.

**Pendências para o 14w:** (1) recalibrar os níveis de cada jogo pela regra do §3, incluindo o **mínimo** de desafio, porque o Fácil foi feito para começar aos 5 anos; (2) público no catálogo (`faixaEtariaMin/Max`, hoje 5–8, 5–12 e 4–10); (3) tema e linguagem para 13–15, agora só no Expert; (4) instruções de 3 frases; (5) erros de toque na Cobrinha; (6) mostrar ou não a idade ao lado do nível no app. A V3 mantém o recorte de 5–7 anos com atividades; *Histórias em cenas* segue nela como prática opcional.

## 6. Regra de consulta

Com o perfil aprovado, o Especialista em Jogos aplica a ficha. **Pedagogia e Desenvolvimento Infantil só voltam** quando uma medida sai dos limites da faixa, surge dimensão sem limite aqui, o jogo declara faixa não atendida ou há objetivo educativo novo. A aprovação substitui, para esses casos, a convocação da etapa 1 da GOV-JOG-21-05. A etapa 1 da [esteira de jogos](../../esteira/ESTEIRA-JOGOS.md) foi atualizada em 22/12/2026. Mudar os limites é revisão deste documento.

## 7. Depende de profissional humano ou de observação

- Psicopedagogia ou psicologia do desenvolvimento: validar os mínimos.
- Professor alfabetizador: leitura e números, sobretudo na passagem da Educação Infantil para o 1º ano.
- Terapia ocupacional: toque e gesto em aparelho físico.
- Responsáveis: observar duração e sinais, com consentimento, sem registro pessoal no Git e sem coleta pelo app.
- Educador: avaliar domínio e transferência, que o app não demonstra.
- Preocupação persistente com uma criança vai a um profissional, não ao jogo.

## Decisão do Presidente (28/12/2026) — GOV-JOG-28-03

A idade de referência dos jogos digitais é dada pelo nível: Fácil e Médio, 7–9; Difícil, 10–12; Expert, 13–15. Substitui os Blocos 1, 2 e 3 e a "faixa promete só o Fácil" (decisões 1 e 3 abaixo). As idades 7–9, 10–12 e 13–15 e os valores do §1 continuam.

## Decisões do Presidente (22/12/2026)

*As decisões 1 e 3, no que tratam de blocos, foram substituídas pela GOV-JOG-28-03.*

1. **Régua dos jogos:** Blocos 1, 2 e 3, para 7–9, 10–12 e 13–15 anos. Alcance confirmado: somente jogos digitais.
2. **Cobrinha 14y:** atende a partir de 10 anos; a direção aprovada não muda. Antes de gerar as 120 variantes, observar pelo menos duas crianças de 10–12 em F1 e F8.
3. **DEV-CAT-P03:** a faixa promete só o Fácil do bloco.
4. **Do menor ao maior:** sem ticket agora; a revisão do início fica no 14w, com os demais jogos.

## Revisões finais após a aprovação (22/12/2026)

*Registro da revisão 4. Onde se lê "bloco", vale a regra antiga; §5 citado é o daquela revisão.*

Cada especialista foi acionado uma vez, só com os trechos pedidos e os valores do Fácil (`apps/api/prisma` e laboratório 14y). Erro objetivo foi corrigido; discordância de julgamento fica como limitação, sem mudar valor.

| Revisão | Resultado | Correção feita |
|---|---|---|
| Desenvolvimento Infantil, coluna 13–15 do §1 | **COM ERRO OBJETIVO** (só a marca) | Leitura: a fonte (alfabetização no 1º e 2º anos) não sustenta 13–15. A marca passou a "HIP-T até 12 anos; HIP em 13–15". O valor não mudou |
| Pedagogia, coluna 13–15 do §1 | **SEM ERRO OBJETIVO** | Nenhuma. EF06MA01 (naturais e decimais finitos) sustenta o teto como FONTE curricular |
| Auditor de Produto, §1, §3 e §5 | **AJUSTE** (dois erros no §5) | Título do §5: a Cobrinha 14y é do laboratório, não do Fácil publicado. Cobrinha: F1 também passa os livres de 7–9 (1 < 2). A sessão também conferiu a profundidade medida, 7/8/9, que o texto dava como faixa |

**Limitações registradas (julgamento):**

- **Memória 4 em 13–15:** teto conservador. A memória de trabalho segue crescendo na adolescência; repetir o valor não quer dizer platô.
- **Regras 3 no início dos 13:** fica no limite de "difícil até ~13" (Davidson 2006), que compara crianças com adultos. É hipótese de projeto e há variação individual.
- **Números em 13–15:** "naturais maiores" não fixa máximo verificável, então a ficha do jogo declara o número. EF06MA01 é do 6º ano: teto conservador, não retrato do 8º e 9º anos.
- **Leitura em 13–15:** na prática é HIP.
- **Ajuda em 13–15:** Wood, Bruner e Ross estudaram crianças pequenas. "Nenhuma esperada" não impede pedir apoio, e a ajuda continua disponível.
- **Duração em 13–15:** sem fonte. Os sinais de cansaço do §2 prevalecem sobre o número.
- **Tetos do §5:** pares, cobras e profundidade são hipóteses de cada motor e não decorrem do §1. "Itens na memória" não se converte em pares.
- **Memória no §5:** o teto é um valor único por bloco, enquanto o §3 usa A → B. O teto de F1 e F6 não é verificável.
- **Cobrinha, F6:** a F6 não foi medida; como a profundidade cresce de 7 (F1) para 8 (F8), a F6 deve ficar em 7 ou 8, dentro do máximo 9. Jogos mede a F6 antes da integração.
- **Bloco 3:** os tetos do §5 estão "a definir", então F11–F15 ficam sem conclusão de conformidade.

Nenhuma revisão substitui a validação profissional do §7.
