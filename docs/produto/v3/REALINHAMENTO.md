# V3 — realinhamento de produto e governança

**Revisão documental inicial, 29/12/2026.** Base `develop` `0dbed070`, dossiê do repositório e versão 9 do dossiê na Biblioteca (15/12). Conselho: Jogos, Arquitetura/fluxo e Auditoria; síntese da sessão principal. Este documento organiza propostas e inventário inicial de V3-F0 (PV3-03), **não conclui V3-F0, não libera QP6, tickets, adoção da EST-V3 ou homologação**. Decisões vigentes na [Governança](../GOVERNANCA.md), [Plano estratégico](PLANO-ESTRATEGICO.md), [Dossiê](DOSSIE.md) e especificações donas; divergência material é tratada conforme GOV-AG. Propostas de escopo e arquitetura abaixo devem passar pelos respectivos QPs; não são regras funcionais em produção.

## 1. Norte de produto

> Educar uma criança é prepará-la progressivamente para conduzir a própria vida, pensar por si mesma, estabelecer relações saudáveis e continuar aprendendo quando já não estivermos ao seu lado.
>
> Se alimentar o sistema for trabalhoso, ele será abandonado.

A plataforma gratuita apoia a família a cuidar, estimular e compreender a evolução de cada pessoa. Não é escola digital, prontuário clínico, agenda genérica, sistema de cobrança ou ranking. O valor está na vida real, não no tempo de tela. O esforço de registro deve ser menor que o benefício percebido; lembrar e organizar, não cobrar. A Árvore da Vida torna-se modelo pedagógico de longo prazo, não uma exigência de interface nem um conjunto de seis módulos independentes. Os seis pilares e 24 áreas estão no Dossiê §4; não duplicar seu conteúdo aqui.

Critério para qualquer proposta: qual problema cotidiano resolve, para qual pessoa e contexto, qual informação mínima é necessária, quem pode vê-la, qual benefício observável gera, como se pode recusar/pausar e o que reaproveita? Se não houver resposta ou se já existir função equivalente, reduzir, juntar ou adiar. Dados fictícios no laboratório; revisão humana profissional aplicável antes de publicação ampla.

## 2. Idade, autonomia, perfil e desafio: quatro eixos independentes

| Eixo | Utilidade | Não significa |
|---|---|---|
| Idade cronológica | Faixa editorial de oferta, segurança, acessibilidade e linguagem; derivada do nascimento na Fundação | Capacidade, atraso, prazo de aprendizado ou bloqueio da Biblioteca |
| Perfil de formação | Funcional como referência de autonomia; aprofundamento por área, interesses e apoio conforme TH-DIR/TH-Q | Categoria fixa da pessoa ou classificação por idade |
| Competência | Objetivo observável em contexto, com apoio e transferência quando pertinentes, Dossiê V3-M01 | Conclusão automática por clique, idade ou pontuação |
| Dificuldade do jogo | Nível, fase e variante calibrados por mecânica e público; solução e desafio real | Nível de desenvolvimento da criança ou certificação de competência |

**Faixas vigentes (não alterar sem nova decisão):**

| Oferta | Faixas | Uso |
|---|---|---|
| Atividades reais | 5–6, 7–9, 10–12 | Priorizar sugestões; não definir capacidade |
| Jogos digitais | Fácil/Médio: 7–9; Difícil: 10–12; Expert: 13–15 | GOV-JOG-28-03 e [perfil mínimo](../../modulos/03-desenvolvimento-laurinha/PERFIL-MINIMO.md); hipótese editorial, não diagnóstico |
| Primeira fatia V3 | 5–7 | Leitura + prática cotidiana, atravessa as duas primeiras faixas reais; jogo só como referência opcional quando adequado, alternativa offline para todos |

A idade não filtra ou desbloqueia jogos, não define nível automaticamente e não reescreve o passado quando corrigida. A [Fundação §16](../../modulos/01-fundacao-familiar/ESPECIFICACAO.md) é dona da regra de nascimento: nome é o mínimo para criar pessoa; nova liberação de Desenvolvimento exige nascimento; acesso já existente sem nascimento não é bloqueado, solicitar no momento em que a funcionalidade precisa da idade. Cuidados não é condicionado a esse dado. Não duplicar idade no banco de cada módulo.

