# EST-V3 — Verificação independente F3-AJUSTE-EXCECAO (D03)

Data: 2026-12-20. Entrega analisada: 6a2783445ed58d2fc19d10ffc3bd5485714384a4. Branch experimento/est-v3-langgraph. Autoridade: F3-AUTORIZACAO-EXCECAO.md. Estado: **PASS focal D03 e suíte experimental em ambiente verificado; F3 apta à homologação humana como simulação, com ressalvas; F4 não autorizada.**

## Evidência e escopo
Diff desde 2ec4499: 5 arquivos somente pacote experimental e F3-AJUSTE-EXCECAO.md. Relato do implementador Windows 11/Node 24.24.0: 119/119 e typecheck/lint/dry-run exit 0; hooks 192/192; validar 20 skills; legado 188/1/1 (428 histórico), lint raiz 58 erros em reports, 53 hashes canônicos iguais. Verificador local modo Ask BLOCKED preservado, não PASS. Não acessamos logs privados Windows.
Revisão focal independente por subagentes ChatGPT Arquitetura e Segurança: nenhum novo achado material nos dois residuais D03; revisão estática, sem declarar atomicidade geral ou proteção integral contra adulteração de ambos bancos. Auditor ChatGPT desta sessão, distinto do implementador, executou efetivamente os comandos na cópia descrita abaixo (não o agente local anteriormente bloqueado).

## Reprodução independente autorizada
Diretoria materializou via conector GitHub 60 blobs (54 arquivos do pacote, 5 módulos canônicos, esteira.config.json), conferiu cada SHA Git com git hash-object contra commit 6a27834. Sem checkout de produção nem alteração de fonte/teste. Node 24.24.0, npm 11.21.3, Linux x86_64 ABI 137. npm ci --ignore-scripts --no-audit --no-fund: exit 0, 184 pacotes, lock original. Addon exclusivo: node ../prebuild-install/bin.js executado dentro de node_modules/better-sqlite3 (exit 0; sem habilitação de scripts genéricos, sem node-gyp). Versões LangGraph 1.8.1, core 1.5.6, SqliteSaver 1.1.1, better-sqlite3 12.11.1, Zod 4.6.6; addon Linux 2122448 bytes SHA256 45cb92a176fb758533db6d9a343acdfc73e4de27ac4c20a0cb2a6fb5be3e84f2 (não comparar binário Windows).
Primeira execução com snapshot sob /tmp: focal 9/9, typecheck/lint/dry-run 0, suíte 118/119 exit 1. Teste f3-ajuste.test.ts:437 esperava RAIZ_NAO_PERMITIDA para raizPkg; caminhos.ts aceita descendentes de os.tmpdir(), logo pacote localizado em /tmp era elegível pela regra de fixture. Não mascarar essa falha nem alterar teste. Copiou-se exclusivamente os mesmos 60 arquivos e node_modules para diretório descartável fora de /tmp, TMPDIR padrão; nenhuma fonte/teste alterado. Segunda execução reproduziu precondição de repo fora da raiz temporária e passou. Esta limitação deve constar das instruções para futuras verificações; operação real continua sujeita a isolamento F4.

| Comando em scripts/esteira-v3 | exit | observado (fora de /tmp) |
|---|---:|---|
| node --import tsx --test test/f3-ajuste-excecao.test.ts | 0 | 9/9, 5,87s |
| npm run typecheck | 0 | ok |
| npm run lint | 0 | ok |
| npm test | 0 | 119/119, 0 fail/skip, 12,45s |
| npm run dry-run | 0 | FIM, executor falso |

Logs e exit codes locais temporários desta sessão; hashes da segunda execução, foco cf05ed988f02a3b15343068991756861d54e854c2087d5bce2da2c48b61be092; suíte 1bc2ca292900f7e25c7f89b384d477e0740603085ef59f4bf18454073cf72e5e; exit-codes.tsv 967befe3291b14e3c0ff57d6ac27f3ee03d8ca0ebd79c69df91c3fba1a3ab376; ci 9f1c3aa88716ae0cefc5b60d75dfcf407903266195707dfa1ee8a3dc6d5973a7; prebuild 3b8927b386e085b6eb40c342bcde0666a0185b87db49e5496de3a235f84ed198. Não afirmar logs duráveis no Git. Resumo reproduzível suficiente para o escopo da evidência. Não equivale a reexecução Windows, legado integral ou isolamento SO.

## Resultado focal D03
1. HITL POS: PASS focal; crash real de emissão, pergunta/opções/nonce, contadores, aprovação/recusa/replay, ACEITE_PENDENTE, reservas não correlacionadas falham fechadas. Não alegar atomicidade geral.
2. Limpeza: PASS focal; meta forjada recusa antes de tombstone/delete, estado pendente preservado e retomável, checkpoint ausente/corrompido/não terminal recusado, terminal genuíno e concorrência cobertos. Não equivale a prova contra adulteração total de ambos bancos.
3. Orçamento: nenhuma quinta correção ou novo escopo. Auditor independente: PASS focal D03 e suíte pacote no ambiente acima, não PASS global. Bloqueio anterior do agente local permanece histórico; evidência independente alternativa obtida de forma autorizada.

## Encaminhamento à Presidência
Recomendação: EST-F3-D04 A — homologar F3 com ressalvas para simulação persistente, aceitando a verificação independente Linux exata em complemento à execução relatada Windows, sem aprovar uso real. B — manter F3 não homologada e exigir reprodução independente Windows. F4 integra agentes reais e permanece bloqueada; antes dela, C5 PARCIAL, C6/C8 BLOCKED, D16/428, lint raiz, dívida Windows/POSIX e política de retenção produção devem ser resolvidos/decididos conforme critérios aprovados. Próxima atividade, se D04 A aprovada: F4-PREPARACAO somente diagnóstico e correções técnicas dos gates em isolamento, sem invocar agentes reais como runtime, sem alterar develop/fila/estado, sem nova demanda ativa; se precisar corrigir controles legados, apresentar proposta de escopo ao Presidente antes de executar. Não sincronizar branch até infraestrutura completa e segura. /implementar manual permanece.
