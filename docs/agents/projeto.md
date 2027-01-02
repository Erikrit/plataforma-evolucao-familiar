# Projeto — adaptador da esteira

Plataforma de Evolução Familiar: famílias isoladas, dados de saúde e de crianças, V1 em testes restritos com dados fictícios.

## Fontes oficiais

Carregar só o trecho que a demanda toca: localizar o ID com `grep -n` e ler a faixa de linhas. Status e governança são lidos na triagem de demanda nova; ticket `READY` com aprovação registrada não os relê.

**Catálogos não são lidos inteiros.** `apps/api/prisma/catalogo-*.mjs` e `apps/api/scripts/lib-regua-jogos.mjs` passam de 40 KB; inspecionar pelos scripts existentes (`npm run test:regua -w @pef/api`, `npm run test:regua-atividades -w @pef/api`, `npm run check:e4 -w @pef/api`, `npm run check:e5 -w @pef/api`) e, para um item, `grep -n` pelo id e leitura da faixa.

| Assunto | Fonte |
|---|---|
| Estado, lacunas, homologação | `docs/produto/STATUS-E-ESCOPO.md` |
| **Fila de tickets: demanda ativa, próximos elegíveis e reservas** | **`docs/esteira/FILA.md`**; conferir o estado ativo em `docs/esteira/estado/atual.json` antes de executar. `docs/esteira/PLANO-UNIFICADO-V2.md` é histórico da V2 e não serve para escolher ticket |
| Autoridade, níveis, CT | `docs/produto/GOVERNANCA.md` |
| Conselho de planejamento, especialistas e fluxo | [docs/agents/conselho-produto.md](conselho-produto.md) |
| Contexto vigente de cada especialista (decisões, fontes, faixa) | `docs/agents/cadernos/` — um caderno por agente |
| Visão e limites | `docs/produto/DOCUMENTO-MESTRE.md` |
| Regra funcional e critérios de aceite | `docs/modulos/<id>/ESPECIFICACAO.md` |
| Experiência | `docs/ux-ui/GUIA-DE-EXPERIENCIA.md` |
| Decisões e arquitetura | `docs/arquitetura/DECISOES.md`, `docs/arquitetura/ARQUITETURA.md` |
| Padrões de engenharia | `.cursor/rules/engineering.mdc`, `AGENTS.md`, `eslint.config.mjs`, convenções do código vizinho |
| Histórico anterior à V1 | Git, revisão `f58d029658499bdfc3807c0488662c0bc4557dae` |

Código e testes: `apps/api` (NestJS/Prisma) e `apps/web` (Next.js/React/Mantine). Banco local via Compose.

## Governança

Resumo; a regra está em `docs/produto/GOVERNANCA.md` §4–6.

- **L1:** local e reversível; a especialidade resolve.
- **L2:** transversal; o dono decide e consulta as áreas afetadas.
- **L3:** estrutural ou de produto; exige aprovação explícita do responsável pelo Produto antes de mudar a fonte canônica.
- **CT:** contrato de transferência entre especialidades, usado só quando necessário; um CT não vira arquivo por demanda.
- Saúde, criança, permissão, segurança e perda de dados com impacto material não são L1.
- Decisão `APROVADA` ou `DOCUMENTADA` vale até surgir conflito material novo.
- Incerteza de autorização, saúde ou criança: `NEEDS_DECISION`; seguir só com o trabalho independente.
- Pergunta ao Presidente (só o que GOV-AG-03 reserva a ele): gravar no ticket, mesmo `COMPLETED`, a linha `**Decisão do Presidente:** PENDENTE desde dd/mm/aaaa — <pergunta de sim ou não, com a recomendação>`. Ao receber a resposta, trocar por `RESPONDIDA em dd/mm/aaaa — <resposta>`. É essa linha que o `npm run esteira:painel` mostra.

- Conselho: em demanda de concepção/planejamento, aplicar o contrato de [docs/agents/conselho-produto.md](conselho-produto.md); não repetir planejamento em ticket técnico READY; exceção: etapas de design/curadoria/auditoria de jogos exigem atuação do Conselho durante a execução manual conforme [GOV-JOG-21-05](../esteira/ESTEIRA-JOGOS.md). Padrões evoluem dentro de L1/L2, princípios/pilares e mudanças L3 exigem o fluxo da governança.

