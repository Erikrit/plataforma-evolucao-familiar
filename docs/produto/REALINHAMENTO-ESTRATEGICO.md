# Realinhamento Estratégico da Plataforma de Evolução Familiar

**Estado:** CONCEPÇÃO — fundação estratégica aprovada (RE-01 A, RE-02 A, RE-03 A, sem observações adicionais, 29/12/2026). B0 decidido; B1–B7 documentados em concepção, B8 com escolha e pacote preparados (ver §9); evidências operacionais e especificações finais pendentes. Iniciativa de planejamento independente de versão, autorizada pelo Presidente em 29/12/2026. Base consultada: develop `fe4b547a1c47f0d96500551de67b883057f49410`. Não é demanda ativa, não é QP6, não é plano de implantação nem alteração de contratos funcionais.
**Mandato:** organizar ideias, conceitos, documentação e atividades sem restringir a concepção à V3; preservar a nova esteira em construção paralela. Quando estiver pronta e autorizada, preparar teste supervisionado com a nova visão. A autorização de planejar não cancela aceites, reprovações, critérios de qualidade nem autoriza mudança de fila, código, dados, branch experimental, merge/deploy ou utilização real.

Fontes: [Documento Mestre (baseline V1)](DOCUMENTO-MESTRE.md), [Governança](GOVERNANCA.md), [Status](STATUS-E-ESCOPO.md), [Dossiê da Árvore da Vida](v3/DOSSIE.md), [PV3-01..07](v3/PLANO-ESTRATEGICO.md), [realinhamento inicial V3](v3/REALINHAMENTO.md), [Conselho](../agents/conselho-produto.md), [arquitetura](../arquitetura/ARQUITETURA.md). As fontes existentes continuam donas das regras vigentes; este documento é a fonte canônica das decisões estratégicas RE e da concepção em revisão. Após decisões L3, atualizar as fontes donas afetadas e cadernos por ID, mantendo histórico no Git. Não copiar regras para tickets.

## 1. Visão e propósito

> Educar uma criança é prepará-la progressivamente para conduzir a própria vida, pensar por si mesma, estabelecer relações saudáveis e continuar aprendendo quando já não estivermos ao seu lado.
>
> Se alimentar o sistema for trabalhoso, ele será abandonado.

**Missão aprovada (RE-01):** ajudar as famílias a cuidar, orientar e acompanhar o desenvolvimento e o bem-estar de cada pessoa ao longo da vida, com respeito à autonomia, à individualidade e ao tempo familiar.

**Visão aprovada (RE-01):** tornar o acompanhamento familiar uma ajuda concreta para a vida cotidiana, a formação humana e a continuidade dos cuidados, sem tornar a família dependente de telas, registros ou cobrança. A plataforma gratuita apoia a vida real; não é um fim em si mesma.

**Público e limites aprovados (RE-01):** pessoas em diferentes etapas da vida, com ou sem conta, e quem as acompanha com autorização contextual. Crianças e adolescentes são o núcleo da metodologia de formação progressiva até a autonomia adulta; Cuidados e acompanhamento apoiam todas as idades. Formação de adultos, novos públicos e novas metodologias podem ser estudados, sem extensão automática do currículo infantil ou promessa de cobertura universal. Respeitar a autonomia de adultos e crianças conforme contexto; não presumir parentesco, dependência ou permissão. Não substituir educação formal, profissionais de saúde, convivência familiar ou autonomia pessoal. Não ser prontuário clínico, ferramenta genérica de produtividade, sistema de vigilância, diagnóstico, prescrição, ranqueamento ou plataforma de retenção por telas.

## 2. Quatro direcionamentos (RE-01)

São campos de valor, não quatro módulos independentes, quatro fases obrigatórias ou os seis pilares pedagógicos da Árvore da Vida. Os dois primeiros geram valor diretamente; os dois últimos conectam esse valor à experiência familiar. A taxonomia definitiva e o menu serão definidos após jornadas e contratos.

