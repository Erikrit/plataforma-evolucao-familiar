# EST-V3 — Orquestração autônoma de planejamento e desenvolvimento

**Direção aprovada pelo Presidente do Produto:** 13/12/2026 (horário do Produto): conectar as duas esteiras, abrir sessão independente por ticket, progredir até decisão/validação humana ou fechamento do bloco; segurança e qualidade têm prioridade e não podem ser violadas para avançar.
**Estado:** adoção supervisionada do fluxo enxuto aprovada em 30/12/2026 ([ADO-01](ADOCAO-PROPOSTA.md)), em vigor quando o código estiver na `develop` com CI verde; modo autônomo não autorizado. Não substitui a esteira vigente. Não altera o estado, a base, as dependências ou os aceites da demanda ativa. A implantação incremental respeita a [Governança](../../produto/GOVERNANCA.md), o [Conselho](../../agents/conselho-produto.md) e os [portões vigentes](../COMO-USAR.md).

## Decisão de transição — 16/12/2026

**Decisão do Presidente — 16/12/2026 (EST-F0-D01 A, EST-F0-D02 A):** manter PILOTO-01 no fluxo manual vigente, usando `/esteira` e `/implementar <ticket>` sem `--orquestrado`. Suspender a ativação do controlador anterior e liberar as reservas 03/04/05; não reabrir 03 COMPLETED. A nova infraestrutura LangGraph será construída em `experimento/est-v3-langgraph`, isolada, sem segunda demanda ativa, com Claude Code primeiro e Cursor depois; Codex não integra o desenvolvimento. Preservar critérios, QG, verificador, estado, evidências, bases e aceite final. Nenhuma autorização para merge, deploy ou ativação automática. Se houver lock/journal aberto, recuperar pelo procedimento vigente antes de retomar manualmente. 

Esta decisão prevalece sobre instruções anteriores de reserva e ativação do piloto antigo. Os demais limites e regras continuam vigentes.

## Decisões do Presidente — 14/12/2026

Prevalecem sobre o texto anterior desta especificação onde houver conflito.

- **EST3-D1 — Quem decide:** "Diretor", na integração, é o **Presidente do Produto** (humano): L3, aceite, conceito ou metodologia nova, mudança estratégica e conflito material com princípio/pilar. O agente `gestao-produto` só sintetiza pareceres do Conselho quando divergem; não é instância de decisão final. Todo o resto (L1/L2 e conteúdo dentro da metodologia vigente, GOV-02 A) é resolvido entre as esteiras e registrado na fonte dona.
- **EST3-D2 — Acelerar decidindo antes:** a aceleração vem principalmente da **faixa delegada** escrita no ticket no planejamento (QP6), não de mais trocas durante a execução. CT no meio do ticket é exceção e segue o **CT curto** (§2A).
- **EST3-D3 — Ordem de adoção:** o primeiro piloto é **supervisionado** (o Presidente dá a partida e fica disponível para interromper). O isolamento de sistema operacional (EST3-T03) passa a ser pré-requisito **somente do modo autônomo** (sem acompanhamento), não do piloto supervisionado. No supervisionado, as proteções são as vigentes (hooks, permissões, publicador controlado, QG, verificador) mais o orçamento único e as travas de qualidade de §5. Risco aceito: hooks e permissões são barreira de configuração, não física; o detector de enfraquecimento (§5) e a presença do Presidente reduzem, sem zerar, esse risco.
- **EST3-D4 — Base enxuta:** reaproveitar o que já existe e não criar processo paralelo. Um único orçamento de tentativas para as duas esteiras (substitui as contagens separadas do `projeto.md` e do Conselho, sem somá-las); fila, seleção e triagem são as vigentes (fila integrada, `/esteira`, `triagem`); o envelope de transporte referencia estado, ticket e evidência em vez de copiá-los; QP completo não roda em CT no meio do ticket.

## 1. Objetivo e não objetivos

