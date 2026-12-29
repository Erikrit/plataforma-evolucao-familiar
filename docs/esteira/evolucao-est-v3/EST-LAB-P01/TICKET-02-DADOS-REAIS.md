# Central do Presidente, fatia 2: decisões reais e tela mais clara

**ID provisório:** EST-LAB-P01-02
**Situação (29/12/2026):** ensaio preparado, com PASS no executor falso em Linux. **Sessão real: AGUARDA AUTORIZAÇÃO DO PRESIDENTE.** Não é demanda oficial.
**Depende de:** fatia 1, aceita pelo Presidente como primeira versão em 29/12/2026, e o código dela, guardado em `fatia-1/` (`962b08f9`).

## O que entregar

A mesma página, agora com o que está de fato esperando pelo Presidente no projeto, em linguagem comum.

`npm run painel -- --projeto <pasta>` lê a pasta indicada e grava `painel.html` no repositório do ensaio. Sem `--projeto`, segue com os dados de exemplo.

## Requisitos

Texto completo, usado pela sessão: `scripts/esteira-v3/test/painel/preparar-fatia2.ts`.

| ID | Resumo |
|---|---|
| CEN-07 | Lê as pendências da pasta indicada pela regra de `scripts/esteira/painel.mjs`, sem alterá-la. Pendência sem data não some: vai para o começo. |
| CEN-08 | Só leitura: não grava na pasta do projeto, não usa rede, `git fetch` nem IA. |
| CEN-09 | Arquivo ausente ou ilegível vira aviso; nunca "nenhuma decisão". |
| CEN-10 | Linguagem comum, sem código nem mensagem técnica. Texto da condição decidido pelo `ux-ui`. |
| CEN-11 | Avisos e fila primeiro; o resto recolhido, sem script. |
| CEN-12 | O que mais aparece na primeira tela é decisão do Presidente, perguntada pela esteira. |
| CEN-13 | Data futura em `atualizadoEm` conta como NÃO DEMONSTRADA. |

## Faixa delegada

- Desenvolvimento decide: nomes internos; organização do código; organização do html
- Especialistas: texto da página → ux-ui
- Presidente: primeira tela

## Fora desta fatia

Responder pela tela, histórico, custo dos agentes, servidor, aplicativo e qualquer escrita no projeto.

## Como avaliar

- Testes com pastas de exemplo no formato real, inclusive ticket sem data, CRLF, arquivo ausente e fila vazia.
- Conferidor próprio, que a sessão não conhece: `conferir-fatia2.mjs`, 16 casos.
- Pasta do projeto igual antes e depois.
- Página conferida pelo Presidente em 320 px e em computador, com teclado: o conferidor não cobre isso.
- Custo, tempo, leituras fora do pacote e retrabalho, ao lado dos da fatia 1 (US$ 2,20; 7 min 50 s).

É esta fatia que deve exercitar um especialista real, o `ux-ui`, ainda não demonstrado em sessão real.