| Direcionamento | Pergunta que precisa responder | Capacidades candidatas / limites |
|---|---|---|
| D1 — Desenvolvimento e formação para a vida | O que estimular para a pessoa aprender, conviver e conduzir a própria vida? | Trilhas, competências, atividades reais, jogos e práticas de autonomia. Árvore da Vida como modelo de formação, sem obrigação de árvore gráfica. Evitar currículo universal rígido, diagnóstico ou equivalência entre jogo concluído e competência. |
| D2 — Saúde e bem-estar | Como apoiar cuidados cotidianos, hábitos e continuidade do acompanhamento? | Cuidados já existentes; estudar crescimento/medidas pessoais, alimentação, descanso, movimento, autocuidado e hábitos quando houver necessidade real. Registro mínimo, limites de uso, segurança e revisão profissional. Sem prescrever, interpretar clinicamente ou criar módulo por hipótese. |
| D3 — Apoio e orientação familiar (transversal) | O que fazer, por quê, como e quando, sem sobrecarregar quem acompanha? | Orientação no contexto da ação: como estimular, alternativas, organização de cuidados, próximos passos, lembretes opcionais. Não criar agenda genérica, questionário constante, obrigação ou duplicação de registro. |
| D4 — Acompanhamento da evolução (transversal) | O que aconteceu e o que mudou no contexto daquela pessoa? | História longitudinal, evidências de competência, fatos de cuidados, sínteses autorizadas, continuidade. Não classificar a pessoa por nota única, derivar diagnóstico ou expor dados entre áreas sem permissão. |

**Relação com a arquitetura atual (hipótese a validar, não decisão de implementação):** Fundação mantém pessoa, família, vínculos e autorização; Desenvolvimento é dono da formação e sua evidência; Cuidados é dono dos registros próprios; Evolução reúne projeções autorizadas de fatos das áreas de origem. Orientação, Rotina e Início são experiências contextuais que não precisam virar módulos autônomos ou gravar cópias de fatos. Preservar o monólito modular e a navegação por pessoa enquanto forem adequados; alternativas com benefício demonstrado podem ser propostas. Definir fronteira e autorização por operação antes de qualquer novo dado.

## 3. Princípios e evidência (RE-02)

Os princípios já aprovados no Documento Mestre e Dossiê continuam obrigatórios. RE-02 aprova sua aplicação para todo o produto e amplia explicitamente o critério de utilidade. Nenhuma mudança de princípio se torna vigente sem decisão L3.

| Princípio | Verificação prática |
|---|---|
| Formação e autonomia para a vida | Experiência gera utilidade fora da plataforma; reconhecer pedir ajuda e usar apoios como autonomia, sem ideal único de independência. |
| Esforço mínimo | Jornada demonstra registro essencial, reutilização de dados, alternativa de não responder/adiar; explicar por que cada campo existe. |
| Individualidade e inclusão | Considerar idade, maturidade, interesses, necessidade de apoio, acessibilidade, preferências e privacidade; oferecer alternativas adequadas. |
| Utilidade real e simplicidade | Problema e benefício demonstráveis; comparar com reaproveitar, reduzir ou não implementar. Não criar módulo, atividade ou agente para preencher catálogo. |
| Mundo real primeiro | Práticas fora das telas, descanso, brincadeira, convivência e participação voluntária; sem retenção por gamificação. |
| Fundamentação e qualidade | Indicar fonte, hipótese, limitação e prova verificável; especialista humano qualificado quando aplicável. Validação técnica não equivale a benefício humano. |
| Acolhimento | Organizar e lembrar sem cobrar, competição ou culpa; notificação com opção de pausar/recusar. |
| Segurança, privacidade e dignidade | Minimização e autorização por pessoa/operação, dados fictícios até autorização e condições de uso real; segurança não é trocável por conveniência ou custo. |
| Gratuidade e sustentabilidade | Não criar custo financeiro sem decisão do Presidente; priorizar custo de manutenção e tokens sem degradar evidências ou proteção. |

## 4. Organização do conhecimento: conceitos a preservar e aprofundar

