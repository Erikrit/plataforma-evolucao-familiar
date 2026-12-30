# EST-V3 — Decisões do Presidente da Fase 0 (17/12/2026)

**Status:** EST-F0-D03 a D11 aprovadas (opções A). F0-REAUDITORIA concluída com **QP4 = AJUSTE**; homologação da F0 **não** registrada; F1 **não** iniciada. Encaminhado à governança. A homologação continua condicionada, não um PASS antecipado.

**Referências:** `F0-RELATORIO.md` (e1a533c + errata/delta da reauditoria), `F0-PARECER-ARQUITETURA.md` (f502a34), `F0-REAUDITORIA.md` (parecer QP4 e consolidação). Preservar os 11 critérios do relatório (versão consolidada) e os ajustes do parecer.

| ID | Decisão aprovada pelo Presidente |
|---|---|
| EST-F0-D03 | A — Homologar após reavaliação do Auditor, preservando falhas e limitações identificadas. |
| EST-F0-D04 | A — Utilizar scripts/esteira-v3/ com dependências, testes e configurações independentes. |
| EST-F0-D05 | A — Adotar LangGraph, LangChain Core e Zod com versões exatas, lockfile e telemetria bloqueada. |
| EST-F0-D06 | A — Registrar dívida técnica e corrigir antes da F4, sem interromper PILOTO-01 nem abrir segunda demanda ativa. |
| EST-F0-D07 | A — Preservar base 283aafd até concluir F1 e avaliar sincronização a cada mudança de fase. |
| EST-F0-D08 | A — TypeScript 5.x alinhada ao repositório, Node 24 no experimento. |
| EST-F0-D09 | A — Adiar decisão SQLite/addon para F3; MemorySaver na F1. |
| EST-F0-D10 | A — Não aceitar antecipadamente risco de operar sem isolamento; validar proteções antes da integração real F4. |
| EST-F0-D11 | A — Definir política completa antes da F3; usar somente dados fictícios e mínimos desde F1. |

Sem observações adicionais. Não é autorização de ativação em produção; Claude e Cursor são os únicos agentes de desenvolvimento. Manter develop/PILOTO-01 no fluxo manual, sem merge/deploy/publicação de produto.

## F0-REAUDITORIA — resultado

Executada na branch `experimento/est-v3-langgraph` (`cf06103`, worktree limpa). Auditor independente invocado de fato (`bccbce2f-bf39-4a4b-b850-b94295fcfcef`). **QP4 = AJUSTE.** Ressalva material: contagem sob carga incorreta; logs do spike faltantes; §3.4/D4 × D06; critérios F1 incompletos/não verificáveis; delta do parecer fora do relatório.

Condições do Auditor tratadas em documentação local (sem commit nesta atividade): errata §3.1; `reauditoria-npm.log`; `MANIFESTO-SHA256.txt`; §3.4/D4 alinhados à D06; critérios §8 consolidados. Ver `F0-REAUDITORIA.md`.

**Próximo passo humano:** Presidente decide se homologa a F0 condicionada às correções já documentadas (conferência mecânica) ou exige nova checagem do Auditor; decide pendências L3 (limites do contrato, autoridade de commit na branch experimental, local/dono do registro da dívida). Até o registro formal da homologação, **não** iniciar código da F1.