- Uma execução local por bloco de tickets aprovados, sequencial, com nova sessão de IA por tentativa/ticket; contexto por referência Git e estado canônico, sem reimportar chats.
- Intercâmbio bidirecional de dúvidas e pareceres, só quando necessário. L1/L2 resolvidos pelos responsáveis; L3/aceite obrigatório pelo Presidente humano. Falha de segurança exige correção ou parada, nunca aprovação por consenso.
- Controlador Node.js determinístico, sem decisão de produto, sem segundo backlog, sem novo serviço residente, sem VPS e sem custo adicional contratado. Claude Code ou Codex CLI por adaptador de execução local, inicialmente um motor configurado; disponibilidade, licença, autenticação e cota verificadas.
- Não automatizar decisões humanas, PR/merge/deploy, operações destrutivas, aceitar jogos/protótipos ou dados reais, nem alterar proteções no transcurso de uma demanda. Não executar múltiplos tickets simultaneamente.
- Não exigir que o Conselho revise todo ticket. QP para questões materiais, QG e verificador técnico para toda entrega conforme regras vigentes. Reaproveitar evidência válida, nunca inferir PASS.

## 2. Autoridade e roteamento (EST3-01)

| Situação comprovada | Destino | Condição de retorno |
|---|---|---|
| Defeito frente à regra aprovada, teste FAIL, erro de compilação | Desenvolvimento/diagnóstico | Fix focal e testes reais; sem reescrever critério |
| QG BLOCKED por ambiente, infraestrutura indisponível | Diagnóstico técnico local | Dependência suprida, evidência; se indisponível, parada operacional |
| Dúvida de regra/padrão, fontes conflitantes, especificação insuficiente | Conselho por CT, especialistas afetados | L1/L2 justificado e documentado, QP aplicáveis e Auditor material |
| Conflito material de princípios/pilares | Guardião/Auditor → Diretor IA | Solução compatível L1/L2 ou decisão L3 humana |
| Mudança estrutural, nova metodologia, novo conceito, requisito de aprovação humana, saúde/privacidade/permissões com impacto material | Presidente humano (após parecer do Conselho) | Aprovação explícita do item e revisão exata |
| Verificação inconclusiva, auditor ausente, segurança não demonstrada | Parada segura / dono do impedimento | Evidência suficiente, jamais aprovação implícita |
| Cota, autenticação, motor indisponível, timeout, erro de publicação, lock | Parada operacional | Restaurar ambiente, conferir estado e retomar explicitamente. Exceção única: TIMEOUT de sessão DEV com processo e filhos encerrados, nada publicado do ticket no journal, árvore alterada só no escopo do ticket e orçamento disponível abre uma sessão `--retomar`, no máximo 1 por ticket |

O Diretor IA resolve divergência de padrões dentro de sua competência; não reclassifica L3 nem desobriga teste. O Orquestrador valida transições e referências, não julga a qualidade pedagógica nem interpreta parecer como autorização. Especialistas não publicam nem alteram fontes diretamente; sessão principal documenta decisões delegadas com escopo restrito. A aprovação do bloco não é aprovação antecipada de todas as decisões.

Exemplo histórico de inspeção, não estado futuro: em develop 035e2db6, PILOTO-01/02 estava IN_PROGRESS; QG-1 BLOCKED em authz e smoke-lan-sug porque a API local não respondeu em localhost:3001/saude; demais sete checagens PASS. Destino correto: diagnóstico local. Proibido dispensar authz ou mudar a régua para avançar. Verificar o estado atual na execução; não assumir que continua bloqueado.

## 2A. Faixa delegada e CT curto (EST3-D2)

**Faixa delegada no ticket.** Todo ticket materializado pelo Conselho (QP6) traz a seção `**Faixa delegada:**` com três listas curtas: (1) o que o desenvolvimento decide sozinho e registra no ticket; (2) que tipo de dúvida vai a qual especialista dono (L1/L2); (3) o que é do Presidente. Ticket sem a seção segue a esteira vigente, sem orquestração automática.