Os seis pilares e 24 áreas do Dossiê §4 são referência de formação (não dimensões globais de saúde). Seu aprofundamento fica no bloco B2; reavalie se há lacuna de formação, não crie eixo, pilar, área ou perfil concorrente pela mesma necessidade. Os perfis Funcional/Proficiente/Estratégico/Inovador são referências de aprofundamento por área, com nomes e critérios a consolidar: não equivalem às quatro direções de produto, idade, dificuldade de jogo, perfil de acesso ou uma hierarquia de pessoas. Perfil funcional inclui apoios. A idade orienta oferta/segurança; competências descrevem capacidade observável em contexto; dificuldade é propriedade da atividade/mecânica. Dependências precisam de justificativa, não cadeias universais. Consultar [realinhamento V3](v3/REALINHAMENTO.md) e [perfil mínimo de jogos](../modulos/03-desenvolvimento-laurinha/PERFIL-MINIMO.md) para regras aprovadas e hipóteses.

A unificação de conteúdo deve evitar duplicação: habilidade identificável, relações com uma ou mais trilhas, atividades reais e digitais com objetivo explícito, apoio, alternativas e revisão. Feito é participação; evidência é observação contextual; estrela é indicador do jogo, não domínio humano. O jogo é recurso opcional de prática, não pré-requisito universal. Curva de desafio demonstrada pela mecânica, sem quota futura (PV3-05); não alterar catálogo V2, idades, fases ou economia sem critérios aprovados e execução autorizada. Primeira fatia 5–7 (SEQ-01, leitura/vida prática) permanece candidato forte já aprovado no roteiro V3, não restrição do planejamento amplo. Evitar questionário para consulta livre; personalização de aprofundamento segue TH-Q com reaproveitamento de respostas. Exemplos históricos do Dossiê que sugerem jogo a menores que a régua atual devem ser revistos no bloco B2/B5; a referência digital é opcional e deve respeitar adequação editorial, não filtro automático da Biblioteca.

## 5. Carteira de ideias e tratamento do legado

Na concepção, nenhuma atividade antiga é intocável por ter sido documentada ou implementada. Usar decisão com causa e destino: **manter** (valor e evidência), **adaptar** (reutilizar com mudança), **reconstruir** (incompatibilidade comprovada), **remover** (redundância ou falta de valor), **adiar** (benefício não comprovado ou dependência). Aceites e evidências históricas não se apagam, não se mudam estados nem se eliminam critérios por renomeação. Mudança executável exige QP/QG, autorização e migração/reversão proporcionais. Em ambiente fictício restrito, PIL-P03-11 continua; não inventar backfill de dados sem valor nem autorizar reset.

| Insumo | Encaminhamento de planejamento (não ticket) |
|---|---|
| Layout e funções aprovadas da V1/V2 | Inventariar valor, regressões e reaproveitamento; não reconstruir por estética. |
| Árvore da Vida, lista simples, SEQ-01 | Usar como insumo do modelo estratégico; validar finalidade, domínio e primeiro recorte. Mapa gráfico não é requisito. |
| Catálogos e jogos ativos/planejados | Curadoria por competência, diversidade, desafio efetivo, acessibilidade, originalidade e utilidade. Provar conceito antes de expansão. Não reativar legado por volume. |
| Medidas pessoais/altura/peso, alimentação e bem-estar | Hipóteses de estudo em B3, incluindo se basta ampliar Cuidados ou se existe justificativa para módulo novo. Não tornar obrigatórios. Saúde e Privacidade avaliam finalidade, minimização, autorização e revisão humana; nenhuma coleta real, recomendação clínica ou prescrição aprovada aqui. |
| Pendências V2 e PILOTO-01 | Manter inventário de critérios, fontes, evidências, bases, dependências e dono provisório 19; propor destinos sem transferir ou encerrar agora (PV3-01/02). |
| EST-V3 | Projeto paralelo protegido; nenhuma alteração em código, agentes/skills executores, config, testes, regras, estados, branch experimental ou adoção. A nova visão será insumo do futuro teste, não ordem de modificar o experimento. |

## 6. Plano de trabalho independente de versões (RE-03)

