# Estado atual e escopo — Plataforma de Evolução Familiar

**Atualização:** 2026-12-04  
**Base da revisão documental:** `develop` em `246d3f0` e `master` em `c798f73` (PR #8); a `develop` está 7 commits à frente. A versão instalada na VPS requer verificação própria.  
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

**V2 — Experiência (V2-EXPERIENCIA), aprovada em 2026-12-04.** O responsável aprovou o protótipo do canvas *PEF V2 — Proposta visual*, pedindo som **só nas comemorações**. Escopo: singular e plural, identidade Família Viva (cor por pessoa e por área, Baloo 2 e Atkinson Hyperlegible, movimento só em resposta ou comemoração), erros de validação em pop-up em Cuidados (o erro do medicamento foi de uso; o problema real era a mensagem fora da vista e pouco clara) e comemorações nos jogos. Regras no [Guia de Experiência v2.5](../ux-ui/GUIA-DE-EXPERIENCIA.md), no [Módulo 02 §12](../modulos/02-cuidados-vovo/ESPECIFICACAO.md) e no [Módulo 03 §16](../modulos/03-desenvolvimento-laurinha/ESPECIFICACAO.md). Tickets em [`v2-experiencia`](../esteira/tickets/v2-experiencia/spec.md): 01 a 04 e 11 a 15 concluídos; 05 (diagnóstico de usabilidade de Cuidados) e 06 (lista de exames) aguardam alinhamento. **Em 2026-12-05 o responsável decidiu que a homologação da V2 (ticket 07) só acontece depois do desenvolvimento dos jogos 2D animados (V2-JOGOS-2D 01 a 06).** Ordem de execução definida pelo responsável: V2-EXPERIENCIA 05 → 06 → 08 → V2-JOGOS-2D 01 a 06 → V2-EXPERIENCIA 07. A V2 está liberada desde 2026-12-04; o ticket 07 inclui o fechamento da M1-CORRECOES-2911. Em 2026-12-04 o responsável aprovou replicar a identidade Família Viva em todas as telas (tickets 12 a 15). Em 2026-12-05, o escopo do ticket 06 foi definido: melhorar a forma de encontrar e baixar os arquivos de exames, que a pessoa abre no aplicativo do aparelho; a aplicação não exibe o arquivo.

**V2 — Cinco jogos 2D (V2-JOGOS-2D).** Cinco protótipos aprovados no Laboratório e especificados para a Plataforma: Trilha das Estrelas, Jardim dos Cristais, Cobrinha · Nó de Saída, Orquestra do Bosque e Feira do Quintal. Os tickets 02/04 da V2-EXPERIENCIA já estão concluídos. Desde 2026-12-05, por decisão do responsável, o desenvolvimento vem **antes** da homologação da V2, que inclui o fechamento do Marco 1. [Regras e homologação](../modulos/03-desenvolvimento-laurinha/JOGOS-2D-V2.md) · [Tickets](../esteira/tickets/v2-jogos-2d/spec.md). Em 2026-12-05, o perfil 2D Animado passou a abranger os jogos existentes ([ticket 01a](../esteira/tickets/v2-jogos-2d/01a-perfil-jogos-existentes.md)). O Barquinho no Rio segue desativado até novo aceite próprio. Implementação e aceite integrado pendentes. **V2-PALCO (2026-12-05), aprovada:** partida em tela cheia e autônoma, animação ociosa viva, palco comum, arte híbrida e orçamentos de desempenho (ADR-020); o objetivo é jogos bons o bastante para a criança não precisar de outro lugar para jogar. Tickets planejados na [spec](../esteira/tickets/v2-palco-jogos/spec.md); o ticket 01a de V2-JOGOS-2D foi absorvido por ela, e a ativação do lote espera o portão do V2-PALCO 04. Nada implementado ainda.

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
