# Agentes — Plataforma de Evolução Familiar

## Estado vigente

**V1 aprovada e homologada funcionalmente; testes restritos à equipe em VPS HTTPS, conforme o responsável pelo Produto.** Não significa liberação pública, segurança auditada ou autorização para usar dados reais de saúde/crianças. Fonte de estado **sempre atualizável**: `docs/produto/STATUS-E-ESCOPO.md`. Não fixar aqui SHAs, etapas antigas ou conclusões técnicas transitórias.

Branches: `develop` é a referência de desenvolvimento; `master` é a branch padrão de publicação/homologação. **Conferir refs e commit reais antes de agir**; não assumir sincronia entre elas.

## Fontes canônicas — carregar só o necessário

A tabela de fontes, a governança L1–L3/CT, os estados e as proibições estão em `docs/agents/projeto.md`. Ler status e governança só na **triagem de demanda nova**; ticket `READY` com aprovação registrada não os relê. Depois, só o trecho da demanda: requisito localizado pelo ID com `grep -n` e lido por faixa de linhas.

**Antes de escolher o próximo ticket V2:** consultar a fila em [docs/esteira/FILA.md](docs/esteira/FILA.md) e o campo de demanda ativa em `docs/esteira/estado/atual.json`. `docs/esteira/PLANO-UNIFICADO-V2.md` é histórico; não usar para escolher ticket. Executar somente o ticket sem bloqueios; consultar a demanda ativa para a sequência vigente. Decisões de cancelamento, absorção e transferência não autorizam reimplementar atividades antigas.