Organização de concepção, não fila executável. Permitir trabalho independente em paralelo onde as decisões não se bloqueiam; não fazer todos os especialistas relerem todos os arquivos. Cada bloco entrega artefato curto com fontes donas, decisões/hipóteses, requisitos verificáveis, riscos e questões L3. A gestão consolida e resolve L1/L2. Guardião e Auditor confrontam objetivo e evidência; auditor independente não é autor; QA confirma critérios testáveis. Aplicar GOV-01..05, GOV-AG e QP vigentes, sem aprovar portões por mera redação.

| Bloco | Resultado verificável | Donos / consultas por gatilho |
|---|---|---|
| B0 Fundação estratégica | Missão, público, princípios, quatro direcionamentos e limites; decisões RE registradas. | Gestão, Guardião, Auditor; consulta de áreas afetadas. |
| B1 Governança aplicada | Matriz de responsabilidades, contexto mínimo e casos observáveis de autonomia, divergência, custo e independência; revisar 15 cadernos, sem editar nova esteira. | Gestão, Guardião, Auditor, QA, Operação; segurança conforme risco. |
| B2 Formação humana | Dossiê revisado: competências, 6 pilares/24 áreas, idades, perfis, apoios, observações e mapa de conteúdo; casos de competência em contextos distintos. | Pedagogia, Desenvolvimento Infantil, Pesquisa; Jogos/Inclusão/Experiência sob gatilho. |
| B3 Saúde e bem-estar | Necessidades criança/adulto/idoso, funções existentes e ideias (medidas, alimentação etc.); hipótese de valor, limites e revisão profissional. | Saúde/Cuidados, Experiência Familiar, Pesquisa, Segurança/Privacidade; revisão humana aplicável. |
| B4 Organização funcional | Matriz direcionamento → necessidade → jornada → capacidade → dono → fonte/permissão → evidência; proposta de fronteiras, registro único e responsabilidade. | Arquitetura, UX, Gestão, Experiência; Segurança. |
| B5 Conteúdo e jogos | Inventário e destino por atividade/jogo; critérios de ficha, adequação, desafio e protótipo curto; sem geração massiva nem implementação. | Jogos, Pedagogia; Desenvolvimento/UX/Inclusão, Auditor/QA conforme portão. |
| B6 Arquitetura e experiência | Contratos candidatos, dependências e migração proporcional; protótipos isolados e teste representativo do problema/benefício. | Arquitetura, UX/Experiência, QA, Segurança, Auditor conforme portão. |
| B7 Carteira priorizada | Matriz de manter/adaptar/reconstruir/remover/adiar; critérios herdados (V2/19/Piloto), fatias de valor, dependências e riscos; proposta de ordem de entregas sem travar em nomes de versão. | Gestão, Arquitetura, donos, Auditor. |
| B8 Preparação do piloto da nova esteira | Pacote de teste representativo e pequeno, aprovação de critérios e escopo; escolha material submetida ao Presidente; execução somente em ambiente/autorização definidos e sem efeito na demanda produtiva. | Gestão, QA, Auditor, Operação, Segurança e dono funcional. |

B0 precede ratificação da visão; B1, B2 e B3 podem pesquisar independentemente; B4/B5 consolidam o necessário; B6 testa hipóteses, B7 prioriza, B8 prepara handoff. Não abrir um ticket por linha nem especificar toda a vida de uma vez. O plano existente V3-F0..F8 permanece referência histórica/condicional para aquela entrega; a iniciativa ampla de concepção pode reorganizar o roteiro antes da implementação, sem mudar prioridades formais, fechar V2 ou ativar Piloto.

### Condições de B8 e proteção da execução