**Mapa futuro proposto (V3-AL01):** estudar 0–4 (experiências cotidianas mediadas; não presumir jogos digitais), consolidar 5–6, 7–9 e 10–12; estudar separadamente 13–15 e 16–18 (autonomia crescente, vida adulta e digital). Adultos podem ter Cuidados em qualquer idade; extensão do currículo de Desenvolvimento aos adultos é tema futuro, não escopo inicial. São divisões editoriais para pesquisa, não novas liberações, limites universais ou mudança das faixas atuais. Especialistas justificam objetivo, idade indicativa, preparação, ajuda, adaptação e segurança por ficha; rever com profissional, não preencher grade artificialmente. N1–N4 são referências de complexidade de formação do Dossiê §3, sem correspondência direta com idades ou Fácil–Expert.

## 3. Desenvolvimento: organização sustentável proposta (V3-AL01)

A interface inicial mantém lista vertical (V3-P01). O mesmo catálogo poderá alimentar mapa futuro sem refazer regras.

- Pilar → área → trilha → blocos/experiências: organização editorial e navegação, não cópias de registros. Competência possui ID próprio e pode pertencer a várias trilhas; pré-requisito apenas quando necessário ao aprendizado, com explicação. Não exigir um grafo genérico de toda a vida na primeira fatia.
- Catálogo versionado com ID estável, revisão, estado editorial e relações. Perfis, objetivos, conteúdos e critérios de observação ficam no catálogo; escolha de trilhas, apoio, participação e evidência pertencem à pessoa. Associar/pausar/retomar uma trilha não apaga progresso.
- Rotina: uma próxima instrução por trilha assumida; instrução curta, material, segurança, como ensinar e alternativa acessível. Feito em um toque quando aplicável, observação só nos marcos, liberação de novos blocos sob demanda (TH-R/TH-M). Não exigir diário ou avaliação geral inicial.
- Biblioteca: Atividades Reais e Jogos Digitais continuam acessíveis diretamente, com sugestões explicáveis vinculadas às trilhas. Uma prática pode servir a vários objetivos, mas não gera Feito, evidência ou recompensa duplicados. Jogos fora do catálogo ativo não recebem investimento de integração; curadoria posterior à V3.
- Evolução da competência: participação não é evidência; observar autonomia, apoio e aplicação em outro contexto conforme V3-M01. Não inferir competência de vitória no jogo, idade ou número de atividades. Estados demonstrativos da POC não são certificação nem limiares clínicos. Reconhecer diferentes meios de expressão. Estrelas vigentes preservadas, sem nova economia (V3-M02).
- Personalização: iniciar com perfil funcional; ao optar por aprofundamento geral ou por área, aplicar questionário TH-Q reaproveitando respostas e perguntar apenas quando necessário. Permitir ajustar escolha e ritmo sem perder o que foi registrado.

## 4. Atividades e jogos — conteúdo único, práticas diferentes

A ficha de conteúdo contém ID/revisão, competência e objetivo observável, público indicativo, contexto e preparo, materiais/tempo aproximado se útil, instrução ao adulto, experiência infantil, condições de segurança, apoio/adaptações, relação com trilhas e registro mínimo. Atividade real, tutorial/instrução, jogo/mecânica e marco de observação têm funções diferentes. Não transformar toda atividade em avaliação. Somente fichas revisadas entram na oferta disponível; versão e referência do conteúdo são verificadas antes de integrar. O catálogo não repete a mesma prática em formatos quase iguais só para aumentar volume.

Exemplo da [primeira fatia](ATIVIDADES.md): LEI-01 e LEI-02 são experiências; LEI-03 é observação de SEQ-01 na leitura; VID-01 é prática cotidiana (lanche supervisionado ou organizar brinquedos); VID-02 é ocasião de observar a mesma competência em outro contexto. JOGO-REF Histórias em cenas é prática opcional, não pré-requisito e não cria evidência. A mesma observação válida aparece nas duas trilhas por referência, não por duas inserções.