## Divisão do trabalho

Decisão do responsável pelo Produto em 2026-11-25:

- **Conversas de planejamento** (fora do Claude Code): diagnóstico, decisões, especificação e tickets. Publicam somente documentos: especificações dos módulos, spec e tickets em `docs/esteira/tickets/<demanda>/`, com a seção "Execução no Claude Code".
- **Claude Code com esteira v2**: implementação, portões de qualidade, verificador e entrega, ticket a ticket, a partir dessa seção.

### Adoção e sucessão — 13/12/2026

Pacote QP6 aprovado com fontes/IDs, critérios, costuras, tickets e dependências entra por triagem curta de adoção; não repete sabatina/planejamento por tamanho. Encaminhar apenas conflito/lacuna material. Reprovação com sucessor aprovado pelo Produto transfere critérios pendentes e dono único do fechamento: registrar REPROVADA/TRANSFERIDO como histórico, não exigir aceite do rejeitado, manter uma única demanda ativa, sem herdar PASS técnico. Fixar `demanda.referenciaBase` em SHA completo na adoção. Aceites intermediários de protótipo/jogabilidade não executam homologação integral. Quando houver fechamento integral herdado, QG-2 e QG-3 integrais uma vez, sem dispensar críticos.

### Transição da EST-V3 — 16/12/2026

**Decisão do Presidente — 16/12/2026 (EST-F0-D01 A, EST-F0-D02 A):** manter PILOTO-01 no fluxo manual vigente, usando `/esteira` e `/implementar <ticket>` sem `--orquestrado`. Suspender a ativação do controlador anterior e liberar as reservas 03/04/05; não reabrir 03 COMPLETED. A nova infraestrutura LangGraph será construída em `experimento/est-v3-langgraph`, isolada, sem segunda demanda ativa, com Claude Code primeiro e Cursor depois; Codex não integra o desenvolvimento. Preservar critérios, QG, verificador, estado, evidências, bases e aceite final. Nenhuma autorização para merge, deploy ou ativação automática. Se houver lock/journal aberto, recuperar pelo procedimento vigente antes de retomar manualmente.

**Autorização complementar do Presidente:** nesta transição, ChatGPT pode registrar e publicar alterações documentais e de configuração estritamente necessárias ao fluxo manual na develop e criar/publicar a branch experimental, com escopo explícito, registro e verificações pertinentes, inclusive por GitHub MCP. Esta autorização específica prevalece sobre a proibição anterior de escrita remota para esse escopo; não autoriza alterações de produto, relaxamento de controles, force-push, merge, PR, deploy ou publicação automática de tickets por outro meio. Implementação da nova infraestrutura somente Cursor/Claude.

### Adoção supervisionada da EST-V3 — ADO-01, 30/12/2026

**Decisão do Presidente: opção A.** Adotar o fluxo enxuto no modo supervisionado, com as sete condições da [proposta](../esteira/evolucao-est-v3/ADOCAO-PROPOSTA.md), que é a fonte da decisão.

- **Vigência:** em vigor desde 01/01/2027, com o código na `develop` (`205dbd18`) e CI verde.
- **Alcance:** um ticket por vez, risco baixo ou médio, com o Presidente disponível. Saúde, permissão, banco, publicação, fechamento de versão, QG-2 e QG-3 ficam no fluxo atual.
- **Antes do primeiro ticket real:** detector de enfraquecimento ligado ao `trazer`, com teste (feito em 01/01/2027). O primeiro ticket é de risco baixo e sem banco; se os comandos de uso falharem, a adoção para e volta ao Presidente.
- **Revisão:** depois do ticket 04 da V2-FECHAMENTO, o quarto (Presidente, 02/01/2027; antes eram cinco). A PV3-06 (validar os 15 agentes) continua aberta.
- **Não autoriza:** modo sem acompanhamento, controlador anterior, sucessão de demanda, transferência dos critérios do 19, publicação pela EST-V3, deploy ou dado real. PILOTO-01 segue adiado (PV3-01), no fluxo manual.
- **Demanda ativa desde 01/01/2027:** V2-FECHAMENTO, por decisão própria ([fonte](../esteira/FECHAMENTO-V2-PROPOSTA.md)). PILOTO-01 suspenso.

