# 08: Acessibilidade em Medicamentos e Gestão da família

**O que entregar:**
- Medicamentos: cada cartão da lista fica dentro de um `li`, filho direto do `ul`.
- Gestão da família: a caixa de seleção e cada link “Abrir perfil” têm área de toque de pelo menos 44×44 px.

**Origem:** `verificar-tela` dos tickets 01 e 02 da V2 (2026-12-04). O responsável aceitou concluir o ticket 02 com eles registrados como herdados em 2026-12-04. A parte de Medicamentos foi absorvida pelo ticket 03.

**Bloqueado por:** 06 (concluído, commit `9036bea`).

**Status:** COMPLETED em 2026-12-05 (base `9036bea`)

**Costura:** `verificar-tela` em `/cuidados/medicamentos` e `/gerenciar-familia`

**Risco:** baixo

## Critérios

- [x] Nenhuma violação axe `list` nem outra serious ou critical em `/cuidados/medicamentos` (320, 390 e 1280 px).
- [x] Nenhum alvo menor que 44×44 px sem aviso em `/gerenciar-familia`.

## Verificação de 2026-12-05

Os tickets 01 e 02 registraram a violação `list`, a caixa de 20×20 px e os links de 66×20 px. O ticket 03 corrigiu a lista e o 15 ampliou os controles da aba Pessoas. Os critérios já passavam no build de `9036bea`.

| Resultado no Chromium local, com perfil fictício | 320 px | 390 px | 1280 px |
|---|---:|---:|---:|
| Medicamentos vigentes em `ul > li` | 2 de 2 | 2 de 2 | 2 de 2 |
| Violações do axe em Medicamentos | 0 | 0 | 0 |
| Alvos menores que 44×44 px em Gestão (aba Pessoas), incluindo avisos | 0 | 0 | 0 |
| Caixa de seleção, em px (medida arredondada) | 240×138 | 310×138 | 280×138 |
| Cada um dos 8 links “Abrir perfil”, em px (medida arredondada) | 91×44 | 91×44 | 91×44 |

Nas três larguras, a tecla Espaço marcou a caixa e exibiu o campo de e-mail, o clique desmarcou a caixa e o primeiro link “Abrir perfil” abriu a pessoa correspondente. Na inspeção visual, Gestão (320 e 1280 px) e Medicamentos (320 px) mostraram os controles e os cartões sem corte de conteúdo.

Evidência local em `docs/esteira/evidencias/V2-EXPERIENCIA-08/telas/` (`resumo.json`, `medidas.json` e seis capturas). Para repetir a varredura no build local:

```sh
node scripts/esteira/verificar-tela.mjs --demanda V2-EXPERIENCIA-08 --perfil admin --rotas "/f/{familia}/gerenciar-familia,/f/{familia}/pessoas/{idosa}/cuidados/medicamentos"
```

**QG-1:** PASS — `sha256:24892ab037fb26bffe4cd8be8c6adbaace0af3531c509f9e760193ab93adca2a`. Lint, typecheck, authz, isolamento E1 e check E3 com exit 0. O script opcional `test:afetados` está ausente (`NOT_APPLICABLE`).

**QG-2:** PASS — entrega sha256:021a4aff06db356321ab788b5ba434c95819f39ec72851f80bf3acc463d45b21 (07, 2026-12-09, qg2-2026-12-09T23-09-34-183Z.json)

**Revisão:** Padrões com 0 violações e Especificação com 0 faltas.

**Verificador:** PASS

**Homologação humana:** PENDING_HUMAN para toque e leitor de tela em aparelho.

**mensagemCommit:**

```
docs(acessibilidade): verifica alvos de toque e lista de medicamentos
```
