# Ficha — Cobrinha (Nó de saída)

Ticket: [14u](../14u-piloto-cobrinha.md). Regras: [ESTEIRA-JOGOS](../../../ESTEIRA-JOGOS.md) e [GOV-JOG-22-01](../../../ESTEIRA-JOGOS.md#gov-jog-22-01). Base: `463cb00`.

## Direção vigente

Em 22/12/2026, o Presidente reprovou a experiência do conceito 14u por manter o teto de seis cobras. A referência móvel mostra uma fase com 20 peças, corpos curtos e longos combinados e espaço que abre aos poucos conforme as saídas liberam caminhos. A direção aprovada para revisão é aumentar a quantidade e a variedade de escolhas mantendo toque e direção legíveis. Usar a referência para escala e ritmo, com criação original de tabuleiros e ativos. O [14x](../14x-cobrinha-mais-cobras.md) define a prova. O 14u permanece tecnicamente concluído e o aceite L2 abaixo é histórico.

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
