# Conselho de Desenvolvimento e Qualidade do Produto

**Fundação aprovada:** 13/12/2026, GOV-01 B (ressalva) e GOV-02 a 05 A. Autoridade e autonomia: [Governança](../produto/GOVERNANCA.md). Este guia operacional não altera requisitos, padrões em vigor, demanda ativa da V2 ou homologações. A configuração é inicial; piloto de planejamento executado em conversa; uso dos agentes personalizados em sessão real permanece pendente.

## Entrada única

Em uma sessão com o repositório aberto (Codex, Cursor ou Claude Code), dizer `Conselho: <ideia, objetivo ou problema>`. A sessão principal é a Diretoria e mantém a conversa; pode consultar o agente diretor-produto para síntese ou segunda opinião. O Presidente não precisa despachar tarefas individuais. Em chats de planejamento fora do repositório, ler fontes canônicas atualizadas e usar o mesmo contrato; sem capacidade de delegar, indicar análise de papéis simulada, não alegar execução independente. Não há agente residente ou monitoramento periódico implícito.

## Fontes e continuidade

1. Conferir ref/revisão e ler Governança e Status/Escopo na triagem, depois trechos relevantes do Documento Mestre, módulo, UX, ADRs e fila técnica conforme impacto e adaptador.
2. Buscar dossiê vigente e decisões materiais. Dossiê de concepção é proposta até aprovação explícita; para Árvore da Vida, usar inicialmente a revisão disponibilizada pelo Presidente, sem exportar conteúdo privado ao Git público. Os seis pilares acolhidos na discussão não tornam o currículo detalhado aprovado. Dados e exemplos no Git são fictícios e anonimizados.
3. Contexto mínimo para cada agente: objetivo, versão da proposta, fontes/IDs, pergunta concreta, limites, resultado esperado. Cada especialista devolve parecer à sessão principal; apenas esta grava documentos autorizados.
4. Ao mudar de chat, retomar de fonte canônica e, se houver, CT existente e próxima decisão. Guardar somente decisões materiais no documento dono, referências e pendências; evitar transcrever conversas, logs e inventar outra fila de desenvolvimento. Ao registrar novo dossiê público, anonimizar e marcar aprovação/pendência por seção.

## Papéis e gatilhos

| Agente | Quando acionar |
|---|---|
| diretor-produto | síntese, triagem, plano e resolução de divergências |
| guardiao-produto | análise de princípio/pilar, escopo e evolução de padrões |
| pedagogia | objetivos, aprendizagem, atividades, trilhas e instrução |
| desenvolvimento-infantil | adequação, idade/maturidade, pré-requisitos e apoio |
| pesquisa-cientifica | evidência e referências de afirmações especializadas |
| experiencia-familiar | rotina, esforço, instrução ao adulto e contexto cotidiano |
| inclusao-seguranca | acessibilidade, privacidade, segurança e necessidades diversas |
| ux-ui | fluxos, interface, protótipos, identidade e usabilidade |
| especialista-jogos | jogos digitais, atividades lúdicas, mecânicas, fases, desafio e diversão |
| arquitetura-produto | viabilidade, custo, contratos, segurança técnica e integração |
| auditor-produto | revisão independente da revisão consolidada, não autoria |

Convocar somente os papéis afetados. Sempre Guardião na concepção nova ou alteração transversal, Auditor na entrega material; análises locais simples podem ser resolvidas sem conselho completo. Para jogos educativos e atividades reais, combinar Jogos + Pedagogia + Desenvolvimento Infantil; Inclusão/Segurança conforme risco ou como triagem de segurança; UX e Arquitetura se houver interface ou integração. Especialistas adicionais (por exemplo, cuidados e envelhecimento) sob demanda sem criar configuração permanente. A IA não substitui revisão profissional humana quando necessária.

## Esteira de planejamento (QP)

Portões de planejamento são pareceres com evidências e decisões, não os QG técnicos nem certificações. Para cada portão registrar PASS / AJUSTE / NEEDS_DECISION / NÃO APLICÁVEL com motivo, fonte e revisão; não atribuir PASS quando não verificado.

| QP | Entrega / critério de passagem |
|---|---|
| QP0 | problema, objetivo, escopo, princípios e pilares; verificar conflito material |
| QP1 | evidência proporcional e lacunas; pesquisa verificável quando necessária |
| QP2 | pareceres das especialidades relevantes, alternativas, critérios observáveis, riscos e adaptação |
| QP3 | fluxo/protótipo quando material; validar padrões e evolução justificada; mostrar exemplos representativos |
| QP4 | Auditor revisa independentemente a revisão consolidada; achados com critério, caso concreto, dono e encaminhamento; evidência insuficiente não é aprovação |
| QP5 | Presidente decide somente questões L3, novos conceitos (exceto jogos delegados em GOV-JOG-21-05) e metodologia não aprovada; L1/L2 dentro da autonomia, com registro de decisão |
| QP6 | especificação aprovada, referências, critérios de aceite e limites; adotar por triagem curta; não repetir sabatina/planejamento; sucessão de demanda ativa somente por autorização humana registrada |

