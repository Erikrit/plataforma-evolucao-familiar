# PILOTO-01 — Evolução da experiência e qualidade dos jogos

> **Suspenso (01/01/2027, L3):** a demanda ativa é a [V2-FECHAMENTO](../v2-fechamento/spec.md). Retomada só depois da V3.

> **Atualização L3 (28/12/2026):** [PV3-01 a PV3-07](../../../produto/v3/PLANO-ESTRATEGICO.md) — PILOTO-01 adiado integralmente para depois da V3 do produto. Concluídos, pendências, aceites, base e evidências preservados. PV3-02 aprovada condicionalmente: demanda própria de fechamento V2 após validação e adoção formal da EST-V3; 19 conserva provisoriamente os critérios até transferência formal, sem liberação de execução. Única demanda formal até sucessão aprovada; não executar nem abrir nova demanda. EST-V3 em preparação para testes, não pronta. As ordens anteriores abaixo são histórico/plano suspenso, não autorização de retomada.

**Decisão de Produto:** 13/12/2026 — P01 A, P02 A, P03 correções e fortalecimento da régua, P04 A. Na homologação em teste, o Produto **reprovou a V2 e autorizou a transferência do fechamento pendente para o Piloto 01**. Planejamento aprovado; **execução READY, ticket 01 liberado**. V2-EXPERIENCIA 07 TRANSFERIDO, não concluído por aceite; não exige PASS/aceite da versão reprovada para corrigir problemas. Base imutável do Piloto 01: `7994106a2f766290490eadce4a229ce6e1003305`; código anterior permanece em histórico. Não executar reset/deploy automático, nem atribuir PASS técnico anterior ao novo ciclo.

## Transferência e consolidação documental

A redação aprovada foi incorporada em M01 §19, M03 §18, STATUS e PLANO-UNIFICADO-V2 após a decisão de transferir a homologação. O patch de consolidação original foi removido desta árvore (preservado no commit `7994106`); **não reaplicá-lo**. A V2 reprovada na versão de testes `56fbc7d` não foi homologada; o QG-2 PASS 18/18 de 09/12 mantém validade histórica exclusivamente na base/HEAD/fingerprint registrados, sem ser reutilizado como aprovação do PILOTO-01. O ticket 19 incorpora o QG-3, o aceite final e as pendências dos tickets V2-EXPERIENCIA 06/08/14/15/16, M1-CORRECOES 04 e DEV-CAT-M1-CONTEUDO 12. Preservar aceites já registrados e validar a regressão afetada; nenhuma homologação duplicada do ciclo reprovado. As condições de segurança para uso real e autorizações permanecem independentes e obrigatórias. Conferir branch, HEAD, estado ativo e base antes de executar; não resetar banco nem implantar sem decisão e ambiente apropriados.

## Problema

A apresentação atual comunica pouco o propósito e ações da plataforma; o visual tem oportunidade de aprimoramento; usuários de teste perceberam dificuldade repetida em Histórias, Ligue os Pontos, Trilha, Cobrinha e Feira, instruções permanentes e controles ruins. O acervo possui seis protótipos aprovados aguardando integração. O piloto valida a atuação coordenada do Conselho, especialmente a redução de aprovações operacionais e o uso da régua para prevenir reincidência.

## Requisitos e decisões canônicas

| Frente | Fonte | Estado de Produto |
|---|---|---|
| P01 — boas-vindas públicas + apresentação por perfil | [M01 §19](../../../modulos/01-fundacao-familiar/ESPECIFICACAO.md), PIL-P01-01..06 | Aprovado; preservar regras de perfil/autorizações e 4/3/2 telas, Pular/Como funciona |
| P02 — modernização visual | [frente pós-V2](../pos-v2/modernizacao-visual.md), PIL-P02-01..04; Guia de Experiência vigente | Direção aprovada; protótipo e aceite visual ainda pendentes, não atualizar biblioteca só por novidade |
| P03 — progressão, controles e instruções | [M03](../../../modulos/03-desenvolvimento-laurinha/ESPECIFICACAO.md), PIL-P03-01..08; E5/DIF/EST/REJ | Correções aprovadas; régua verificável por nível/fase/variante, manter IDs, progresso, acessibilidade, história |
| P04 — seis novos jogos | [Curadoria 03](../v2-curadoria/03-selecao-e-integracao.md), PIL-P04-01..05 | Seis conceitos aprovados; Canais revisão + novo aceite; jogabilidade individual pré-liberação |

