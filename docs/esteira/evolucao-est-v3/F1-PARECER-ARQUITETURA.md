# EST-V3 — Parecer de arquitetura F1-BASE

**Data:** 2026-12-18  
**Entrega analisada:** b4b88d1ca61f07a1b63f16bfbbfd6138dfb07331, branch experimento/est-v3-langgraph.  
**Parecer:** AJUSTE focal antes da homologação humana. Não é parecer do agente Auditor nem novo QP4. F1 implementada; F2 não autorizada.

## Evidência e escopo

Comparação Git com 5ea35f36fe8e41f399a4aa553b723249d7dcb619: 35 novos arquivos, exclusivamente scripts/esteira-v3/** e F1-PREFLIGHT.md/F1-RELATORIO.md. Nenhuma alteração versionada em controles antigos. Relatório local informa 32/32 testes do pacote, ci/typecheck/lint exit 0, 192/192 hooks e 189 pass/0 fail/1 skip no núcleo vigente. ChatGPT conferiu fontes e diff, mas não executou testes nem acessou os logs locais ignorados. Preflight informa 29/29 hashes F0 conferidos. Preservar QP4 histórico AJUSTE.

## Revisão dos 11 critérios aprovados

| Critério | Parecer de arquitetura |
|---|---|
| 1 Comandos próprios | Evidência relatada positiva; conferir logs e índice redigido. |
| 2 Contrato/política | Ajuste: revisão esperada presente e resposta ausente não pode ser aprovada automaticamente; caminho ancorado/permitido e referência divergente devem ser testados conforme matriz D, incluindo caminhos Windows relativos a drive/raiz e casos de eco divergente. Conferir schema e fixture contra contrato canônico; detecção textual não representa sandbox. |
| 3 Paridade | Evidência parcial positiva; conferir 19 IDs e que a ponte não disponibilize operações com efeitos; falha-herdada.mjs inteiro é carregado pela ponte, que deve expor apenas operações/dados puros. |
| 4 Efeito mock uma vez | Ajuste: teste grafo-efeitos chama thread + "-b" e verifica contador >=1, não estabilidade após replay/retomada. Porta retorna registro em vez do mesmo payload no replay. Testar contagem exata por efeito lógico, resultado estável, retomada real no MemorySaver e isolamento de identidades (sem prometer durabilidade/concorrência). |
| 5 Telemetria | Ajuste: teste não arma tracing herdado durante a execução do cenário; espiões fetch/http/https observam e deixam tráfego sair, não cobrem net/dns e não provam bloqueio. Teste hermético em ambiente autorizado sem egress, instrumentação e controles positivos seguros; registrar limites. |
| 6 Sem efeitos | Parcial: recusa de executor real demonstrada em teste relatado; API --permission existente não prova negação efetiva. Sonda bloqueada por revisão automática; não repetir ou contornar. Registrar ausência de evidência e, se disponível, usar isolamento autorizado em ambiente descartável. Se proteção não demonstrável, encaminhar ressalva material ao Presidente, não declarar PASS. |
| 7 Fontes canônicas | Diff íntegro confirmado; hashes pré/pós relatados. |
| 8 Regressão | Ajuste: 428 pré 0/5, pós 4/5, meta aprovada D16 de 5/5 não atingida, carga não comparável; não inferir causa. Lint raiz falha; préflight não fornece baseline comparável pós-instalação. Reproduzir mesma configuração/comando e registrar dados ou pedir decisão explícita sobre exceção; não alterar testes legados. |
| 9 Isolamento Git | Diff confirmado dentro da lista permitida. Atualizar menção histórica de entrega sem commit; revisar evidência local de arquivos ignorados. |
| 10 Supply chain | 0 altas/críticas, 2 baixas e 7 moderadas, 146 assinaturas/licenças relatadas. Registrar avaliação de aplicabilidade e mitigação das 9 ocorrências, não apenas contagens; alinhar versão de Zod preflight (4.1.12) e package (4.6.6). |
| 11 Fail-closed | Ajuste focal: testar entrada/estado/ponteiros ausentes, corrompidos e versão desconhecida, inclusive thread desconhecido na operação de retomada, com parada explícita, nenhum efeito e motivo; não confundir validação de envelope com validação do estado na retomada. |

## Próxima atividade: F1-AJUSTE

Claude Code ou Cursor, somente branch experimental e pacote novo. Ler F0-HOMOLOGACAO.md, F0-RELATORIO.md §8/§11, F1-PREFLIGHT.md, F1-RELATORIO.md e este parecer. Corrigir os testes e implementação mínima necessários para critérios 2, 3, 4, 5, 6, 8, 10 e 11; verificar os demais com evidências. Não modificar controles, fila, estado, PILOTO-01, develop, critérios canônicos ou testes antigos. Sem agentes reais, SQLite, Git de escrita pelo runtime, ativação/publicação, e sem contornar revisão de segurança. Instalação npm separada de execução offline. Se a evidência não puder ser obtida, registrar bloqueio exato. Consolidar os 11 resultados, comandos/exit codes e índice redigido com hashes das evidências, identificar limites e encaminhar ao Auditor para conferência focal (independente, somente leitura). Não declarar PASS global nem inventar parecer; entregar diff e resultados para homologação humana. Não iniciar F2. A decisão sobre sincronizar base com develop será feita após F1 homologada, mediante comparação de controles e regressão.

Dívida Windows/POSIX mantida, dono Arquitetura/Confiabilidade, antes F4, sem segunda demanda ativa. A implementação de produto continua via /implementar manual.