**Classificação por regra, não por modelo.** Toda dúvida ou bloqueio cai em uma saída:

| Situação | Saída |
|---|---|
| Dentro da faixa delegada | Desenvolvimento decide, registra no ticket e segue; não abre CT |
| L1/L2 fora da faixa | CT curto ao dono |
| L3, aceite, segurança, saúde/criança/permissão com impacto material | Parada para o Presidente |
| Falha técnica, de portão ou de ambiente | Diagnóstico técnico; nunca Conselho |

**CT curto (no meio do ticket).** Pergunta fechada + trecho do requisito (ID e linhas) + no máximo **2 pareceres**: o especialista dono e uma área afetada. O `gestao-produto` só sintetiza se os dois divergirem. Auditor apenas se a decisão criar ou alterar padrão reutilizável. Parecer válido não é refeito. A resposta atualiza a fonte dona e o ticket volta ao desenvolvimento em sessão nova. QP0–QP6 completos ficam para o planejamento de demanda, não para CT em execução.

## 3. Contrato e fontes (EST3-02)

Reutilizar CT v1 (Governança §6), acrescentando envelope de transporte validado por esquema versionado, sem criar fonte concorrente. Detalhe em [CONTRATO.md](CONTRATO.md). O controlador gera id de execução, sessão, solicitação, correlação, sequência e referência de revisão; não confia nesses campos se apenas declarados pelo modelo. Cada solicitação deve apontar para demanda/ticket, base imutável da demanda e ticket, HEAD e fingerprint, requisitos/IDs, evidências, classificação, causa suspeita, tentativa, resultado esperado, questões abertas e decisões autorizadas.

A fonte de verdade de implementação é `docs/esteira/estado/atual.json` + ticket + commits; a decisão fica na fonte dona da regra e a evidência no formato vigente. A resposta do agente é proposta, nunca comando executável. O controlador decide a próxima ação por enumeração de estados e regras fixas. Logs operacionais e journal ficam em `.esteira-local/orquestrador/`, ignorados, com redação de segredos/dados sensíveis e limite de retenção. Guardar apenas transições materiais no registro canônico; não versionar logs de conversa.

## 4. Fluxo determinístico (EST3-03)

1. Preflight: origem/branch autorizadas, checkout/índice, HEAD remoto, estado/tickets e dependências, aprovação, base alcançável, versão da política, ferramentas, ambiente local, disponibilidade do motor/revisores. Lock exclusivo do repositório (compartilhado entre worktrees/processos); falhar se houver outra execução/manual ou alterações alheias. Nenhum pull/merge/reset/stash automático; preservar WIP.
2. Selecionar somente próximo READY na sequência canônica (ou requerer retomada explícita de IN_PROGRESS validado). Se fechamento ou aceite humano devido, não pular para dependente. Um ticket não muda até conclusão ou parada.
3. Iniciar processo e sessão novos, sem resume de outra tarefa: contexto mínimo e referências de decisões. Invocar a habilidade existente `implementar` explicitamente; preservar hook um-ticket-por-sessao e TDD/revisão/verificador.
4. Receber resultado estruturado, validar esquema, correlação, revisão e provas reais. Nunca interpretar saída de texto como ordem, sucesso ou aprovação.
5. Caso bloqueio: classificar pela evidência e tabela §2; usar CT para Conselho apenas se questão de produto. Conselho consulta especialidades, retorna resposta estruturada; L1/L2 exigem fonte atualizada e auditoria aplicável. Se conteúdo do ticket mudar, revalidar QP/requisitos e invalidar evidências afetadas. Manter mesma causa, ticket e orçamento de tentativas, nova sessão. L3/aceite interrompe a execução sem avanço.
6. Caso técnico concluído: controlador verifica artefatos e QG/verificador independentes, escopo e política; chama exclusivamente publicador controlado, verifica exit e ref remota exata. Se falhar, interrompe sem repetir cegamente. Não avançar apenas porque o agente disse COMPLETED.
7. Se publicação técnica PENDING_HUMAN, finalizar execução com checklist do Presidente; não converter a COMPLETED nem selecionar dependente. Para COMPLETED válido, atualizar journal e ler próxima ação canônica. Prosseguir com nova sessão se ainda dentro dos limites.
8. Se último fechamento de entrega, manter QG-2/QG-3 integrais e aceite final quando exigidos. Usar `--verificar-entrega` e prova de candidato revisto; não automatizar VPS. Encerrar no marco humano/bloco final. Se não houver ticket elegível, parar com motivo.

