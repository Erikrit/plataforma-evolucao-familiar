# EST-F4-D07 — Aceite da prova enxuta e decisão levada ao requisito

Data: 2026-12-22. Presidente: Erik. Branch: `experimento/est-v3-langgraph`. Antecedentes: `F4-DECISAO-D06.md` e `F4-PROVA-ENXUTA.md`.

## Decisão

1. A F4 está **aceita como prova de pausa e retomada**, com as ressalvas registradas em `F4-PROVA-ENXUTA.md`. **Não** está aceita como prova de economia de contexto.
2. Fica autorizada uma correção única: **levar a resposta do Presidente até o requisito de origem**. Hoje ela para no ticket e no `atual.json`, e o requisito continua dizendo que não há regra.
3. A correção vem **antes** de qualquer uso em ticket real.

O aceite não muda a D05 nem a D06: o candidato `bcda487` segue congelado e as falhas da D05 seguem preservadas.

## Escopo autorizado

Em `scripts/esteira-v3/src/enxuto/` e nos testes da prova, com TDD:

- Ao aplicar a resposta, gravar a decisão também no requisito citado pela dúvida (`requisito`: ID, caminho e linhas).
- Manter a gravação atual no ticket e no `atual.json`. `duvidasResolvidas.fonte` passa a apontar para o requisito.
- O pacote da sessão seguinte leva o trecho do requisito já com a decisão.

## Proposta técnica

Detalhe de implementação, não decisão do Presidente; pode mudar se os testes mostrarem problema.

- Escrever a decisão **no fim da última linha do trecho citado**, sem inserir linhas: tickets citam requisitos por número de linha, e uma linha nova deslocaria as citações seguintes.
- O texto original não é apagado nem reescrito. Ele continua no requisito, seguido da decisão identificada como do Presidente, com tema e execução.

## Aceite

1. Depois de `responder`, o requisito citado contém a decisão, o tema e a execução; o resto do arquivo fica igual.
2. As citações por linha de outros requisitos do mesmo arquivo continuam válidas.
3. A mesma resposta repetida não duplica a decisão no requisito. Retomar depois de uma queda entre as gravações completa o que falta, sem duplicar.
4. Se o arquivo não existir ou o ID não estiver nas linhas citadas, parar com o motivo, sem gravar em lugar nenhum.
5. O pacote da sessão seguinte traz a decisão no trecho do requisito.
6. Typecheck, lint e testes da prova passam. O código em `src/enxuto/` continua em até cerca de 500 linhas (hoje, 494); se passar, parar e explicar.

## Ajustes do Presidente

Aprovados por Erik em 2026-12-22, antes da implementação. A proposta técnica fica como está: gravar no fim da última linha do trecho citado, sem inserir linha e sem apagar o texto original.

1. **Precedência explícita.** O texto gravado no requisito diz que a decisão prevalece sobre o que o requisito dizia antes. Exemplo: ` **Decisão do Presidente (22/12/2026, tema "tratamento sem nome", execução <id>): Devolver Olá!. Prevalece sobre o texto anterior deste requisito.**` Sem isso, "ainda não tem regra" e a decisão ficariam lado a lado, em contradição.
2. **O Presidente vê o que será gravado.** A saída de `PAUSADO` mostra, para cada opção, o texto que irá para o requisito e o arquivo.
3. **Conferir antes de perguntar e antes de gravar.** Arquivo ausente, ID fora das linhas citadas ou última linha onde o texto não cabe (vazia, título, cerca ou bloco de código, linha de tabela) para antes da pausa, com o motivo. Em `responder`, a mesma conferência roda antes de invocar o grafo, como `OPCAO_INVALIDA`: recusa sem gravar e mantém a pausa aberta.
4. **Resposta divergente depois de queda.** Se o requisito ou o ticket já tem decisão desta execução e deste tema com outra opção, recusar com `RESPOSTA_DIVERGENTE`, sem gravar. Antes, uma queda entre o ticket e o estado permitiria gravar as duas opções.
5. **Ordem e gravação:** requisito, ticket, estado. Cada arquivo é gravado em temporário na mesma pasta e renomeado, e mantém o fim de linha original (LF ou CRLF).
6. **Teto de `src/enxuto/`: 560 linhas**, no lugar das 500 do aceite 6. Não comprimir linhas para caber. Se passar, parar e explicar. **Alterado em 2026-12-28 para 600 linhas; ver "Decisão sobre o teto".**