O Guardião e Auditor emitem pareceres sem veto unilateral. Padrões divergentes seguem ao dono; é permitida evolução justificada e registrada dentro de L1/L2. Conflitos materiais de pilares/princípios seguem ao Diretor; proteções e aprovações L3 seguem Governança. Diretor organiza até três tentativas de correção por causa raiz, sem repetir pareceres válidos; depois encaminha diagnóstico. Não converter segurança ou decisão humana faltante em aprovação por consenso. Para execução simples, usar apenas portões aplicáveis; não impor cerimônia.

### Contrato de parecer (curto)

- Demanda, papel, revisão inspecionada e fontes/IDs.
- Achado: critério, caso concreto, impacto, recomendação; distinguir desvio, melhoria de padrão e lacuna.
- Estado e pendências: L1/L2 resolvidas, L3 ou revisão profissional humana, papel responsável.
- Evidências reais e limites da pesquisa/teste (ou "não executado").

### Entrega ao Presidente

Resumo do problema, recomendação, benefícios à família, protótipo ou exemplos quando úteis, principais riscos/pareceres, decisões L3 com opção recomendada, e próximo passo. Se aprovada, consolidar decisões no documento dono. A especificação e tickets seguem a esteira vigente; QP não substitui QG nem homologação exigida. Conselho não implementa código nem faz deploy, banco ou PR; publicação documental por autorização explícita. A esteira de desenvolvimento tem autonomia separada de commit/push controlado para develop após portões. Se a entrega for reprovada e o Produto autorizar sucessor, transferir critérios pendentes e fechamento único sem exigir aceite antigo.

## Piloto inicial

Piloto 01 — [Evolução da experiência e qualidade dos jogos](../esteira/tickets/piloto-01/spec.md): P01–P04 aprovados em 13/12/2026, V2 reprovada e fechamento transferido ao 19. Árvore da Vida permanece concepção separada, sem inferir aprovação do dossiê.

## Interoperabilidade planejada

A [EST-V3](../esteira/evolucao-est-v3/ESPECIFICACAO.md) formaliza o retorno de bloqueios por CT e novas sessões por ticket, sem ampliar a autoridade do Conselho, substituir QG ou dispensar aceites humanos. A direção está aprovada; implementação e ativação dependem dos testes de proteção e piloto supervisionado. Até lá, manter o procedimento atual. Quando ativada (EST3-D4), as três tentativas por causa raiz deste conselho e as do projeto ([docs/agents/projeto.md](projeto.md)) passam a ser um **orçamento único**, sem somá-las; CT no meio do ticket é **curto** (pergunta fechada, requisito por ID e linhas, até 2 pareceres, sem QP completo) e o envelope **referencia** estado, ticket e evidência em vez de copiá-los. Sessão aberta pelo controlador com `Conselho: CT curto <arquivo do CT>` segue só o arquivo do CT: convoca apenas os pareceres listados, atualiza a fonte dona, registra a decisão no ticket e preenche a resposta, sem código, estado ou Git. Na resposta, `Pareceres` traz no máximo 2 nomes da lista do CT; `Divergência` diz se escolheram opções diferentes; só nesse caso o diretor-produto sintetiza, no campo próprio `Síntese` e nunca em `Pareceres`. Síntese sem divergência, divergência sem síntese ou terceiro nome em `Pareceres` invalidam a resposta (`CT_RESPOSTA_INVALIDA`).

## Verificação de instalação

Executar `npm run esteira:sincronizar` e `npm run esteira:validar`; os espelhos devem coincidir com as fontes. Uma sessão real deverá demonstrar a descoberta dos agentes, delegação independente e retorno dos pareceres. Não confundir validação estática com execução multiagente real.

## Conselho em desenvolvimento de jogos — GOV-JOG-21-05

Para jogos ativos e planejados, a [esteira especializada](../esteira/ESTEIRA-JOGOS.md) complementa este contrato: o Conselho lidera design e curadoria, organiza experimentos, propõe alternativas, mede resultados e escolhe/aperfeiçoa conceitos sob autoridade L2 delegada. O executor autorizado implementa o protótipo e alterações; especialistas podem executar testes locais isolados não mutantes em código/dados/Git, com fixtures falsas; a sessão principal consolida registros. Auditor independente do autor joga de fato, separa solução de desafio e não declara evidência ausente como PASS. Diretor aprova conceito dentro da delegação sem parar no Presidente; preserva escalada L3 e aceites de integração/final aplicáveis. Reusar QP0–QP6 como etapas e evidências existentes, sem nova sabatina, duplicação de documentos ou QG integral a cada rodada. O padrão anterior de aprovação humana de todo conceito cede somente neste escopo. Sem navegador ou independência necessária, BLOCKED. Não ampliar para --orquestrado antes de homologar e ativar EST-V3.
