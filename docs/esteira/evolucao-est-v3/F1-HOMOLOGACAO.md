# EST-V3 — Homologação humana F1 e autorização F2

Data: 2026-12-18. Presidente do Produto: Erik. Branch: experimento/est-v3-langgraph.
Entrega avaliada: cca04a0bfbfb206a8dcd8998a3a823c7026da540 (F1-AJUSTE.md).
Proposta aprovada: F1-TRANSICAO-F2-PROPOSTA.md, commit 1c10fb0c309b514c3606edee7c957cc0e9e0574c.

## Decisão humana

Registro explícito: EST-F1-D01 — A; EST-F1-D02 — A; EST-F1-D03 — A. Observações: nenhuma.

- EST-F1-D01 A: F1 HOMOLOGADA COM RESSALVAS, limitada a simulações F2/F3. C5 PARCIAL, C6 BLOCKED, C8 BLOCKED. Não equivale a PASS global, nem libera agentes reais, dados reais, efeitos produtivos, publicação ou ativação. C5/C6 devem ser comprovados antes da primeira integração real F4. F3 condicionada à homologação F2 e decisões de checkpoint/retenção.
- EST-F1-D02 A: exceção temporal para D16 no avanço experimental; preservar meta 5/5, evidência de intermitência e falha lint raiz. Corrigir dívida Windows/POSIX, diagnóstico e baseline comparável antes da F4. Dono: Arquitetura/Confiabilidade. Regressão em cada fase; nova falha ou agravamento inexplicado bloqueia. Não mascarar testes nem repetir até obter PASS.
- EST-F1-D03 A: manter base de controles congelada em 283aafd na F2; reavaliar sincronização antes da F3. Não realizar merge automático nem incorporar fila/estado produtivos.

## Evidências e limites (preservados)

Relatório F1-AJUSTE informa 50/50 testes do pacote, ci/typecheck/lint/dry-run exit 0, hooks 192/192, validar 20 skills. Suíte legada final 188 pass/1 fail (428)/1 skip; última amostra isolada 428 1/5; lint raiz exit 1 (55 erros em reports ignorados). Auditor terceira passagem PASS focal (não PASS global). QP4 da F0 permanece AJUSTE histórico. C5/C6 não demonstram isolamento de SO; não contornar revisão de segurança. ChatGPT não reexecutou testes nem conferiu logs privados. O aceite humano é da evolução experimental condicionada, não afirmação de que lacunas técnicas foram resolvidas.

## Autorização F2 — Comunicação entre esteiras

Atividade F2-COMUNICACAO autorizada, em scripts/esteira-v3 e docs/esteira/evolucao-est-v3, seguindo integralmente a seção F2 do plano aprovado. Implementação exclusivamente via Claude Code ou Cursor, com runtime mock determinístico; não invocar agentes reais. LangGraph coordena transições; domínio canônico determina regras e autoridade.

Critérios de entrega verificáveis:
1. Preflight: branch/HEAD, base, escopo, contrato e funções canônicas; fixtures fictícias, sem estado/fila reais.
2. Contrato tipado fechado e validação de identidade, correlação, revisão, requisito, evidência, CT, papel, classificação, autoridade e orçamento; negativos de replay e adulteração.
3. Todos os caminhos canônicos de comunicação: L1/L2 dentro da faixa (resolve/registra), fora (Conselho), L3 (parada aguardando Presidente), falha técnica (desenvolvimento), ambiente (diagnóstico/parada), segurança (parada segura), verificador simulado independente; não promover PASS mock a conclusão real.
4. Orçamento compartilhado e anti-loop conforme regras existentes, contabilização antes de invocar, troca de papel não renova limites; tentativas sem progresso ou esgotadas param; agentes não alteram autoridade/aceite.
5. Testes F1 preservados, testes determinísticos positivos e negativos por rota, ci/typecheck/lint/test/dry-run do pacote, regressão legada conforme D02, hashes/diff permitido e evidências com comandos/exit. Parecer focal do Auditor quando disponível; registrar sua ausência se indisponível.
6. Relatório F2-RELATORIO.md com matriz de critérios, resultados, ressalvas, riscos e dúvidas materiais para homologação. Parar se houver conflito com regras canônicas, regressão nova ou risco material; Presidente decide.

Sem SQLite, agente real, rede externa no runtime, subprocesso de agente, Git de escrita pelo runtime, efeito produtivo, merge/deploy ou alteração develop/PILOTO-01/fila/estado. Aquisição npm separada do runtime offline. Não modificar controles antigos ou relaxar critérios. Agentes de implementação entregam diff/evidências; publicação documental por autoridade já autorizada. Não iniciar F3 até homologação F2. /implementar manual segue normalmente.
