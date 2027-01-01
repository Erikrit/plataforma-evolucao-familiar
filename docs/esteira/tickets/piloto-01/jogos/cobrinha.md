# Ficha — Cobrinha (Nó de saída)

Ticket: [14u](../14u-piloto-cobrinha.md). Regras: [ESTEIRA-JOGOS](../../../ESTEIRA-JOGOS.md) e [GOV-JOG-22-01](../../../ESTEIRA-JOGOS.md#gov-jog-22-01). Base: `463cb00`.

## Direção vigente

Em 22/12/2026, o Presidente reprovou a experiência do conceito 14u por manter o teto de seis cobras. A referência móvel mostra uma fase com 20 peças, corpos curtos e longos combinados e espaço que abre aos poucos conforme as saídas liberam caminhos. A direção aprovada para revisão é aumentar a quantidade e a variedade de escolhas mantendo toque e direção legíveis. Usar a referência para escala e ritmo, com criação original de tabuleiros e ativos. O [14x](../14x-cobrinha-mais-cobras.md) define a prova. O 14u permanece tecnicamente concluído e o aceite L2 abaixo é histórico.

Em 22/12/2026, depois de testar o laboratório, o humano **reprovou o conceito 14x**: a dificuldade ficou baixa. Nova direção: o Fácil adota a régua atual do Difícil 14x, o Médio adota a régua atual do Expert 14x, e Difícil e Expert ficam ainda mais difíceis. O tabuleiro pode crescer se for preciso. O [14y](../14y-cobrinha-regua-acima.md) define a prova. O 14x continua tecnicamente concluído (`7f25e84`), e o aceite L2 do Diretor no 14x passa a ser histórico.

Em 22/12/2026, depois de testar o laboratório na versão `3c77b17`, o humano **aprovou o conceito 14y**: régua um patamar acima, grade 8/8/9/10 e bloqueio sem revelar quem bloqueia. É um aceite intermediário de protótipo e jogabilidade, evidência de produto; não é a homologação integral, que continua no ticket 19. As pendências humanas da [decisão do Diretor 14y](#decisão-do-diretor-14y-l2-delegado-2212) seguem abertas: aparelho físico, criança real, leitor de tela, contraste medido, Dica e paisagem.

## Objetivo e perfil (vigente, sem mudança de público)

Planejamento de ordem: observar para onde cada cabeça aponta, perceber quem está no caminho e liberar as cobras na sequência que resolve. Público e faixa etária do catálogo vigente; sem promessa clínica.

## Mecânica no HEAD

- Grade 8×8 (célula = alvo de toque; 40 px em 320 px de largura). Toque em cabeça, corpo ou cauda tenta a saída na direção da cabeça.
- Bloqueada: contorno nas duas cobras e mensagem. Aceita: anda até sumir na borda (102 ms por casa). Saídas independentes correm juntas; uma cobra cujo caminho cruza outra que ainda sai é aceita e espera, sem atravessar (PIL-P03-08).
- Motor: `apps/api/src/desenvolvimento/jogos/tabuleiro-cobrinha.ts` (4 a 6 cobras, só tabuleiros solucionáveis); regras da partida e nomes/cores (6) em `apps/web/src/componentes/desenvolvimento/jogos/cobrinha/partida.ts`.
- Pendência transferida do 14t: a cauda desenhada como triângulo pode ler como seta e sugerir a direção oposta.

## Medidas do HEAD nas amostras (v0/v1)

| Nível | F1 cobras · casas ocupadas · prof. · livres | F8 | F15 |
|---|---|---|---|
| Fácil | 4 · 12 · 1 · 4 (nenhum bloqueio) | 5 · 16–18 · 3–4 · 2 | 6 · 26–29 · 3–5 · 1–2 |
| Médio | 6 · 27–28 · 3 · 2–3 | 6 · 35–36 · 3 · 2 | 6 · 43–44 · 3 · 2 |
| Difícil | 6 · 29–30 · 4 · 1–2 | 6 · 37–38 · 4 · 1 | 6 · 45–46 · 4 · 1 |
| Expert | 6 · 31–32 · 5 · 2 | 6 · 39–40 · 5 · 2 | 6 · 47–48 · 5 · 2 |

Leitura: o tabuleiro começa vazio (Fácil F1 com 19% das casas e nenhuma decisão); o Fácil F1–F5 tem 4 cobras curtas; de Médio a Expert o que muda é só profundidade fixa por nível e casas ocupadas. Com 6 cobras, a profundidade máxima é 6 e o Expert já parte de 5.

## Parecer de Jogos (Especialista, 22/12, consolidado conforme GOV-JOG-22-01)

- **Conceito:** manter 8×8 e até 6 cobras; trocar cobras curtas e espalhadas por cobras longas, curvas e entrelaçadas desde o Fácil F1, para o tabuleiro já começar ocupado. A densidade vem do comprimento e do cruzamento de caminhos, não da quantidade. Subir para 7 ou 8 cobras foi descartado neste piloto: mexe na validação do motor e na identificação por cor e nome. Grade maior também foi descartada: o alvo de toque fica abaixo de 40 px em 320 px.
- **Alvos por amostra:** `ALVOS_14U` e `PISOS_14U` em `apps/api/scripts/lab-jogos-cobrinha-14u.mjs`. Fácil F1 com 5 cobras e cerca de 40% das casas; Médio com profundidade 3 a 5; Difícil 5 a 6; Expert 6 (cadeia completa) com 1 livre.
- **Régua:** profundidade (prova estrutura, não planejamento), casas ocupadas (sozinha não prova nada), livres no início (só a 1ª decisão), armadilhas (a heurística "cabeça com espaço" falha), ordens válidas e tocadores simulados. O tocador aleatório erra em média ≤ 2 no Fácil, ≥ 2 no Médio, ≥ 4 no Difícil e ≥ 6 no Expert. Os tocadores por leitura e por espaço à frente erram em ≥ 60% dos tabuleiros Difícil e Expert. O deliberado não erra. A distância entre eles cresce a cada nível.
- **Ajustes após medição (Jogos, mesmo dia):** (1) o Fácil F15 com profundidade 3 não fica com ≤ 2 erros em 1.500 reinícios da busca; o teto passou a ser 3 nessa fase, e a curva continua crescente. (2) "Cabeças frente a frente" não tem solução (as duas se bloqueiam), então saiu e entrou **cabeças convergentes**: pares de caminhos até a borda que se cruzam, ≥ 1 no Difícil e ≥ 2 no Expert. Profundidade 6 com 6 cobras implica ordem única, e isso foi aceito.
- **Para o Auditor:** direção legível sem texto; cauda × seta; toques rápidos; saída sem espera artificial; recuperação após bloqueio; 320 px, teclado e movimento reduzido; distinção de 6 cobras longas.
- **Consultas:** nenhuma obrigatória. UX/Inclusão só se o Auditor levantar dúvida sobre cauda ou distinção. Arquitetura só se o limite de 6 cobras for revisto.

## Protótipo (executor)

Entrada `cobrinha-no-saida@14u` no laboratório 14t. São 24 tabuleiros de fixture que passam pelo mesmo `validarConfiguracao`/`montarConteudo` do motor e usam a fase editorial, o tempo, o tema e o tabuleiro reais. Catálogo, carga e fluxo público não mudam. Os tabuleiros vieram de uma busca local fora do repositório, e o teste `apps/api/scripts/lab-jogos-cobrinha-14u.test.mjs` fixa as medidas (JQ2).

Medidas (v0/v1; tocador aleatório em 1.000 partidas, que não repete o mesmo toque inútil até a próxima saída):

| Nível F | cobras | casas | prof. | livres | armadilhas | convergentes | ordens | aleatório (erros · sem erro) | leitura | espaço |
|---|---|---|---|---|---|---|---|---|---|---|
| facil F1 | 5/5 | 27/26 | 2/2 | 3/3 | 1/1 | 1/0 | 25/30 | 1.59/1.40 · 21%/22% | 4/3 | 2/1 |
| facil F8 | 6/6 | 34/31 | 2/2 | 3/3 | 1/1 | 0/0 | 120/120 | 1.95/1.94 · 17%/19% | 1/2 | 0/3 |
| facil F15 | 6/6 | 38/37 | 3/3 | 3/3 | 1/1 | 3/1 | 45/40 | 2.66/2.88 · 8%/6% | 2/3 | 0/0 |
| medio F1 | 6/6 | 36/40 | 3/4 | 2/2 | 3/2 | 1/1 | 48/18 | 3.46/4.30 · 6%/2% | 1/4 | 2/0 |
| medio F8 | 6/6 | 41/44 | 4/4 | 2/2 | 1/2 | 2/2 | 14/9 | 4.43/4.83 · 2%/2% | 1/9 | 0/4 |
| medio F15 | 6/6 | 45/46 | 5/5 | 1/1 | 1/1 | 3/4 | 5/4 | 5.82/5.97 · 1%/1% | 3/8 | 1/1 |
| dificil F1 | 6/6 | 46/46 | 5/5 | 1/1 | 4/3 | 1/2 | 2/5 | 6.79/6.02 · 0%/0% | 3/9 | 3/3 |
| dificil F8 | 6/6 | 48/49 | 5/5 | 1/1 | 2/2 | 2/1 | 4/4 | 6.26/6.05 · 1%/0% | 3/2 | 2/2 |
| dificil F15 | 6/6 | 49/48 | 5/5 | 1/1 | 2/2 | 1/2 | 2/3 | 6.75/6.56 · 1%/0% | 7/1 | 4/1 |
| expert F1 | 6/6 | 50/51 | 6/6 | 1/1 | 3/3 | 2/2 | 1/1 | 7.59/7.58 · 0%/0% | 5/7 | 0/3 |
| expert F8 | 6/6 | 52/53 | 6/6 | 1/1 | 3/3 | 2/2 | 1/1 | 7.44/7.42 · 0%/0% | 2/8 | 3/6 |
| expert F15 | 6/6 | 56/54 | 6/6 | 1/1 | 3/3 | 3/3 | 1/1 | 7.59/7.35 · 0%/0% | 8/3 | 1/3 |

**Comparação com o HEAD (mesma régua):**

| Nível | Casas F1→F15 | Erros médios do aleatório F1 · F8 · F15 |
|---|---|---|
| Fácil | 12 → 26–29 | 0 · 2.9–3.3 · 4.8–5.9 |
| Médio | 27–28 → 43–44 | 4.1–4.2 · 4.0–4.6 · 4.4–5.0 |
| Difícil | 29–30 → 45–46 | 5.3–5.7 · 5.6–6.1 · 5.7–5.8 |
| Expert | 31–32 → 47–48 | 5.5–5.6 · 5.4–5.7 · 5.7 |

No HEAD, o Fácil F1 começa vazio e sem decisão (100% das partidas aleatórias sem erro), o Fácil F15 já é mais difícil que o Médio F1 e o Expert não se separa do Difícil. No protótipo, o tabuleiro começa ocupado e os níveis se separam sem sobreposição de faixas no Fácil e no Expert.

**Referências positivas (Sudoku, Canais do Jardim, Do menor ao maior, Memória; ESTEIRA-JOGOS § 5):** outras mecânicas, então a régua da Cobrinha não se aplica a elas e não houve medição comparável. Pelo parecer de Jogos, o protótipo aproxima a Cobrinha do que essas referências têm de bom: escolha com consequência desde a primeira fase (como no Sudoku); dependência de ordem com armadilhas explícitas (como nos Canais); regra única e clara com densidade crescente (como no Do menor ao maior). Diferente da Memória, a carga é de leitura espacial, não de memória. O HEAD serve de base de comparação, **não** de referência positiva. A comparação com as referências é qualitativa; a prova jogável com elas fica para a curadoria do 14w.

**Limite medido:** Difícil (6,0–6,8) e Expert (7,4–7,6) ficam em platô dentro do nível. Com 6 cobras, o Expert já parte da cadeia completa (profundidade 6, ordem única), e o que sobe de F1 a F15 é só a ocupação, que a régua não aceita como prova de desafio. Dentro desse limite, o desafio do Expert vem de achar a única cobra livre a cada passo, não de escolher entre ordens.

## Auditoria de jogabilidade (Auditor de Produto independente, 22/12, 12:51–13:20)

O auditor jogou no Chromium via Playwright, com toque, clique e teclado, no laboratório em loopback. Ele não é autor do protótipo. A partida deliberada foi conduzida por script que lê os aria-labels; não é uma pessoa jogando. Evidência local (pasta ignorada pelo Git, como no 14t): `docs/esteira/evidencias/PILOTO-01/lab-jogos/14u/`, com 16 arquivos listados em `SHA256SUMS` (inclui `log_rerun2.json`, repetição de conferência do HEAD Fácil F1). Rastreio de cada linha da tabela:
- Protótipo fácil F1 v0, fácil F15 v1 e médio F8 v0: `log_proto_facilF1.json` (sha256:d21da869…), refeitos com o painel oculto.
- Protótipo difícil F1 v1, difícil F15 v0, expert F8 v1 e fácil F1 v1 a 320 px: `log_proto_main.json` (sha256:787853cb…), mais capturas `*_fim.png`. Nessa rodada, o ocultador do painel do laboratório falhou. O painel só cobre o canto inferior direito, e o caso que ele atrapalhou (fácil F15) foi refeito; nas demais amostras, o resultado vale com essa ressalva.
- HEAD: `log_head.json` (sha256:641812ae…). Toques rápidos: `log_rapid2.json` (sha256:2e0ee0e6…). Teclado, movimento reduzido e bloqueio: `log_a11y.json` (sha256:bfa7f748…).
- Medida das casas a 320 px: o script `a11y.mjs` imprime `getBoundingClientRect`; a saída ficou só no console do auditor, sem log. Basta rodá-lo de novo para reproduzir.

| Versão | Amostra | Viewport | Ingênuo: toques → bloqueios | Erros deliberados | Concluiu |
|---|---|---|---|---|---|
| Protótipo | fácil F1 v0 | 360×740 | 5 → 2 | 1 | sim |
| Protótipo | fácil F1 v1 | 320×640 | 5 → 1 | 0 | sim |
| Protótipo | fácil F15 v1 | 360×740 | 6 → 2 | 1 | sim |
| Protótipo | médio F8 v0 | 360×740 | 6 → 1 | 0 | sim |
| Protótipo | difícil F1 v1 | 360×740 | 6 → 4 | 0 | sim |
| Protótipo | difícil F15 v0 | 360×740 | 6 → 3 | 1 | sim |
| Protótipo | expert F8 v1 | 360×740 | 6 → 3 | 3 | sim |
| HEAD | fácil F1 v0 | 360×740 | 4 → 0 | 0 | sim |
| HEAD | médio F8 v0 | 360×740 | 6 → 4 | 0 | sim |
| HEAD | expert F8 v0 | 360×740 | 6 → 4 | 0 | sim |

- **Confirmado:** o HEAD no Fácil F1 não tem decisão; o protótipo já exige olhar. A mensagem de bloqueio nomeia a cobra do caminho e o toque seguinte funciona. Toques rápidos em 1 a 3 cobras livres (intervalo programado de 60–100 ms no log; com a sobrecarga do `tap`, o auditor mediu 150–200 ms): todas aceitas, saídas em paralelo, sem espera artificial e contador certo. Teclado: Tab pelas cabeças, setas e Enter funcionam. Com movimento reduzido, a saída leva 140 ms (contra 563 ms). As cores e as cabeças se distinguem; no Expert, seguir o traçado é trabalhoso.
- **Ressalvas:** (1) a cauda em triângulo lê como seta e, em cobra reta, aponta para o lado oposto ao da saída (HEAD e protótipo); (2) pausar durante uma saída a cancela e o toque se perde sem aviso (regra vigente PIL-P03-08); (3) a 320 px as casas medem 35,2 × 44 px, abaixo dos 40 px que o parecer supôs (vale também para o HEAD); (4) o painel fixo do laboratório cobre o canto inferior direito do tabuleiro e o botão Dica, e só atrapalha a avaliação; (5) o cronômetro da fase pode encerrar a tentativa, o que é regra vigente e não foi avaliado aqui.
- **Veredito do auditor:** PASS COM RESSALVAS para o conceito como protótipo. Não demonstrado: criança real, aparelho físico, leitor de tela, Dica, baixa visão e fases fora de F1/F8/F15.

## Decisão do Diretor (L2 delegado, 22/12)

**ACEITO** o conceito (6 cobras longas, curvas e entrelaçadas; tabuleiro ocupado desde o Fácil F1; progressão por dependências), com as condições abaixo. Fundamento: no HEAD, o Fácil F1 tem 12 casas e nenhuma decisão, e o Expert (5,4–5,7) não se separa do Difícil (5,3–6,1). No protótipo, o tocador aleatório erra 1,4–2,9 no Fácil, 3,5–5,9 no Médio, 6,0–6,8 no Difícil e 7,4–7,6 no Expert. O auditor independente deu PASS COM RESSALVAS, com as 7 partidas concluídas. JQ1 e JQ2 estão demonstrados.

- **Limitação aceita:** o platô dentro do Difícil e do Expert não conta como progressão. A progressão dentro desses níveis fica declarada como limitada e vai ao 14w. Os tabuleiros vêm de busca local fora do repositório; para 120 variantes, a busca tem de virar reproduzível.
- **Ressalvas e destino:**
  - Cauda/seta: redesenhar no ticket de integração, com consulta UX/Inclusão (abaixo). É **pré-condição da geração integral (JQ3)**, para o defeito não se repetir 120 vezes.
  - Pausa que cancela a saída (PIL-P03-08): vai à curadoria 14w. Se a regra ficar, no mínimo avisar a perda do toque.
  - Casa de 35,2 px a 320 px: consulta UX/Inclusão; a resposta condiciona o 14w antes de qualquer ampliação de grade.
  - Painel do laboratório: corrigir na ferramenta (recolhível ou em outra posição) antes da próxima auditoria; não tem relação com o produto.
  - Cronômetro: mantido como regra vigente; entra no 14w só como observação.
- **Mais de 6 cobras:** não agora. Se o 14w quiser diferenciar dentro do Expert, o caminho de menor custo é a geometria (convergências, curvas), não a quantidade. 7 cobras só com Arquitetura (limite do motor) e UX/Inclusão (distinção por cor e nome), depois da cauda. Pedagogia confirma no 14w a curva do Fácil e do Médio para a faixa etária.
- **Fora do aceite e pendente para homologação humana:** criança real, aparelho físico, leitor de tela, Dica, baixa visão e fases fora de F1/F8/F15.
- **Autoridade:** nada é L3 nem impasse; não se pede aceite presidencial. O aceite libera o 14w e a integração (GOV-JOG-21-05), **não** a geração de 120 antes da cauda resolvida.

## Consulta UX/Inclusão (gatilho do Diretor, 22/12)

- **Cauda:** remover o triângulo (`g.poly` em `cena.ts`). A cauda passa a ser arredondada e afilada nos últimos 1–2 segmentos (de 100% a cerca de 55% da largura), sem vértice para fora do corpo. Só a cabeça indica direção; reforço opcional, só se o teste pedir, com focinho alongado ou chevron discreto com contraste ≥ 3:1. Critério: capturas das 6 cobras retas nas 4 direções a 320 px, sem ponta na cauda; em escala de cinza, um avaliador que não conhece as regras aponta a saída em ≥ 23 de 24 imagens; a cor não carrega direção.
- **Alvo de toque:** 35,2 × 44 px passa no WCAG 2.5.8 (24 px), e o alvo efetivo é a cobra inteira. Manter a grade, sem mudar altura nem margem; garantir gap ≤ 2 px tocável e margem lateral ≥ 8 px. Critério: o menor lado das casas mede ≥ 24 px a 320 e 360 px. 44 px (AAA) fica como meta, não requisito. Nada bloqueia.

## Recomendações ao 14w

1. Ticket de integração da Cobrinha com JQ3/JQ4: redesenhar a cauda pelo critério UX acima **antes** de gerar as 120 variantes. Tornar a busca de tabuleiros reproduzível, com semente e script versionado, e reaproveitar `medirCobrinha14u`, `ALVOS_14U` e `PISOS_14U` como régua da mecânica.
2. Progressão dentro do Difícil e do Expert: buscar diferenciação por geometria (convergentes, armadilhas, curvas), não por casas ocupadas. Mais de 6 cobras só com Arquitetura e UX/Inclusão.
3. Decidir a regra da pausa que cancela a saída (PIL-P03-08) ou avisar a perda do toque.
4. Pedagogia: confirmar a curva do Fácil e do Médio para a faixa etária.
5. Laboratório: tornar o painel recolhível ou movê-lo antes da auditoria do 14v, porque ele cobre o canto do tabuleiro e o botão Dica.
6. Pendente para a homologação humana: criança real, aparelho físico, leitor de tela, Dica e baixa visão.

## Métricas do piloto (GOV-JOG-22-01)

- **Chamadas de agentes:** 5. Jogos (parecer e ajuste): 2 chamadas, 20,6 mil + 22,1 mil tokens. Auditor: 1 chamada, 61,6 mil tokens, 18 min (34 ações de ferramenta). Diretor: 1 chamada, 24,5 mil tokens. UX/Inclusão: 1 chamada, 13,9 mil tokens. Pedagogia, Arquitetura e Guardião não foram acionados: não houve gatilho. Tokens da sessão principal: não reportados pela ferramenta.
- **Tempo:** cerca de 49 min do início à decisão, contando a busca de tabuleiros (~15 min, com 2 reinícios por desempenho) e a auditoria. Os testes focais JQ2 levam menos de 1 s; QG-1 (lint, typecheck e testes afetados) ~2 min. Tempo de leitura e revisão: não medido em separado (a ferramenta não reporta). A estimativa é de ~10 min de leitura do executor e ~1,5 min das duas revisões (23 s + 58 s, tempo reportado pelos subagentes).
- **Retrabalho, por causa:** (1) busca inicial lenta, porque simulava o tocador a cada passo; refeita medindo só a estrutura. (2) Alvo do Fácil F15 inviável e critério "frente a frente" sem solução; resolvidos com Jogos em 1 rodada. (3) Três tabuleiros fora da régua final; substituídos em 1 rodada.

## Revisão 14x — mais cobras (22/12)

Ticket: [14x](../14x-cobrinha-mais-cobras.md). Base: `7df0c08`. Fluxo enxuto [GOV-JOG-22-01](../../../ESTEIRA-JOGOS.md#gov-jog-22-01), como continuação do 14u.

### Onde estava o teto de seis

- **Motor:** `analisarCobras` recusava mais de 6 (`tabuleiro-cobrinha.ts`). Agora o teto é `MAX_COBRAS = 20`, e as demais validações não mudam: ortogonalidade, casas 0..63, sobreposição e ciclo.
- **Identificação:** 6 cores e 6 nomes indexados pelo id em `partida.ts`, `cena.ts` e `tabuleiro.tsx`. Agora `identidades(corpos)` cuida disso. Até 6 cobras, mantém o mapeamento de antes. Acima de 6, repete as 6 cores, sem dar a mesma cor a duas cobras que se encostam, e numera o nome quando a cor se repete ("Azul 2"). Mensagens, dica e aria-label usam esse nome.
- **Renderização:** a grade 8×8 e o alvo de toque **não mudam**. A busca de viabilidade achou tabuleiros solucionáveis de 10 a 20 cobras no 8×8. A cauda em triângulo saiu e deu lugar à cauda afilada (100% → 55%) com ponta redonda, conforme a especificação UX de 22/12. Um chevron escuro na frente da cabeça reforça a direção, inclusive nas cobras de 2 casas.
- **Catálogo publicado e carga oficial:** não mudam. Os 120 tabuleiros seguem com 4 a 6 cobras, aceitos pelo motor, e o COB-ACE continua verde.

### Consultas (gatilho registrado)

- **Arquitetura** (mudou o contrato do motor): APROVADO COM CONDIÇÕES. O teto 20 relaxa a validação, sem efeito em payload ou persistência. Testes exigidos e cumpridos: 3 e 21 recusados; 4, 6, 7, 16 e 20 aceitos; casos inválidos com mais de 6 cobras; 120 do catálogo e 24 do 14u aceitos; identidades iguais até 6. Riscos para o 14w: o teto 20 é de laboratório, e levar mais de 6 ao catálogo é decisão do 14w; `ordens` perde precisão acima de 2^53 (a régua 14x usa log10, só informativo); a regra do raio replicada em `lib-regua-jogos.mjs` continua como atalho anotado.
- **UX/Inclusão** (mudou a identificação e a legibilidade): ACEITA COM CONDIÇÕES. Aceitou o nome com número em texto e recusou mais cores. Condições: (1) as cobras citadas ficam com contorno enquanto a mensagem aparece, o que vale para bloqueio e dica (já era assim); (2) cobras vizinhas não repetem cor; (3) cabeça reforçada (chevron) e cauda sem ponta. A mensagem de espera ("A azul 2 espera a roxa sair") não ganhou contorno: a cobra citada é a que acabou de ser tocada, e a outra já está andando. A auditoria confere se isso basta. Plano B, se a identificação falhar: um padrão no corpo das cobras com cor repetida.
- **Pedagogia e Guardião:** sem gatilho (público, objetivo e autoridade não mudam).

### Parecer de Jogos 14x (Especialista, consolidado)

- **Contagem F1/F8/F15:** Fácil 6/7/8, Médio 8/10/12, Difícil 10/13/16, Expert 12/16/20. O 20 é hipótese de escala; se não passar na legibilidade, o recuo é para 18, nunca para seis cobras alongadas. Do F1 ao F15, o salto é de +2 cobras no Fácil e no Médio e de +4 no Difícil e no Expert.
- **Mistura:** pelo menos 3 comprimentos e pelo menos n/4 cobras curtas (2–3 casas) por tabuleiro. No Expert F15 todas as cobras têm 2–4 casas, e a variedade vem das cobras de 2 casas.
- **Ajustes após medição (Jogos, mesmo dia, 1 rodada):**
  - (a) As faixas de erros por cobra do tocador aleatório passaram a ser as medidas: Fácil ≤0,6; Médio 0,6–1,5; Difícil ≥1,5; Expert ≥1,65. Na mesma fase, o Expert fica sempre acima do Difícil.
  - (b) A taxa de partidas sem erro no Fácil ficou só informativa: com decisão desde o F1, ela fica em 5–17%.
  - (c) O piso de largura de escolha é 2,0. A largura prova que há alternativas em cada passo, mas não prova que a escolha é difícil.
  - (d) Profundidade: Fácil 3/3/3, Médio 5/5/5–6, Difícil 7/8/9, Expert 8/9/10–11.
  - (e) "Passo livre que leva a beco" não se aplica: tirar uma cobra livre nunca cria beco.
  - (f) A sobreposição Difícil F15 > Expert F1 é aceita, como no 14u.
- **Régua:** `medirCobrinha14x`, `ALVOS_14X` e `PISOS_14X` em `apps/api/scripts/lab-jogos-cobrinha-14x.mjs`, fixados por `lab-jogos-cobrinha-14x.test.mjs`. O teste fixa estas propriedades:
  - os erros por cobra crescem F1 < F8 < F15 em cada nível e variante;
  - em cada fase, o nível de cima fica acima do de baixo;
  - as faixas de Fácil, Médio e Difícil não se sobrepõem;
  - no Difícil e no Expert, cada passo cresce em pelo menos 3 de 5 medidas (cobras, profundidade, armadilhas, erros por cobra e distância aleatório × deliberado), sem nenhuma cair mais de 1;
  - os tocadores por leitura e por espaço erram em pelo menos 60% dos tabuleiros Difícil e Expert;
  - o tocador deliberado não erra.

### Protótipo 14x (executor)

Entrada `cobrinha-no-saida@14x` no laboratório, ao lado do HEAD e do 14u. São 24 tabuleiros vindos de busca local fora do repositório, como no 14u, e passam pelo motor real. A barra do laboratório agora é recolhível (pendência 5 do 14u).

Medidas (v0/v1; tocador aleatório em 400 partidas):

| Nível F | cobras | casas | curtas | prof. | livres | armadilhas | convergentes | largura | log10 ordens | aleatório erros/cobra · sem erro | leitura | espaço |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| facil F1 | 6 | 27/28 | 2/2 | 3/3 | 4/4 | 2/1 | 3/0 | 2.7/3.0 | 2.0/2.1 | 0.36/0.33 · 10/17% | 4/0 | 1/0 |
| facil F8 | 7 | 30/34 | 3/3 | 3/3 | 4/4 | 2/2 | 1/0 | 3.0/2.4 | 2.6/2.6 | 0.42/0.40 · 6/10% | 2/4 | 0/0 |
| facil F15 | 8 | 37/37 | 2/3 | 3/3 | 4/4 | 2/2 | 1/2 | 3.1/3.6 | 3.4/3.3 | 0.44/0.53 · 7/5% | 7/1 | 5/5 |
| medio F1 | 8 | 41/41 | 2/2 | 5/5 | 2/2 | 3/4 | 3/3 | 2.3/2.3 | 2.2/1.7 | 1.03/1.26 · 1/0% | 2/17 | 1/6 |
| medio F8 | 10 | 47/47 | 3/3 | 5/5 | 3/2 | 5/4 | 5/7 | 2.3/2.5 | 2.7/3.2 | 1.25/1.30 · 0/0% | 28/17 | 7/8 |
| medio F15 | 12 | 52/47 | 4/6 | 5/6 | 3/2 | 5/5 | 7/9 | 2.3/2.3 | 3.8/4.4 | 1.48/1.43 · 0/0% | 30/6 | 8/12 |
| dificil F1 | 10 | 46/46 | 4/3 | 7/7 | 2/1 | 3/5 | 4/4 | 2.1/2.1 | 2.0/2.1 | 1.50/1.67 · 0/0% | 12/23 | 7/7 |
| dificil F8 | 13 | 56/53 | 4/4 | 8/8 | 2/2 | 3/6 | 11/10 | 2.4/2.0 | 3.5/2.6 | 2.04/2.14 · 0/0% | 12/43 | 2/12 |
| dificil F15 | 16 | 53/54 | 11/9 | 9/9 | 2/1 | 3/6 | 11/17 | 2.1/2.6 | 4.9/4.9 | 2.44/2.41 · 0/0% | 39/3 | 6/7 |
| expert F1 | 12 | 52/51 | 3/5 | 8/8 | 2/2 | 5/4 | 8/7 | 2.5/2.2 | 2.9/3.0 | 2.01/2.02 · 0/0% | 27/20 | 8/7 |
| expert F8 | 16 | 53/52 | 9/10 | 9/9 | 1/2 | 4/6 | 14/18 | 2.0/2.9 | 4.4/4.5 | 2.71/2.52 · 0/0% | 40/54 | 8/7 |
| expert F15 | 20 | 56/55 | 15/17 | 11/10 | 1/1 | 4/5 | 32/31 | 2.4/2.3 | 7.3/7.9 | 3.08/2.93 · 0/0% | 46/28 | 2/5 |

**Comparação com o 14u (mesma mecânica):** no 14u, Difícil e Expert ficavam em 6 cobras e profundidade 5–6, e os erros do aleatório formavam um platô dentro de cada nível (Difícil 6,0–6,8; Expert 7,4–7,6). No 14x, o Difícil vai de 10 a 16 cobras e o Expert de 12 a 20. A profundidade sobe de 7 para 9 no Difícil e de 8 para 11 no Expert. Os erros por cobra crescem em cada passo F1 → F8 → F15, e o platô do 14u some. O teste negativo confirma que o 14u reprova na régua 14x.

**Limite medido:** no Fácil, a profundidade fica em 3 e o crescimento vem de cobras e de erros por cobra. A largura de escolha fica em 2,0–2,9 nos níveis de cima, abaixo dos 2,5–3,0 que Jogos queria de início, porque a grade é 8×8. A régua mede estrutura e um tocador simulado; ela não prova diversão nem adequação etária.

### Auditoria de jogabilidade 14x (Auditor de Produto independente, 22/12, 14:43–15:03)

O auditor jogou no Chromium via Playwright, com emulação de celular, toque e teclado, no laboratório em loopback. Ele não é autor do protótipo. As partidas foram conduzidas por script em dois modos: ingênuo (ordem de leitura e ordem inversa) e deliberado (lê os aria-labels). Nenhuma pessoa jogou. Foram cerca de 45 ações de ferramenta e 150 partidas. A evidência local fica em `docs/esteira/evidencias/PILOTO-01/lab-jogos/14x/` (ignorada pelo Git), com 215 arquivos listados em `SHA256SUMS`. Os principais:
- `run_main.log` (sha256:3923633d…): 39 partidas a 360 px, com um `log_x_*.json` por partida.
- `log_rapid_60-100.json` (989879fd…): toques rápidos.
- `log_ident.json` (f5bac223…): identidade das cobras.
- `log_vizinha.json` (abbe45fa…): cores de cobras vizinhas.
- `log_teclado.json` (cda610c4…): teclado.
- `log_a11y320.json` (ed7ce324…): medidas a 320 px.
- `cover_320_overlay.png`, `cinza_expert15v1.png` e `play.mjs`.

| Versão e amostra (360×740) | Cobras (casas) | Ingênuo: toques → bloqueios (leitura / inversa) |
|---|---|---|
| 14x Fácil F1 v0 | 6 (27) | 7→1 / 8→2 |
| 14x Médio F8 v0 | 10 (47) | 25→15 / 18→8 |
| 14x Difícil F1 v0 · v1 | 10 (46) | 17→7 / 27→17 · 38→28 / 13→3 |
| 14x Difícil F8 v0 | 13 (56) | 35→22 / 38→25 |
| 14x Difícil F15 v0 | 16 (53) | 39→23 / 56→40 |
| 14x Expert F1 v0 | 12 (52) | 39→27 / 27→15 |
| 14x Expert F8 v0 | 16 (53) | 35→19 / 71→55 |
| 14x Expert F15 v0 · v1 | 20 (56 · 55) | 48→28 / 103→83 · 72→52 / 73→53 |
| 14u Expert F8 v0 | 6 (52) | 10→4 / 17→11 |
| HEAD Expert F8 v0 | 6 (39) | 15→9 / 7→1 |
| HEAD Fácil F1 v0 | 4 (12) | 4→0 / 4→0 |

- **Confirmado:**
  - Todos os bloqueios do ingênuo são de ordem: a mensagem cita sempre o bloqueador real.
  - O deliberado concluiu todas as partidas sem erro de decisão. Houve um único toque fora do alvo (ressalva 1).
  - Cobras livres por decisão: 14u Expert 1,0 (sequência linear), HEAD 1,2, 14x Difícil e Expert 2,0–2,5.
  - Dependências no Difícil 13 → 20 → 26 e no Expert 17 → 28 → 34. Cadeia máxima no Difícil 6 → 7 → 8 e no Expert 7 → 8 → 10.
  - A 320 px: casa de 35,2 px, margem de 19,2 px, sem rolagem horizontal. O Expert F15, com 20 cobras, foi concluído por toque.
  - A cauda é afilada e não tem ponta. Na captura em cinza, a saída é apontável pelo chevron e pelos olhos.
  - Toques rápidos (52–280 ms): todos aceitos, em paralelo, e a saída começa em até 14 ms. O bloqueio mostra contorno e mensagem sem mover nada.
  - Com 20 cobras, os nomes são únicos e a mensagem usa o mesmo nome do aria-label. Nenhum par de cobras encostadas tem a mesma cor. A 2ª dica cita "A azul 3".
  - Teclado e movimento reduzido funcionam (a cobra some em 129 ms, contra 748 ms no normal).
  - Console limpo: só o ERR_CONNECTION_REFUSED de API, esperado no laboratório.
- **Ressalvas:**
  1. Os botões `data-casa` tinham 44 px de altura numa célula de 35–40 px. Com isso, o topo da célula acionava a cobra de cima: 14 de 56 casas no Expert F15, contra 1 de 39 no HEAD.
  2. A grade saltava 20–31 px quando a mensagem aparecia ou sumia, e a mensagem de bloqueio não some sozinha.
  3. O contorno do bloqueio é fino e tem pouco contraste a 360 px.
  4. O título do HUD quebra em 4–5 linhas e invade o cronômetro a 320 px.
  5. O chevron é pequeno (cerca de 6 px).
- **Correção do executor após a auditoria (ressalvas 1 e 2):**
  - `.casa` recebeu `min-height: 0`, e o botão passou a ter o tamanho da célula. Em `elementFromPoint` nas bordas das 56 casas do Expert F15, a 320 e a 360 px, nenhum toque cai em casa vizinha.
  - A faixa de aviso ganhou altura reservada: o salto da grade é de 0 px a 360 e de 1 px a 320.
  - Quem mediu foi o executor, não o auditor, e o teste estático `cobrinha-revisao-08f` fixa as duas correções. Elas valem também para o jogo publicado.
- **Não demonstrado:** aparelho físico (houve só emulação), pessoa ou criança real, leitor de tela real e contraste medido.
- **Veredito do auditor:** PASS COM RESSALVAS para o conceito como protótipo.

### Decisão do Diretor 14x (L2 delegado, 22/12)

**ACEITO**: o conceito revisado tem mais de 6 cobras (até 20), grade 8×8, tabuleiro ocupado e progressão por dependências. A decisão responde ao retorno do Presidente de 22/12 ([Direção vigente](#direcao-vigente)). O aceite do 14u passa a ser histórico.

- **Fundamento.**
  - JQ1: o tocador ingênuo bate em 1 a 83 bloqueios, todos de ordem. Em cada decisão há 2,0–2,5 cobras livres, contra 1,0 no 14u. As dependências formam cadeias de até 10 cobras.
  - JQ2: o tocador deliberado conclui sem erro. O Expert F15, com 20 cobras, foi concluído por toque a 320 px. Os nomes não se repetem, e nenhuma cobra encosta em outra da mesma cor.
  - O auditor independente deu PASS COM RESSALVAS. O executor corrigiu as ressalvas 1 e 2 e mediu de novo.
- **O teto de 20 fica**, sem recuo para 18. A casa tem 35,2 px, acima dos 24 px do WCAG 2.5.8. Se a homologação humana mostrar fadiga ou erro de toque, reduzir o número de cobras é ajuste de parâmetro, não um novo conceito.
- **Destino das ressalvas:**
  1. Alvo de toque de 44 px: corrigido e fixado em teste. Fechada.
  2. Salto da grade: corrigido e fixado em teste. Fechada.
  3. Mensagem de bloqueio que não some sozinha: vai ao 14w, junto com a regra da pausa (PIL-P03-08). Não bloqueia, porque a faixa já tem altura reservada.
  4. Contorno do bloqueio fino: reforçar no ticket de integração, antes das 120 variantes.
  5. Título do HUD que invade o cronômetro a 320 px: corrigir no ticket de integração, com captura a 320 px como critério.
  6. Chevron pequeno: ampliar no ticket de integração, como melhoria.
- **O que o aceite libera:** o 14w encaminha o JQ3 e a integração (GOV-JOG-21-05). A geração das 120 variantes exige antes três coisas: busca reproduzível (semente e script versionado), ressalvas 3–5 tratadas e a régua 14x. Passar de 20 cobras ou aumentar a grade exige nova consulta a Arquitetura e UX/Inclusão.
- **Pendente para a homologação humana:** criança real, aparelho físico, leitor de tela real, contraste medido, Dica, baixa visão, fases fora de F1/F8/F15 e o cronômetro (observação).
- **Autoridade:** nada é L3 nem impasse.

### Métricas do piloto 14x (GOV-JOG-22-01)

- **Chamadas de agentes:** 8.
  - Jogos: parecer e confirmação dos ajustes, cerca de 22,2 mil e 25,4 mil tokens.
  - Arquitetura: cerca de 22,5 mil tokens, 26 s.
  - UX/Inclusão: cerca de 19,0 mil tokens, 19 s.
  - Auditor: cerca de 105,2 mil tokens, 22 min, 45 ações.
  - Diretor: cerca de 21,8 mil tokens, 23 s.
  - Revisão e verificador: registrados no ticket.
  - Pedagogia e Guardião: sem gatilho.
  - Tokens da sessão principal: a ferramenta não reporta.
- **Tempo:**
  - Busca de viabilidade e dos 24 tabuleiros: cerca de 10 min em paralelo.
  - Testes focais JQ2: cerca de 5 s.
  - Auditoria: 22 min.
  - Leitura e revisão: não medidas em separado.
- **Retrabalho, por causa:**
  1. Os alvos de Jogos para erros por cobra, largura e profundidade supunham uma escala que não ocorre. Foram recalibrados pela medição em 1 rodada.
  2. Dois tabuleiros violavam a regra "nenhuma medida cai mais de 1" (Difícil F15 v1 e Expert F8 v1) e foram substituídos.
  3. Cinco tabuleiros não tinham a mistura de cobras curtas e longas e foram buscados de novo.
  4. As ressalvas 1 e 2 da auditoria foram corrigidas depois da auditoria.

### Revisão de código 14x (registro)

- **Padrões:** 2 menores, corrigidos (comentário de `PROTOTIPOS_LAB` e formato `atalho:` no recurso de `identidades`).
- **Especificação:** sem requisito ausente.
  - A condição "cobras vizinhas sem a mesma cor" já é assertada nas 20 amostras com mais de 6 cobras (`lab-jogos-cobrinha-14x.test.mjs`).
  - A mensagem de espera continua sem contorno, e o auditor não conferiu esse caso de forma explícita. Vai ao ticket de integração, junto com a ressalva 3 (contorno).
  - As correções de toque (`min-height: 0`) e da faixa de aviso valem também para o jogo publicado. A mudança melhora o alvo de toque e é registrada aqui para o 14w.

## Revisão 14y — régua um patamar acima (22/12)

Ticket: [14y](../14y-cobrinha-regua-acima.md). Base: `7f25e84`. Fluxo manual GOV-JOG-21-05: Jogos, Desenvolvimento Infantil e UX/Inclusão nas decisões de design, Arquitetura pelo motor, Auditor independente e decisão do Diretor. Motivo: o humano reprovou o 14x por dificuldade baixa ([Direção vigente](#direcao-vigente)).

### Por que a grade cresceu

Busca de viabilidade (recozimento, livres ≤ 2, largura ≥ 2,0, comprimentos 2–5 misturados):

- 8×8: chega a 24–26 cobras só com 63 de 64 casas ocupadas, e em 1–2 de cada 16 sementes. Com 28 cobras, nenhuma solução.
- 9×9: comporta 26 cobras com folga e chega a cerca de 30 no limite.
- 10×10: comporta 30–34 cobras.

Como o Médio já ocupa o teto de 20 cobras do 8×8, Difícil e Expert não cabem nele. Decisão do humano (22/12): ampliar a grade se preciso.

### Decisão do humano no bloqueio (22/12)

No toque bloqueado, o jogo não mostra mais quem bloqueia, nem no texto nem com contorno. A mensagem passa a ser "A azul 5 está bloqueada.", com contorno só na cobra tocada. Descobrir quem está no caminho faz parte do desafio. Vale para o laboratório e para o jogo publicado (o componente é o mesmo). Isso substitui a mensagem "A azul encontra a roxa no caminho" (H9) e o contorno nas duas cobras. O parecer de Desenvolvimento Infantil pedia que a mensagem dissesse quem está no caminho; prevalece a decisão do humano.

### Consultas (gatilhos registrados)

- **Arquitetura** (motor e contrato da Cobrinha): APROVADO COM CONDIÇÕES, todas cumpridas.
  - `lado` é parâmetro da fase (`{ cenarios, lado? }`), inteiro de 8 a 10, padrão 8. Outro valor é recusado com erro explícito, sem fallback.
  - O conteúdo sempre traz `lado`. A web trata `lado` ausente como 8.
  - Teto de cobras por lado (`MAX_COBRAS_POR_LADO` = 8: 20, 9: 26, 10: 32). O 8×8 segue em 20.
  - `log10Ordens` passa a usar máscara BigInt, com teste de 32 cobras.
  - Catálogo publicado e carga oficial não mudam: os 120 tabuleiros continuam sem `lado`, e o `check-cobrinha` foi atualizado de propósito para o campo novo.
  - O conteúdo da partida não é persistido (o serviço só o devolve): conferido em `servico-jogos.ts` e no schema.
  - `lado` não entra em chave nem hash do catálogo.
- **UX/Inclusão** (grade maior e aviso de bloqueio): 9×9 e 10×10 ACEITOS COM CONDIÇÕES.
  - Menor lado da casa ≥ 24 px a 320 e 360 px em retrato (alvo de projeto 28 px).
  - Paisagem de celular com 9×9 e 10×10 (21,6 e 19,4 px) fica fora do escopo do laboratório e vai ao ticket de integração.
  - Traço, cabeça e chevron escalam com a casa. O traço tem pelo menos 8 px, e o chevron pelo menos 8 px nas grades maiores.
  - Contraste ≥ 3:1. Nome numerado nas mensagens.
  - Aviso de bloqueio numa região `role="status"` presente antes do texto e anunciado também no toque repetido. Contorno ≥ 2 px ou ≥ 0,1 da casa.
  - Plano B de identificação (padrão no corpo) vira condição se uma cor se repetir 5 vezes ou mais, ou acima de 30 cobras. Com 32 cobras no Expert F15, fica para o ticket de integração, antes das 120 variantes.
- **Desenvolvimento Infantil** (carga e público): APROVADO COM SALVAGUARDAS.
  - O Fácil F1 é a porta de entrada.
  - Sem punição nem contagem de erros visível. A Dica fica sempre disponível e indica uma cobra que sai.
  - Sem pressão de tempo.
  - O Auditor observa: 3 ou mais bloqueios seguidos, recuperação, tempo por partida e uso da Dica.
  - Fica para a homologação com criança real: frustração, duração e calibragem de idade.
  - O pedido de alvo de 40 px conflita com a decisão de UX (24 px, WCAG 2.5.8) e com o 14x aceito (35,2 px). Vale a de UX.

### Parecer de Jogos 14y (Especialista, consolidado após medição)

- **Grade por nível:** Fácil e Médio em 8×8, Difícil em 9×9 e Expert em 10×10. A grade maior também sinaliza o nível mais difícil.
- **Contagem e profundidade:**
  - Fácil: 10/13/16 cobras, profundidade 7/7–8/8–9.
  - Médio: 12/16/20 cobras, profundidade 8/9/10–11.
  - Difícil: 14/20/26 cobras, profundidade 9–10/11–12/13–14.
  - Expert: 20/26/32 cobras, profundidade 11–12/13–14/16–17.
- **Faixas de erros por cobra do aleatório**, fixadas pela medição: Fácil 1,70–2,20; Médio 2,22–2,72; Difícil 2,73–3,45; Expert com piso por fase de 2,80/3,40/4,40.
- **Ajustes após medição (1 rodada):**
  - (a) As faixas iniciais (Fácil 1,5–2,2; Médio 2,3–3,1; Difícil 3,2–4,6; Expert ≥ 4,2) eram inviáveis. Os erros por cobra seguem quase só n ÷ (2·(largura+1)), e o teto real é o Médio F1 (12 cobras) ficar acima do Fácil F15 (16). A seleção foi feita de cima para baixo, para deixar cada nível o mais alto possível.
  - (b) O degrau mínimo de 0,2 saiu. Agora os erros por cobra não caem de uma fase para a seguinte, e cobras e profundidade crescem estritamente.
  - (c) Mistura no Difícil e no Expert: 2 a 5 casas, pelo menos 4 comprimentos, curtas entre n/4 e 3n/4, ocupação até 92%. A exigência de n/6 cobras de 5 casas não cabe e saiu. Fácil e Médio herdam a mistura e a ocupação do 14x.
  - (d) "Toda cobra bloqueia ou é bloqueada": as livres não têm dependência por definição.
- **Régua:** `ALVOS_14Y`, `PISOS_14Y`, `MISTURA_14Y` e `LADOS_14Y` em `apps/api/scripts/lab-jogos-cobrinha-14y.mjs`, medidos por `medirCobrinha14x(cobras, lado)` e fixados por `lab-jogos-cobrinha-14y.test.mjs`:
  - curva dentro do nível;
  - cada nível acima do de baixo na mesma fase;
  - Fácil, Médio e Difícil sem sobreposição;
  - Fácil com as contagens do Difícil 14x e Médio com as do Expert 14x;
  - Difícil e Expert acima do Expert 14x em cobras, profundidade e erros por cobra, em cada fase;
  - estratégias ingênuas erram em ≥ 60% dos tabuleiros Difícil e Expert;
  - negativo: o 14x reprova na régua 14y.

### Protótipo 14y (executor)

Entrada `cobrinha-no-saida@14y` no laboratório, ao lado do HEAD, do 14u e do 14x. São 24 tabuleiros de busca local fora do repositório (recozimento com semente, scratch do executor), validados pelo motor real com `lado`.

**Ordem de prova:** primeiro o Expert F15 (10×10, 32 cobras) e o Difícil F15 (9×9, 26 cobras). Na primeira rodada, 2 de 8 e 0 de 8 sementes cumpriram a régua; com armadilhas no objetivo da busca, 6 de 10 e 8 de 10. Só depois disso a matriz foi completada.

Medidas (v0/v1; tocador aleatório em 400 partidas):

| Nível F | grade | cobras | casas | curtas | prof. | livres | armadilhas | convergentes | largura | log10 ordens | aleatório erros/cobra | leitura | espaço |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| facil F1 | 8×8 | 10 | 49/47 | 3/4 | 7/7 | 1/1 | 3/4 | 10/7 | 2.0/2.0 | 1.9/1.9 | 1.72/1.71 | 23/21 | 3/5 |
| facil F8 | 8×8 | 13 | 52/48 | 6/7 | 8/8 | 1/1 | 4/5 | 9/24 | 2.0/2.3 | 2.9/3.4 | 2.17/2.16 | 28/31 | 4/5 |
| facil F15 | 8×8 | 16 | 53/53 | 11/10 | 9/9 | 2/2 | 4/3 | 14/12 | 3.4/3.0 | 5.5/5.3 | 2.19/2.18 | 59/36 | 7/7 |
| medio F1 | 8×8 | 12 | 52/50 | 4/4 | 8/8 | 1/1 | 5/4 | 10/16 | 2.1/2.0 | 2.3/2.1 | 2.26/2.24 | 45/18 | 7/7 |
| medio F8 | 8×8 | 16 | 53/54 | 11/10 | 9/9 | 1/1 | 5/4 | 13/17 | 2.0/2.1 | 3.8/4.1 | 2.69/2.66 | 36/97 | 6/8 |
| medio F15 | 8×8 | 20 | 57/57 | 16/16 | 11/11 | 1/2 | 4/4 | 23/29 | 2.6/2.0 | 7.0/7.8 | 2.71/2.71 | 85/56 | 16/7 |
| dificil F1 | 9×9 | 14 | 54/54 | 4/4 | 10/10 | 1/1 | 6/7 | 16/14 | 2.0/2.0 | 2.2/2.4 | 2.77/2.74 | 26/35 | 7/11 |
| dificil F8 | 9×9 | 20 | 70/68 | 13/14 | 12/12 | 1/2 | 6/6 | 28/11 | 3.4/2.0 | 6.5/6.7 | 2.82/2.87 | 10/46 | 11/17 |
| dificil F15 | 9×9 | 26 | 74/72 | 18/19 | 14/14 | 2/2 | 6/6 | 40/32 | 2.6/3.4 | 10.0/9.9 | 3.28/3.41 | 116/68 | 8/20 |
| expert F1 | 10×10 | 20 | 70/70 | 13/13 | 12/12 | 2/2 | 7/7 | 32/23 | 3.4/3.4 | 7.4/6.5 | 2.85/2.87 | 39/57 | 17/16 |
| expert F8 | 10×10 | 26 | 89/88 | 16/17 | 14/14 | 2/2 | 7/7 | 46/28 | 3.0/3.3 | 9.8/11.1 | 3.46/3.46 | 173/67 | 20/14 |
| expert F15 | 10×10 | 32 | 89/89 | 23/23 | 17/17 | 2/2 | 7/7 | 71/68 | 3.0/2.6 | 13.1/12.3 | 4.44/4.45 | 193/184 | 15/20 |

Nenhuma partida aleatória termina sem erro (0% em todas as amostras). O tocador deliberado não erra.

**Comparação com o 14x (mesma régua):**

| Nível | Cobras F1/F8/F15 | Profundidade | Erros/cobra do aleatório |
|---|---|---|---|
| Fácil 14y × Fácil 14x | 10/13/16 × 6/7/8 | 7/8/9 × 3/3/3 | 1,71–2,19 × 0,33–0,53 |
| Médio 14y × Médio 14x | 12/16/20 × 8/10/12 | 8/9/11 × 5/5/5–6 | 2,24–2,71 × 1,03–1,48 |
| Difícil 14y × Difícil 14x | 14/20/26 × 10/13/16 | 10/12/14 × 7/8/9 | 2,74–3,41 × 1,50–2,44 |
| Expert 14y × Expert 14x | 20/26/32 × 12/16/20 | 12/14/17 × 8/9/10–11 | 2,85–4,45 × 2,01–3,08 |

O Fácil 14y tem as contagens e as profundidades do Difícil 14x, e o Médio 14y as do Expert 14x. Os erros por cobra ficam na faixa do 14x de referência: o Fácil em 1,71–2,19, contra 1,50–2,44 do Difícil 14x, e o Médio em 2,24–2,71, contra 2,01–3,08 do Expert 14x. O teto vem da regra de faixas sem sobreposição.

**Limite medido:**
- Os erros por cobra dependem quase só de cobras ÷ largura. Por isso há passos pequenos (0,02–0,05) no Fácil F8 → F15, no Médio F8 → F15 e no Difícil F1 → F8. Nesses passos crescem cobras e profundidade.
- No F1, o Expert fica só 0,1 acima do Difícil em erros por cobra. A separação vem de cobras (20 contra 14), profundidade e grade.
- A régua mede estrutura e um tocador simulado. Ela não prova diversão nem adequação etária.
- Os tabuleiros vêm de busca local não versionada. O ticket de integração a torna reproduzível antes do JQ3.

### Auditoria de jogabilidade 14y (Auditor de Produto independente, 22/12)

O auditor jogou no Chromium via Playwright, com emulação de celular (360×740, toque) e teclado, no laboratório em loopback. Ele não é autor do protótipo. As partidas foram por script em dois modos: ingênuo (ordem de leitura e ordem inversa) e deliberado (lê os aria-labels). Nenhuma pessoa jogou, e não houve aparelho físico. Foram 39 partidas, todas concluídas.

A evidência local fica em `docs/esteira/evidencias/PILOTO-01/lab-jogos/14y/` (ignorada pelo Git), com `SHA256SUMS` de 56 linhas. Os principais arquivos:
- `partidas.jsonl` (bf8e7f5b)
- `medidas.json` (d8981060)
- `qualit.json` (cca92eb6)
- `lote.log` (13c947e6)
- `bloqueio-10x10.png` (8afc552c)
- `contorno-4x.png` (102c757d)
- `expert15-cinza.png` (9f0770a0)
- `jogar.mjs` (c53954eb)

| Versão e amostra (360×740) | Cobras / grade | Ingênuo: toques → bloqueios (leitura / inversa) | Deliberado |
|---|---|---|---|
| 14y Fácil F1 v0 · v1 | 10 / 8×8 | 24→14 / 27→17 · 34→24 / 17→7 | 0 erros |
| 14y Médio F8 | 16 / 8×8 | 66→50 / 61→39 | 0 erros |
| 14y Difícil F1 | 14 / 9×9 | 58→44 / 40→26 | 0 erros |
| 14y Difícil F15 v0 · v1 | 26 / 9×9 | 79→53 / 101→75 · 62→36 / 119→93 | 0 erros |
| 14y Expert F8 | 26 / 10×10 | 91→65 / 91→65 | 0 erros |
| 14y Expert F15 v0 · v1 | 32 / 10×10 | 182→150 / 104→72 · 139→107 / 137→105 | 0 erros |
| 14x Difícil F15 | 16 / 8×8 | 39→23 / 56→40 | 0 erros |
| 14x Expert F15 | 20 / 8×8 | 48→28 / 103→83 | 0 erros |
| HEAD Fácil F1 | 4 / 8×8 | 4→0 / 4→0 | 0 erros |

- **Medidas (menor lado da casa):**

  | Grade | 320×640 | 360×740 | Paisagem 640×360 (só registrada) |
  |---|---|---|---|
  | 8×8 | 35,2 px | 39,6 px | 24,3 px |
  | 9×9 | 31,3 px | 35,2 px | 21,6 px |
  | 10×10 | 28,2 px | 31,7 px | 19,4 px |

  Não há rolagem horizontal. No Expert F15, `elementFromPoint` a 1,5 px das bordas não caiu em casa vizinha em nenhum dos 801 pontos, nos dois viewports.
- **Confirmado:**
  - O bloqueio mostra "A azul 1 está bloqueada.", e só a cobra tocada recebe contorno: o bloqueador não é revelado.
  - A região `role="status"` existe vazia antes do primeiro aviso, e o toque repetido recria o parágrafo (o anúncio se repete).
  - O contorno mede cerca de 3 px de cada lado na 10×10.
  - Teclado, movimento reduzido e Dica funcionam. A 2ª dica nomeia uma cobra livre, e ela sai.
  - Com 32 cobras, os nomes são únicos, e nenhuma cobra encosta (na ortogonal) em outra da mesma cor. Quatro pares da mesma cor se tocam só na diagonal.
  - Console limpo: só o ERR_CONNECTION_REFUSED de API, esperado no laboratório.
- **Ressalvas:**
  1. Seis cores para 32 cobras: muita repetição visual.
  2. Em cinza, a cabeça (~12 px) e o chevron ficam pouco legíveis na 10×10, e o jogador lê pelo formato do corpo.
  3. O sobreposto do laboratório (barra e botão Lab) cobre casas e atrapalhou toques. O problema é da ferramenta.
  4. O aviso de bloqueio não some sozinho.
  5. No ingênuo, houve até 28 bloqueios seguidos, e a Dica sempre acerta: há risco de frustração e de a Dica virar o caminho dominante.
  6. O ingênuo não representa uma criança.
- **Não demonstrado:** aparelho físico, pessoa ou criança real, fadiga e tempo real, leitor de tela real, cor medida por pixel e paisagem.
- **Veredito do auditor:** PASS COM RESSALVAS para o conceito como protótipo. A 14y é claramente mais densa e difícil que a 14x.

### Decisão do Diretor 14y (L2 delegado, 22/12)

**ACEITO COM AJUSTES.** O conceito cumpre a decisão do humano de 22/12: o Fácil tem a régua do Difícil 14x, o Médio a do Expert 14x, e Difícil e Expert ficam acima, nas grades 8/8/9/10. Os erros por cobra não se sobrepõem entre Fácil, Médio e Difícil, e Difícil e Expert ficam acima do Expert 14x em cada fase. O aceite L2 do 14x passa a ser histórico.

- **Fundamento:**
  - JQ1: auditor independente, 39 partidas concluídas, deliberado sem erro e ingênuo claramente pior.
  - JQ2: testes focais verdes e revisão de código sem violação.
  - Os pareceres de Arquitetura, UX/Inclusão e Desenvolvimento Infantil são favoráveis, com condições.
- **Conflitos resolvidos:**
  - O pedido de Desenvolvimento Infantil de nomear o bloqueador foi rejeitado pela decisão do humano: o jogo não vai revelar quem bloqueia.
  - O pedido de alvo de 40 px foi rejeitado pela decisão de UX e WCAG 2.5.8 (≥ 24 px). A casa mede 28,2 px na 10×10 a 320 px.
- **Salvaguardas obrigatórias:** o Fácil F1 é a porta de entrada, sem punição, e a Dica fica sempre disponível.
- **Destino das ressalvas:**
  1. Padrão no corpo (plano B de UX): obrigatório no ticket de integração, porque o Expert F15 tem mais de 30 cobras.
  2. Contraste da cabeça e do chevron na 10×10: ticket de integração, junto com a ressalva do chevron do 14x.
  3. Sobreposto do laboratório: anotar na ferramenta, sem ação no jogo.
  4. Aviso que não some sozinho: vai ao 14w, como no 14x.
  5. Bloqueios seguidos e Dica dominante: DEFERIDO para o teste com criança real, que é condição humana. Se o teste confirmar o risco, o 14w mitiga com limite ou variação da Dica.
  6. Limite do ingênuo: registrado, sem ação.
  - As ressalvas 3–5 do 14x continuam destinadas ao ticket de integração. O contorno já foi reforçado.
  - Paisagem com 9×9 e 10×10 fica fora do escopo do laboratório e vira restrição no 14w: só retrato, ou condição própria.
- **O que o aceite libera** (correção do registro): o 14w encaminha a curadoria e a integração (GOV-JOG-21-05). O texto do Diretor dizia "autorizada a geração integral", mas isso excede o ticket e a decisão do 14x. A geração das 120 variantes continua exigindo três coisas: busca reproduzível (semente e script versionado), as ressalvas de integração tratadas (contorno, HUD a 320 px, chevron e contraste da cabeça, padrão no corpo) e a régua 14y. Nada foi gerado neste ticket, e o catálogo publicado não mudou.
- **Pendente para a homologação humana:** aparelho físico, criança real, fadiga e tempo real, leitor de tela real, contraste medido, Dica e paisagem.
- **Autoridade:** nada é L3 nem impasse. O fechamento depende de repetir o QG-1 com a árvore estável.

### Métricas 14y

- **Chamadas de agentes:**
  - Jogos: 3 (parecer inicial, fixação após medição e retomada).
  - Arquitetura: 1.
  - UX/Inclusão: 2 (grade e aviso de bloqueio).
  - Desenvolvimento Infantil: 1.
  - Auditor: 1, cerca de 25 min e 33 ações.
  - Diretor: 1.
  - Revisores de padrões e de especificação: 1 cada.
  - Os subagentes reportaram tokens entre 14,5 mil e 65 mil. Os tokens da sessão principal não são reportados pela ferramenta.
- **Tempo:**
  - Busca de viabilidade e dos 24 tabuleiros: cerca de 25 min, em várias rodadas paralelas.
  - Testes focais JQ2: cerca de 30 s, dos quais 23 s são o tocador aleatório com 32 cobras.
  - QG-1: cerca de 10 min.
  - Auditoria: cerca de 25 min.
- **Retrabalho, por causa:**
  1. Um gerador mais simples não chegava às profundidades e foi trocado por recozimento.
  2. As regras de mistura de Jogos não cabiam na área da grade e foram ajustadas pela medição em 1 rodada.
  3. As faixas iniciais de erros por cobra eram inviáveis e foram recalibradas.
  4. A seleção de baixo para cima deixava o Médio fácil demais e foi refeita de cima para baixo.
  5. O Difícil F1 não tinha cobra de 2 casas e foi buscado de novo.
  6. O arredondamento de erros por cobra no seletor deixou o Médio F15 0,005 acima do teto; corrigido.
  7. A checagem de estabilidade da árvore falhou por artefatos do Next do laboratório.

### Revisão de código 14y (registro)

- **Padrões:** nenhuma violação objetiva. Três sugestões foram aplicadas: `LADO_GRADE` a partir de `LADO_PADRAO`, a constante `LADO_8` no `check-cobrinha` e um comentário explicando que `bloqueador` decide a regra mas não aparece para o jogador.
- **Especificação:** nenhum requisito ausente. O tamanho fixo de 12,5% saiu do CSS, porque o estilo em linha já usa o lado. A medida de 24 px ficou com o auditor.

### Aceite do humano 14y (22/12)

**APROVADO** pelo humano, depois de testar o laboratório na versão `3c77b17` (entrada `cobrinha-no-saida@14y`, comparada ao 14x). Isso confirma a decisão L2 do Diretor. O aceite não libera as 120 variantes, que continuam condicionadas à busca reproduzível e às ressalvas do ticket de integração, nem substitui a homologação do ticket 19.