Estados operacionais do journal (não novos estados de produto): PREFLIGHT, DEV, CONSELHO, VERIFICACAO, PUBLICACAO, PARADA, FIM. O estado canônico do ticket continua governado pela esteira existente. Nenhuma mudança de demanda ativa implícita. Retomada após incidente exige reconciliação de refs, bases, pendências, journal e evidência, não recria a fila.

## 5. Limites obrigatórios e anti-loop (EST3-04)

| Limite | Política inicial de piloto (teto) |
|---|---|
| Correções por causa raiz | 3 no total após a identificação inicial, num **único orçamento** para desenvolvimento e Conselho (substitui as contagens separadas, EST3-D4), persistido entre sessões/retomadas (GOV-05) |
| Sem progresso | progresso só conta pela evidência: o conjunto de falhas obrigatórias (checagem + status + motivo normalizado, sem horário/IDs) fica subconjunto estrito do anterior ou cai abaixo do melhor já visto, ou nova decisão registrada na fonte dona. Caso contrário, parar (inclui rodízio de falhas e A→B→A). Causa e assinatura derivadas da evidência, nunca do texto do agente |
| Trocas entre esteiras | até **2** CT curtos por ticket, mesmo com mudança do rótulo da causa |
| Sessões/ações por ticket | até **6** sessões de agente (inclui diagnóstico e Conselho; conta crashes/timeout) |
| Aceites humanos transferidos | no máximo 2 em aberto no bloco; o terceiro para o bloco e chama o Presidente |
| Critério do ticket em execução | CT originado de falha ou FAIL do verificador no ticket X que altere critério de X vai ao Presidente; não se muda a régua para passar |
| Enfraquecimento | delta que remove asserção ou teste, reduz régua ou retira checagem/hook/limite: parar e chamar o Presidente |
| FAIL do verificador | volta ao desenvolvimento na mesma causa e no mesmo orçamento; não para o bloco por si só |
| FALHA_HERDADA | NEEDS_DECISION do verificador **só** por checagem não crítica (todos os motivos do tipo CHECAGEM em `ticketAtivo.verificadorMotivos`, conjunto igual ao das checagens em FAIL na evidência do qg.mjs): o controlador roda a mesma checagem na `demanda.referenciaBase` num worktree temporário (removido ao fim); assinaturaFalhas idêntica → o ticket segue sem Presidente e o controlador grava proposta de ticket de correção em `reports/propostas/*.local.md`, sem tocar nos tickets canônicos. Checagem crítica (`criticos` ou origem crítica), nome de segurança/autorização/isolamento/acesso, motivo de segurança, autorização ou critério, BLOCKED, base inconclusiva e falha nova ou diferente da base: como hoje (Presidente) |
| Bloco piloto | até 3 tickets, 16 sessões no total, 4 horas de relógio ou cota do motor, o que ocorrer primeiro; nada zera ao trocar de ticket, causa, motor ou CT |
| Sessão | prazo por papel (`orquestrador.msSessaoPorPapel`): DEV até 75 min, CONSELHO até 15 min, diagnóstico com o prazo do DEV; o tempo real até o encerramento conta no bloco também em timeout, Ctrl+C e queda; limite explícito de turnos quando suportado (piloto: 30), saída limitada e timeout de subprocessos |
| Concorrência | 1 controlador e 1 ticket por repositório; revisores somente leitura podem trabalhar paralelamente dentro da sessão |
| Negativa/aceite humano pendente | zero tentativas automáticas até ação humana ou condição externa comprovada |
| Falha de publicação ou motor | parada e diagnóstico, sem fallback silencioso para permissões/motor diferentes |

