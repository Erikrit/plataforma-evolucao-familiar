# EST-V3 — Plano de evolução LangGraph (experimento)

**Decisões do Presidente:** EST-F0-D01 A (coexistência em branch isolada), EST-F0-D02 A (reutilizar Claude Code primeiro, Cursor depois), 16/12/2026. Desenvolvimento exclusivamente Cursor/Claude; Codex não é fornecedor operacional. ChatGPT realiza arquitetura, governança e documentação. 
**Base:** develop 283aafda90dc0430c5d14515ee2eec85345d6654. A demanda ativa continua PILOTO-01; não modificar seus tickets, critérios, estado ou fila nesta branch. Não mergear, publicar produto, ativar orquestrador ou executar deploy.

## F0 — diagnóstico e pendências
Baseline consultada: 6b9991bd (código mais recente da Cobrinha, ainda READY); transição manual publicada em 283aafda90dc0430c5d14515ee2eec85345d6654. Reserva 03/04/05 liberada; 03 COMPLETED não reabre. Fila gerada e verificada pelo gerador real; 4/4 testes de fila passaram em snapshot parcial obtido por GitHub. Cinco suites de núcleo (roteamento, anti-loop, executar-bloco, arvore-processos, publicação): 63/69 passaram inicialmente; 1 falha por fixture ausente (settings) foi retestada com os arquivos necessários e passou, juntamente com outro caso AT. Cinco falhas de árvore de processos/timeout permanecem em diagnóstico; não afirmar que são regressões ou problemas apenas do ambiente. Não houve mudança no código dos scripts. Baseline integral e parecer efetivo do Conselho ainda pendentes; não considerar F0 homologada. 

## Plano
- F1: módulo experimental isolado; StateGraph e contrato v1 fechado, mock, dry-run; sem alterar entrada vigente.
- F2: reusar política/roteamento, faixa delegada, CT/L1/L2/L3, orçamento e validação de identidade.
- F3: persistência, HITL, recuperação, lock e reconciliação de efeitos.
- F4: adaptar Claude de sessoes.mjs, então avaliar Cursor; contexto mínimo versionado, execução controlada e consumo.
- F5: preservar QG/verificador, anti-loop, isolamento e segurança.
- F6: piloto em sombra com fixtures/clone sem efeitos, medir qualidade/manutenção/recursos.
- F7: parecer, homologação humana, adoção gradual e rollback.
 
## Primeira atividade — F0-BASELINE (Claude Code)
Ler AGENTS.md e docs/esteira/evolucao-est-v3/{ESPECIFICACAO,CONTRATO,PLANO-DE-IMPLEMENTACAO}.md, Conselho e governança. Em worktree experimental limpo, conferir refs; registrar baseline de npm run esteira:testar e npm run esteira:validar, sem iniciar serviços de produto, alterar dados, gates ou estado canônico. Investigar as falhas de processos verificando código/testes e ambiente em Windows/Linux, sem corrigir neste diagnóstico. Consultar especialistas pertinentes (não simular pareceres). Propor ADR e recorte F1, reaproveitando políticas puras e o adaptador Claude, sem duplicar fila. Confirmar compatibilidade Node/TS/LangGraph/SQLite por documentação oficial. Entregar relatório com evidências, limitações, decisões materiais e critérios F1. Não implementar F1 antes de homologação F0; não publicar, mergear ou ativar. 

## Invariantes
Preservar contrato/v1, orçamento por causa/ticket/bloco, fail-closed, proibição de alterar critérios, gates independentes, aceite humano, reconciliação antes de retry, gerenciamento seguro de subprocessos, credenciais segregadas. Checkpoints não garantem execução única dos efeitos; continuar usando publicador e fila canônicos no fluxo vigente. Não criar segundo backlog nem copiar todo o contexto de chats.
