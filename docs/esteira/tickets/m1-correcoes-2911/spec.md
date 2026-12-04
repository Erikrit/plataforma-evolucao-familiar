# M1-CORRECOES-2911 — Bateria de homologação 29/11/2026

**Demanda:** `M1-CORRECOES-2911` · **Tipo:** `correcao` · **Origem:** homologação humana / Produto  
**Aprovação:** L3 APROVADA em 29/11/2026 (1A, 2A, 3A, 4A com proteção exclusiva do criador, 5A) — `docs/produto/STATUS-E-ESCOPO.md` § Nova bateria; commit `2e99f97`  
**Base:** `develop` @ `2e99f97` (preservar alterações posteriores)

## Entregas

| Entrega | Ticket | Escopo |
|---|---|---|
| 1 — Acesso inicial + texto | `01-acesso-admin-e-status` | Admin com acesso de responsável sem autoconcessão; “Estado” → “Status” na mensagem identificada |
| 2 — Renovação Atividades Reais | `02-renovacao-sugestoes` | **CANCELADA em 2026-12-04**: o comportamento atual atende, segundo o responsável |
| 3 — Desativar pessoa | `03-remocao-pessoa` | **Revista em 2026-12-04:** desativar em vez de remover; a pessoa sai da lista, perde os acessos e o histórico é preservado; proteção exclusiva do criador ([M01 §18](../../../modulos/01-fundacao-familiar/ESPECIFICACAO.md)) |
| Fechamento | `04-fechamento-qg3` | QG-3 integral + aceite humano das correções vigentes (Entrega 1, 01b e Entrega 3) na versão da VPS |

## Execução no Claude Code / Cursor

Implementar ticket a ticket, um por sessão. Ordem vigente: homologação humana da Entrega 1 (com 01b) → `03-remocao-pessoa` (desativar) → `04-fechamento-qg3`. O ticket 02 está cancelado.