Contabilizar antes de invocar o agente. Persistir journal atômico; não zerar limite com restart, reclassificação, novo CT ou troca de motor. Identidade da causa: demanda/ticket + regra/checagem + local e sintoma normalizados (não timestamps, IDs aleatórios ou narrativa). Vincular aliases ao mesmo impedimento; limite por ticket impede burlar trocando a causa. Progresso mensurável: redução de falhas concretas em evidência comparável, solução material aprovada com novo hash, disponibilidade real do ambiente, ou nova checagem aplicável válida; mera edição de texto/log, timestamp, nova tentativa, PASS autodeclarado ou remoção de teste não contam. Comparar também com estados anteriores para impedir A→B→A. Se não há como medir, parar.

Os limites podem ser reduzidos pelo operador; aumentos, alteração de política ou troca da regra de segurança exigem revisão formal específica e teste antes de ativar, não decisão de agente no bloco corrente. Renovação de orçamento depois de parada exige ação humana explícita e justificativa registrada; nunca automática. Configuração inicial é recomendação operacional aprovada para implementação, não execução já efetuada.

## 6. Segurança fail-closed (EST3-05)

1. **Separação de confiança:** modelo, saída, conteúdo de tickets e documentos são dados potencialmente incorretos/injetáveis. Controlador, validador, portões, configuração de risco, verificador/publicador e regras de autorização são control plane confiável, versão fixada de revisão aprovada; agente de produto não tem acesso de escrita/comando ao host. Agente de desenvolvimento tem escrita apenas em sandbox de trabalho e escopo autorizado, sem acesso de escrita à política efetiva, journal, diretório Git de controle, segredos ou evidência autoritativa. Hooks e prompts são defesa complementar, não fronteira de segurança. Exigir restrições reais de SO/sandbox, inclusive no Windows; se motor/runtime não suportar isolamento suficiente ou review independente, bloquear modo automático. Não prometer impossibilidade absoluta de toda vulnerabilidade.
2. Executar verificações e publicação fora do ambiente mutável pelo agente, com componentes confiáveis fixados; importar somente delta autorizado, validar caminho literal e diff, sem seguir symlink/junction para fora, sem alterações não rastreadas alheias. Validar também mudanças em testes, baselines, fixtures, scripts, dependências, QG, hooks, workflows, manifests, código de autorização e políticas. Redução de cobertura, alteração de especialidade/portão/limite, permissão, branch ou teste para obter aprovação não é correção; alterações legítimas nesses controles exigem revisão explícita fora da execução automática, independente e com testes negativos. A evolução de padrões de UX/produto continua L1/L2 quando permitida pela Governança, sem modificar a camada de segurança.
3. Não usar flags de bypass, Modo permissivo irrestrito, hooks desativados, execução shell baseada em texto de IA, segredos em prompt ou fallback automático. Argumentos como lista fixa (sem shell); executável confiável e capabilities verificadas. Rede e credenciais mínimas: apenas autenticação necessária ao modelo no processo de sessão; credenciais de Git/publicação e VPS não disponíveis ao agente. Publicação em origin/develop pelo publicador, não Git/MCP arbitrário.
4. Fail-closed para esquema/desconhecido, estado inconsistente, base divergente, paths inválidos, alteração protegida, evidência sem hash, gate FAIL/BLOCKED/missing, reviewer ausente, aprovação pendente. Não aceitar evidência produzida pelo modelo sem verificação externa; comparar checks obrigatórios planejados com resultados efetivos, exit codes, fingerprint e base; NOT_APPLICABLE só pelo cálculo confiável de aplicabilidade, nunca por conveniência. Auditoria independente não é autoavaliação do autor.
5. QG-1 + críticos e verificador independentes sobre o delta; QG-2 no ticket por gatilho e integral no fechamento; QG-3 conforme entrega, incluindo pendências herdadas; aceite humano conforme ticket aprovado, com vínculo à revisão. A política anterior ao patch determina exigências mínimas; não dispensar retroativamente gate. Provas em logs locais podem não estar em Git: ausência de evidência em outra máquina exige verificação/reexecução, não reconstrução de PASS.
6. Publicação: preflight do publicador, escopo exato, HEAD compatível e sem concorrência, verificação de branch/origem/ref do remoto antes/depois. Somente commit/push sem force pelo publicador controlado. Nenhum merge, rebase, PR, deploy, acesso destrutivo a banco, reset/limpeza automática, tags, releases, aprovação humana presumida. Se commit local existiu mas push falhou, recuperar sem duplicação apenas após conferir evidência e remoto; nenhum avanço sem confirmação.
7. Emergência: Ctrl+C/parada cooperativa + encerramento controlado da árvore de subprocessos, respeitando processos que não pertencem à execução; se timeout ou subprocesso sobrevivente, lock/journal ficam em recuperação obrigatória. Sem auto-release de lock com PID reutilizado, sem kill de processos alheios. Registrar último efeito confirmado, preservar alterações, não reiniciar sozinho. Testar Windows e ambiente suportado; sem proteção comprovada só dry-run/manual.
8. Privacidade: logs e CT sem dados reais de criança/saúde, tokens, env, URLs privadas ou informações pessoais. Redação, tamanho, acesso e retenção local; não enviar dossiê privado automaticamente a modelo/serviço. Dados de ensaio fictícios; nunca usar banco de produção/VPS automaticamente.

