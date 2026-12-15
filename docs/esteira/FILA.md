# Fila de tickets

Fonte curta para escolher o próximo ticket. O estado vivo está em `docs/esteira/estado/atual.json` e no `**Status:**` de cada ticket. Se houver divergência, o estado e o ticket valem. Conferir na `develop` antes de executar. Os caminhos abaixo partem da raiz. Ler cada ticket só quando ele for escolhido.

## Demanda ativa

**PILOTO-01**, com a spec em `docs/esteira/tickets/piloto-01/spec.md`. É a única demanda ativa. QG-2, QG-3 e o aceite final ficam só no ticket 19 (`docs/esteira/tickets/piloto-01/19-fechamento-piloto.md`), que recebe as pendências da V2 reprovada.

## Próximos elegíveis (fila manual)

Tickets elegíveis são os que estão `PENDING`/`READY` e cujos bloqueios já foram satisfeitos. O de menor número vem primeiro. Pular a reserva abaixo.

| Ticket | Bloqueio | Observação |
|---|---|---|
| `docs/esteira/tickets/piloto-01/07-boas-vindas-publicas.md` | nenhum | P01; destrava o 08 |
| `docs/esteira/tickets/piloto-01/09-prototipo-modernizacao.md` | nenhum | P02; exige aceite visual do protótipo antes do 10 |

O 02 (`docs/esteira/tickets/piloto-01/02-historias-e-pontos.md`) tem o fechamento técnico na `develop`, e o aceite de aparelho foi transferido ao 19. Não reimplementar. Os demais tickets esperam a sua cadeia: 06 depende de 02–05, 08 de 07, 10–11c de 09 e 12–18 de 06 em série. O 19 depende de 01–18.

## Reserva do piloto EST-V3

Os tickets 03 (`docs/esteira/tickets/piloto-01/03-trilha-estrelas.md`), 04 (`docs/esteira/tickets/piloto-01/04-cobrinha.md`) e 05 (`docs/esteira/tickets/piloto-01/05-feira.md`) ficam reservados ao bloco do piloto supervisionado da EST-V3 (EST3-T06). A decisão é do Presidente, de 14/12/2026, e está no commit `8bc8a09` da `develop`. Não implementá-los pelo fluxo manual.

## Não reabrir

Tickets `COMPLETED`, cancelados, absorvidos ou transferidos não voltam à fila. A ordem da V2 está em `docs/esteira/PLANO-UNIFICADO-V2.md`, que serve só como histórico e não deve ser usado para escolher ticket.
