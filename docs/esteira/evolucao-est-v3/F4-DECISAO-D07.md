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

## Limites

- Sessão falsa apenas. Nova sessão real exige outra decisão.
- Fora do escopo: releituras fora do pacote, comparação de consumo, recuperação de lock e isolamento em Docker, que continua obrigatório para o modo sem acompanhamento.
- Não tocar em `scripts/esteira/`, PILOTO-01, develop, fila, estado, prazos ou asserções existentes. Não autoriza ticket real, commit, merge, deploy ou publicação.

## Situação

Registrada. Implementação não iniciada.
