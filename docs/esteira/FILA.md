# Fila de tickets

<!-- Gerado por `npm run esteira:fila` a partir dos tickets, do estado e de `fila.reservas` em esteira.config.json. Não editar à mão: o `npm run esteira:validar` acusa divergência. -->

Fonte curta para escolher o próximo ticket. O estado vivo está em `docs/esteira/estado/atual.json` e no `**Status:**` de cada ticket; se divergirem, eles valem. Conferir na `develop` antes de executar. Ler cada ticket só quando ele for escolhido.

## Demanda ativa

**PILOTO-01** (IN_PROGRESS), tickets em `docs/esteira/tickets/piloto-01`, spec em `docs/esteira/tickets/piloto-01/spec.md`. É a única demanda ativa. Fechamento da entrega (QG-2, QG-3 e aceite final): `docs/esteira/tickets/piloto-01/19-fechamento-piloto.md`.

## Próximos elegíveis (fila manual)

Tickets `PENDING` ou `READY` com todas as dependências `COMPLETED`, pela mesma regra do dry-run do orquestrador, sem exigir Faixa delegada. O de menor número vem primeiro. Os reservados ficam fora.

| Ticket | Status | Bloqueado por |
|---|---|---|
| `docs/esteira/tickets/piloto-01/14r-trilha-passagem-movel.md` | PENDING | 14m |
| `docs/esteira/tickets/piloto-01/14s-residuais-qualidade-jogos.md` | PENDING | 14d, 14f, 14h, 14i, 14l, 14m, 14q |

## Em andamento

Não reimplementar; seguir pelo estado.

- `docs/esteira/tickets/piloto-01/14-quebra-cabeca-clareira.md` — PENDING_HUMAN

## Não reabrir

Tickets `COMPLETED`, cancelados, absorvidos ou transferidos não voltam à fila.
