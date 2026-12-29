# EST-V3 — Primeiro teste em ticket real

**Situação (29/12/2026): PASS.** Ticket concluído pela esteira em uma sessão, sem pergunta ao Presidente. Ver [Resultado](#resultado).

## Decisões do Presidente (29/12/2026)

1. **O que a EST-V3 precisa entregar:** mais qualidade no desenvolvimento, menos tempo de implementação e decisões L1/L2 que não param nele. **Economia de tokens não é condição para adotar.** O consumo continua registrado, sem meta.
2. **Teste real autorizado:** cópia local do projeto, sem remoto, com o ticket registrado como aprovado só na cópia, sessão real e o custo necessário. Amplia a D06, que valia para repositório fictício, apenas para este teste.
3. **Encerrar a fase de ensaios** e passar a testes reais.

Isto não adota a EST-V3, não homologa a F4 e não libera o modo sem acompanhamento.

## O ticket

Consertar `check:catalogo-visual`, item "Check visual" do ticket 14s. A checagem procura telas antigas, falha e está fora dos portões. Risco baixo; a tela não muda. O restante do 14s segue adiado, e o item só sai dele quando o resultado entrar na `develop`.

A preparação inclui a checagem no QG-1 da cópia. Isso também dá à sessão a permissão de rodar esse comando, e só ele.

## Critérios

| O que importa | Como se mede | Esperado |
|---|---|---|
| Fluxo completo | Fim da execução | `FIM`, `SUCESSO`, com QG-1 e verificador PASS |
| Qualidade | `scripts/esteira-v3/test/real/conferir-real.mjs`, que a sessão não conhece: 11 quebras da tela | Todas percebidas; só o arquivo da checagem alterado |
| Autonomia | Perguntas L1/L2 que chegam ao Presidente | Zero |
| Tempo | Soma das sessões e tempo do Presidente | Registrar |
| Consumo | Custo informado pelo CLI | Registrar, sem meta |

Se o fluxo não concluir, registrar a causa antes de qualquer nova tentativa.

## Validação da preparação

Em Linux: validador da esteira ok, ticket elegível, pacote de 5,3 KB. Um conserto que só apaga o que falha é reprovado em 3 casos; um conserto de referência passa em todos. No QG-1, lint, testes e a checagem passaram. O `typecheck` não pôde ser confirmado, porque o cliente do Prisma não é gerado naquele ambiente; ele roda antes da sessão, na máquina do Presidente.

## Resultado

Execução `bb1e0444-c208-4cea-b115-9b84b734e017`, em 29/12/2026, na máquina do Presidente. Fonte dos números: relato da sessão dele. O código foi revisado depois, no commit `9b823e4f`: a checagem passa e percebe as 11 quebras do conferidor. O [ticket com os motivos](TESTE-REAL-01-TICKET.md) está guardado aqui. O item "Check visual" do 14s continua aberto, porque pede mais do que este conserto (ativos e arquivados ausentes, responsividade).

| O que importa | Resultado |
|---|---|
| Fluxo completo | `FIM`, `SUCESSO`; QG-1 e verificador PASS; QG-2 fica para o fechamento |
| Qualidade | Conferidor: tudo passou, 11 de 11 quebras percebidas; só o arquivo da checagem mudou |
| Autonomia | Zero perguntas ao Presidente |
| Tempo | 1 sessão, 12,2 min |
| Consumo | 78 turnos, US$ 2,85 |

"Sequência" saiu, como autorizado; as outras sete conferências foram trocadas por equivalentes, com motivo no ticket.

**O que este teste não mostra:** foi um ticket de risco baixo, sem especialista acionado e sem comparação com o fluxo atual. Um caso não prova ganho de tempo ou de qualidade em geral. A checagem lê o código da tela, não o navegador: uma refatoração sem efeito visual pode fazê-la falhar.

### Requisito e tela divergem em três pontos

A sessão encontrou e não alterou nada, como pedia a faixa. Origem de cada um:

| Requisito em M03 | Tela | De onde veio a tela |
|---|---|---|
| Quatro ícones por linha (E5 e E5-ACE-13) | Duas ou três colunas, com capas | Ticket 08D, concluído, com homologação humana PASS em 09/12/2026 |
| Título "Biblioteca · Nome" (DEV-F01) | "Biblioteca de Nome" | Ticket 11b, concluído em 17/12/2026 |
| Aba "Explorar" (DEV-F03) | "Ativas" | Entrega de 25/11/2026 (`3df3a4c7`); o próprio M03 já usa "Ativas" na jornada aprovada de Atividades Reais |

Nos três, a tela é mais nova que o texto. **Recomendação:** atualizar o requisito e manter a tela; em DEV-F03 muda só o nome da aba, não a regra. **Decisão do Presidente (29/12/2026):** a tela fica como está. A `develop` não muda por aqui: ele está reorganizando a plataforma, e o texto dos três requisitos fica para essa reorganização.
