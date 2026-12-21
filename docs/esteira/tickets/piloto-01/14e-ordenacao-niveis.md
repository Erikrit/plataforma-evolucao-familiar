# 14e — Forme a Palavra e Menor e Maior: níveis próprios

**Status:** COMPLETED — 20/12/2026: técnico (QG-1 PASS, revisão, verificador PASS); base 3597e922bfd1345a9023fd5b63f545bedb5b237b.

**QG-2:** PENDENTE_ENTREGA

**Bloqueado por:** 14b

**Condição de liberação:** 14b concluído (régua de desafio por mecânica vigente). Fatiado do 14a sob a autorização do próprio ticket ("fatiar em subtickets 14b, 14c etc."), sem demanda concorrente.

**Risco:** medio (catálogo/carga de jogos; sem schema, autorização ou dados reais).

**Costura:** catálogo oficial → gerador/configuração por nível → régua estrita → motor real e teste de solução → carga.

Decisões vigentes: PIL-P03-09..11 (níveis independentes, desafio real por nível, sem migração de dados fictícios). Matriz e achados de origem: [14a-matriz-desafio.md](14a-matriz-desafio.md). Um ticket por sessão; PILOTO-01 e a esteira manual.

## Achado

`forme-palavra` e `menor-maior`: deslocamento com teto; saturam em 9 e 10 cenas — repetição 90, fase 23, nível 16 em cada.

## Critérios de aceite

- [x] Forme a Palavra e Menor e Maior: Médio, Difícil e Expert com configurações próprias nas 15 fases, sem repetir solução do Fácil nem de outra fase/nível (fim do deslocamento com teto); identidade do jogo preservada, sem pressão de tempo nova.
- [x] Fase 1 de cada nível com o piso do 14b para o motor ordenacao; crescimento perceptível nas primeiras fases e sem regressão da métrica principal até a 15.
- [x] Título(s) passam a ser fiscalizados de forma estrita (`regua-niveis-migrados.json`) com zero achados; teste de solução do motor em todas as variantes.
- [x] Caso negativo por motor: configuração que cresce só em contagem, variante equivalente ou início trivial reprova no teste.
- [x] QG-1, revisão e verificador; QG-2 só pelo gatilho; nenhum PASS geral até o 19.

## Complemento 14n (régua, base cc813d3)

O 14n acrescentou à régua o platô depois da F5: no máximo 4 fases seguidas sem avanço da métrica ou de secundária da mesma habilidade, 5 com a métrica no teto de referência do motor (GOV-JOG-19-04; calibração do Conselho 14n, provisória até revisão profissional). Achados novos deste ticket registrados por id em `apps/api/scripts/regua-niveis-migrados.json`: 8 (forme-palavra 4, menor-maior 4). Corrigir junto com os demais, sem baixar critério: estagnação no teto se resolve com outra dimensão da mesma habilidade, não com contagem.

## Decisões de implementação

- [curva] Candidatos da régua (peças a ordenar − 1 + sobras que confundem), variante mais fácil, fases 1 → 15. Forme a palavra: Médio 3 → 8, Difícil 4 → 9, Expert 5 → 10. Do menor ao maior: Médio 3 → 8, Difícil 4 → 9, Expert 6 → 10. A régua (`METRICAS`, `REGUA_DESAFIO`) não mudou; o Expert chega ao teto de referência 10 sem passar dele.
- [palavras] 90 palavras novas, curadas à mão em `apps/api/prisma/catalogo-jogos-ordenacao-niveis.mjs`, todas sem letra repetida (o motor compara peças por id). Letra que sobra só conta se for troca comum de som ou grafia com uma letra da palavra; a tabela de trocas fica no teste, à parte do catálogo.
- [números] `apps/api/scripts/gerar-numeros-niveis.mjs`, saída congelada em `catalogo-jogos-numeros-niveis-dados.mjs`. Além da quantidade, sobem os vizinhos que só se decidem nos dois últimos algarismos, com par invertido (4127 e 4172).
- [sobras nos números] Dimensão nova em Do menor ao maior: o pedido dá um limite ("Do menor ao maior, só entre 340 e 390.") e a sobra fica a menos de 10 dele; uma é sempre a menor da mesa, para que ordenar sem ler o limite não resolva. A habilidade continua sendo comparar números; o motor já aceitava sobras. **A ratificar pelo humano.**
- [tempo] Tempo-base inalterado (um por fase, calculado do Fácil); nenhuma fase tem mais peças a colocar que a antiga cópia deslocada.
- [textos] Títulos e objetivos das 15 fases dos dois jogos deixam de contar peças (são compartilhados pelos 4 níveis) e as instruções citam a sobra e o limite. **A ratificar pelo humano** (mudam também o texto do Fácil; o conteúdo jogável do Fácil está idêntico).
- [dica] Com sobra e sem pista, o 1º nível da dica de números manda ler o limite: "Comece pelo menor número" apontaria a sobra.
- [figuras] 44 ilustrações Twemoji 17.0.3 acrescentadas pelo procedimento de `ORIGEM.md`, para toda palavra ter figura local.
- [tela] O e2e de tempo ganhou as mesas mais cheias do Expert e a checagem de que a placa do título não cobre o pedido; ela reprovou a primeira redação do limite em 320×568, e o pedido foi encurtado.
- [descoberta] `e2e-tempo-jogos.mjs` para antes, em `provarCampoDoLabirinto` (espera casa destacada na dica do Labirinto); código não tocado aqui. Triagem antes do QG-2 de entrega.

## Conclusão

- Fingerprint QG-1: `sha256:b354a2de28b8adee71f1a862997605dadd0251eebd39507ea8e2740a797259c9` (`docs/esteira/evidencias/PILOTO-01/qg1-2026-12-20T04-34-23-092Z.json`); verificador PASS, inclusive sobre o delta final (frase do registro da régua e FILA).
- Régua: `forme-palavra` e `menor-maior` estritos, 0 achados nos 4 níveis × 15 fases × 2 variantes; portão incremental PASS; diagnóstico geral segue NÃO APROVADO (achados de outros jogos), sem PASS geral.
- Solução: as 240 variantes montadas pelo motor real e concluídas seguindo a dica da web.
- Telas: as 4 mesas mais cheias do Expert passaram em seis tamanhos numa execução local, sem evidência versionada; repetir no QG-2 de entrega.
- Pendências: ratificação humana dos textos compartilhados e do limite com sobras; revisão humana das 90 palavras e figuras; Labirinto no `e2e-tempo-jogos`; calibração provisória até a revisão profissional (19).
- Curva: em Do menor ao maior, o Médio empata com o Fácil em parte das fases e fica um candidato abaixo na 15 (8 contra 9); permitido pela PIL-P03-10.

**mensagemCommit:**

```
feat(jogos): Forme a palavra e Do menor ao maior com níveis próprios

Médio, Difícil e Expert deixam de repetir fases do Fácil: palavras e números novos, com letras que se confundem e números
logo fora do limite pedido. O conteúdo do Fácil fica intacto e os dois títulos passam à régua estrita.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
```

## Deliberação posterior — GOV-JOG-21-01..04 (21/12)

Parecer consolidado em [14m](14m-desafio-fiscalizados.md). Decisões editoriais e técnicas L2 encaminhadas; evidências, ressalvas, reaceites materiais aplicáveis e calibração profissional preservados. Não reabrir este ticket técnico; correções focais no 14s conforme escopo e validação no 14j/19. Não confundir parecer com homologação.
