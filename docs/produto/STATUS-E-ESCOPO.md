# Estado atual e escopo — Plataforma de Evolução Familiar

**Atualização:** 2026-12-05  
**Base auditada na reconciliação de tickets:** `develop` em `6bbd2f3` (V2-PALCO 02 em validação) e `master` em `c798f73`. Não presumir que a VPS esteja no commit da `develop`: identificar a imagem/versão em homologação final.  
**Fonte do estado de uso:** declaração do responsável pelo produto em 2026-11-24. **Em 10/12/2026, o responsável informou a V2 em testes restritos na VPS, imagem `56fbc7da67b2c3d41b9428a3a1b23d66ab9577c3`.** A saúde e a configuração do ambiente não foram verificadas diretamente nesta atualização documental.

## 1. Situação vigente — leitura prioritária

**Planejamento estratégico (29/12/2026):** [Realinhamento Estratégico](REALINHAMENTO-ESTRATEGICO.md), concepção independente de versão: RE-01/02/03 A aprovadas em 29/12/2026, B1–B5 documentados em concepção/inventário; B6/B7 com contratos e carteira candidatos; B8 com RE-04 A aprovada e ensaio SEQ-01 concluído em 30/12/2026, em repositórios fictícios ([resultado](../esteira/evolucao-est-v3/ENSAIO-SEQ-01.md)); adoção supervisionada da EST-V3 aprovada em 30/12/2026 ([ADO-01 A](../esteira/evolucao-est-v3/ADOCAO-PROPOSTA.md)), em vigor quando o código estiver na `develop` com CI verde. O planejamento não altera o estado formal nem a sequência PV3-01/02, e não autoriza execução ou homologação. Consultar este documento para o planejamento amplo, não para escolher tickets.

**V1 APROVADA E HOMOLOGADA funcionalmente, em fase de testes restritos à equipe.** O responsável informa que a aplicação está disponível em uma VPS com HTTPS. **Isso não representa liberação pública nem uso real pela família.** Os ambientes devem usar dados fictícios e acessos controlados.

Não confundir:
- **Produto:** escopo V1 e aceites humanos aprovados.
- **Código:** funcionalidades versionadas nas branches e commits informados.
- **Ambiente:** VPS HTTPS informada pelo responsável; a saúde, a configuração e o commit efetivo do servidor exigem checagem operacional própria.
- **Qualidade:** homologação funcional não substitui auditoria de segurança, teste de restauração de backup ou validação de notificações em aparelhos reais.

## 2. Escopo funcional vigente da V1

| Frente | Escopo consolidado | Fonte canônica |
|---|---|---|
| 01 — Fundação Familiar | Entrada e cadastro de família, pessoas com/sem conta, convites/ativação, acesso contextual simples e isolamento de famílias | [Módulo 01](../modulos/01-fundacao-familiar/ESPECIFICACAO.md) v1.9 |
| 02 — Cuidados | Rotina, medicamentos com horários conferidos, relatos sem inferência clínica, consultas, exames e anexos privados, acompanhamento autorizado | [Módulo 02](../modulos/02-cuidados-vovo/ESPECIFICACAO.md) v1.7 |
| 03 — Desenvolvimento | **Baseline original da V1:** 24 modelos, 8 jogos/40 fases. **Catálogo do Marco 1 na develop:** 60 atividades, 18 jogos ativos/270 fases; aceite humano registrado e QG-3 consolidado ainda pendente | [Módulo 03](../modulos/03-desenvolvimento-laurinha/ESPECIFICACAO.md) v1.13 |
| 04 — Evolução Familiar | Histórico individual, resumos contextuais e PDF sob demanda, respeitando as autorizações | [Módulo 04](../modulos/04-evolucao-familiar/ESPECIFICACAO.md) v1.2 |
| Experiência | Mobile-first e navegação centrada nas pessoas, com padrões definidos de UX e acessibilidade | [Guia UX](../ux-ui/GUIA-DE-EXPERIENCIA.md) |

O detalhamento dos requisitos e dos critérios de aceite permanece exclusivamente nas especificações, **não neste arquivo**. Marcos anteriores de reprovação/correção foram supersedidos pelos aceites posteriores da V1; consultar Git e o histórico da esteira para auditoria.