- Escolher fatia de valor representativa **após** B7 (ex.: formação com competência compartilhada, orientação e evolução; cuidar/saúde somente dados fictícios e riscos controlados). Seleção do caso registrada na fonte dona B8 (§9).
- Caso de sucesso, falha, decisão L1/L2 e L3, pausa/retomada, comunicação, anti-loop, verificação independente, gates, isolamento, nenhum efeito duplicado e registro de custo/tempo/chamadas/tokens. Métricas e orçamento concretos devem vir dos contratos vigentes da esteira, não ser alterados aqui. Auditoria independente da solução, não somente conformidade à especificação.
- EST-V3 em desenvolvimento paralelo: qualquer teste nesta nova direção depende das condições e autorização pertinentes; não confundir piloto supervisionado isolado, validação/adoção formal e execução de demanda real. Não ordenar que a equipe da esteira substitua seu roteiro em andamento.
- PV3-02 continua condicionada: validação/adoção formal EST-V3 antes da sucessão/fechamento V2, transferência integral de critérios e QG-2/QG-3/aceite presidencial; piloto 01 adiado, 19 dono provisório. A iniciativa atual pode conceber antes dessa adoção; execução não. Mudança da sequência operacional só por L3 específico com reconciliação. Preservar estados, base, evidências e fila; nenhum PASS, merge, deploy, reset ou acesso real.

## 7. Parecer do Conselho nesta rodada

Consulta a três agentes independentes da autoria: Auditoria/Guardião (favorável à visão duradoura e relação com pilares, ressalva: prioridade e condições de execução), Arquitetura/Fluxo/Experiência (favorável a dois domínios de valor e capacidades transversais, com fronteiras e plano), Jogos/articulação pedagógica (contribuição específica sobre distinção dos perfis de aprofundamento, idade/competência/dificuldade, práticas e esforço familiar). A análise de Jogos foi usada apenas no seu escopo interno de formação, não como definição das quatro direções de produto. Síntese da Gestão: favorável como proposta, sujeita a decisão presidencial. Não constitui QP4 final sobre a redação publicada, validação operacional de agentes, auditoria de segurança, prova pedagógica ou revisão humana profissional. Não alterar GOV-AG, autoridades ou composição permanente sem conflito material.

A visão aprovada deve orientar a construção (não só revisão da especificação) e permitir questionamentos com evidências. Manter agentes por gatilho, contexto por caderno e ID, parecer consolidado e independência da auditoria; GOV-05 limita ciclos pela causa raiz. Conflito L1/L2 resolvido pelo dono, Presidência somente conforme L3. Não criar cargo de Diretor agente que concorra com o Presidente (GOV-AG-05).

## 8. Decisões do Presidente

Já autorizado: iniciar concepção sem restrição ao escopo da V3, reorganizar ideias/atividades, preservar nova esteira e preparar futuro teste. Não voltar a pedir autorização para essa própria concepção.
**Decisão presidencial registrada: 29/12/2026 — RE-01 A; RE-02 A; RE-03 A. Sem observações adicionais.** A coluna A abaixo é a escolha aprovada. As alternativas B ficam apenas como referência histórica. Nenhum aceite de funcionalidade, coleta real ou execução é inferido.

| ID | A — recomendada | B — alternativa |
|---|---|---|
| RE-01 Missão, público e direcionamentos | Ratificar §§1–2: dois eixos de valor e dois transversais, formação para autonomia, saúde e bem-estar em todas as idades; estudar expansão de formação adulta sem assumir escopo | Manter apenas Desenvolvimento e Cuidados como direções estratégicas; orientação/evolução somente capacidades de apoio, não direções expressas |
| RE-02 Princípios | Ratificar §3 como critérios permanentes de toda a plataforma, preservando os existentes | Manter exatamente os princípios já aprovados e usar a tabela como critérios candidatos de avaliação |
| RE-03 Organização e prioridade | Planejar por necessidades e blocos B0–B8, reavaliar prioridades e primeiro piloto após B7; sem bloquear a concepção por versão. Manter condições de execução anteriores até decisão específica | Ampliar a concepção, mas fixar desde já a fatia SEQ-01 (5–7 leitura/vida prática) como primeira proposta para implementação pós-fechamento V2 |

Não pedir agora aprovação de módulo de alimentação, frequência de medidas, novo catálogo, mudanças na régua ou alteração de esteira. Tais decisões dependem de necessidade, estudos e escopo concretos. RE registradas; B1/B2/B3 iniciados de forma proporcional (ver §9), fontes e cadernos referenciados. Nenhum ticket ativo é criado por aceitar RE-01..03.

