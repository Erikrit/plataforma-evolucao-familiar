# Estado atual e escopo — Plataforma de Evolução Familiar

**Atualização:** 2026-11-29  
**Base da revisão documental:** `develop` em `a3b44b1` e `master` em `c798f73` (PR #8). A versão instalada na VPS requer verificação própria.  
**Fonte do estado de uso:** declaração do responsável pelo produto em 2026-11-24. **A URL HTTPS e a versão exata em execução na VPS não foram verificadas nesta revisão documental.**

## 1. Situação vigente — leitura prioritária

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
| 03 — Desenvolvimento | Biblioteca de atividades presenciais, participações, estrelas/recompensas, catálogo curado de 24 modelos, **8 jogos digitais e 40 fases** | [Módulo 03](../modulos/03-desenvolvimento-laurinha/ESPECIFICACAO.md) v1.7 |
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

**Preparação para o lançamento (LAN-PREPARACAO) aprovada pelo Produto em 2026-11-27:** apresentação no primeiro acesso por perfil (FUN-10), envio de sugestões para a plataforma anônimas por padrão (FUN-11), página de operação só de leitura, sem dados das famílias (ADR-019), e revisão de segurança. Regras no [Módulo 01 §17](../modulos/01-fundacao-familiar/ESPECIFICACAO.md); tickets em [`preparacao-lancamento`](../esteira/tickets/preparacao-lancamento/spec.md). **Em 2026-11-28 o responsável antecipou os tickets 01 (apresentação) e 02 (enviar sugestão) para antes do fechamento documental do Marco 1**, com a homologação humana do Marco 1 já feita. O checkpoint registra entrega de 01–03 e aceite da leitura de sugestões pelo operador. A apresentação foi reprovada posteriormente. A `master` registra a correção de boas-vindas e ajuda por área e o roteiro de revalidação do [ticket 05](https://github.com/Erikrit/plataforma-evolucao-familiar/blob/c798f7389e33d533fc683247722b42b543b05099/docs/esteira/tickets/preparacao-lancamento/05-homologacao.md). Na `develop`, o commit `a3b44b1` reverteu a especificação dessa correção. Em 29/11 o Produto decidiu manter a experiência atual de boas-vindas e ajuda por área, inclusive o menu. Nesta bateria, alterar somente o rótulo indicado abaixo. LAN-04 (revisão de segurança) e LAN-05 (QG-3 e aceite humano integral) continuam sem fechamento comprovado.

### Nova bateria de homologação — 29/11/2026

Decisões de Produto aprovadas em 29/11/2026 (1A, 2A, 3A, 4A com proteção exclusiva do criador, 5A). Implementação e reteste em aberto. Usar dados fictícios.

| Entrega | Especificação e critérios de homologação |
|---|---|
| 1 — Acesso inicial | Todo administrador da família tem acesso de responsável às áreas habilitadas de todas as pessoas dessa família, atuais e futuras, desde o primeiro acesso e sem autoconcessão. Vale também para administradores já cadastrados. Verificar uma ação real em cada área, adicionar uma pessoa depois do cadastro e repetir. Conferir as permissões de um integrante comum e o isolamento entre duas famílias. |
| 1 — Texto | Trocar “Estado” por “Status” na mensagem de boas-vindas identificada. Conferir a mensagem na interface. Preservar a experiência atual de entrada, ajuda por área e menu. |
| 2 — Renovação em Atividades Reais | Guardar por pessoa o conjunto já exibido no ciclo, compartilhado entre visitas, aparelhos e filtros, inclusive “Todas”. Em cada renovação, selecionar inéditas elegíveis na categoria escolhida, primeiro da faixa da pessoa e depois das demais, da mais próxima à mais distante. Respeitar restrições explícitas de segurança e excluir atividades ativas. Exibir o último lote mesmo incompleto, sem preenchê-lo com repetições. Só admitir repetição na renovação posterior ao esgotamento das opções elegíveis para a seleção. O esgotamento de uma categoria preserva o histórico das outras. Testar com duas pessoas, duas categorias, troca de aparelho, retomada, filtro “Todas” e catálogo sem opções elegíveis. |
| 3 — Remoção | O administrador pode remover da própria família qualquer pessoa com ou sem conta, inclusive outro administrador. Proteger exclusivamente o administrador que criou aquela família, na interface e na API. Confirmar a ação pelo nome. Remover a vinculação ativa e seus acessos, inclusive na próxima operação de uma sessão já aberta. Preservar o histórico associado, a conta e os vínculos em outras famílias. Revogar uma permissão isolada preserva a pessoa e os demais acessos. Testar criador, administrador adicional e pessoas com e sem conta, incluindo família já cadastrada. |
| 4 — Fechamento do Marco 1 | Após as três entregas, identificar a versão instalada na VPS de testes, executar QG-3 integral e registrar os resultados do roteiro e o aceite humano das quatro correções naquela versão. Incorporar o aceite já registrado do catálogo ao fechamento do ticket 12 e reconciliar REGISTRO e M03 §15. LAN-04, LAN-05 e condições de uso real seguem na frente de preparação para lançamento. |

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
