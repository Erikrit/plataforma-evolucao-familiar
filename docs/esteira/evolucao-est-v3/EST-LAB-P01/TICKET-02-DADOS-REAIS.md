# Central do Presidente, fatia 2: decisões reais e tela mais clara

**ID provisório:** EST-LAB-P01-02
**Situação (29/12/2026):** sessão real executada pelo Presidente. **Código aprovado no conferidor, 16 de 16. Fluxo NÃO CONCLUÍDO:** a esteira parou em `DUVIDA_REPETIDA` e o ticket ficou em NEEDS_DECISION. Ver [Resultado](#resultado-da-sessão-real). Não é demanda oficial.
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
- Página conferida pelo Presidente no computador, com teclado: o conferidor não cobre isso.
- Custo, tempo, leituras fora do pacote e retrabalho, ao lado dos da fatia 1 (US$ 2,20; 7 min 50 s).

É esta fatia que deve exercitar um especialista real, o `ux-ui`, ainda não demonstrado em sessão real.

## Resultado da sessão real

Data: 29/12/2026. Execução `a3d67fbb-e413-4f8e-a669-421054e9aa19`, em `_painel-fatia-2`, sem remoto. Fonte: relato da sessão na máquina do Presidente; o `relatorio.json` não foi conferido aqui. Uma tentativa.

| Sessão | Resultado | Tempo | Custo |
|---|---|---|---|
| Desenvolvimento | Dúvida de texto, para o `ux-ui` | 1 min 33 s | US$ 0,61 |
| Conselho | `ux-ui` e `seguranca-privacidade` escolheram "Depende de: (condição)" | 49 s | US$ 0,44 |
| Desenvolvimento | Dúvida da primeira tela, para o Presidente | 43 s | US$ 0,55 |
| Desenvolvimento | Página implementada; parou com nova dúvida de texto | cerca de 6 min 14 s | US$ 2,55 |
| **Total** | **PARAR, `DUVIDA_REPETIDA`** | **9 min 19 s** | **US$ 4,14** |

**Decisão do Presidente (CEN-12):** só a fila.

**Demonstrado:** especialista real consultado e decisão gravada; pausa e retomada com a resposta do Presidente; QG-1 PASS; conferidor 16 de 16; a parada impediu que o ticket fosse dado como concluído com verificador em NEEDS_DECISION.

**Não demonstrado:** conclusão do ticket pela esteira; economia; teclado e leitor de tela.

### Por que parou

A sessão perguntou se os textos curtos que criou, como "Em aberto" e "Testar e aceitar", podiam ficar. O tema era o mesmo da primeira consulta, e a esteira aceita uma dúvida por tema, para não entrar em ciclo. **A causa está no ticket, não na esteira:** ele entregou ao `ux-ui` o "texto da página" inteiro, quando só uma frase precisava de decisão. A regra contra ciclo não muda.

O segundo parecer, de `seguranca-privacidade`, veio da regra canônica: mudança de sentido em texto de interface consulta os dois (`CT_TEXTO`, em `scripts/esteira/roteamento.mjs`).

### O que aprender para os próximos tickets

1. Tema de especialista é uma pergunta fechada, não uma área. Aqui seria "frase da condição → ux-ui", com "rótulos e avisos" em "Desenvolvimento decide".
2. Pergunta conhecida se responde antes de iniciar. As três sessões anteriores ao código custaram US$ 1,59, 38% do total. Neste ensaio elas eram o objetivo; num ticket comum, seriam desperdício.

### Avaliação da página

Renderizada em 320 px e em 1100 px com os dados de exemplo: fila primeiro, resto recolhido, conteúdo correto.

- Cada decisão ocupa quase uma tela: um campo por linha, com ticket e identificação no mesmo peso da pergunta.
- Continuam técnicos: "Atualidade DESATUALIZADA", "NÃO DEMONSTRADA", "Inválidos". O requisito CEN-10 não os proibia.
- "Depende de: Depois da adoção formal da EST-V3" lê mal: a frase escolhida não combina com o dado de exemplo.
- Com barra de rolagem visível, a largura mínima de 320 px cria rolagem lateral em janela de 320 px.

**Aceite do Presidente em 29/12/2026: página aceita como segunda versão.** Código guardado em `fatia-2/` (`f282b081`). O painel é para uso **só no computador**: largura de celular deixa de ser requisito, inclusive a rolagem lateral em 320 px apontada acima.