## Parecer consolidado e costuras

Análise multidisciplinar do Conselho (UX/experiência familiar/pedagogia, jogos, arquitetura; revisão de auditor independente na conversa). QP0–QP2 examinados nas fontes de produto e código; QP3 proposta exploratória de boas-vindas e minitutorial por perfil apresentada, protótipo final P02 e revisão de Canais pendentes; QP4 favorável **ao encaminhamento com condições**, sem alegar validação técnica/visual; QP5 escopo aprovado; QP6 este plano. Não há homologação em aparelho nem execução de testes da aplicação nesta análise. A orquestração dos agentes personalizados no Codex permanece não comprovada; subagentes independentes da conversa foram utilizados.

Achados estáticos rastreáveis na base examinada: `apps/api/prisma/niveis-catalogo.mjs` 1–42 satura deslocamentos na fase 15; cinco jogos investigados terminam com configurações iguais nos quatro níveis. `apps/api/scripts/check-niveis-catalogo.mjs` verifica presença/execução, não progressão; `lib-regua-jogos.mjs` mede configuração raiz. A Cobrinha bloqueia interação enquanto uma saída anima; instruções fixas e controles direcionais divergentes exigem revisão de todos os ativos. Confirmar novamente no HEAD quando executar; não presumir que falha de todos os títulos foi demonstrada. A copy de Administrador contradiz decisão 1A de 29/11, sem necessidade de mudar autorização. Fontes educativas: UNICEF (referência em M01), sem promessa de eficácia específica.

- P03: catálogo/carga oficial × régua de conteúdo por nível, testes de motor/solucionabilidade e e2e de partida/mapa; primeiro registrar baseline e implantar fiscalização incremental, depois corrigir por jogo; não exigir todos os jogos saneados no primeiro ticket. No fechamento, verificar catálogo ativo integral: PASS estrito e evidências de desafio real em todos os ativos conforme PIL-P03-09..11, corrigir os achados comprovados sem falso PASS geral. Evitar reexecutar checagens se evidência válida e causa raiz ainda não foi corrigida.
- P01: rotas públicas, apresentação autenticada, teste de perfil, storage de visualização existente e acessibilidade; não mexer em permissão/endpoint por apresentação.
- P02: protótipo isolado → aceite humano → tokens/componentes → aplicação por módulos com regressão responsiva, acessibilidade e desempenho mensurado. Mantine atual é ponto de partida; POC de nova lib só se ganho demonstrado e demanda própria quando material. Não confundir referência exploratória com visual aceito.
- P04: cada título tem referência própria, matriz e testes de resolubilidade, jogabilidade, carga repetível e progresso segregado; aplicar a diretriz de cenário temático e ampliação proporcional de baixo impacto em J2D-VIS-01 (18/12/2026), conforme os tickets 13–18; aprovados como conceito não são automaticamente jogos integrados homologados.

## Ordem de execução

**Transição EST-V3 (16/12/2026, EST-F0-D01/D02 A):** controlador anterior suspenso; reservas 03/04/05 liberadas; PILOTO-01 continua no fluxo manual `/esteira` e `/implementar <ticket>`, sem `--orquestrado`. Nova infraestrutura em `experimento/est-v3-langgraph`, isolada. Não reabrir tickets encerrados. Conferir fila e estado vigentes.

O ticket 01 inicia READY; os demais permanecem PENDING e dependem apenas dos requisitos internos e aceites intermediários previstos. A demanda ativa é PILOTO-01. Nenhum ticket depende do aceite da versão V2 reprovada. A sequência concreta está nos arquivos numerados, uma sessão por ticket. Transições para READY apenas ao verificar dependências e aceites. As frentes P01/P02 são logicamente independentes de P03, mas executar serialmente no mesmo checkout para evitar colisão e preservar a regra de uma demanda/ticket ativo.

| Lote | Tickets | Resultado |
|---|---|---|
| Fundação de qualidade dos jogos | 01 | Régua incremental, diagnóstico e linha de base |
| Correções dos jogos | 02–06 | Histórias/Pontos, Trilha, Cobrinha, Feira, ajuda/controles e inspeção demais ativos |
| Apresentação | 07–08 | Página pública e FUN-10 por perfil |
| Modernização | 09–11 (inclui subtickets 11) | Protótipo/aceite, base visual e aplicação por módulos |
| Curadoria e expansão | 12–13 → 14a → 14 → 15–18 | Revisão de Canais, auditoria transversal e correções, reaceite de 14 reprovado e integrações individuais |
| Fechamento | 19 | Regressão e aceite final integrados do piloto, incluindo todas as validações finais transferidas da V2 reprovada |