Testes além do aceite:

- queda simulada depois de cada uma das três gravações: a mesma resposta completa o que falta, sem duplicar; outra resposta é recusada;
- arquivo com CRLF continua CRLF, e só a última linha do trecho muda;
- cada caso do ajuste 3 para antes da pausa; se o arquivo mudar durante a pausa, `responder` recusa e a pausa continua aberta;
- o pacote da segunda sessão traz a frase de precedência.

O término do processo na pausa já está coberto por `test/enxuto.test.ts`, com sessão falsa; não ganha teste novo.

## Limites

- Sessão falsa apenas. Nova sessão real exige outra decisão.
- Fora do escopo: releituras fora do pacote, comparação de consumo, recuperação de lock e isolamento em Docker, que continua obrigatório para o modo sem acompanhamento.
- Não tocar em `scripts/esteira/`, PILOTO-01, develop, fila, estado, prazos ou asserções existentes. Não autoriza ticket real, commit, merge, deploy ou publicação.

## Decisão sobre o teto

Decisão do Presidente (Erik), 2026-12-28: o teto de `scripts/esteira-v3/src/enxuto/` passa de 560 para **600 linhas**. As **572 atuais estão aceitas**. Substitui o número do ajuste 6; o resto do ajuste continua valendo.

## Conferência externa

Informada pelo Presidente em 2026-12-28. Ambiente: Linux, Node 24.24.0. Commit: `d5416760`.

| Checagem | Resultado |
|---|---|
| typecheck | sem erro |
| lint | sem erro |
| `test/enxuto.test.ts` | 19/19 |
| `test/isolamento.test.ts` | 5/5 |

## Situação

**2026-12-28: CONCLUÍDA, com limites conhecidos, por decisão do Presidente (Erik).** O verificador deu FAIL sobre `536dceb1..d5416760`, e a rodada única de correção foi feita. A segunda verificação, autorizada pelo Presidente e restrita à correção, também deu FAIL, só pelo ajuste 3; o Presidente aceitou o que sobrou como limite conhecido. A correção está commitada em `0d6cc311`.

Defeitos da primeira verificação, cada um com teste que falhou antes da correção:

| Defeito | Correção |
|---|---|
| Aceite 5: se a dúvida citava linhas fora das citações do ticket, a decisão era gravada no requisito, mas não aparecia no trecho do pacote seguinte | Para antes da pausa com `CITACAO_FORA_DO_TICKET` |
| Aceites 2 e 3: com o requisito no próprio ticket e uma seção depois de "Decisões de implementação", a decisão deslocava as linhas; depois de uma queda, a mesma resposta não completava | Para antes da pausa com `LINHA_SEM_LUGAR` |
| Ajuste 3: cerca recuada em 4 espaços, em citação ou em item de lista era aceita como fim do bloco de código | A cerca só fecha no mesmo nível em que abriu; na dúvida, não cabe |

Checagens depois da correção (Windows): typecheck e lint sem erro; `test/enxuto.test.ts` 22/22 (19 anteriores, sem alteração, e 3 novos); `test/isolamento.test.ts` 5/5. `src/enxuto/` tem **599 linhas; o teto é 600**. A conferência externa em Linux vale para o commit `d5416760`, não para a correção.

Segunda verificação: os dois primeiros defeitos estão resolvidos nos cenários relatados, e não apareceu regressão. O ajuste 3 ficou **parcialmente atendido**, nos quatro formatos do limite 1 abaixo, que já existiam em `d5416760`.

### Limites conhecidos aceitos

Aceitos pelo Presidente em 2026-12-28:

1. **Quatro formatos incomuns de Markdown (ajuste 3).** A última linha do trecho está dentro de bloco de código e mesmo assim é aceita; a decisão é gravada dentro do código. O texto original não se perde, e o pacote mostra a frase em texto puro.
   - citação dentro de item de lista (`- > ` seguido de cerca);
   - item numerado que não começa em 1, com cerca, logo depois de um parágrafo;
   - código recuado dentro de item de lista;
   - código recuado dentro de citação, logo depois de um parágrafo.
