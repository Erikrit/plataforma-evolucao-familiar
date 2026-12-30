# EST-V3 — Parecer sobre o F4-AJUSTE-FINAL

Data de revisão 22/12/2026. Entrega bcda48708e961b6bd97613daa5a425c1ca194eaa. Base da atividade dae7836a7f8c8a3d6955bd52c077b2d692c59f58. O relatório registra a condição de entrada e a entrega consta no commit acima. O diff tem 13 arquivos, com nove do pacote experimental, três controles canônicos autorizados por D01 e o relatório.

**F4 real BLOCKED. Teto ordinário 3/3 consumido por causa C8, C5/C6 e D03 F4.**

## Evidências

- Implementador relata 147/147 no pacote, 45/45 em cada execução C8 Windows e Docker ±init, legado 202 aprovados/0 falhas/1 pulado, 192/192 hooks, lint raiz e do pacote, typecheck e dry-run oficial exit 0. Docker mock foi exercitado no ambiente do implementador. Auditor/verificador locais ficaram BLOCKED por indisponibilidade de shell.
- Reprodução da Diretoria em Linux Node 24.24.0 sobre o snapshot anterior, com os 12 blobs alterados conferidos pelo SHA Git. Typecheck, lint e árvore de processos unitária 18/18 exit 0. Suíte experimental 145/147 exit 1. Dois testes encerraram explicitamente por ausência de Docker local, referentes à fronteira C5/C6 e ao crash do launcher D03. SHA-256 do log 774847c1c638e881cbae7536882d914c26c5ca34f24ea18a5761b8b249e762bc. Docker oficial, auditoria independente integral, D16, Windows e suíte legada integral seguem sem reexecução nesta revisão.
- D16/D04. Bateria pré 5/5, pós em paralelo 0/5 e pós isolada 5/5, segundo o relatório. A medição de carga pós ficou indisponível. Preservar o 2/5 histórico, os resultados do ciclo e as condições distintas de execução. D16 segue BLOCKED por falta de comparabilidade; a suíte integral posterior verde cobre apenas aquela amostra.
- Segurança. Os ganhos em identidade de processos, validação de reservas e isolamento mock constam na entrega. Restam validação exata da origem dos mounts, comprovação do limite de armazenamento durante toda a execução SQLite e recuperação persistente com lock órfão após interrupção do launcher. O cenário de crash relatado executou uma sonda. A homologação depende da evidência aplicável e da revisão humana de segurança. Execução real depende de autorização presidencial específica.

## Decisão L3 pendente

**EST-F4-D05 A (recomendada)**. Preservar bcda487 como candidato experimental e autorizar apenas verificação sem alterações de código em ambiente autorizado com Docker. Executar e registrar os testes oficiais do mock, incluindo retomada persistente depois de interrupção, e uma bateria D16 pré/pós predefinida, com instrumentação e carga comparáveis e prazo/assertivas preservados. Aceitar a entrega experimental somente após revisão das evidências e manter F4 real BLOCKED enquanto houver portão pendente. Qualquer falha material que exija código retorna ao Presidente.

**B**. Autorizar uma intervenção extraordinária com escopo explícito restrito aos resíduos de isolamento e persistência identificados, seguida de verificação independente e decisão posterior sobre a prontidão.

**C**. Rejeitar o delta final e encaminhar uma proposta de retorno experimental à tentativa 2. Qualquer alteração de histórico ou reversão deve seguir a forma autorizada pelo Presidente.

A aprovação D04 continua vigente. Esta revisão publica somente documentação na branch experimental. PILOTO-01 continua no fluxo manual /implementar.