O numerador é uma ordem operacional aprovada dentro de L2; não é nova prioridade estratégica. Corrigir os jogos e a régua antes de ampliar catálogo (P04). A execução pode aproveitar um ticket isolado em nova sessão quando dependências forem satisfeitas, sem abrir mais de um ticket ativo. Todas as decisões de padrões podem evoluir em L1/L2 com justificativa e fonte atualizada; princípios/pilares/escopo L3 exigem a Governança.

## Fora do escopo

Árvore da Vida, funcionalidades novas não descritas, alteração de regras/recompensas vigentes (exceto liberação entre níveis e régua, aprovada em PIL-P03-09..11), aplicação de IA em runtime, publicação pública, migração obrigatória de Mantine, mudança do design Família Viva sem aceite, reativação de títulos retirados, reset de banco, mudança do ambiente VPS/V2, coleta adicional de dados de uso. Revisão de segurança de lançamento permanece obrigação independente antes de dados reais; esta entrega não é autorização de lançamento.

## Execução no Claude Code

PILOTO-01 já está ativo e aprovado. Retomar com `/esteira demanda PILOTO-01` e escolher o próximo elegível na FILA; não repetir triagem de decisão nem exigir aceite da V2 reprovada. Não reabrir sabatina das decisões P01–P04; solicitar somente aceites materiais pendentes, decisões L3 realmente novas e revisões profissionais aplicáveis. Executar `/implementar <ticket>` no diretório da demanda, seguindo fronteira e o modelo existente a cada sessão; `/clear` entre tickets.

Os aceites dos protótipos (09/12) e de jogabilidade dos títulos integrados (13–18) são **aceites intermediários de produto**, registrados pelo humano com versão e evidência representativa; não exigem `/homologar` técnico de entrega, nem outro QG-2 integral. Usar QG-1, verificações focais e checagens avulsas pertinentes, ou QG-2 próprio apenas pelo gatilho `qg2NoTicket`. O `/homologar` técnico integral desta entrega só ocorre no 19 após QG-2 PASS. Se o aceite intermediário faltar, registrar PENDING_HUMAN no ticket e não passar ao ticket dependente. As validações humanas de 02–05, 07 e 08 já transferidas ao 19 permanecem pendentes no fechamento; não bloqueiam o fluxo técnico. O campo Bloqueado por contém apenas números de tickets separados por vírgula; condições humanas explícitas permanecem nos critérios/condições de liberação.

Por ticket QG-1 (críticos) e `qg2: PENDENTE_ENTREGA`; QG-2 próprio somente pelo gatilho `qg2NoTicket`. No ticket 19, executar `qg2 --entrega --integral` e `qg3 --entrega --integral` uma vez cada no mesmo diff integral/base/fingerprint (QG-3 obrigatório por transferência da V2), reaproveitando checagens elegíveis e evidências válidas; `/homologar` após PASS/fingerprint conferido, sem repetir QG-3 válido. A identificação da nova versão na VPS e seu aceite humano são obrigatórios antes de entrega. Se falha real, corrigir a causa (no máximo três tentativas pela mesma causa raiz; depois diagnóstico/BLOCKED), sem maquiar testes ou reaprovar fontes. Atualizar estado e registro somente na ativação e transições reais. Commit/push controlados para develop após portões; PR, merge e deploy permanecem humanos.

## Replanejamento de 18/12/2026 — PIL-P03-09..11

Presidente reprovou 14 e aprovou níveis independentes, revisão de todos os jogos e simplicidade com dados fictícios. Conselho determinou [14a](14a-recalibracao-jogos.md) como próximo elegível, seguido de correção e reaceite individual de 14, 15–18 e 19. Lotes de defeitos comprovados obrigatórios antes de 19; registrar dependências. Sem migração/backfill especial de dados de teste, reset, deploy, mudança de schema por conveniência ou relaxamento de segurança. A aprovação histórica de 01–13 permanece; regressões focais apenas. A nova régua substitui o requisito de comparar estritamente cada posição entre níveis, mas mantém identidade e calibração inicial de cada dificuldade. Todos os ativos devem passar antes do fechamento. O contrato canônico é M03 §18.

## Deliberação L2 de 19/12/2026

