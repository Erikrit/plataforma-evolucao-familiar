# EST-V3 — Primeiro teste em ticket real

**Situação (29/12/2026):** preparado. Sessão real autorizada; quem a abre é o Presidente, na máquina dele.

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

Pendente.
