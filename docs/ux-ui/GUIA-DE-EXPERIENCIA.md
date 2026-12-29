# Guia de Experiência UX/UI — Plataforma de Evolução Familiar

**Versão:** 2.6 — 2026-12-08: exceção de som na partida só para jogos listados (primeiro: Orquestra); v2.5 — direção visual da V2 (cores por pessoa, tipografia, movimento, som nas comemorações e erros em pop-up) aprovada em 2026-12-04; v2.4 — fluxo de reconhecimento, estrelas e recompensas do Desenvolvimento aprovado em 2026-11-18  
**Referência:** `develop`; decisões de UX validadas em conversa.  
**Status:** referência de UX/UI para os quatro módulos existentes da V1; não é, isoladamente, evidência de implementação ou homologação. Consultar `docs/produto/STATUS-E-ESCOPO.md` para o estado de testes vigente.  
**Diretrizes atuais de Cuidados:** nesta fonte e no Módulo 02; revisões corretivas anteriores foram homologadas ou supersedidas e permanecem apenas no histórico Git.  
**Fontes funcionais:** `docs/produto/DOCUMENTO-MESTRE.md`, `docs/produto/STATUS-E-ESCOPO.md` e `docs/modulos/*/ESPECIFICACAO.md`.

## 1. Objetivo e limites

Entregar experiência familiar moderna, acolhedora, simples e mobile-first, com **pessoas antes de funcionalidades**, **mínimo esforço de registro** e **organização sem cobrança**. Aplica-se aos módulos 01, 02, 03 e 04 da V1.

Este guia regula apresentação, navegação, microcopy, interação, componentes e acessibilidade. **Não substitui especificações funcionais**. Uma alteração puramente visual ou interação compatível com as regras aprovadas pode ser decidida em UX; novas regras de negócio, permissões, comportamentos clínicos, obrigações ou tratamento de dados devem ser encaminhados à conversa de Produto por prompt contextualizado. Privacidade e segurança são obrigatórias.

## 2. Identidade — Família Viva (V2, aprovada em 2026-12-04)

**Decisão do responsável pelo Produto em 2026-12-04**, a partir do protótipo aprovado no canvas *PEF V2 — Proposta visual* (telas: Início da família, Cuidados com erro em pop-up, Catálogo de jogos, Fase concluída e Trilha concluída). Vigora a partir da implementação homologada da V2 ([tickets](../esteira/tickets/v2-experiencia/spec.md)). Até lá vale a identidade Azul Contemporâneo, registrada no fim desta seção.