Governança aprovou 14b–14j e 14k, conforme [parecer GOV-JOG-19-01..03](14a-recalibracao-jogos.md). 14 não depende de 14b; 14b precede os lotes por motor e 15–18; 14k revisa RAP-04 no Fácil F1–5; 14j depende de 14, 14b–14i e 14k. Cobrinha mantém seis cobras e será julgada pelo desafio real, com correção própria somente por FAIL demonstrado. 19 depende de todos, incluindo achados adicionais, e prova o catálogo final completo. A decisão é de padrão/planejamento, sem nova aprovação presidencial nem mudança dos aceites humanos previstos.

## Deliberação L2 pós-14b — 19/12/2026

GOV-JOG-19-04..08, parecer no 14b: 14l/14m aprovados por FAIL demonstrado; 14n corrige integridade da régua e desafio espacial dos Pontos; 14h inclui medidor/simulador; 14l preserva limites/referência; 14j e 19 dependem de todos; 15 também de 14n. Platô breve fundamentado, sem estagnação prolongada, piso zero de distrator não significa ausência de decisão. Validação profissional qualificada permanece pendência antes de alegar adequação pedagógica definitiva/uso público ou dados reais; desenvolvimento e testes restritos não bloqueados. Não reabrir 14b ou exigir nova aprovação do Presidente sem conflito material.

## Deliberação L2 pós-reexecução do 14 — 19/12/2026

GOV-JOG-19-09..12 (parecer no 14): check-feira alinhado à pendência exata do 14m (mensagem/teste a corrigir), IoU 0,80 provisório, protótipo histórico fora da trilha; 14o focal de acessibilidade e robustez da união, independente do aceite do 14. 14 permanece PENDING_HUMAN até 14o e reaceite real; 15 e 14j/19 aguardam. Lotes independentes continuam elegíveis. Sem autorização de deploy ou alteração de conceito.

## Deliberação L2 14c — 19/12/2026

GOV-JOG-19-13, parecer no [14c](14c-memoria-niveis.md): opção 1 aprovada, secundária sombras em Memória de figuras, sem aumentar 10 pares, mudar conceito, reativar Pares de sombras ou reduzir pisos/portões. Continuar 14c, sem ticket novo. 14 permanece PENDING_HUMAN para reaceite do Quebra-cabeça (14+14o).

## Deliberação GOV-JOG-20-01 (20/12)

Presidente autorizou barreira móvel com passagem somente aberta na Trilha e texto de objetivo alinhado. 14m incorpora 25 variantes apontadas no 14k e varredura integral; 14k continua COMPLETED técnico. Critérios RAP-05/M03/14m e regressões 14j/19; demais pendências preservadas. Sem novo ticket por conveniência, sem nova demanda ou relaxamento dos portões.

## Deliberação GOV-JOG-21-01..04 (21/12)

Conselho resolve ratificações editoriais/calibração L2 dos 14c–m (parecer no 14m), ratifica 14r fatiado e cria 14s de resíduos comprovados, sem reabrir concluídos. 14r primeiro, 14s independente; 15, 14j/19 dependem de ambos. 14 continua PENDING_HUMAN, único aceite intermediário bloqueante de 15/14j; reaceites materiais e validação de amostras agrupados 14j/19, profissional antes de uso público/dados reais. 14p/q concluídos; 19 inclui diretamente. Sem novo PASS/aceite/deploy.

## GOV-JOG-21-05 — mudança de estratégia (21/12/2026)

Presidente aprova [esteira especializada de jogos](../../ESTEIRA-JOGOS.md). A Governança concebe, experimenta, melhora e decide conceitos L2 no perímetro autorizado, com auditor independente e evidência jogável. A metodologia de sete etapas e JQ1–JQ4 prevalece sobre instruções incompatíveis de design neste spec e em M03 §18, sem eliminar critérios de segurança, objetivos, tema, acessibilidade, portões ou aceites finais. Não se exige seguir mecânica antiga se demonstrada inferior; retirada/recriação justificada e com destino das pendências. 14t laboratório, 14u Cobrinha, 14v Trilha, 14w curadoria/replanejamento precedem 14r/14s e sequência de jogos; 14j verifica todos ativos, 19 fecha entrega. 14 permanece PENDING_HUMAN até tratamento e aceite aplicável. Não gerar 120 variantes antes de JQ1/JQ2 e decisão ACEITO; não presumir que código ou prova anterior seja aprovação nova. Uma sessão por ticket; execução manual, EST-V3 não ativada.