## 9. Avanço do planejamento — 29/12/2026

| Bloco | Situação e fonte dona | Próxima ação |
|---|---|---|
| B0 | Fundação estratégica decidida pelo Presidente (§8). | Aplicar RE-01..03. |
| B1 | [Governança aplicada](realinhamento/B1-GOVERNANCA.md) — matrizes e seis casos preparados. | Evidência de atuação real/operacional; não declarar PASS por configuração. |
| B2 | [Formação humana](realinhamento/B2-FORMACAO-HUMANA.md) — organização e matriz editorial candidatas. | Detalhar e revisar objetivos/experiências por contexto, curadoria B5; revisão humana aplicável. |
| B3 | [Saúde e bem-estar](realinhamento/B3-SAUDE-BEM-ESTAR.md) — hipóteses por pessoa, limites, fontes e requisitos de investigação. | Saúde/Pesquisa/Segurança nos gatilhos; validar necessidade e fronteiras em B4/B7. |
| B4 | [Organização funcional](realinhamento/B4-ORGANIZACAO-FUNCIONAL.md): matriz de jornadas/domínios, reconciliação documental 1A. | Validar fronteiras, permissões e protótipos em B6. |
| B5 | [Curadoria de atividades e jogos](realinhamento/B5-CURADORIA-ATIVIDADES-JOGOS.md): inventário de 60 atividades reais ativas, 16 jogos ativos, destinos candidatos e legado. | Validar conceitos/adequação e priorizar fatias em B7; sem executar 14w. |
| B6 | [Arquitetura e experiência](realinhamento/B6-ARQUITETURA-EXPERIENCIA.md): contratos, jornadas e critérios candidatos. | Prototipar e verificar antes de execução; revisão de segurança e permissões quando aplicável. |
| B7 | [Carteira e priorização](realinhamento/B7-CARTEIRA-PRIORIZACAO.md): sequência candidata, reconciliação de obrigações V2/Piloto 01. | Formalizar transferência e revisão candidata somente depois das condições PV3-02. |
| B8 | [Piloto candidato](realinhamento/B8-PILOTO-CANDIDATO.md): RE-04 A aprovada, pacote de concepção preparado. | Prontidão e autorização específica do ensaio, artefato e validação independente; adoção formal separada. |

Pareceres nesta rodada: Auditoria (B1), Jogos/articulação pedagógica (B2), Arquitetura/Fluxo/Experiência (B3). A síntese respeita escopos; não é revisão clínica nem QP4 independente da versão final. Sem impasse L3 imediato: as escolhas específicas de dados novos, módulo/metodologia ou execução terão proposta concreta em B4/B7/B8. Não reabrir RE. Propostas V3-AL são insumos, não aprovações funcionais. Nenhum novo ticket, PASS, estado, merge/deploy ou adoção.
 
**Avanço B4/B5:** pareceres de Arquitetura/Fluxo, Jogos e curadoria de reais, inventário estático e referências por revisão. Sem QP4 final ou testes de execução. Nenhum novo impasse L3: dados sensíveis novos, alteração de permissão, metodologia e execução aguardam proposta concreta. Avanço B6–B8 registrado abaixo; não alterar condições PV3-01/02 nem a nova esteira.

**Avanço B6–B8:** contribuições de Arquitetura/Fluxo, Reconciliação e Auditoria. O teste focal de jogo oferece menor custo de validação técnica; a fatia SEQ-01 oferece maior representatividade da nova visão. A gestão recomenda SEQ-01 como primeiro teste de produto, sem impedir testes técnicos independentes já previstos na EST-V3. A escolha estratégica RE-04 e o pacote constam exclusivamente em B8; aceite do caso não libera execução. Pareceres focais pós-RE-04 de Arquitetura/Fluxo e Auditoria incorporados ao pacote; sem novo impasse L3 para a concepção. Contratos e jornadas textuais não equivalem a protótipo executável; não houve QP4 final, teste integrado, adoção, transferência de critérios, ativação de tickets ou alteração da aplicação/esteira.