**Jogos:** aplicar [ESTEIRA-JOGOS](../../esteira/ESTEIRA-JOGOS.md) e PV3-05. Ficha liga mecânica à competência sem prometer transferência automática. Validação de poucas fases representativas antes de ampliar; Auditor joga, QA verifica solução, desafio, controles e evidências. Progressão interna de cada nível, pisos/identidades próprios, sem obrigar comparação ponto a ponto entre níveis (PIL-P03-09..10). Provar escolhas reais, risco de erro, resolubilidade, ausência de repetição trivial e ergonomia; mera quantidade não prova desafio. Quantidade futura de fases/variantes justificada por jogo; baseline V2 continua até mudança especificada e validada. Somente motores/jogos ativos ou planejados e aprovados precisam receber nova régua; remover redundância por decisão conforme autoridade, sem perda de critério ou histórico de auditoria. Não reproduzir jogos de terceiros; referências são princípios de mecânica e experiência, com design original/licenciado.

## 5. Organização do produto e fronteiras — proposta de arquitetura (V3-AL01)

Preservar monólito modular, PWA mobile-first e autorização existente. Separar o domínio da interface, não criar serviço, banco ou módulo novo por pilar.

| Domínio | Fonte/dono das gravações | Integrações |
|---|---|---|
| Fundação | Pessoa, família, vínculos, autorização, nascimento | Identidade estável e idade derivada; políticas por operação e pessoa |
| Desenvolvimento | Competências, trilhas, catálogo editorial, atribuições e evidências de formação (novos contratos a especificar) | Referências a Desafio/participações e JogoDigital/fase/tentativa atuais; não criar catálogo duplicado |
| Cuidados | Registros, medicação, anexos e acompanhamento existentes; propostas de medidas/alimentação se aprovadas | Informações de saúde separadas da pedagogia e protegidas por permissão própria |
| Rotina | Projeção de instruções das trilhas assumidas e cuidados pertinentes conforme domínio | Comandos encaminhados ao dono; não criar agenda genérica ou cópia de histórico |
| Evolução familiar | Projeções de registros autorizados por domínio (ServiçoAcompanhamento existente) | Leitura contextual, sem autoridade para gravar/alterar fatos dos outros domínios |

Superfície proposta: pessoa acompanhada → Desenvolvimento (Trilhas, Biblioteca, Evolução do desenvolvimento) ou Cuidados (rotinas e acompanhamento); Início/Rotina e Evolução reúnem somente o que a pessoa logada pode ver. Os nomes e a navegação exata passam por V3-F3; não há redesign nem renomeação de módulos agora. Não expor peso, diagnóstico ou hábitos de saúde a quem só tem acesso pedagógico.

**Contrato a definir em V3-F2:** IDs estáveis e revisão de competência/trilha/experiência; relação muitas-para-muitas; atribuição/pausa/retomada separada da participação Feito; evidência com pessoa, competência, autor/contexto, data e revisão de critério. Avaliar chave idempotente por efeito real; referências ao catálogo atual quando existentes; distinguir ausência de observação de resultado negativo. Reusar ServiçoAutorizacoes e testar leitura, escrita, correção, isolamento e projeções. Não inferir permissão entre módulos. API e UI independentes da representação em árvore.

**Migração:** mapear contratos, dados e testes atuais antes de decidir esquema; preferir alteração aditiva e reversível, não duplicar estruturas por compatibilidade especulativa. Preservar invariantes, registros autorizados e aceites. Em ambiente restrito fictício, aplicar PIL-P03-11: sem migração/backfill artificial se não houver equivalência ou benefício, sem reset/apagamento automático. Nenhuma alteração de Prisma, seed, API, interface ou teste nesta publicação. Rever nomes históricos dos módulos sem mover caminhos ou quebrar referências.

## 6. Ideias futuras: saúde e cotidiano (não autorizadas para desenvolvimento)

Priorizar o valor e o menor esforço, não a quantidade de módulos. Saúde não é pré-requisito para desbloquear trilha, não altera a competência nem substitui acompanhamento profissional. Os seguintes itens são propostas para estudo após validar a primeira fatia V3:

| Proposta | Menor versão útil para estudar | Limites |
|---|---|---|
| V3-AL02 — Medidas e crescimento | História opcional de altura/peso por pessoa dentro de Cuidados, data, unidade, autor e correção; sugestão de registro conforme contexto e último registro, com lembrete configurável/adiável | Não pesar por cobrança, não usar metas de peso ou ranking, diagnóstico ou interpretação automática; frequência e eventual visualização de crescimento adequadas à pessoa e orientadas por profissional |
| V3-AL03 — Alimentação | Área de alimentação em Cuidados (não módulo independente por enquanto); ideias educativas e organização simples de refeições, conforme preferências e necessidades; práticas de autonomia na trilha de Desenvolvimento quando pertinentes | Sem diário obrigatório, contagem de calorias, dieta restritiva, pontuação, conselhos individualizados, prescrição ou promessa de tratar doença; necessidades clínicas e alergias exigem tratamento cuidadoso e revisão profissional |
| V3-AL04 — Bem-estar cotidiano | Avaliar utilidade de práticas relacionadas a descanso, movimento, autocuidado e higiene; na infância em trilhas já existentes, em adultos considerar Cuidados conforme problema real | Não criar rastreador genérico, vigilância, notificação excessiva ou bateria de novos módulos; aproveitamento do que já existe (consultas, medicamentos, registros) antes de expandir |

A Governança deve estudar finalidade, minimização, consentimento/base legal aplicável, autorização, retenção, correção/exclusão, risco infantil e de saúde, autoria das informações e uso em ambiente fictício. Não adicionar campo sensível, inferência, coleta de dados reais ou instrução clínica antes das decisões específicas e revisão humana habilitada. Perguntas de acompanhamento devem chegar no contexto certo, ser opcionais e reutilizar informações já registradas; não exigir resposta para usar Desenvolvimento. Pesquisa Científica e Saúde/Cuidados devem avaliar fontes oficiais vigentes (ex.: Caderneta da Criança e guias alimentares do Ministério da Saúde) na elaboração, sem apresentar esta proposta como recomendação médica.

## 7. Governança — mandatos aplicados à V3

Foram lidos os 15 cadernos específicos. O formato de GOV-AG-01/02 (papel portátil + caderno curto do projeto) é adequado e deve permanecer. Os papéis abaixo são a especialização esperada no planejamento; seus cadernos apontam para esta revisão e os documentos donos, não transcrevem este texto. Isso **não comprova que executam corretamente seu papel** (PV3-06). O Conselho trabalha como coprodutor: formular opções, especificar, validar e corrigir dentro de L1/L2, indicar dono e prova, e não apenas acompanhar ou pedir autorização repetida.

| Papel | Entrega mínima quando acionado |
|---|---|
| Gestão de Produto | Fatia, escolha de trade-offs, sequência e síntese; encaminha só L3 ao Presidente |
| Guardião | Verifica missão, limites de esforço e conflitos de princípios; distingue evolução de padrão de ruptura |
| Pedagogia | Objetivo, competências, sequência, observação e transferência, com alternativa offline |
| Desenvolvimento Infantil | Adequação por maturidade/idade/apoio, risco e limites; não diagnostica |
| Pesquisa Científica | Fonte original, nível de evidência, hipótese, lacuna e revisão humana |
| Experiência Familiar | Jornada real da família, redução de entradas/repetição, possibilidade de pausa |
| Acessibilidade e Inclusão | Alternativas compatíveis, barreiras, teste com apoio e diversidade |
| Segurança e Privacidade | Matriz de acesso, finalidade, risco de dados infantis/saúde, gatilhos de bloqueio |
| UX/UI | Prova de experiência móvel, clareza, lista inicial e design system, não reconstrução de domínio |
| Especialista em Jogos | Ficha pedagógica/mecânica, pisos e curvas, amostras jogáveis, solução e decisão real |
| Arquitetura de Produto | Contratos, donos, projeções, isolamento e evolução sem retrabalho |
| Auditor de Produto | Evidência independente, contradição/falso PASS e demonstração de uso (joga quando aplicável) |
| Saúde e Cuidados | Segurança/finalidade de cuidados, limites clínicos e revisão especializada humana |
| QA e Testes | Critérios observáveis e evidência negativa/positiva, regressão e rastreabilidade |
| Operação e Infra | Isolamento, retoma, custo/telemetria e risco operacional, sem ativação/deploy unilateral |