## 7. Aceite e ativação (EST3-06)

**Exceção ADO-01 (30/12/2026):** no fluxo enxuto supervisionado, que não publica, os testes próprios e os ensaios substituem a matriz de T01, T02, T04 e T05, e os cinco primeiros tickets são o piloto. Condições em [ADOCAO-PROPOSTA.md](ADOCAO-PROPOSTA.md). O restante desta seção vale para publicação automática e modo autônomo.

**Atualização EST3-D3:** os dois modos têm pré-requisitos distintos. **Supervisionado:** EST3-T01, T02, T04 e T05 concluídos com a matriz aplicável, opt-in do operador por bloco e Presidente disponível durante a execução. **Autônomo:** além disso, EST3-T03 comprovado no ambiente alvo e piloto supervisionado aceito. Onde o texto abaixo exigir isolamento antes de piloto, vale só para o modo autônomo.


Execução automática desabilitada até concluir [PLANO-DE-IMPLEMENTACAO.md](PLANO-DE-IMPLEMENTACAO.md) com testes adversariais, evidência real de isolamento, uma sessão independente real, publicação simulada em remoto de teste e piloto supervisionado. Dry-run inicial não invoca agente, não altera estado, não inicia serviços, não publica. A futura opção de execução real é opt-in do operador por bloco; nenhum daemon agendado. Primeiro piloto de até 3 tickets elegíveis após checkpoint estável; não interromper ticket ativo, não inserir novo ticket concorrente nem alterar sua base. Verificar com o Presidente o ponto de adoção e confirmar ambiente local. Após piloto, ampliar por decisão explícita, não pela autoconclusão do agente.

Indicadores: decisões humanas rotineiras evitadas, tempos/sessões/tentativas por ticket, causa das paradas, evidências aceitas/rejeitadas, regressões, fidelidade a critérios, uso do motor. Sucesso mínimo: nenhum falso avanço, zero bypass, nenhuma regressão de controles existentes, recuperação preserva orçamento/estado, cada ticket usa sessão própria, Conselho resolve L1/L2 sem consulta repetida, e L3/aceite permanece exclusivamente humano. Se houver conflito entre velocidade e qualidade, parar com diagnóstico.
