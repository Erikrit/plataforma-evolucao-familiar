# EST-V3 — Autorização excepcional F3-AJUSTE-EXCECAO

Data: 2026-12-19. Presidente: Erik. Decisão humana explícita: **EST-F3-D03 — A**.
Fonte: F3-ENCAMINHAMENTO-L3.md, commit f87e8d7567f1913a9774b2d73fff914412376a6c; entrega F3-AJUSTE ae07f1a182baf8171abcc726ea1a22f52116f3e4.

## Autoridade e limites
Presidente autoriza UMA única intervenção excepcional além do teto de três correções já esgotado, restrita aos dois residuais materiais reproduzidos. Não renova orçamento, não constitui aprovação da F3, não libera F4. Implementação somente Claude Code/Cursor em experimento/est-v3-langgraph, scripts/esteira-v3/** e docs/esteira/evolucao-est-v3/**. Sem agentes reais, dados reais, alterações legadas, sincronização, merge, deploy ou efeitos produtivos.

## Execução autorizada
Seguir integralmente os critérios técnicos de F3-ENCAMINHAMENTO-L3.md:
1. HITL no POS após crash de emissão: reconciliar apenas emissão persistida e comprovadamente correlacionada, preservar pergunta/nonce/opções e contagens; confirmar transição de modo consistente, não liberar genericamente passos RESERVADO. Testar crash real, reinício, decisão válida/recusa/replay, nenhuma duplicação de efeito ou orçamento.
2. Limpeza com meta TERMINADA forjada: exigir estado terminal coerente com checkpoint/HITL/journal/meta, sem reserva ou referência, sob guarda/lock; falhar fechado antes de tombstone/exclusão. Testar execução pendente preservada e retomável, checkpoint ausente/corrompido/não terminal, terminal genuíno elegível e concorrência/retencão, sempre fixtures descartáveis.
3. Executar testes focais e suíte/regressão, typecheck/lint/dry-run, hashes/diff; verificação independente autorizada, em ambiente descartável; não contornar bloqueio de shell nem declarar PASS sem execução. Parecer focal técnico com evidências. Entregar F3-AJUSTE-EXCECAO.md com resultado definitivo, critérios esperados/observados, comandos/exit, revisão, limitações e pendências.
4. Se a intervenção falhar ou surgir impedimento material, parar e apresentar diagnóstico/alternativas ao Presidente. Sem quinta correção automática. Não reabrir questões já resolvidas se não houver impacto material.

F3 permanece PENDING_HUMAN/BLOCKED para homologação até correções comprovadas e verificação independente. C5 PARCIAL, C6/C8 BLOCKED, D16/428, lint raiz e dívida Windows/POSIX mantidos como gates antes F4. Lint intermediário do pacote corrigido, nenhuma nova atividade por ele. /implementar manual intacto.