**Validação operacional PV3-06 (casos propostos):** (1) fatia de leitura/vida prática com a mesma competência e gesto alternativo; (2) ficha de jogo com curva falsa, jogo trivial, faixa divergente e auditoria independente; (3) pessoa sem nascimento preexistente, papéis autorizados e não autorizados, registro compartilhado e replay idempotente; (4) pedido de peso/alimentação sensível, decisão de risco fictício e encaminhamento L3 quando houver coleta real ou mudança de escopo, incluir dados somente fictícios; (5) rotina de familiar com tempo escasso, verificação mobile/inclusão; (6) conflito entre pareceres, falso PASS, interrupção/retomada, anti-loop e orçamento. Cobrir os 15 papéis no conjunto, não acionar todos por caso; registrar entrada, fonte ID/revisão, parecer, decisão, encaminhamento, prova, chamadas/tokens/tempo e resultado. Sem prova, não marcar PASS. Governança vigente e portões de qualidade permanecem; não substituir auditor independente por autoavaliação, nem trocar qualidade por economia. Leitura por caderno e fontes por trecho, parecer consolidado do dono e consultas somente por gatilho autorizado. Gestão/Guardião/Auditor não remetem ao Presidente ajustes L1/L2 que resolvam sem ferir pilares, princípios ou demais limites L3 de GOV-AG. Aceites intermediários seguem GOV-AG-03, fechamento de versão é presidencial. GOV-AG-04 delega risco material de segurança/saúde/criança/permissão a Segurança e Privacidade no teste fictício restrito; dados reais, publicação aberta, operação destrutiva e custo são reservados. A rota automática ainda não reflete integralmente essa delegação: exigir prova e ticket próprio conforme GOV-AG-04, nunca declarar que já funciona.

## 8. Inventário de realinhamento — situação e próximo dono

| Achado | Tratamento nesta revisão | O que falta (marco/dono) |
|---|---|---|
| Idade por fase vs por nível; faixa única antiga; nascimento bloqueava acesso preexistente | P02–P05 reconciliados com M01 §16, GOV-JOG-28-03, PIL-P03-09 | Conferir metadados/fluxos/contratos/implementação na revisão candidata; Desenvolvimento Infantil + Arquitetura/QA, F0/F2 |
| 15 fases e superioridade ponto a ponto | Perfil mínimo aponta para curvas próprias; PV3-05 preserva baseline e remove quota futura | Inventário F15, geradores, checks, testes, amostras jogáveis; Jogos/QA, F0/F2 |
| Árvore visual e aceites históricos; sequência de fechamento antiga | Dossiê e atividades apontam recorte e plano vigente | Protótipo lista, percurso responsivo e evidência compartilhada; UX/Pedagogia/QA, F3 |
| Catálogo e competência misturados, risco de duas fontes ou registros | Contratos conceituais §§3–5, proposta V3-AL01 | Modelo lógico/API/permissões, inventário de código e critérios migratórios; Arquitetura, F0/F2 |
| Agentes genéricos ou regras contraditórias | 15 cadernos revisados e contextualizados por referência | Exercitar casos, verificar resultado/autoridade/qualidade/custo; Auditor + QA, PV3-06 |
| Ideias de saúde e bem-estar | Separadas como propostas V3-AL02–04, fora de execução | Pesquisa, revisão humana, privacidade, hipótese de valor e definição de escopo; Saúde/Gestão, após fatia inicial |

**Ordem:** preparação/validação/adoção expressa EST-V3 → reconciliação e fechamento integral V2 conforme PV3-02 → concluir V3-F0 com auditoria independente → metodologia F1 → contratos F2 → experiência F3 → primeira fatia F4/F5 após QP6 e sucessão → validação, expansão e fechamento. Matriz definitiva de código/arquivos/testes, evidências operacionais e parecer QP4 ficam pendentes. Preservar Piloto 01 adiado, ticket 19 provisório, estados/portões e condições de publicação.

**Para o Presidente (propostas novas, não decisões registradas):**
- V3-AL01 — aprovar direção de organização de domínio e catálogo, quatro eixos independentes, mapa editorial futuro sem alterar faixas vigentes, primeira fatia preservada? Recomendação: A.
- V3-AL02 — estudar medidas pessoais dentro de Cuidados, registro opcional/lembrança contextual e sem interpretação automática, depois da primeira fatia? Recomendação: A.
- V3-AL03 — estudar alimentação como área de Cuidados, com experiências educativas distintas no Desenvolvimento, sem criar módulo independente agora? Recomendação: A.
- V3-AL04 — manter descanso, movimento e autocuidado como candidatos à curadoria de trilhas/necessidades de Cuidados, sem abrir módulos por antecipação? Recomendação: A.

A = aprovar direção para detalhamento futuro; B = solicitar ajuste explícito; C = adiar a proposta. Nenhuma opção autoriza implementação, coleta real, escopo clínico ou quebra do plano estratégico.
