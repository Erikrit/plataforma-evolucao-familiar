# Central do Presidente, fatia 2: decisões reais e tela mais clara

**ID provisório:** EST-LAB-P01-02
**Situação:** PROPOSTA de 29/12/2026. Não é READY, não é demanda oficial e não autoriza sessão real.
**Depende de:** fatia 1, aceita pelo Presidente como primeira versão em 29/12/2026, e o código dela salvo nesta branch.

## O que entregar

A mesma página, agora com o que está de fato esperando pelo Presidente no projeto, em linguagem comum.

`npm run painel -- --projeto <pasta>` lê a pasta indicada e grava `painel.html` no repositório do ensaio. Sem `--projeto`, segue com os dados de exemplo.

## Requisitos

| ID | Requisito |
|---|---|
| CEN-07 | Ler da pasta indicada: a linha `**Decisão do Presidente:**` e o `**Status:**` dos tickets, e a demanda ativa em `atual.json`. Reaproveitar a regra de `scripts/esteira/painel.mjs`, sem alterá-lo e sem criar outra fila. |
| CEN-08 | Só leitura: não grava na pasta do projeto, não roda `git fetch`, não usa rede e não chama IA. |
| CEN-09 | Mostrar de qual ticket veio cada item e a data. Arquivo ausente ou ilegível aparece como aviso; nunca vira "nenhuma decisão". |
| CEN-10 | Linguagem comum: "Depende de uma condição" em vez de "Situação CONDICIONAL"; dado inválido explicado sem mensagem técnica. Texto decidido pelo `ux-ui`. |
| CEN-11 | O que espera pelo Presidente aparece inteiro no começo da página, em 320 px e em computador. O resto fica recolhido, acessível por teclado, sem script. |
| CEN-12 | Data futura em `atualizadoEm` conta como NÃO DEMONSTRADA. |

## Faixa delegada

- Desenvolvimento decide: nomes internos; organização do código; organização do html
- Especialistas: texto da página → ux-ui; ordem e agrupamento → ux-ui
- Presidente: mostrar algo além de decisões e homologações na primeira tela

## Fora desta fatia

Responder pela tela, histórico, custo dos agentes, servidor, aplicativo e qualquer escrita no projeto.

## Como avaliar

- Testes com pastas de exemplo no formato real, inclusive ticket sem data, CRLF, arquivo ausente e fila vazia.
- Conferidor próprio, que a sessão não conhece, como na fatia 1.
- Pasta do projeto igual antes e depois.
- Página conferida em 320 px e em computador, com teclado.
- Custo, tempo, leituras fora do pacote e retrabalho, ao lado dos da fatia 1 (US$ 2,20; 7 min 50 s).

É esta fatia que deve exercitar um especialista real, o `ux-ui`, ainda não demonstrado em sessão real.
