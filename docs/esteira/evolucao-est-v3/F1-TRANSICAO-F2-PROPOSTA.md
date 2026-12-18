# EST-V3 — Proposta de homologação F1 e transição F2

Data: 2026-12-18. Estado: PROPOSTA, aguardando decisão explícita do Presidente. Entrega F1-AJUSTE: cca04a0bfbfb206a8dcd8998a3a823c7026da540. Auditor PASS focal após terceira passagem; não PASS global. QP4 F0 permanece AJUSTE histórico.

## Evidência e ressalvas
F1-AJUSTE.md relata 50/50 testes do pacote, ci/typecheck/lint/dry-run exit 0, hooks 192/192, validar 20 skills. Suíte legada final 188 pass/1 fail (428)/1 skip; lint raiz exit 1 (55 erros nos reports locais ignorados). D16 última amostra 1/5, meta 5/5 não cumprida; carga comparável/QG1_MS não comprovados. C5 PARCIAL (bloqueio por espiões no processo, não isolamento de SO); C6 BLOCKED (negação efetiva não comprovada, sonda bloqueada, não contornar); C8 BLOCKED. C10 0 alta/crítica e 9 baixas/moderadas avaliadas. Logs/hash locais não conferidos independentemente pelo ChatGPT. Diff entre 2759245 e cca04a0: 15 arquivos, somente pacote experimental e documentos F1; nenhum controle legado alterado.

## Decisões propostas
- EST-F1-D01: homologar F1 COM RESSALVAS, estritamente para simulação F2/F3, preservando C5 PARCIAL, C6/C8 BLOCKED; não converter em PASS, bloquear execução real, uso de dados reais, ativação e publicação até comprovação das proteções exigidas. C5/C6 devem ser resolvidos antes da primeira execução real F4 (F3 somente dados fictícios, efeitos locais mock em ambiente descartável autorizado; retenção antes da F3).
- EST-F1-D02: registrar exceção explícita D16 para avançar na experimentação sem relaxar meta 5/5 nem mascarar lint; dívida Windows/POSIX e baseline comparável devem ser resolvidas antes da F4. Regressão em cada fase, sem novas falhas; qualquer falha nova/agravamento inexplicado bloqueia. Não repetir indefinidamente o teste 428 visando PASS.
- EST-F1-D03: preservar base 283aafd na F2, após comparação com develop 09f9ec727e012c06f49425de6b3a879ebd0778f4 (22 commits à frente da base, mudanças de produto, fila, estado e tickets, sem alteração dos controles scripts/esteira, hooks, AGENTS, contrato ou configurações raiz na comparação disponível). Reavaliar na transição F2/F3; não incorporar estado/filas operacionais, não realizar merge automático.

## F2 — Comunicação (plano condicionado à aprovação)
Objetivo: grafo coordena comunicação estruturada entre governança/desenvolvimento/verificador; regras canônicas continuam donas das decisões. Claude Code primeiro ou Cursor para implementação; executores exclusivamente determinísticos/mock, sem consumo de IA real no runtime.
1. Baseline e leitura canônica: AGENTS, especificação, contrato, plano, matriz de paridade, F0/F1 e regras atuais; inventário dos contratos/funcões reutilizáveis. Não duplicar regras.
2. Modelar mensagens tipadas com identidade, correlação, revisão, CT, requisito, evidência, papel, classificação e orçamento; validação Zod + política de autoridade separada.
3. Integrar os caminhos normais, L1/L2 dentro e fora da faixa, L3 (parada aguardando humano, sem retomar persistentemente nesta fase), falha técnica, ambiente e segurança; verificador independente simulado. Preservar limites canônicos incluindo orçamento compartilhado e anti-loop; não permitir autoelevação.
4. Testes determinísticos por rota e negativos: replay, correlação, revisão, tentativa de alterar autoridade/critérios/orçamento, falhas, progressão, esgotamento e parada segura. Demonstrar que troca de papel não renova orçamento. Preservar testes F1.
5. Relatório com evidências e comandos/exit, regressão e diff permitido, limitações, parecer focal do Auditor quando disponível. Não declarar PASS sem evidência. F3 depende de homologação F2 e decisão de retenção/checkpoint.

Restrições: apenas scripts/esteira-v3 e docs/esteira/evolucao-est-v3; sem SQLite, agentes reais, rede externa, processo de agente, efeitos produtivos, merge, deploy, publicação, alteração develop/PILOTO-01/fila/estado ou relaxamento de controles. /implementar permanece manual. Não iniciar F2 até decisão explícita D01–D03.
