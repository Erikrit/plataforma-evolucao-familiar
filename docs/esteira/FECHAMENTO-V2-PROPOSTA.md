# Fechamento da V2 — demanda e entrada gradual da EST-V3

**Estado: APROVADA pelo Presidente em 01/01/2027 (L3), pela junção do PR de ativação.** Cumpre o passo 3 da [ADO-01](evolucao-est-v3/ADOCAO-PROPOSTA.md) e a PV3-02.

## O que foi aprovado

1. **Sucessão:** abrir a demanda `V2-FECHAMENTO` como única ativa. O PILOTO-01 fica suspenso até depois da V3, como já decidido na PV3-01, sem ser concluído nem cancelado.
2. **Transferência dos critérios do ticket 19:** adotar a [matriz do B7, §2](../produto/realinhamento/B7-CARTEIRA-PRIORIZACAO.md). Linhas `V2` passam para a nova demanda; linhas `P` ficam com o piloto; `V2+P` valem para cada um no seu escopo; `S` continua como condição de uso real. Nenhum critério é dispensado.
3. **Primeiro ticket** na EST-V3, descrito abaixo.

Base da demanda: o commit da `develop` na ativação. QG-2, QG-3 integrais e aceite humano final continuam no ticket de fechamento, pelo fluxo atual.

## Entrada gradual

Um ticket por vez até a revisão da esteira, depois do ticket 04 (Presidente, 02/01/2027; antes eram cinco). O que cresce é a dificuldade, não a quantidade simultânea.

| Ticket | Tipo | O que prova de novo |
|---|---|---|
| 1 | Checagem, sem banco: o descrito abaixo | `preparar`, sessão real e `trazer` na máquina do Presidente |
| 2 | Pequeno, com banco e servidor locais | Portão completo dentro da cópia |
| 3 | Correção pequena de tela | Especialista consultado num caso real |
| 4 e 5 | Risco médio, mais de um arquivo | Retrabalho e tempo em trabalho comum |

Os tickets 2 a 5 saem das linhas `V2` da matriz, depois de conferir o que ainda falha. Não estão definidos aqui.

**Para avançar:** `SUCESSO`, resultado aceito na revisão sem refazer e nenhuma pergunta L1/L2 ao Presidente. **Se falhar:** registrar a causa e repetir o mesmo nível. Falha de `preparar` ou `trazer` no ticket 1 para a adoção (ADO-01, condição 4).

## Ticket 1

**Por que este:** `check:e1-01` falha hoje. Cinco das seis conferências passam; a sexta procura um texto que saiu na modernização. A checagem está fora dos portões, e a regra da entrada ficou sem proteção automática. Os propostos M1 05 (contraste) e V2 10 (`smoke-lan-ope`) foram descartados: o código atual já traz as correções.

A checagem entra no QG-1 por `esteira.config.json`; sem isso a sessão não poderia rodá-la. Até o ticket 1 terminar, o QG-1 falha para quem mexer nas telas de entrada por outro caminho.

Ticket: [01-check-entrada-familia](tickets/v2-fechamento/01-check-entrada-familia.md).

## Decisão do Presidente

APROVADA em 01/01/2027, pela junção do PR que traz este registro.
