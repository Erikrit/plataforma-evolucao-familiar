# Fila de tickets

<!-- Gerado por `npm run esteira:fila` a partir dos tickets, do estado e de `fila.reservas` em esteira.config.json. Não editar à mão: o `npm run esteira:validar` acusa divergência. -->

Fonte curta para escolher o próximo ticket. O estado vivo está em `docs/esteira/estado/atual.json` e no `**Status:**` de cada ticket; se divergirem, eles valem. Conferir na `develop` antes de executar. Ler cada ticket só quando ele for escolhido.

## Demanda ativa

**V2-FECHAMENTO** (IN_PROGRESS), tickets em `docs/esteira/tickets/v2-fechamento`, spec em `docs/esteira/tickets/v2-fechamento/spec.md`. É a única demanda ativa. Fechamento da entrega (QG-2, QG-3 e aceite final): `docs/esteira/tickets/v2-fechamento/90-fechamento.md`.

## Próximos elegíveis (fila manual)

Tickets `PENDING` ou `READY` com todas as dependências `COMPLETED`, pela mesma regra do dry-run do orquestrador, sem exigir Faixa delegada. O de menor número vem primeiro. Os reservados ficam fora.

| Ticket | Status | Bloqueado por |
|---|---|---|
| `docs/esteira/tickets/v2-fechamento/02-feira-cesta-acessivel.md` | READY | nenhum |

## Em andamento

Não reimplementar; seguir pelo estado.

- `docs/esteira/tickets/v2-fechamento/04-e2e-tempo-regra-vigente.md` — BLOCKED

## Não reabrir

Tickets `COMPLETED`, cancelados, absorvidos ou transferidos não voltam à fila.
