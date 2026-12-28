# Perfil mínimo dos jogos digitais — referência de projeto

> **Vale só para jogos digitais.** Aqui se usa **bloco**, nunca "faixa etária": **Bloco 1** = fases 1–5, 7–9 anos; **Bloco 2** = fases 6–10, 10–12 anos; **Bloco 3** = fases 11–15, 13–15 anos. **Faixa etária** (5–6, 7–9, 10–12) é termo exclusivo das Atividades Reais e continua igual. Neste documento, "faixa" sozinha quer dizer a idade do bloco.

**Estado: APROVADO PELO PRESIDENTE (22/12/2026), hipóteses pendentes de validação profissional.** Revisão 4, com as correções objetivas das [revisões finais](#revisões-finais-após-a-aprovação-22122026). Pela decisão do Presidente de 22/12/2026, cada faixa ganha um nível mínimo como referência dos especialistas. Também em 22/12, o Presidente trocou as faixas da régua dos **jogos digitais** para **7–9, 10–12 e 13–15**. Isso revê a [DEV-CAT-P02](ESPECIFICACAO.md) só para os jogos; as Atividades Reais seguem em 5–6, 7–9 e 10–12. **O app não muda**: não há filtro por idade, sugestão de nível, ajuste automático, campo ou consulta nova, e a P04 segue valendo. A decisão pode ser revista. Autores: Desenvolvimento Infantil e Pedagogia. Fontes: Pesquisa Científica. Motores: Especialista em Jogos. Auditor de Produto: **AJUSTE** na revisão 1 e na revisão 4 (§1, §3 e §5), com os erros corrigidos. Desenvolvimento Infantil e Pedagogia revisaram a coluna 13–15. Ninguém testou com crianças. A faixa descreve a **oferta**, não a criança: não mede capacidade nem diagnostica.

## 1. Mínimo de cada faixa

Cada valor é uma hipótese de projeto sobre o que a criança no **início** da faixa faz com conforto. No jogo, é o **teto de exigência do Fácil** no bloco daquela faixa. Onde a célula traz **A → B**, A é o teto da primeira fase do bloco e B, o da última; entre elas, o valor sobe sem passar de B. Marcas: **FONTE**, a fonte sustenta o valor; **HIP-T**, a fonte sustenta só a tendência; **HIP**, sem fonte.

| Dimensão | Bloco 1 (7–9) | Bloco 2 (10–12) | Bloco 3 (13–15) | Marca |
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

> **A faixa promete só o Fácil do seu bloco.** Em todas as fases do Fácil do bloco (1–5 para 7–9, 6–10 para 10–12, 11–15 para 13–15), cada dimensão fica **no máximo** no valor da faixa no §1 (na forma A → B, conforme a posição da fase no bloco) e no máximo do motor na ficha. Fica também **no mínimo** no piso de desafio do motor na ficha, para que o tocador ingênuo não vença (GOV-JOG-21-05). Médio, Difícil e Expert são desafio voluntário, sem promessa de idade. Um jogo pode declarar na ficha que **não atende** uma faixa, com motivo; o Presidente vê isso ao aprovar a ficha, sem consulta à parte.

`pequenos/medios/grandes` (`apps/api/prisma/trilhas-jogos.mjs`) passam a ser ids técnicos do bloco, sem relação com a idade, o que **relê DEV-CAT-P03** ("uma trilha por faixa"). Renomear os ids exige código e carga e fica pendente. A `faixaEtariaMin/Max` do catálogo (5–8, 5–12 e 4–10) diverge da régua; a carga não muda agora. Os jogos publicados continuam abertos a todos: a criança de 5–6 pode jogar, mas nenhum jogo novo é desenhado para ela.

## 4. Ficha obrigatória antes do protótipo (1 página)

| Campo | Conteúdo |
|---|---|
| Habilidade | Verbo observável e o que o jogo não ensina |
| Faixa | Faixa de cada bloco do Fácil; faixas **não atendidas**, com motivo; níveis e fases avaliados |
| Pré-requisito | Leitura, números e conceitos por bloco; ajuda do adulto (ler sim, decidir não) |
| Medida do motor | Por medida: função ou arquivo que a calcula, mínimo e máximo por faixa e valor previsto; mais toque a 320 px e leitura da instrução. Dimensões que não se aplicam levam o motivo |
| Estratégia e atalho | Como se resolve com a habilidade e qual atalho venceria sem ela |
| Sinais | Fácil, adequado e difícil demais, próprios do jogo |
| O Presidente reprova se… | o tocador ingênuo vence o Fácil do bloco; uma fase do Fácil passa o teto da faixa sem exceção declarada; o desafio cresce só em quantidade; numa partida do Fácil aparece um sinal de difícil demais na faixa declarada |

## 5. Aplicação em três jogos (limites HIP; valores do Fácil publicado; Cobrinha 14y, do laboratório)

| Jogo e medidas (teto: Bloco 1 · Bloco 2 · Bloco 3) | Situação do Fácil |
|---|---|
| **Memória** · pares / semelhança / sombras: 7/4/0 · 10/7/0 · a definir | Não passa do teto: F1 2/0/0, F5 4/2/0, F10 7/4/0, F15 10/7/0. **Início provavelmente fácil demais** para 7–9. A instrução tem 3 frases e passa a leitura de 7–9 |
| **Do menor ao maior** · números / maior valor: 7/999 → 9.999 · 10/99.999 · a definir | Não passa do teto: F1 até 9, F5 até 99, F6 até 293, F10 até 2.610, F15 até 94.553. **Fácil demais pelo currículo:** F2–F5 pedem 1º ano e F6–F10, 2º e 3º anos. A instrução tem 3 frases e passa a leitura de 7–9 |
| **Cobrinha 14y** · cobras / profundidade / livres: 6–10 / 3 a 5 / ≥ 2 · 10–16 / 5 a 9 / ≥ 1 · a definir (mínimo a máximo no bloco inteiro, não A → B) | F1/F8/F15: 10/13/16 cobras, profundidade 7/8/9, livres 1/1/2. F1 passa a profundidade e os livres de 7–9 (1 < 2); F8 cabe em 10–12. **Declara que atende a partir de 10 anos** e não promete 7–9 nas fases 1–5. A casa 8×8 mede 35,2 px: passa o obrigatório e fica abaixo da meta |

Na Cobrinha, tirar uma cobra só libera outras: o esforço é de busca, e converter profundidade em passos é HIP fraca. Pendências sem execução, a tratar no 14w: (1) o **mínimo** de desafio por faixa em cada um dos 16 jogos, porque o Fácil foi feito para começar aos 5 anos; (2) público no catálogo; (3) tema e linguagem para 13–15; (4) instruções de 3 frases; (5) erros de toque na Cobrinha. A V3 mantém o recorte de 5–7 anos com atividades; *Histórias em cenas* segue nela como prática opcional.

## 6. Regra de consulta

Com o perfil aprovado, o Especialista em Jogos aplica a ficha. **Pedagogia e Desenvolvimento Infantil só voltam** quando uma medida sai dos limites da faixa, surge dimensão sem limite aqui, o jogo declara faixa não atendida ou há objetivo educativo novo. A aprovação substitui, para esses casos, a convocação da etapa 1 da GOV-JOG-21-05. A etapa 1 da [esteira de jogos](../../esteira/ESTEIRA-JOGOS.md) foi atualizada em 22/12/2026. Mudar os limites é revisão deste documento.

## 7. Depende de profissional humano ou de observação

- Psicopedagogia ou psicologia do desenvolvimento: validar os mínimos.
- Professor alfabetizador: leitura e números, sobretudo na passagem da Educação Infantil para o 1º ano.
- Terapia ocupacional: toque e gesto em aparelho físico.
- Responsáveis: observar duração e sinais, com consentimento, sem registro pessoal no Git e sem coleta pelo app.
- Educador: avaliar domínio e transferência, que o app não demonstra.
- Preocupação persistente com uma criança vai a um profissional, não ao jogo.

## Decisões do Presidente (22/12/2026)

1. **Régua dos jogos:** Blocos 1, 2 e 3, para 7–9, 10–12 e 13–15 anos. Alcance confirmado: somente jogos digitais.
2. **Cobrinha 14y:** atende a partir de 10 anos; a direção aprovada não muda. Antes de gerar as 120 variantes, observar pelo menos duas crianças de 10–12 em F1 e F8.
3. **DEV-CAT-P03:** a faixa promete só o Fácil do bloco.
4. **Do menor ao maior:** sem ticket agora; a revisão do início fica no 14w, com os demais jogos.

## Revisões finais após a aprovação (22/12/2026)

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