- **Princípio:** a cor diz de quem é a tela e em que área a pessoa está. Cor sem função continua proibida.
- **Base:** tinta `#1D2550` (texto e navegação); fundo `#F4F6FD`; superfícies brancas; ação principal `#3A4FE0` (texto branco, 6,2:1); texto secundário `#4A5480`.
- **Cor por pessoa:** cada pessoa recebe uma cor de uma paleta fixa de seis, escolhida automaticamente e sempre a mesma para aquela pessoa. A cor aparece na faixa do cartão no Início, no topo das telas da pessoa e no avatar com a inicial. Não há campo nem configuração nesta versão. Paleta de faixas com texto branco ou escuro sempre ≥ 4,5:1: rosa `#D6336C`, sol `#FFB627` (texto `#3B2600`), céu `#1F6FD1`, menta `#0B7F62`, uva `#7445E0`, laranja `#C2540A`. Ajustes de tom são permitidos para manter o contraste.
- **Cor por área:** Cuidados usa menta (`#DDF5EE` com ícone `#0B6B53`); Desenvolvimento usa sol (`#FFF1D1` com ícone `#9A5B00`). A cor nunca é o único sinal: vem sempre com ícone e rótulo.
- **Jogos:** cada jogo tem cor e ilustração próprias no catálogo e fundo colorido na partida. As telas de jogo podem ter fundo vivo (como `#FFF7E6`), com contraste garantido nos textos. **A partida ocupa a tela inteira, sem cabeçalho nem menu do app (V2-PALCO, ADR-020):** o jogo é autônomo e **Sair** volta ao catálogo.
- **Tipografia:** **Baloo 2** (600–800) para títulos, nomes de pessoas e botões de jogo; **Atkinson Hyperlegible** (400 e 700) para o corpo, pensada para leitura fácil. As fontes são servidas pela própria aplicação (sem requisição a terceiros em tempo de uso). Corpo com 16 px ou mais; títulos de página entre 28 e 34 px.
- **Forma:** cartões com cantos de 24 px e sombra leve; botões de jogo com "base" colorida (sombra sólida inferior) para parecer tocável. Alvos de toque com 44×44 px ou mais.
- **Movimento:** só como resposta a uma ação (toque, abrir painel, confirmar) ou em comemoração. Nada se mexe sozinho fora das comemorações. Com "reduzir movimento" ativo no aparelho, as animações são removidas e o conteúdo final continua visível.
- **Som:** nas **comemorações** dos jogos (fase concluída e trilha concluída). Curto, alegre, com volume moderado. Respeita o modo silencioso do aparelho e tem um botão para silenciar, lembrado no aparelho. **Regra geral:** nenhum outro som no aplicativo. **Exceção (2026-12-08):** jogos autorizados em [JOGOS-2D-V2 · Ritmo e áudio](../modulos/03-desenvolvimento-laurinha/JOGOS-2D-V2.md#ritmo-e-áudio) podem ter áudio curto na partida; o primeiro é a Orquestra do Bosque. Sem nova autorização de Produto, a partida permanece silenciosa.
- **Tom dos textos:** intuitivo, elegante e descontraído. Frases curtas, voz ativa, sem jargão técnico. Mensagens de erro dizem o que aconteceu e como resolver.
- **Em todas as telas:** em 2026-12-04 o responsável aprovou replicar a identidade em todo o sistema, com cabeçalho de área, abas em pílula, cartões sem borda, estados vazios ilustrados e selos de status. O vocabulário está em [`v2-experiencia/spec.md`](../esteira/tickets/v2-experiencia/spec.md), seção "Família Viva em todas as telas".
- **Identidade anterior (Azul Contemporâneo, vigente até a homologação da V2):** primária `#3569C8`, apoio `#E5A66A`, fundo `#F6F8FC`, texto `#23344F`, tipografia Inter. A regra "sem cartões multicoloridos, animações ou gamificação decorativa" foi **revista** em 2026-12-04: cor por pessoa, área e jogo e animação de resposta ou comemoração passam a ser permitidas; continua proibido enfeite sem função.

## 3. Biblioteca e manutenção

**Mantine UI está integrado à aplicação**; preservar a biblioteca existente e validar o uso de seus componentes, bundle, CSS/SSR, foco e acessibilidade ao evoluir o layout. Não adicionar Mantine e outra biblioteca concorrente para a mesma função. Priorizar componentes próprios da biblioteca, tema central e customizações mínimas. Possíveis componentes: `AppShell`, `Container`, `Stack`, `Group`, `Card`, `Paper`, `Button`, `TextInput`, `Select`, `Drawer`, `Modal`, `Alert`, `Notification`, `Accordion`. Usar uma família coerente de ícones, com rótulo textual quando necessário. Não copiar templates administrativos integrais nem criar design system paralelo.

Padrão para cada componente: texto legível, feedback em andamento, estado desabilitado claro, foco visível, interação por teclado/touch, conteúdo em telas estreitas e sem vazamento de dados sensíveis.

## 4. Arquitetura de informação

- **Página inicial:** pessoas autorizadas como conteúdo principal; cartões indicam quem é a pessoa e, apenas quando existir informação útil e permitida, um resumo contextual. Não exibir IDs, códigos de requisitos, tokens ou termos internos.
- **Gerenciar família:** área administrativa única e secundária, acessível pela navegação compartilhada somente a usuários autorizados. Agrupar **Pessoas**, **Acessos e permissões** e **Convites**; remover formulários administrativos do conteúdo de acompanhamento (home, perfis, cuidados, desenvolvimento, histórico e resumo). Não confundir administração de acessos com gestão cotidiana de medicamentos, consultas e brincadeiras, que continua nos módulos correspondentes. Reaproveitar operações existentes; não ampliar permissões.
- **Perfil:** nome e áreas disponíveis primeiro; edição de vínculo e dados complementares como ação secundária, sem bloquear uso.
- **Cuidados:** a **Rotina** é a entrada cotidiana (medicamentos, compromissos e observação opcional); **Medicamentos** e **Consultas e exames** ficam no menu lateral contextual para consulta/gestão conforme autorização; **Histórico/Resumo** pertencem ao acompanhamento/Evolução. Não criar menu de Apoio e companhia ou agrupar formulários de gestão na Rotina.
- **Módulos 03 e 04:** preservar mesma identidade, navegação, cartão, confirmação, feedback, densidade e privacidade, com variações contextuais discretas. Módulo 03 mais lúdico sem placares ou cobrança; módulo 04 histórico e resumo por pessoa, sem duplicar entrada de dados.


### 4.1 Navegação adaptativa e contextual por pessoa — decisão aprovada em 2026-11-16

- Utilizar **uma única navegação compartilhada** em toda a plataforma, com `AppShell` do Mantine no desktop e menu `Drawer` no celular. Não criar uma aplicação ou configuração independente por perfil.
- **Navegação geral:** Início / Nossa família. Ações administrativas aparecem em um agrupamento único **Gerenciar família** apenas para usuários com autorização correspondente; não repetir botões de administração em todas as abas/telas.
- **Navegação contextual:** ao selecionar uma pessoa, apresentar seu nome e **somente as áreas autorizadas** (por exemplo, Cuidados, Desenvolvimento, Histórico, Resumo). Permitir trocar de pessoa ou voltar à visão geral sem percorrer uma cadeia de links de retorno.
- **Contexto e estado:** indicar a pessoa e a área ativa, preservar orientação ao transitar por telas, garantir foco/teclado/ARIA para navegação e menu móvel. Destinos inexistentes ou não autorizados não devem ser apresentados como atalhos operáveis.
- **Separação de responsabilidades:** "Gerenciar família" cobre gestão de pessoas, convites e acessos; "Gerenciar cuidados" e criação de brincadeiras são ações dos respectivos módulos, sujeitas às permissões já vigentes.
- **Privacidade:** menu é consequência da autorização do servidor, nunca fonte de autorização. A condição `filtradoPorAutorizacao` não deve ser tomada isoladamente como prova de papel administrativo; revisar com Arquitetura a forma segura de determinar visibilidade. A decisão 1A de 29/11/2026 em M01 FUN-04 concede ao administrador responsabilidade nas áreas habilitadas das pessoas ativas da própria família, sem autoconcessão. O servidor continua decidindo as operações permitidas.
- Evitar duplicar "Início" e "Nossa família" como rotas/menus redundantes quando apontarem para o mesmo conteúdo: preservar rótulos úteis, com destino único e claro.

### 4.2 Administração familiar — organização visual aprovada

- Área administrativa com navegação local clara: **Pessoas** (consultar/adicionar), **Acessos e permissões** (entender quem acompanha quem e em qual responsabilidade) e **Convites** (convidar/ativação conforme fluxo existente).
- Não colocar todas as funções em um único `Accordion` extenso, nem misturá-las com cartões familiares. Usar seções, telas ou subnavegação proporcionais à complexidade real; não introduzir telas vazias ou formulários duplicados.
- **Acessos:** distinguir pessoa acompanhada, usuário com acesso, responsabilidade e escopo. Identificadores técnicos só para diagnóstico, jamais como principal rótulo. Não prometer listar, editar ou revogar autorizações até confirmar contratos e políticas vigentes.
- **Decisão transversal concluída:** `CT-20261116-001` está **APROVADA e DOCUMENTADA** no Módulo 01 (FUN-04/FUN-07). A gestão mostra quem acompanha quem por pessoa, área/papel e acesso autorizado; não cria matriz granular nem concede novas permissões. O status `PROPOSTA` nos registros antigos pertence à rodada histórica.

### 4.3 Hierarquia de ações e subnavegação contextual — decisão UX aprovada em 2026-11-16

**Origem:** reprovação expressa de experiência em testes de uso da família, após a homologação técnica R2. A reprovação da experiência não invalida os PASS de typecheck/smokes nem comprova uma falha de regras de negócio.

- **Tela principal de Cuidados:** deve ser enxuta e dedicada à rotina, horários, relatos pendentes e informações de acompanhamento realmente úteis. Retirar da composição principal formulários de criação e instruções longas sobre o uso do sistema.
- **Menu lateral contextual de Cuidados — escolha explícita do responsável pelo produto:** as áreas **Rotina**, **Medicamentos** e **Consultas e exames**, se autorizadas e úteis, devem aparecer como itens/subitens do menu lateral compartilhado, sob o contexto da pessoa. A entrada principal de Cuidados abre **somente a Rotina**, sem abas internas duplicadas nem navegação de categorias dentro do conteúdo. **Adicionar medicamento** e **Adicionar consulta** pertencem às respectivas áreas e não aparecem como formulários permanentes na Rotina.
- **Saudação da Rotina aprovada:** substituir a pilha de títulos e instruções (como “Rotina da Vovó” / “Hoje” / “Para acompanhar hoje” / “Os cuidados do dia...”) por **uma frase acolhedora, curta e contextual** com o nome cadastrado da pessoa acompanhada, por exemplo: **“Vovó, olha o que temos para hoje!”**. Não fixar “Vovó” no código nem duplicar a saudação com outro título de conteúdo. Os cartões autoexplicativos exibem horário, item, estado e ação; não adicionar texto didático quando a interface já comunicar a ação. Preservar instruções indispensáveis à segurança, ao consentimento e à confirmação do relato. A frase pode ser ajustada para nomes/formas de tratamento diferentes, com linguagem natural, sem presumir parentesco ou que o usuário autenticado seja a pessoa acompanhada.
- **Cadastro de medicamento — seleção de horários aprovada (UX):** o padrão oferece **um único seletor por dose**, com opções de horas cheias (`00:00` a `23:00`), não controles separados de hora/minuto. Se a orientação vigente exigir minuto específico, disponibilizar **“Outro horário da prescrição”** para informar o valor exato, sem arredondar. Exibir exatamente tantos seletores quanto o número de doses por dia informado; não distribuir doses automaticamente nem inferir intervalo clínico. Todos os horários devem ser exibidos para revisão e conferidos explicitamente com a orientação vigente antes da ativação de lembretes. Não acrescentar etapa artificial nem repetir dados já informados. Preservar integralmente CUI-F01 v1.3 e as regras de prescrição, autorização e persistência.
- **Lista de medicamentos — decisão UX aprovada:** o item **Medicamentos** do menu lateral exibe primeiro os medicamentos cadastrados (priorizar os ativos), em cartões concisos com **nome, horários vigentes e indicação de uso contínuo ou por período** quando disponível. Cada cartão abre os **detalhes da programação**. Apresentar **Adicionar medicamento** como ação explícita para quem tenha permissão. Não espalhar botões **Editar / Suspender / Encerrar** por todos os cartões: reunir operações existentes e autorizadas **somente no contexto do medicamento selecionado**, com confirmação proporcional para ações que interrompem programação. Não inventar novas operações nem esconder informação essencial sobre vigência e histórico. A lista não deve replicar a Rotina nem exigir digitação de dados já cadastrados.
- **Uma navegação, sem menus paralelos:** estender o menu lateral contextual já existente no AppShell; no celular, os mesmos destinos ficam no Drawer da navegação global. Não criar uma segunda barra de abas, um menu flutuante ou menu administrativo. Evitar submenu profundo e links redundantes; garantir acesso rápido à Rotina sem abrir o menu a cada relato.
- **Reutilização do padrão:** Desenvolvimento apresenta brincadeiras e participação primeiro; criação de brincadeira e gestão de recompensas ficam em ações secundárias do módulo. Evolução apresenta histórico/resumo primeiro, e filtros/exportação somente no contexto apropriado. Gestão familiar continua exclusivamente em Gerenciar família.
- **Confirmações contextualizadas:** relatos sobre medicamentos e participação em brincadeiras possuem ícones, rótulos, hierarquia e feedback distintos, preservando exatamente as escolhas, consequências, persistência e permissões atuais. Ícones complementam, não substituem texto nem representam punição.
- **Identidade e concisão:** usar uma família consistente de ícones com rótulos, tokens Mantine existentes, cartões com funções visuais distintas (informação, item acionável, estado, gestão), contraste e foco. Eliminar títulos repetidos do cabeçalho, descrições autorreferentes (por exemplo, instruções sobre onde ficam formulários) e parágrafos que expliquem a arquitetura do sistema ao usuário. Manter apenas instruções realmente necessárias à segurança, uso correto e consentimento.
- **Limite de decisão:** esta é uma diretriz de **UX L2 aprovada quanto à organização de interfaces**. Não cria novas permissões, entidades, operações clínicas, regras de agendamento nem altera definição de participação/estrelas. Rotas/subtelas são opções de implementação a validar no desenho UX antes da esteira.
- **Três princípios inegociáveis do produto (fonte canônica: `docs/produto/DOCUMENTO-MESTRE.md` §2):** (1) **Evolução familiar:** acompanhar pessoas, rotinas, cuidados e desenvolvimento ao longo do tempo; (2) **Esforço mínimo:** registrar informações rapidamente, sem preencher dados repetidos; (3) **Organização sem cobrança:** lembrar, incentivar e acompanhar, sem transformar a rotina familiar em obrigação. **Critério de bloqueio UX:** se alimentar o sistema for trabalhoso, a experiência falha mesmo com testes técnicos verdes. Qualquer novo passo, campo, tela ou instrução precisa justificar valor real e não repetição.
- **Aceite:** primeiro validar propostas visuais das jornadas Cuidados e Desenvolvimento com responsável do produto; somente depois encaminhar implementação incremental via `task-routing`, acompanhada de testes técnicos e novo teste humano.

### 4.4 Experiências contextualizadas por responsabilidade — diretriz UX, 2026-11-16

**Motivação:** o responsável pelo produto explicitou que a experiência de quem **organiza**, de quem **planeja os cuidados** e de quem **registra a rotina** deve ser visualmente distinta, sem criar três aplicativos, duplicar componentes ou comprometer a navegação compartilhada aprovada na FUN-06. **Aparência e ações visíveis dependem sempre de autorização contextual efetiva, não somente do rótulo do perfil**.

- **Administrador — organizar a família:** acesso às telas de gerenciamento de pessoas, convites, responsabilidades, metadados mínimos de quem acompanha quem e estado do acesso. Desde a decisão 1A de 29/11/2026 (M01 FUN-04), atua como Responsável nas áreas habilitadas das pessoas ativas da própria família, sem autoconcessão. Recursos de acompanhamento aparecem no contexto autorizado, não na tela de gestão.
- **Responsável — planejar e acompanhar:** dentro da pessoa/domínio autorizado, pode visualizar e gerenciar medicamentos e horários, consultas, exames, atividades/desafios e relatórios já previstos nas especificações, sem se tornar gestor de autorizações familiares por isso. O fluxo de cadastro permanece separado da Rotina; controles de programação ficam na área secundária correspondente.
- **Integrante — participar e registrar:** a interface cotidiana é direta, dinâmica, orientada aos cuidados realmente previstos e autorizados; pode apresentar marcação/relato de doses, **campo de observação diária opcional na própria Rotina**, e envio de arquivo/exame **somente se a operação e o escopo já estiverem autorizados**. Não exibir formulários de cadastro ou edição de programação, administração familiar ou dados de outras pessoas. Evitar criar relatórios de turno, obrigações diárias de observação ou coleta excessiva; observações são opcionais e contextuais, sem prometer endpoint novo.
- **Navegação:** o mesmo AppShell/Drawer serve a todos; o que muda são destinos, conteúdos, ações e prioridades conforme perfil combinado com autorizações existentes. O início contextual do terceiro perfil deve priorizar Rotina e poucos toques para reportar, enquanto o Responsável pode acessar programação em Medicamentos/Consultas no menu lateral. Não renderizar itens vazios ou indisponíveis; o backend continua exigindo permissão em cada operação.
- **Vocabulário aprovado por Produto:** **Integrante** substitui **Colaborador** como rótulo do terceiro perfil de experiência na interface e nos textos funcionais. É nome de participação operacional, **não indica parentesco**. Em convites e identificação, preservar o vínculo específico **familiar** ou **colaborador(a) externo(a)/contratado(a)**. Não renomear enums/roles técnicas nem ampliar permissões por consequência do rótulo.
- **Limites que continuam exigindo decisão de Produto:** conceder ao Integrante upload de exames ou registros de observação não autorizados hoje; ampliar relatórios de administrador; criar permissões, endpoints ou obrigações de dados. A aprovação do rótulo **não autoriza** novas capacidades. Consultar Produto e Arquitetura somente diante de lacuna efetiva.

**Direção visual aprovada em 2026-11-17:** usar a **visão do Integrante como referência de simplicidade** para a plataforma inteira. Para Integrante, começar pela Rotina contextual da pessoa acompanhada com cartões de horário/estado/ação e registro em poucos toques; **nenhum cadastro, administração ou configuração** em sua experiência padrão. Para Responsável, preservar a mesma Rotina limpa, disponibilizando Medicamentos, Consultas e outras configurações autorizadas exclusivamente em destinos do menu lateral contextual, e não em cartões adicionais da Rotina. Para Administrador, priorizar pessoas, convites, vínculos e relação quem acompanha quem na gestão; acompanhamento ocorre no contexto da pessoa, conforme 1A e verificações do servidor. Para a própria Vovó com conta, priorizar leitura e relato de sua rotina conforme autorização, **sem novo perfil administrativo**. Se houver responsabilidades acumuladas, compor apenas ações efetivamente autorizadas, evitando telas duplicadas.

**Microinterações aprovadas:** observações de apoio são opcionais, curtas e contextuais; não exigir relato de turno nem justificativa por ausência de marcação. Relatos sobre medicamentos só alteram estado após confirmação explícita e sucesso real da persistência; falhas deixam a ocorrência sem confirmação. Anexos/exames somente quando operação e escopo estiverem previstos e autorizados. A orientação aprovada é de **design**, não prova de implementação ou homologação de UX no aplicativo.

**Critérios de aceite de UX:** comparar as mesmas jornadas com três contextos de autorização; o terceiro perfil consegue registrar uma ocorrência com poucos toques e sem ver cadastros; Responsável encontra configurações somente no contexto adequado; Administrador gerencia família sem misturar conteúdo sensível na gestão, e acompanha áreas habilitadas no contexto da pessoa conforme 1A; estados de falha de gravação e permissões revogadas permanecem corretos.

### 4.5 Consultas e exames — direção UX aprovada em 2026-11-17

- **Uma única área no menu lateral contextual:** `Consultas e exames`, com itens visualmente distinguíveis por ícone, rótulo, data e estado. Não criar vários menus para recursos pequenos nem exibir cadastros permanentes na Rotina.
- **Listar antes de cadastrar:** mostrar compromissos e exames autorizados de modo conciso; tocar um item abre detalhes. Ações de agendar/editar/cancelar/concluir ficam disponíveis no contexto de **Responsável** legitimamente autorizado, não repetidas em cada cartão.
- **Agendamento mínimo:** seguir os campos de CUI-F05 na especificação do Módulo 02. Escolha fácil de hora cheia como padrão visual, com possibilidade de horário exato sem arredondamento caso a consulta esteja marcada em minutos específicos. Não duplicar informações nem pedir dados clínicos desnecessários.
- **Exame:** seguir os campos de CUI-F06 na especificação do Módulo 02, com vínculo à consulta se disponível. Exibir arquivos apenas quando autorizados; não interpretar resultados nem tratá-los como orientação clínica.
- **Integrante:** ver somente compromissos pertinentes à pessoa acompanhada e ações de registro/anexo **se já previstas e autorizadas**, sem controlar agendamentos nem acessar documentos sensíveis por presunção. Envio de exames/observações por esse perfil exige confirmação de operação autorizada e contrato existente; este aceite de UX não concede uma nova permissão.
- **Administrador:** aplica-se a decisão 1A (M01 FUN-04) para áreas habilitadas da própria família; consulta, exame e anexo continuam sujeitos às verificações contextuais de operação.
- **Estados de persistência:** nunca exibir conclusão de upload/agendamento sem confirmação do servidor; oferecer erro compreensível, sem duplicar registro ao tentar novamente.

**Fluxos validados como direção UX em 2026-11-17:** para o **Responsável autorizado**, agendamento solicita os campos mínimos definidos em CUI-F05; revisão simples antes de salvar, sem exigir médico, endereço, telefone ou observações. O horário apresenta horas cheias selecionáveis com opção de horário exato quando necessário. Para **registro de exame**, seguir a obrigatoriedade definida em CUI-F06; um **Integrante** somente vê a opção de registrar/anexar se a autorização e a operação já existirem. Não exigir texto após anexar, não obrigar data desconhecida e não ampliar acesso ao documento. Em ambos os casos, confirmar sucesso apenas após persistência real, sem duplicar gravações. Os protótipos não representam prova de contrato, capacidade ou permissão efetiva.

**Próximo desenho:** Apoio e companhia (CUI-F07) com registro rápido, observação opcional e nenhum relatório de turno, comparando Integrante e Responsável.

### 4.6 Apoio e companhia — simplificação funcional aprovada em 2026-11-17

- **Não criar área nem menu de Apoio e companhia:** as categorias ilustrativas anteriores (companhia/conversa, passeio, ajuda, outro) **foram rejeitadas** para a rotina do Integrante. Registro de eventos relevantes acontece pelo **único campo de observação opcional na Rotina da pessoa acompanhada**. Não pedir categoria, data ou pessoa novamente; aproveitar contexto e momento do registro. Deixar vazio não gera pendência.
- **Integrante (quando autorizado):** vê medicamentos/compromissos necessários e o campo de observação discreto; ação de salvar disponível somente se houver texto. Não exigir revisão para um texto simples; aguardar confirmação real da persistência e não apresentar sucesso fictício.
- **Responsável:** mantém a mesma Rotina despoluída, com opção de observação quando autorizado, mas acessa os cadastros e alterações de medicamentos/consultas **somente pelo menu lateral**, além da consulta ao histórico/Evolução autorizados. Não duplicar os menus como cartões de configuração na Rotina.
- **Administrador:** consulta observações no contexto de Cuidados autorizado conforme decisão 1A e verificações de operação, nunca por parentesco ou entre famílias.
- **Histórico e segurança:** observação registrada aparece automaticamente no histórico autorizado com autoria e momento, sem repetir entrada; preservar correções e registros passados. Antes de codificar, verificar se o contrato existente de apoio recebe texto livre sem categorias. Se não, Arquitetura deve validar a menor adaptação de contrato necessária, sem ampliar permissões por padrão.
- **Princípios:** o objetivo é registrar acontecimentos úteis, não monitorar uma trabalhadora nem cobrar preenchimento diário. Nenhum placar, meta ou aviso de observação ausente.

## 5. Regras de interação reutilizáveis

1. **Ação mais frequente primeiro**; revelar configuração e campos opcionais sob demanda, com rótulos explícitos.
2. Cartão de ocorrência de medicamento inteiro clicável; o toque **abre opções**, nunca registra sozinho. Em celular, preferir painel inferior (`Drawer`), preservando cancelamento, foco, retorno de foco, tecla Escape, leitura por tecnologia assistiva e fallback em desktop.
3. Para registro de medicamento, mostrar claramente nome/horário e escolhas **Informou que tomou**, **Informou que não tomou** e **Cancelar**. `Sem confirmação` é ausência de relato, não julgamento de falha. Não oferecer instrução de dose nem inferir tratamento.
4. Após enviar operação, mostrar andamento e impedir reenvios acidentais. **Só mostrar sucesso após persistência confirmada**; falha deve ser explícita e manter os dados digitados. Em incerteza de rede, não afirmar que foi salvo.
5. Estados: carregamento legível sem salto excessivo; vazio com mensagem contextual e próximo passo autorizado; erro com recuperação possível; sucesso discreto e claro.
6. Campos com rótulo persistente, tipo correto, ajuda breve se indispensável, validação junto ao campo; formulário de criação não permanece aberto quando não é ação principal.
7. Mensagens: linguagem familiar, direta, respeitosa; evitar `FF-04`, `FAM-R10`, `ACE-05`, `ADR-009`, UUID, token bruto e jargão clínico/técnico nas telas normais.
8. O usuário só visualiza informações e ações autorizadas. Não mostrar cartão, resumo, prévia, indicadores, anexos ou avisos sensíveis sem autorização. Não presumir direitos pelo vínculo ou rótulo visual; aplicar o alcance administrativo vigente da decisão 1A.
9. Comunicação sem cobrança, pressão ou punição; não usar vermelho/âmbar para ausência de registro sem erro real.
10. A navegação deve permitir retorno ao contexto da **pessoa**; não direcionar arbitrariamente todo histórico para o módulo de cuidados.

### Regras da V2 (aprovadas em 2026-12-04)

- **Singular e plural:** toda contagem concorda com a quantidade ("1 estrela", "2 estrelas", "1 dia", "1 pessoa"). Rótulos que tratam de um item usam o singular ("Novo remédio", "Adicionar exame"). Uma função única de plural evita repetição no código.
- **Erro de validação em pop-up:** quando uma ação não pode ser concluída por um dado a corrigir, a mensagem aparece **onde a pessoa está olhando**: um painel que sobe da parte de baixo no celular (`Drawer`) ou um diálogo no desktop. Ele tem título curto com o problema, uma frase com a correção, uma dica quando ajudar e um botão que fecha e leva o foco ao campo. O campo fica marcado, com a mensagem junto a ele. Erros de rede ou de servidor continuam em aviso, sem perder o que foi preenchido. Nunca depender de rolar a página até o topo para ver o erro.

## 6. Responsividade e acessibilidade

- Celular: coluna única por padrão, cartões e ações confortáveis, painel inferior para escolhas rápidas; evitar rolagem horizontal.
- Desktop: largura de leitura controlada; grades de cartões quando houver espaço; modais/painéis proporcionais; não transformar todo o produto em dashboard.
- Considerar 320px, 375px, 390px, tablet e desktop; zoom 200%, fontes maiores, teclado, leitor de tela, preferência por movimento reduzido.
- Contraste de texto normal >=4.5:1 e de texto grande >=3:1; foco visível, sem perda de contexto; estado e erro informados por texto e não só cor.
- Conferir rótulos, áreas de toque, ordem de tabulação, fechamento/retorno de foco do Drawer/Modal e mensagens acessíveis.
- Não expor dados sensíveis em notificações de tela bloqueada por padrão.

## 7. Critérios de aceite transversais de UX

- [ ] Pessoas autorizadas são o ponto de partida; administração não compete com rotina.
- [ ] Desktop usa navegação lateral; celular usa Drawer; seção da pessoa selecionada indica somente áreas autorizadas e estado ativo.
- [ ] Gestão familiar está centralizada, sem botões/formulários administrativos repetidos nas áreas de acompanhamento.
- [ ] Informações de autorização exibidas ao administrador não excedem contratos e acessos aprovados.
- [ ] A ação principal de cada tela é reconhecível sem ler instruções técnicas.
- [ ] A Rotina começa por uma única saudação contextual com o nome da pessoa acompanhada, sem repetir “Rotina”, “Hoje” e descrições autoexplicativas.
- [ ] Lista de medicamentos mostra nome/horários/vigência de modo compacto, abre detalhes e concentra ações de gestão autorizadas no medicamento selecionado, sem botões destrutivos em todos os cartões.
- [ ] Cadastro de medicamento tem seleção única por dose (hora cheia por padrão, opção para hora exata prescrita), sem distribuição automática nem arredondamento; revisão de todos os horários antes da ativação.
- [ ] A entrada de Cuidados mostra apenas a Rotina (incluindo observação opcional autorizada); Medicamentos e Consultas e exames ficam no menu lateral contextual (Drawer global no celular), sem abas duplicadas no conteúdo ou menu de Apoio.
- [ ] Rotina de Cuidados não contém formulários de criação permanentes; cadastro de medicamentos/consultas está no contexto da área correspondente.
- [ ] Registros frequentes são rápidos e sem entrada duplicada; nenhuma explicação ou etapa supérflua obriga a família a alimentar o sistema.
- [ ] Desenvolvimento e módulos similares separam acompanhamento e criação/gestão sem adicionar menus globais redundantes.
- [ ] Ícones semânticos e rótulos tornam as ações e estados distinguíveis; as telas não repetem títulos ou explicações do sistema.
- [ ] Confirmações de Cuidados e Desenvolvimento são visualmente diferentes e preservam regras e feedback de persistência.
- [ ] Operações frequentes requerem poucos passos e evitam redigitação.
- [ ] Cada estado (vazio, loading, erro, sucesso, sem confirmação) é compreensível.
- [ ] Não há feedback de sucesso antes da persistência; erro de rede é explícito.
- [ ] Funciona em celular e desktop e com teclado/leitor de tela; verificar contrastes reais.
- [ ] Componentes e tema são reutilizados; sem CSS arbitrário por tela.
- [ ] Nenhum conteúdo sensível é exibido fora da autorização existente.
- [ ] Não há alteração funcional não aprovada nem registro duplicado para histórico.
- [ ] Revisão visual final com capturas reais + teste com familiares; proposta aprovada não equivale a homologação.

### Desenvolvimento da Laurinha — experiência única aprovada em 2026-11-18

- **Uma experiência de uso, sem alternância Integrante/Responsável no módulo 03.** Diferenciar apenas ações realmente autorizadas: todos os adultos com acesso pertinente encontram a mesma lista de brincadeiras e o mesmo fluxo de participação; quem pode organizar dispõe adicionalmente de **Criar brincadeira** e **Gerenciar recompensas** em contexto secundário, sem modo separado nem formulário competindo com atividades.
- **Fluxo principal:** Explorar/Guardadas → abrir brincadeira → ler instrução curta, materiais se houver → após vivência presencial, registrar **Concluiu** ou **Participou**, mantendo observação opcional e registro rápido. Guardar nunca cria prazo ou pendência. Não solicitar foto, prova, justificativa ou preenchimento diário.
- **Estrelas:** saldo pequeno e compreensível, sem ranking ou cobrança. Resultado confirmado apenas após persistência real da participação e movimento automático da tabela DEV-F05; não conceder pontos no cliente por efeito visual. Reenvio não duplica execuções/estrelas; uma nova execução legítima é permitida.
- **Recompensas:** escolha e resgate, quando autorizados, devem ser distinguíveis do cadastro/gerência, sem impor catálogo ou resgate digital como requisito de participação. Respeitar custo histórico, saldo e confirmações pertinentes.
- **Autorização e privacidade:** não exibir ações nem dados infantis não autorizados; o rótulo visual Integrante não concede autorização; para Administrador, aplicar o contrato vigente da decisão 1A (M01 FUN-04), sem extrapolação. Colaboradora externa da Vovó não recebe acesso por presunção. A experiência única **não altera o contrato de perfis**, vínculos ou permissões.
- **Resultado e reconhecimento aprovados em 2026-11-18:** depois da confirmação efetiva do registro de `Concluiu` ou `Participou`, apresentar feedback alegre e discreto com nome da brincadeira, resultado e quantidade **real** de estrelas concedidas pelo servidor. Não inventar pontos antes de persistir, não fazer a animação mascarar erro, não gerar confirmação extra para visualizar estrelas. Diferenciar iconografia de `Concluiu` e `Participou`, sem julgamento de desempenho.
- **Saldo e recompensas aprovados em 2026-11-18:** saldo visível mas compacto, próximo à experiência de brincadeiras; recompensas acessadas em destino secundário simples, sem sugestão de resgate obrigatório nem bloqueio de brincadeiras. Distinguir **ver/escolher/resgatar** de **cadastrar/gerenciar**; só exibir cada ação se efetivamente autorizada. Resgate pede confirmação proporcional e atualiza saldo após persistência; nunca permitir saldo negativo nem cobrança sobre criança. Não expor matriz de permissões ou trocar perfil para organizar.
- **Limites de validação:** esta direção de UX foi aprovada, mas **não** é homologação da tela implementada, nem mudança de pontuação, requisitos, autorização ou contrato. As regras funcionais de DEV-F04..F06 continuam prevalecendo. O estado corrente da V1 é mantido em `docs/produto/STATUS-E-ESCOPO.md`.

## 8. Governança de decisões

- **Governança:** `docs/produto/GOVERNANCA.md` é a fonte do processo de decisão, com níveis L1/L2/L3 e CT v1.
- **UX autônoma:** cores, tipografia, hierarquia, disposição, rótulos, feedback e interação compatível com regras aprovadas.
- **Produto obrigatório:** nova regra, mudança de permissões ou visibilidade sensível, lógica clínica, frequências, histórico, novas obrigações e funcionalidades.
- Divergência documental/código: especificação funcional prevalece para o comportamento; registrar dependência, não completar regra por suposição.
- Evitar aprovações por detalhe; revisar um conjunto coeso. Preservar esta fonte única, sem duplicá-la integralmente nos documentos de módulo.

## Navegação por pessoa e conta

Início abre a família. No contexto da pessoa, Cuidados reúne Rotina, Medicamentos e Consultas e exames. Desenvolvimento abre a Biblioteca e reúne Recompensas e Cadastros conforme autorização. Histórico e Resumo são destinos diretos. Desktop e celular usam o mesmo menu. Configurações reúne a identidade da conta em Meu perfil e a gestão familiar para quem tem permissão. Cards abrem o acompanhamento autorizado. Links anteriores preservam pessoa e filtros. O login identifica a família pelo nome.