## Estados da demanda

`PENDING → READY → IN_PROGRESS → IN_VALIDATION → COMPLETED | BLOCKED | NEEDS_DECISION`

Até **3 tentativas por causa raiz**; na terceira falha, `BLOCKED` com o diagnóstico.

Na EST-V3 ([docs/esteira/evolucao-est-v3/ESPECIFICACAO.md](../esteira/evolucao-est-v3/ESPECIFICACAO.md)) (EST3-D4), este limite e o do Conselho viram um **orçamento único** por causa raiz para as duas esteiras, sem somá-los, e o envelope entre elas **referencia** estado, ticket e evidência em vez de copiá-los. Vale para os tickets da EST-V3 a partir da vigência da ADO-01, como instrução: o fluxo enxuto não conta tentativas por causa. Nos demais, vale a regra acima.

## Estado e evidências

- Estado versionado: `docs/esteira/estado/atual.json` (`demanda` ativa; até 10 itens em `demandasConcluidas`). Alterar só os campos da demanda e preservar os demais.
- Registro: `docs/esteira/REGISTRO.md`, uma entrada curta por transição material. Para 14u/14v, aplicar [GOV-JOG-22-01](../esteira/ESTEIRA-JOGOS.md#gov-jog-22-01).
- Evidência detalhada: `docs/esteira/evidencias/<demanda>/`, local e ignorada pelo Git. O resumo versionado se sustenta sozinho: comando, exit code, resultado e fingerprint.
- Relatórios locais: `reports/`. Passagens: `docs/esteira/estado/passagem-<data>.local.json`.
- Fingerprint: SHA-256 com finais de linha normalizados para LF, calculado por `node scripts/esteira/qg.mjs`. Valores anteriores à esteira v2 são registro histórico.

## Risco alto

Autenticação, autorização, privacidade, persistência, saúde e criança. As checagens críticas de `esteira.config.json` são obrigatórias quando o diff toca essas áreas.

## Publicação controlada e ações reservadas ao humano

**Autorização do Presidente em 13/12/2026.** A sessão principal pode realizar commit e push automático exclusivamente para `origin/develop` pelo publicador controlado da esteira, após portões aplicáveis e verificador PASS, com escopo explícito e sem alterações alheias. Comandos Git diretos de commit/push, MCP de escrita remota, merge, PR, tags, releases, deploy e operações destrutivas continuam bloqueados. Publicação de ticket intermediário não é aceite final. Reset de banco continua reservado ao humano. **Autorizado sem perguntar:** reaplicar a carga oficial no banco local (`localhost`, Compose, dados fictícios; generate, `migrate deploy` e `db:carga-oficial`, idempotentes), inclusive pela recarga automática do QG quando um smoke falha. Não vale para banco fora de `localhost`, nem para apagar, recriar ou resetar banco. O banco da VPS nunca é apagado ou recriado automaticamente. Exceção decidida pelo responsável em 2026-11-26: enquanto houver só dados fictícios, ele pode limpar e recriar o banco da VPS de testes na publicação, executando ele mesmo; com isso, migrações não precisam preservar dados já gravados na VPS, mas continuam versionadas e reproduzíveis numa instalação do zero. Dados e exemplos são sempre fictícios; `.env` e `backups/` não são lidos pelo agente.

## Nomes anteriores à esteira v2

Documentos de produto podem citar os nomes antigos.

| Antigo | Atual |
|---|---|
| `task-routing` | `triagem` (entrada pelo humano: `/esteira`) |
| `module-planning` | `/planejar` (precedida de `/sabatina`) |
| `implementation-workflow` | `/implementar` |
| `quality-gate` | `portao-qualidade` e `/homologar` |
| `verifier` | `verificador` |
