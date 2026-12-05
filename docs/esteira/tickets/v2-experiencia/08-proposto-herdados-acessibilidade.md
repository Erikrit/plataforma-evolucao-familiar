# 08 (proposto): Acessibilidade herdada em Medicamentos e Gestão da família

**O que entregar:**
- ~~Medicamentos: a lista de cartões deixa de ter `Card` como filho direto do `ul`; cada item fica num `li`.~~ (feito no ticket 03 em 2026-12-04; mesma correção em Consultas e exames)
- Gestão da família: alvos de toque com 44×44 px ou mais na caixa de seleção (hoje 20×20) e nos links "Abrir perfil" (hoje 66×20).

**Origem:** `verificar-tela` dos tickets 01 e 02 da V2 (2026-12-04). O responsável aceitou concluir o ticket 02 com eles registrados como herdados em 2026-12-04. A parte de Medicamentos foi absorvida pelo ticket 03.

**Bloqueado por:** 06 (ordem de execução). Pode entrar no ticket 05 (usabilidade de Cuidados) e numa revisão de Gestão da família.

**Status:** READY — priorizado pelo responsável em 2026-12-05, terceiro da fila (ordem definida pelo responsável em 2026-12-05: V2-EXPERIENCIA 05 → 06 → 08 → V2-JOGOS-2D 01 a 06 → V2-EXPERIENCIA 07)

**Costura:** `verificar-tela` em `/cuidados/medicamentos` e `/gerenciar-familia`

**Risco:** baixo

## Critérios

- [ ] Nenhuma violação axe `list` nem outra serious ou critical em `/cuidados/medicamentos` (320, 390 e 1280 px).
- [ ] Nenhum alvo menor que 44×44 px sem aviso em `/gerenciar-familia`.