2. **Comentário HTML.** Uma linha dentro de comentário é aceita, e a decisão fica invisível no texto renderizado.
3. **Requisito no próprio ticket.** Um título recuado ou sublinhado depois de "Decisões de implementação" não é reconhecido, e as linhas seguintes descem 2.
4. **Pacote acima de 12 KB.** A conferência antes da pausa não calcula se a decisão fará o pacote passar do teto; nesse caso, a parada vem depois de gravar.

Observação do verificador, também não tratada: no caso do limite 3, um item escrito dentro da própria seção "Decisões de implementação" também desce 2 linhas.

**Evidência do aceite,** informada pelo Presidente: busca por padrão nos 192 arquivos `.md` de `docs/` e no `GLOSSARIO.md` da develop (`68a32b8d`) não achou nenhum dos quatro formatos do limite 1.

### Pendência para o primeiro ticket real

Informada pelo Presidente: 150 das 340 linhas com ID, em arquivos ESPECIFICACAO e DECISOES, são linhas de tabela. Se houver dúvida para o Presidente numa delas, a esteira para antes de perguntar (`LINHA_SEM_LUGAR`, ajuste 3). Não resolver agora.

### Regra para as próximas verificações da EST-V3

Decisão do Presidente, 2026-12-28. O verificador classifica cada achado como:

- **BLOQUEIA:** perde ou troca a decisão, grava duas, publica errado ou repete efeito, num caso que existe ou é provável no repositório.
- **LIMITE CONHECIDO:** o resto.

Só BLOQUEIA gera FAIL. Há uma rodada de correção; o que sobrar vai para o Presidente.

### Registro de 2026-12-22

**2026-12-22: implementada e com testes passando, mas parada no teto do ajuste 6. Falta decisão do Presidente.** `src/enxuto/` tem **572 linhas; o teto é 560**. Nada foi commitado. O verificador **não** foi acionado: a parada veio antes, e a única rodada dele fica para o código final.

| Arquivo | Antes | Agora |
|---|---|---|
| `requisito.ts` (novo): conferência, texto e gravação por troca | 0 | 56 |
| `grafo.ts`: plano da resposta, conferência antes da pausa, ordem das gravações | 169 | 186 |
| `cli.ts`: conferência em `responder` e textos na pausa | 108 | 113 |
| `medicao.ts`, `nucleo.ts`, `pacote.ts` | 217 | 217 |
| **Total** | **494** | **572** |

A primeira versão completa tinha 581 linhas. Duas simplificações reais (uma função duplicada e um laço) levaram a 572. Baixar mais exigiria comprimir linhas, tirar conferências ou mover código para fora da pasta só para não contar. O código novo segue o estilo denso do existente, com algumas linhas longas.

| Checagem | Resultado |
|---|---|
| `npm run typecheck` | exit 0 |
| `npm run lint` | exit 0 |
| `test/enxuto.test.ts` | 19/19 em 3 min 35 s: 11 anteriores, com asserções intactas, e 8 novos |
| `test/isolamento.test.ts` | 5/5 |
| Vermelho antes da implementação | 8 novos falhando, 11 anteriores passando |
| Teto de 560 linhas | **Não atendido: 572** |
| Verificador | Não acionado |

Achados do caminho:

- **Resposta antiga no checkpoint.** Pelo código do LangGraph, depois de uma queda antes da primeira gravação, o `interrupt` devolve a resposta anterior, e não a nova. A opção agora vem do comando, com teste.
- **Queda depois da gravação do estado.** A dúvida já saiu do estado, e `responder` recusaria a própria resposta que faltava completar. Corrigido, com teste.

Limites conhecidos:

- A data mostrada na pausa é a do dia da pausa; a gravada é a do dia da resposta.
- O requisito precisa ser `.md` em UTF-8; outro formato para com `REQUISITO_ILEGIVEL`, para não estragar o arquivo.
- Quando a conferência para antes da pausa, a dúvida continua aberta no estado, e um novo `iniciar` responde `DUVIDA_ABERTA`, como já ocorria nas outras paradas.
- Depois de uma queda, o lock continua sendo retirado à mão; os testes fazem isso.
- Só sessão falsa. Nenhuma sessão real foi aberta.