O histórico fechado está no [snapshot Git da V1](https://github.com/Erikrit/plataforma-evolucao-familiar/tree/f58d029658499bdfc3807c0488662c0bc4557dae/docs), **não** na árvore atual; consultar somente para auditoria pontual.

O `docs/esteira/estado/atual.json` é **compacto**. Ler o checkpoint e a `demanda` ativa, sem trazer de volta demandas antigas. Ao gravar, preservar os campos correntes e registrar apenas conclusões novas e resumidas. Não copiar documentos inteiros para prompts.

## Conselho de planejamento

Para concepção, melhoria de produto, curadoria ou evolução de padrões, usar **Conselho: <demanda>**. A sessão principal assume a direção, lê `docs/agents/conselho-produto.md`, convoca somente agentes relevantes (em paralelo quando independentes), consolida pareceres e solicita apenas decisões L3. A configuração em `.claude/agents` é fonte dos espelhos; os especialistas não editam diretamente fontes ou código. Padrões podem evoluir conforme governança; princípios e pilares são protegidos. Se não houver ferramentas de subagentes, declarar a limitação; revisão simulada não equivale a auditoria independente. O conselho entrega pacote aprovado para adoção direta, sem sabatina/planejamento duplicados; sucessão de demanda ativa somente com autorização humana registrada e transferência explícita de pendências.

## Transição da EST-V3 — 16/12/2026

**Decisão do Presidente — 16/12/2026 (EST-F0-D01 A, EST-F0-D02 A):** manter PILOTO-01 no fluxo manual vigente, usando `/esteira` e `/implementar <ticket>` sem `--orquestrado`. Suspender a ativação do controlador anterior e liberar as reservas 03/04/05; não reabrir 03 COMPLETED. A nova infraestrutura LangGraph será construída em `experimento/est-v3-langgraph`, isolada, sem segunda demanda ativa, com Claude Code primeiro e Cursor depois; Codex não integra o desenvolvimento. Preservar critérios, QG, verificador, estado, evidências, bases e aceite final. Nenhuma autorização para merge, deploy ou ativação automática. Se houver lock/journal aberto, recuperar pelo procedimento vigente antes de retomar manualmente. 

**Autorização complementar do Presidente:** nesta transição, ChatGPT pode registrar e publicar alterações documentais e de configuração estritamente necessárias ao fluxo manual na develop e criar/publicar a branch experimental, com escopo explícito, registro e verificações pertinentes, inclusive por GitHub MCP. Esta autorização específica prevalece sobre a proibição anterior de escrita remota para esse escopo; não autoriza alterações de produto, relaxamento de controles, force-push, merge, PR, deploy ou publicação automática de tickets por outro meio. Implementação da nova infraestrutura somente Cursor/Claude.

## Esteira v2

Fonte única em `.claude/`; espelhos em `.agents/skills`, `.codex/agents` e `.cursor/agents` são **gerados** por `npm run esteira:sincronizar`. O Cursor lê `.claude/skills` diretamente. Guia: `docs/esteira/COMO-USAR.md`.

Fluxo: `triagem` curta de adoção do planejamento aprovado → `implementar` → fechamento único → `homologar` conforme impacto; `sabatina` e `planejar` apenas para lacunas/conflitos materiais.

- **Implementar:** `tdd` nas costuras → QG-1 → `revisao-codigo` → correções (QG-1 de novo só se o código mudou) → `verificador` uma vez → conclusão com `qg2: PENDENTE_ENTREGA`, fingerprint, `mensagemCommit` e `/clear`. Um ticket por sessão; o hook `um-ticket-por-sessao` bloqueia o segundo `/implementar`.
- **QG-2 por entrega:** roda uma vez no fechamento (ticket marcado `**Fecha entrega:** sim` ou pedido do humano), com `--entrega` sobre o diff inteiro desde `demanda.referenciaBase` (SHA imutável), e QG-3 se fechar módulo ou herdar fechamento integral. Não repetir QG-3 quando a evidência de entrega integral, base e fingerprint estiver válida. No ticket, só se o diff casar com `qg2NoTicket` em `esteira.config.json`. Falha vira ticket de correção pela `triagem`. `/homologar` e corpo de PR exigem `node scripts/esteira/qg.mjs --verificar-entrega` em exit 0. Críticos continuam no QG-1.
- **Portões:** `node scripts/esteira/qg.mjs` gera os status; o agente interpreta. Configuração em `esteira.config.json`.
- **Subagentes técnicos, somente leitura:** `verificador`, `revisor-padroes`, `revisor-especificacao`; distintos dos especialistas de planejamento.
- **Entrada humana:** `/esteira`, `/sabatina`, `/planejar`, `/implementar`, `/homologar`, `/melhorar-arquitetura`, `/retro`, `/passagem`, `/configurar-esteira`.

Estados: `PENDING → READY → IN_PROGRESS → IN_VALIDATION → COMPLETED | BLOCKED | NEEDS_DECISION`.

Se uma decisão já consta aprovada na fonte canônica, não solicitar nova aprovação sem conflito material. Nomes anteriores (`task-routing` etc.): tabela em `docs/agents/projeto.md`.

## Evidências, limpeza e retomada

- Uma demanda concluída precisa de critério verificável, resultado real e fingerprint; **manter no estado somente as últimas demandas resumidas relevantes ao ciclo aberto (máximo 10)**. O histórico permanente é o Git, não arquivos de log.
- Registrar no estado somente caminhos e resumos curtos; preferir saídas detalhadas **locais e ignoradas pelo Git**. Não versionar logs repetitivos ou capturas temporárias por padrão.
- Roteiros de homologação, evidências estruturadas e logs explicitamente referenciados por um aceite devem continuar acessíveis; limpar apenas após checagem de referências.
- Retomada: ler o estado ativo; conferir `git status`, branch/commit, alterações locais e fingerprints; revalidar se divergirem.
- Banco da VPS de testes **não pode ser apagado ou recriado automaticamente**; dispensa de migrações de dados legados em desenvolvimento não é autorização para operação destrutiva.

## Segurança e autorização

Não inventar regras clínicas, resultados de testes ou permissões; preservar dados de crianças/saúde, isolamento por família e consentimento. Homologação funcional ≠ liberação pública. **Autorização de 13/12/2026:** A sessão principal pode realizar commit e push automático exclusivamente para `origin/develop` pelo publicador controlado da esteira, após portões aplicáveis e verificador PASS, com escopo explícito e sem alterações alheias. Comandos Git diretos de commit/push, MCP de escrita remota, merge, PR, tags, releases, deploy e operações destrutivas continuam bloqueados. Publicação de ticket intermediário não é aceite final. Não contornar hooks/restrições.

### Jogos — participação ativa da Governança

Na execução manual de tickets de jogos, ler `docs/esteira/ESTEIRA-JOGOS.md` (GOV-JOG-21-05). O Conselho assume design, curadoria e aceite delegado de conceito, com auditoria jogável independente, antes de gerar variantes. Não pedir ao Presidente novo aceite de cada conceito dentro da delegação. Reprovações, limites, portões de engenharia, aceites de integração/final e regras de publicação preservados; não ativar EST-V3 por esta decisão.