## 3. Tecnologia e ambiente de teste

- **Stack versionada:** Next.js/React/Mantine; API NestJS/Prisma; PostgreSQL; Docker/Compose; GHCR e workflow de publicação de imagens de homologação.
- **Topologia de homologação documentada:** Web e API atrás de proxy; serviços internos sob `127.0.0.1`, conforme Compose e procedimentos versionados. O responsável informa HTTPS ativo na VPS.
- **PWA:** manifesto e ícones de instalação presentes no código; instalação no Android aprovada pelo responsável. A confirmação do iPhone não está documentada nesta revisão.
- **Notificações Web Push / ACE-C12:** **não integram o aceite de implantação desta V1**; implementar somente após decisão e teste de entrega real. Os horários de medicamentos permanecem consultáveis sem Push.
- **Implantação:** a existência de deploy para testes não altera a proibição de publicação automática nem concede autorização de uso aberto.

Procedimento operacional: [implantação na VPS](../esteira/estado/procedimento-homolog-deploy.md). Marco e retomada: [registro atual da esteira](../esteira/REGISTRO.md). A [evidência preparatória anterior](https://github.com/Erikrit/plataforma-evolucao-familiar/blob/f58d029658499bdfc3807c0488662c0bc4557dae/docs/esteira/estado/evidencia-ops-homolog-deploy-20261123.json) permanece acessível no Git, **não** no contexto ativo.

## 4. Pendências que realmente permanecem abertas

1. **Testes restritos da V1:** registrar achados reais de UX, navegação, acessos, jogos, anexos, estabilidade e comportamento em celulares, sem presumir que a homologação anterior é anulada.
2. **Segurança antes do uso real:** revisar autenticação, proteção de login, sessão/cookies, limites de acesso a saúde/crianças e ambiente HTTPS, conforme [ADRs](../arquitetura/DECISOES.md) e evidências operacionais; HTTPS isoladamente não basta. Revisão planejada no ticket 04 de [LAN-PREPARACAO](../esteira/tickets/preparacao-lancamento/spec.md).
3. **Operação antes do uso real:** validar backup e restauração no ambiente apropriado, estratégia de recuperação e condições de publicação. Em 2026-11-27 o responsável informou que a **preparação de backup já foi feita**; a evidência não está versionada nesta revisão. Antes de dados reais, registrar um teste de restauração no ambiente apropriado; não declarar essa etapa concluída sem ele.
4. **PWA e notificações:** validar instalação no iPhone quando aplicável; Web Push e ACE-C12 permanecem posteriores.
5. **Evolução futura:** frentes E6/E7 com IA e demais ampliações são planejamento/direção, **não funcionalidades V1 homologadas**. Ver [Evolução pós-V1](EVOLUCAO-POS-V1.md).

## 5. Melhorias identificadas nos testes da V1

**UX-01 a UX-05 aprovadas pelo Produto em 2026-11-24.** Implementação publicada na `develop` em [`9320988`](https://github.com/Erikrit/plataforma-evolucao-familiar/commit/9320988556c6353c99f5fd6556411b8c35548251). O responsável pelo Produto confirmou a homologação humana das cinco correções em 2026-11-24. O aceite está registrado no [estado da esteira](../esteira/estado/atual.json). A baseline funcional da V1 em teste continua homologada.

| IDs | Escopo aprovado | Fonte canônica | Estado |
|---|---|---|---|
| UX-01 e UX-02 | Cadastro de consultas/exames e seleção de anexo | [Módulo 02 §11](../modulos/02-cuidados-vovo/ESPECIFICACAO.md#11-decisões-de-ux--consultas-e-exames-2026-11-24) | Implementado e homologado |
| UX-03, UX-04 e UX-05 | Filtro de Atividades Reais, cabeçalho compartilhado e catálogo de Jogos Digitais | [Módulo 03 §14](../modulos/03-desenvolvimento-laurinha/ESPECIFICACAO.md#14-decisões-de-ux-e-atividades-reais--2026-11-24) | Implementado e homologado |

**Atividades Reais (DEV-JOG-P01 a P03) aprovadas pelo Produto em 2026-11-24**, com protótipo v2 aprovado pelo responsável pelo Produto. A implementação na `develop` foi entregue e a **homologação humana da aplicação foi confirmada pelo responsável pelo Produto em 2026-11-25**. A decisão cobre a curadoria de seis brincadeiras, descoberta por botão, até duas sugestões com reposição manual, retirada das ativas e o limite de dez escolhas por categoria e pessoa. Consulte o [Módulo 03 §12 e §14](../modulos/03-desenvolvimento-laurinha/ESPECIFICACAO.md#14-decisões-de-ux-e-atividades-reais--2026-11-24). A ampliação de fases dos Jogos Digitais permanece em estudo.

**Catálogo ampliado (DEV-CAT-P01 a P09).** Meta de 200 Atividades Reais e 100 Jogos Digitais para 5 a 12 anos ([Módulo 03 §15](../modulos/03-desenvolvimento-laurinha/ESPECIFICACAO.md), [Módulo 01 §16](../modulos/01-fundacao-familiar/ESPECIFICACAO.md)). **Fundação do Marco 1 concluída e homologada na `develop` em 2026-11-26** ([DEV-CAT-M1](../esteira/tickets/catalogo-ampliado/spec.md)): régua de qualidade, três trilhas de cinco fases em ordem, data de nascimento para Desenvolvimento, área Números, até cinco sugestões pela faixa, ilustrações Twemoji e 8 jogos ativos. Os jogos não filtram por faixa (P04 revisto). **Conteúdo do Marco 1:** 60 Atividades Reais, 18 jogos ativos e 270 fases. Aceite humano do catálogo informado. Tickets 13 (refatoração) e 14 (carga desativa jogos removidos) concluídos. Fechamento do ticket 12 pendente de reconciliar QG-3 integral, REGISTRO e M03 §15. Barquinho no rio reprovado e desativado para revisão posterior. Mãe e filhote e Metades aguardam substituição após o marco. Ver [especificação do marco](../esteira/tickets/catalogo-marco1-conteudo/spec.md).

**Preparação para o lançamento (LAN-PREPARACAO) — ENCERRADA em 2026-12-04 como entregue, por declaração do responsável pelo Produto.** Vigoram a apresentação no primeiro acesso por perfil com Configurações → Como funciona (FUN-10), o envio de sugestões para a plataforma (FUN-11) e a página de operação só de leitura (ADR-019), conforme implementados ([Módulo 01 §17](../modulos/01-fundacao-familiar/ESPECIFICACAO.md)). A homologação de 28/11 pediu boas-vindas em `/criar` e ajuda por área. Essa correção foi **cancelada**, porque a experiência atual atende (o commit `a3b44b1` já tinha revertido a especificação na `develop`). A revisão de segurança (ticket 04) **não foi executada** e continua na seção 4, item 2.

### Nova bateria de homologação — 29/11/2026

Decisões de Produto aprovadas em 29/11/2026 (1A, 2A, 3A, 4A com proteção exclusiva do criador, 5A) e **revistas em 2026-12-04**: a Entrega 2 foi cancelada e a Entrega 3 trocou remoção por desativação. A Entrega 1, junto com o ticket 01b (Desenvolvimento abre sem data de nascimento, `4ef7c81`), e a Entrega 3 (desativar pessoa, `6a35e44`) foram **homologadas pelo responsável pelo Produto em 2026-12-04**. O fechamento (Entrega 4: QG-3 integral e aceite na VPS) passou para o ticket 07 da V2. Usar dados fictícios.

| Entrega | Especificação e critérios de homologação |
|---|---|
| 1 — Acesso inicial | Todo administrador da família tem acesso de responsável às áreas habilitadas de todas as pessoas dessa família, atuais e futuras, desde o primeiro acesso e sem autoconcessão. Vale também para administradores já cadastrados. Verificar uma ação real em cada área, adicionar uma pessoa depois do cadastro e repetir. Conferir as permissões de um integrante comum e o isolamento entre duas famílias. |
| 1 — Texto | Trocar “Estado” por “Status” na mensagem de boas-vindas identificada. Conferir a mensagem na interface. Preservar a experiência atual de entrada, ajuda por área e menu. |
| 2 — Renovação em Atividades Reais | **CANCELADA em 2026-12-04:** o comportamento atual já atende, segundo o responsável. |
| 3 — Desativar pessoa | **Revista em 2026-12-04** ([Módulo 01 §18](../modulos/01-fundacao-familiar/ESPECIFICACAO.md)). O administrador desativa qualquer pessoa da própria família, com ou sem conta, inclusive outro administrador, exceto quem criou a família (proteção na interface e na API). A confirmação é pelo nome. A pessoa sai da lista e de toda a navegação, os acessos dela e sobre ela deixam de valer, a conta não entra mais e a sessão aberta falha na próxima operação. Nada é apagado: histórico, registros, anexos e autoria ficam preservados. Revogar uma permissão isolada preserva a pessoa. |
| 4 — Fechamento do Marco 1 | **Movido em 2026-12-04 para o ticket 07 da V2** ([`v2-experiencia/07-homologacao`](../esteira/tickets/v2-experiencia/07-homologacao.md)), por decisão do responsável. Escopo mantido: identificar a versão instalada na VPS de testes, executar QG-3 integral e registrar os resultados do roteiro e o aceite humano das correções vigentes naquela versão. Incorporar o aceite já registrado do catálogo ao fechamento do ticket 12 e reconciliar REGISTRO e M03 §15. A revisão de segurança e as condições de uso real seguem na seção 4. |

**Esteira (2026-12-03):** um ticket por sessão, com o hook `um-ticket-por-sessao` e `/clear` ao fim. Revisão de código antes do QG-2, verificador único no final e revisores em Sonnet. Regra da menor mudança completa e checagem `verificar-tela` no QG-2 para a web: capturas em 320, 390 e 1280 px, axe, alvos de toque e movimento reduzido. A medição de consumo deve ser repetida após 2 ou 3 tickets ([MEDIR-CONSUMO.md](../esteira/MEDIR-CONSUMO.md)).

**V2 — Experiência (V2-EXPERIENCIA), aprovada como evolução em 2026-12-04.** Foram entregues tecnicamente os tickets **01–06, 08 e 11–16**, incluindo identidade Família Viva, textos, erros, comemorações, melhorias de Cuidados e anexos. **06, 08 e 16 ainda precisam de confirmações humanas específicas em aparelho**. O ticket **07** é o **único fechamento integrado da V2 com QG-3 na VPS**, absorvendo os fechamentos M1-CORRECOES 04 e DEV-CAT-M1-CONTEUDO 12, após **V2-PALCO 07 e V2-JOGOS-2D 07**. Os propostos 09 (resumo por área no Início) e 10 (isolamento do smoke) não têm execução autorizada automática. [Spec](../esteira/tickets/v2-experiencia/spec.md) · [Fila integrada](../esteira/PLANO-UNIFICADO-V2.md). **V2 ainda não está homologada como conjunto**, apesar de já ter tickets técnicos concluídos.

**Jogos arquivados removidos — GOV-JOG-19-14 (19/12/2026, L3 do Presidente).** Os 14 jogos digitais arquivados saem do código, do catálogo, da carga e da interface e não serão reativados. O histórico já gravado não interfere porque o banco será resetado pelo responsável, se necessário, antes da publicação oficial; o agente não apaga nem migra banco. Execução: PILOTO-01 tickets 14p (catálogo, carga e régua) e 14q (código órfão).

**V2 — Curadoria.** PALCO 05A retirou oito jogos e o 05B arquivou Robô com Setas. O catálogo oficial da V2 foi conferido na carga local com **14 jogos ativos e 210 fases-base**. Canais do Jardim e as demais reposições ficam para depois da V2. [Ordem e dependências](../esteira/PLANO-UNIFICADO-V2.md).

**V2 — Jogos 2D e palco imersivo.** O lote 2D foi ativado. PALCO 08B e as correções 08E/08F tiveram aceite humano, e o visual do catálogo 08D foi homologado. Barquinho continua reprovado e desativado. O ticket 17 ajustou o e2e da Feira e de Ligue os Pontos após as mudanças aprovadas. O ticket 18 corrigiu o ambiente de execução do e2e. O QG-2 integral da V2 passou 18/18 em 09/12/2026. Em 13/12/2026 o responsável reprovou a V2 de testes e transferiu QG-3, aceite humano e fechamento de V2-EXPERIENCIA 07 para PILOTO-01 19. Não houve QG-3 PASS ou aprovação final dessa versão. A implantação da V2 foi informada pelo responsável em 10/12/2026, imagem `56fbc7da67b2c3d41b9428a3a1b23d66ab9577c3`, disponível exclusivamente à equipe de testes. QG-3 e aceite final pendentes **na nova versão do Piloto 01**; a V2 anterior está reprovada (não homologada). [Estado atual da esteira](../esteira/estado/atual.json) · [Fila integrada](../esteira/PLANO-UNIFICADO-V2.md).

**Visão do backlog residual (sem reabrir tickets):** contraste `dimmed` ([M1 05](../esteira/tickets/m1-correcoes-2911/05-proposto-contraste-dimmed.md)), smoke `lan-ope` ([V2 10](../esteira/tickets/v2-experiencia/10-proposto-smoke-lan-ope.md)), resumo por área ([V2 09](../esteira/tickets/v2-experiencia/09-proposto-resumo-por-area.md)) e revisão de segurança ([LAN 04](../esteira/tickets/preparacao-lancamento/04-revisao-seguranca.md)). Estados, prioridade e bloqueios no [plano integrado](../esteira/PLANO-UNIFICADO-V2.md).

**Outros registros em aberto:** a esteira v2 registra aceite humano e Fase 5.2 pendentes. As especificações citam falhas históricas em `check:e2` (boas-vindas) e `smoke:e1-ent` (colisão de slug). Conferir sua situação na base escolhida antes de atribuí-las à nova bateria. Pendências operacionais e de uso real permanecem na seção 4.

## 6. Fontes por responsabilidade (contexto mínimo)

| Pergunta | Ler primeiro |
|---|---|
| Qual é a finalidade e os princípios? | [Documento Mestre](DOCUMENTO-MESTRE.md) |
| Qual é a regra funcional? | Especificação do módulo correspondente |
| Qual é o padrão UX? | [Guia de Experiência](../ux-ui/GUIA-DE-EXPERIENCIA.md) |
| Quais são os contratos/limites técnicos? | [Arquitetura](../arquitetura/ARQUITETURA.md) e [ADRs](../arquitetura/DECISOES.md) |
| Como transferir uma decisão? | [Governança](GOVERNANCA.md) |
| Qual foi o resultado de testes/execução? | `docs/esteira/estado/atual.json` e `docs/esteira/REGISTRO.md`; resultados anteriores à V1 no Git |

**Regra de manutenção:** este documento mostra apenas estado **vigente**, pendências e referências. Não anexar retrospectivas completas, reprovações supersedidas, logs ou cópias de requisitos. Histórico de mudanças permanece no Git; a versão extensa anterior está no commit-base `dcf901d` e em seus ancestrais.

## 7. Limite de uso

**Liberado:** homologação e testes restritos pela equipe, com dados fictícios.  
**Não afirmado/liberado:** produção pública, uso real de dados sensíveis, notificações clínicas confiáveis ou segurança auditada.

**Planejamento pós-V2 — direção de 28/12/2026:** [PV3-01 a PV3-07](v3/PLANO-ESTRATEGICO.md). PILOTO-01 (P01–P04) tem entregas técnicas e aceites intermediários registrados, mas fica adiado para depois da V3. Única demanda formal, sem ticket elegível; 19 conserva provisoriamente critérios V2 transferidos. PV3-02 aprovada condicionalmente: fechamento V2 em demanda própria após validação e adoção formal da EST-V3, com transferência formal dos critérios do 19; sem sucessão ou homologação agora. V2 continua reprovada. EST-V3 em preparação para testes, não pronta para uso. V3 terá realinhamento profundo, Árvore da Vida como eixo, progressão sem quota fixa de fases no planejamento futuro, validação dos agentes e desenvolvimento incremental; execução não liberada. Consultar [fila](../esteira/FILA.md) e [estado](../esteira/estado/atual.json).
