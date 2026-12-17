# EST-V3 — Decisões do Presidente da Fase 0 (17/12/2026)

**Status:** EST-F0-D03 a D11 aprovadas (opções A). F0 aguarda reavaliação independente de QP4; F1 não iniciada. A homologação é condicionada, não um PASS antecipado.

**Referências:** F0-RELATORIO.md (commit e1a533c1da65acf368d9f8b7131c35e7e5867238) e F0-PARECER-ARQUITETURA.md (f502a3405ba4009359b67b722d86b972e2a3b587). Preservar os 11 critérios do relatório e os ajustes do parecer.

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

## Próxima atividade: F0-REAUDITORIA
No worktree experimental, atualizar somente se limpo por fast-forward; confirmar branch e refs. Consultar AGENTS.md, governança vigente e os dois documentos referenciados. Reconvocar Auditor independente efetivamente, para revisão focal da versão ajustada do relatório e dos critérios F1 à luz das decisões acima. Não repetir baseline inteira; executar apenas checagens necessárias a evidências apontadas pelo auditor; manter os registros de falha 428, POSIX, skip e demais limitações, sem transformar retestes em PASS global. Verificar as condições de segurança, telemetria, replay, idempotência mock, isolamento, dependências e paridade. Não simular parecer nem omitir lacunas.

Entregar parecer QP4 final (PASS/AJUSTE/BLOQUEADO conforme contrato vigente), achados com referências, resultados reais, riscos remanescentes, delta dos 11 critérios e proposta F1 consolidada. Se o auditor mantiver ressalva material, parar e encaminhar à governança. Se parecer favorável e condições satisfeitas, retornar evidências para registrar a homologação condicional já autorizada, sem nova aprovação rotineira das nove decisões. Não iniciar código F1 nesta atividade antes do registro formal da homologação. Nenhuma alteração de produto, critérios, fila, estado canônico, hooks, QG, dependências raiz, Git de escrita de produto ou modo autônomo.
