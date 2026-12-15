# Fila de tickets

<!-- Gerado por `npm run esteira:fila` a partir dos tickets, do estado e de `fila.reservas` em esteira.config.json. Não editar à mão: o `npm run esteira:validar` acusa divergência. -->

Fonte curta para escolher o próximo ticket. O estado vivo está em `docs/esteira/estado/atual.json` e no `**Status:**` de cada ticket; se divergirem, eles valem. Conferir na `develop` antes de executar. Ler cada ticket só quando ele for escolhido.

## Demanda ativa

**PILOTO-01** (IN_PROGRESS), tickets em `docs/esteira/tickets/piloto-01`, spec em `docs/esteira/tickets/piloto-01/spec.md`. É a única demanda ativa. Fechamento da entrega (QG-2, QG-3 e aceite final): `docs/esteira/tickets/piloto-01/19-fechamento-piloto.md`.

## Próximos elegíveis (fila manual)

Tickets `PENDING` ou `READY` com todas as dependências `COMPLETED`, pela mesma regra do dry-run do orquestrador, sem exigir Faixa delegada. O de menor número vem primeiro. Os reservados ficam fora.

| Ticket | Status | Bloqueado por |
|---|---|---|
| `docs/esteira/tickets/piloto-01/07-boas-vindas-publicas.md` | PENDING | nenhum |
| `docs/esteira/tickets/piloto-01/09-prototipo-modernizacao.md` | PENDING | nenhum |

## Em andamento

Não reimplementar; seguir pelo estado.

- `docs/esteira/tickets/piloto-01/02-historias-e-pontos.md` — IN_PROGRESS

## Reserva

Os tickets 03, 04 e 05 ficam reservados para o bloco do piloto supervisionado da EST-V3 (EST3-T06). Decisão: Presidente, 14/12/2026, commit 8bc8a09 da develop. Não implementá-los pelo fluxo manual.

Plano do dry-run (`npm run esteira:executar -- PILOTO-01 --dry-run`): vazio.

| Ticket | Status | Dry-run | Motivo |
|---|---|---|---|
| `docs/esteira/tickets/piloto-01/03-trilha-estrelas.md` | PENDING | FORA | SEM_FAIXA_DELEGADA |
| `docs/esteira/tickets/piloto-01/04-cobrinha.md` | PENDING | FORA | SEM_FAIXA_DELEGADA |
| `docs/esteira/tickets/piloto-01/05-feira.md` | PENDING | FORA | SEM_FAIXA_DELEGADA |

## Dependência não reconhecida

`**Bloqueado por:**` fora do formato (números separados por vírgula, ou "nenhum") deixa o ticket fora das duas filas até conferência humana: 10, 11, 11a, 11b, 11c, 12, 13, 14, 15, 16, 17, 18 e 19.

## Não reabrir

Tickets `COMPLETED`, cancelados, absorvidos ou transferidos não voltam à fila.
