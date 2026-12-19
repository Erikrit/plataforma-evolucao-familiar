# 14 — Integrar Quebra-cabeça da Clareira

**Status:** PENDING — REPROVADO pelo Presidente em 18/12/2026 (desafio inicial trivial, cortes básicos e evolução insuficiente); reexecução após 14a. PASS técnico anterior histórico, sem aceite humano.
**QG-2:** PENDENTE_ENTREGA

**Bloqueado por:** 13, 01, 02, 03, 04, 05, 06, 14a

**Condição de liberação:** 13 concluído com o aceite humano aplicável registrado; 01–06 concluídos (régua e controles comuns). 14a concluído e nova régua aplicada; reexecutar a correção, QG-1 e aceite humano individual antes de liberar 15. Critérios de reexecução e diagnóstico em [14a-matriz-desafio.md](14a-matriz-desafio.md#critérios-de-reexecução-do-14-quebra-cabeça).

**Risco:** medio (alto se tocar persistência/autorização/carga; aplicar críticos existentes).

**Costura:** referência jogável → motor de partida e configurações de fases → catálogo/carga oficial → mapa/retomada → confirmação de progresso.

## O que entregar

Integrar o [protótipo aprovado](../v2-curadoria/referencias-aprovadas/Quebra-Cabeca-da-Clareira-8-Pecas.html) sem substituir o conceito da mecânica: juntar os dois pedaços de cada figura por arraste ou toque; variar número de figuras, similaridade visual e posicionamento; não trocar a mecânica por quebra-cabeça genérico.

## Adequação visual da integração

Aplicar [J2D-VIS-01 e critérios de área e evidência](../../../modulos/03-desenvolvimento-laurinha/JOGOS-2D-V2.md#perfil-visual-e-de-animação-2d) como orientação de implementação; a referência HTML aprovada preserva a mecânica, não congela a apresentação final.

- **Cenário:** Clareira crepuscular com animais/frutas nas peças, solo e vegetação discretos; bandeja e silhuetas de encaixe bem definidas. Não colocar figuras decorativas confundíveis com peças na área de ação.
- **Área de ação:** SVG de referência 500×520: escala uniforme das peças, estoque e encaixes; preservar posições relativas e tolerância de encaixe, arraste e alternativa por toque. Não transformar em quebra-cabeça genérico.
- [ ] J2D-VIS-ACE-01..03 — evidência comparativa de cenário, escala escolhida, toque/teclado, HUD e mesma mecânica/progresso, com orçamento e movimento reduzido; aceite integrado antes do sucessor.

## Critérios

- [ ] Reprovação de 18/12: implementar os achados do 14a, aumentar desafio de pareamento/cortes e progressão precoce por nível independente; preservar conceito, testar áreas de toque e comprovar jogabilidade real antes do reaceite.

- [ ] PIL-P04-01/03 — Conceito e interação preservados, arte/áudio próprios ou licenciados, HUD, mapa e auxílio sob demanda; diferenças materiais vão ao Produto.
- [ ] PIL-P04-02 — Quatro níveis × 15 fases por nível e variantes conforme REJ; matriz de progressão por complexidade própria desta mecânica, resolubilidade demonstrada (solucionador/validador quando aplicável, casos de referência e ensaios jogáveis), tempo calibrado e sem saturação de níveis.
- [ ] PIL-P04-03 — Resposta ao toque, teclado/alternativa acessível, pausa/retomada/reinício, reduzir movimento, desempenho em dispositivo e orçamento de ativos; sem dependência nova por conveniência.
- [ ] PIL-P04-04 — Identificador estável, carga repetível e confirmação idempotente, progresso e melhor resultado segregados por pessoa/jogo/fase/nível; preservação de histórico; integração em ambiente fictício, sem dados reais.
- [ ] PIL-P04-04 — Demonstrar jogabilidade representativa (início/meio/fim de cada nível e transição) no celular, registrar evidência e aceite humano individual conforme contrato vigente, antes de liberar a etapa seguinte. A aprovação do protótipo não equivale ao aceite integrado.

## Execução no Claude Code

Um ticket por sessão. /implementar este ticket (tdd, QG-1, revisao-codigo, verificador). Commit/push controlados para develop após portões; PR, merge e deploy humanos.

## Decisões de implementação

- [motor] Mecânica do protótipo em `quebra-cabeca/motor.ts`, fonte única para tabuleiro, régua, gerador e check (via fonteWeb): figura cortada em duas metades com a mesma costura; arraste com tolerância 43 e âncora da metade -17/+19 do protótipo; toque na peça e depois na silhueta; peça errada volta à bandeja e segue escolhida. A API valida só a forma do cenário (2–6 figuras, corte, ordem completa).
- [toque] Silhueta inteira é um alvo (100 × 100) e a metade é definida pela peça escolhida, como o arraste do protótipo já fazia (tolerância medida pela figura). Peça encaixada não recebe toque. Soltar sobre outra silhueta mostra "Esse contorno é diferente" (o protótipo só devolvia a peça), igual ao fluxo por toque.
- [progressão] Matriz própria (gerar-quebra-cabeca.mjs): figuras 2 → 6 (peças, métrica principal); no empate, pares de figuras de contorno parecido (mesma família: frutas, aves, orelhudos, casco) ou figuras cortadas na horizontal. 4 níveis × 15 fases × 2 variantes, cada fase cresce sobre a anterior e sobre o nível de baixo (régua estrita); variantes com figuras diferentes, exceto quando só as quatro frutas atendem (4 figuras, 6 pares).
- [referências] Fácil f8 v1 = protótipo aprovado idêntico (figuras, silhuetas, ordem da bandeja); demais geradas com semente fixa, dados congelados.
- [tempo] Provisório (DIF-10): 30 s + 5 s × peças da fase com mais peças entre os níveis + número da fase (61–105 s).
- [catálogo] Ativo, ordem 32, 5–12 anos, raciocínio; capa SVG própria (webp 8 kB), ícone, tema CRISTAIS reaproveitado. Oito figuras novas no traço do protótipo (raposa, gato, coruja, pato, maçã, laranja, tartaruga, caracol); cogumelo evitado por existir no cenário.
- [cenário] J2D-VIS-01: palco inteiro com `arte/trilha/clareira.webp` (arte local já servida, mesma identidade da Trilha); quadro do jogo com céu ao entardecer, morros discretos, vaga-lumes (ociosos, estáticos com movimento reduzido) e bandeja de madeira com moldura dourada. Nenhuma figura decorativa na área de ação.
- [escala] Ampliação proporcional escolhida: o quadro cresce com a tela até 720 px, limitado pela altura que deixa contagem e aviso visíveis (protótipo fixo em 640 px). viewBox 500×520 mantido. A bandeja foi generalizada para 4–12 peças (uma linha até 4; duas linhas em y 392/472, escala 0,74; 12 peças 0,63) — no protótipo, 8 peças em y 423/486 a 0,86 se sobrepunham entre as linhas.

## Evidências

- QG-1 final: PASS 9/9 — sha256:f926cdc336c33c782865e7a8be72bc972c0a9a396c00c411baf6417a9fe0e7d0 (após FILA regenerada; verificador PASS no delta só de docs). Código verificado em sha256:eba11f04cd899d9b5c3a13825cbea40a85a696c1b75d4a673af29597f7679f22; checagem e2e-partida-2d PASS 31/31 no build de produção, mesmo fingerprint; verificador PASS, fingerprint conferido.
- QG-1 (antes da revisão): PASS 9/9 (lint, typecheck, testes-afetados, authz, check-e4, check-e5, regua-jogos, regua-niveis, smoke-lan-sug) — sha256:f816deee…
- check-quebra-cabeca: 4 × 15 × 2 pela matriz, régua estrita sem achado, protótipo idêntico no Fácil f8, solução direta e pela dica, motor da API aceita e recusa forma inválida; gerador `--conferir` OK; quebra-cabeca-motor.test 7/7; testes web 215/215.
- regua-niveis --estrito: portão PASS, quebra-cabeca-clareira [estrito] PASS.
- Carga oficial local 3×: mesmos totais (30 jogos, 450 fases); `quebra-cabeca-clareira` ativo com 15 fases.
- e2e `jogarQuebraCabeca` (animado e reduzido, build de produção): toque (errado/certo), arraste para fora e até o encaixe, dica em 2 níveis (peça e silhueta destacadas), Como jogar/Recomeçar na pausa, teclado (Enter/Espaço), rotação sem perder o encaixe, saída sem conclusão e uma conclusão.
- Tamanhos (fase de 12 peças e protótipo): quadro 306/376/714/643 px em 320/390/768/1280; menor peça 45/56/106/95 px, menor silhueta 61/75/143/129 px; contagem e aviso na tela, sem rolagem; paisagem 667×375 e 844×390 com contagem ao lado do quadro.
- Orçamento: cenário reaproveitado (318 kB já servidos pela Trilha), capa 8 kB, tabuleiro sob demanda sem imagem própria; sem dependência nova.
- Revisão: Padrões 0 violações (6 julgamentos; nome do índice do nível e ordem de import corrigidos). Especificação: âncora da metade realinhada ao protótipo (-17/+19); diferenças e lacunas registradas abaixo.

## Para o Produto

- Limitação: em paisagem baixa (667×375, 844×390) as peças da bandeja medem 39–41 px (silhuetas 52–55 px); alternativa por teclado. Aceitar ou pedir ajuste da bandeja.
- Diferenças do protótipo: bandeja generalizada (posições e escala), silhueta inteira como alvo de toque, aviso "contorno diferente" também no arraste, dica em dois níveis (PIL-P04-03).
- Faixa 5–12 anos, matriz (figuras/parecidas/cortes), fórmula de tempo, títulos das fases, figuras novas, capa/ícone/tema.
- Jogo ativo no catálogo antes do aceite integrado no celular (como em Canais).
- Aceite humano pendente: jogabilidade no celular (início/meio/fim de cada nível e transição) e J2D-VIS-ACE-01..03.

## mensagemCommit

```
feat(jogos): integra Quebra-cabeça da Clareira conforme o protótipo aprovado

Juntar as duas peças de cada figura por arraste ou toque, em 4 níveis × 15 fases × 2 variantes pela matriz figuras/parecidas/cortes, validados pela régua estrita; o aceite no celular segue pendente.
```

## Reprovação em 18/12/2026

A implementação em `3d6d817` foi reprovada, não aceita. Evidências técnicas e estado anterior preservados no Git; a régua de então não certificou desafio suficiente. As pendências de aparelho, tema, ergonomia, tempo e matriz continuam neste ticket. Executar após 14a; nenhuma nova aprovação de conceito se a correção mantiver a mecânica.

## Complemento GOV-JOG-19-04..08 (19/12)

14b registrou 27 achados de desafio do Quebra-cabeça (IDs na política da régua), não apenas figuras/cortes básicos. Corrigir todos, recalibrando a métrica de discriminação se a nova geometria de corte demonstrar que o proxy família/corte não representa encaixes plausíveis; prova negativa de contagem sem discriminação e contraste de candidatos reais, manter duas partes inicialmente. Não reduzir piso só para PASS, nem aumentar número de partes/alterar conceito sem parecer material. 14 continua independente de 14n; reaceite humano permanece obrigatório.

## Complemento 14n (régua, base cc813d3)

O 14n acrescentou à régua o platô depois da F5: no máximo 4 fases seguidas sem avanço da métrica ou de secundária da mesma habilidade, 5 com a métrica no teto de referência do motor (GOV-JOG-19-04; calibração do Conselho 14n, provisória até revisão profissional). Achados novos deste ticket registrados por id em `apps/api/scripts/regua-niveis-migrados.json`: 2 (quebra-cabeca-clareira). Corrigir junto com os demais, sem baixar critério: estagnação no teto se resolve com outra dimensão da mesma habilidade, não com contagem. O registro não torna o 14 dependente do 14n.
