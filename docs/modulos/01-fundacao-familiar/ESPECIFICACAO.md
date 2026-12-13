# Módulo 01 — Fundação Familiar

**Versão:** especificação funcional v1.13 — evolução de boas-vindas públicas e apresentação por perfil (seção 19, PIL-P01), aprovada em 2026-12-13 para planejamento pós-V2; v1.12 — desativação de pessoa (seção 18) aprovada em 2026-12-04, substituindo a remoção da decisão 4A de 29/11; v1.11 — preparação para o lançamento (seção 17: apresentação no primeiro acesso, sugestões e acesso de operação) aprovada em 2026-11-27 e encerrada em 2026-12-04; v1.10 (data de nascimento, seção 16) aprovada em 2026-11-25; v1.9 (E2) aprovada em 2026-11-22
**Status funcional:** regras anteriores e recorte E2 v1.9 aprovados pelo Produto; estado do código, evidências e homologação em `docs/produto/STATUS-E-ESCOPO.md`.

## 1. Objetivo

Cadastrar pessoas, organizar vínculos e responsabilidades, conceder acessos seguros e oferecer uma página inicial simples e centrada em pessoas.

## 2. Conceitos

- **Família:** espaço organizador e limite dos dados de seus participantes; evolução pós-V1 admite várias famílias isoladas no mesmo sistema e banco.
- **Pessoa:** integrante ou colaborador externo, com ou sem login.
- **Conta:** credencial pessoal vinculada a uma única família, conforme FUN-08.
- **Participação/vínculo:** relação com a família; não é permissão.
- **Autorização:** alcance permitido para usuário, pessoa acompanhada e módulo.

## 3. Funcionalidades

### FUN-01 — Adicionar pessoa

Nome é suficiente para cadastro inicial. Data de nascimento, vínculo e foto podem ser adicionados depois conforme necessidade. Não exigir conta.

### FUN-02 — Perfil individual

Exibir dados básicos e entradas para áreas autorizadas; completar dados progressivamente.

### FUN-03 — Convites

Somente administrador inicial convida no MVP. Vincular conta a pessoa existente ou nova pessoa externa; selecionar responsabilidade e pessoa-alvo. Convite com validade e controle de uso. Na E2, gerar link para compartilhamento manual pelo administrador, conforme seção 15; envio automático de mensagem fica adiado.

### FUN-04 — Autorizações

**Experiência do MVP:** a família gerencia **pessoas, responsabilidades simples e quem acompanha quem**, utilizando três perfis apresentados na interface: **Administrador**, **Responsável** e **Integrante** (rótulo aprovado em 2026-11-16, substitui **Colaborador** apenas na experiência). O sistema reutiliza internamente as autorizações contextualizadas por pessoa, domínio e operação já existentes; os três perfis são uma **simplificação de apresentação**, não novos papéis ou novas concessões automáticas. **Integrante (perfil de experiência)** não é sinônimo de **integrante familiar (vínculo)**: inclui também colaborador externo legitimamente autorizado, sem alterar seu vínculo, contratos ou direitos.

- **Administrador:** organiza pessoas, convites e vínculos de acompanhamento. Pode consultar **metadados mínimos das autorizações que administra** (nome/identificação compreensível do participante, pessoa acompanhada, papel e situação ativa). **Desde 29/11/2026 (decisão 1A):** todo administrador da família atua como **responsável** nas áreas habilitadas de **todas** as pessoas dessa família — atuais e futuras — desde o primeiro acesso, sem precisar conceder permissão a si mesmo. O alcance permanece restrito à própria família.
- **Responsável:** acompanha e organiza as atividades da **pessoa para a qual possui autorização**, dentro do domínio permitido (por exemplo, cuidados ou desenvolvimento), sem herdar acesso a outras pessoas.
- **Integrante:** consulta a rotina e registra ocorrências **somente onde autorizado**; em contexto permitido, pode registrar apoio/observações simples e enviar arquivos/exames quando a operação estiver prevista e autorizada. Não administra pessoas, cria programações nem altera prescrições por padrão. Não é obrigado a registrar relatórios de turno ou justificar ausência de marcações.

A interface **não** oferece no MVP matriz por operação, perfis personalizados, exceções avançadas por campo/documento ou painel de auditoria. Ações seguras continuam controladas pelas verificações contextuais existentes. O papel de administrador concede acesso de responsável na própria família (decisão 1A); não cria matriz livre nem acesso entre famílias. Responsabilidades técnicas podem acumular quando legitimamente concedidas; a interface permanece simples.

O administrador pode **adicionar ou retirar um participante** do acompanhamento permitido usando os mecanismos existentes de convite, autorização e revogação. Revogação bloqueia novas operações e sessões afetadas, preservando histórico e autoria.

**CT-20261116-001:** visão administrativa mostra somente **quem acompanha cada pessoa, em qual papel e se o acesso está ativo**. Convite pendente não é acesso ativo. A listagem detalhada de operações/escopos permanece interna e não é requisito de UI do MVP.

**Distinção obrigatória para nomenclatura:** nas telas de convites e acessos, exibir o **perfil de participação** e o **vínculo real** separadamente quando relevante. Um colaborador externo contratado pode usar a experiência Integrante sem ser apresentado como familiar. Se uma pessoa acumular responsabilidades legítimas, a interface apresenta os recursos autorizados sem duplicar contas ou alterar direitos.

### FUN-05 — Página inicial

Cartões de pessoas visíveis conforme autorização, com breve resumo relevante, navegação por pessoa e UX mobile-first. Não incluir lista universal de tarefas.

### FUN-06 — Experiência móvel centrada nas pessoas

A plataforma deve priorizar uso no celular e também funcionar no computador. A entrada principal apresenta cartões das **pessoas autorizadas**, com o próximo cuidado ou ação realmente útil; não adotar uma navegação centrada em listas técnicas de módulos. Fluxos frequentes exigem poucos toques, textos claros, botões confortáveis e bom contraste.

A estrutura básica de navegação permanece consistente para todos; **conteúdos e operações** variam de acordo com as responsabilidades e autorizações. Não criar aplicativos ou configurações de navegação distintos para cada perfil no MVP. Em conexão instável, comunicar claramente quando uma operação não foi salva; não mostrar sucesso antecipadamente. PWA versus aplicativo móvel nativo permanece decisão técnica a validar pela capacidade de entregar essa experiência.

### FUN-07 — Privacidade compreensível, sem excesso de configuração

- Distinguir **vínculo familiar**, **responsabilidade** e **autorização**. O papel de administrador concede acesso de responsável às áreas habilitadas das pessoas da **própria** família (decisão 1A, 29/11/2026); não amplia acesso a outras famílias nem altera os limites dos demais perfis.
- Exibir **três perfis simples** (Administrador, Responsável, Integrante) e o vínculo de acompanhamento. Não oferecer configuração granular por operação no MVP; manter a autorização contextual internamente, sem inventar concessões.
- A Vovó, sendo adulta independente, deve **compreender quem acompanha seus cuidados**. Quando possuir conta e acesso próprio, pode consultar em modo **somente leitura** os nomes e papéis dos participantes com autorização ativa relacionada aos seus próprios dados. Se não tiver conta, não é obrigada a criá-la apenas para isso; a informação pode ser explicada por responsável legitimamente autorizado. Essa consulta não concede poderes de administração; escolhas de compartilhamento respeitam as autorizações e condições legítimas. Seu histórico clínico não se torna público aos familiares por presunção.
- A colaboradora acessa somente o necessário para a rotina autorizada da Vovó; não recebe dados da Laurinha nem todos os documentos médicos por padrão.
- Listagens, cartões, resumos, anexos, avisos e exportações devem obedecer às autorizações. Dados sensíveis não podem vazar por prévias, contagens ou notificação de tela bloqueada.
- Notificações **discretas por padrão**; apresentação detalhada somente quando expressamente escolhida e permitida. Não pressupor que o bloqueio de tela impedirá toda exposição em dispositivos compartilhados.
- Retirada de autorização bloqueia novas operações protegidas e preserva rastreabilidade legítima. A interface explica a alteração sem telas desnecessárias.

### FUN-08 — Acesso por família

**Decisão L3 APROVADA pelo responsável do Produto em 2026-11-21.** O sistema atende famílias distintas no mesmo banco. Cada conta pertence a uma única família e cada participante com acesso mantém credencial pessoal. A entrada acontece pela URL da família, usando sua identificação legível para selecionar o contexto.

O servidor valida que a conta autenticada pertence à família selecionada antes de responder às operações daquele espaço. Pessoa-alvo, convites, autorizações, anexos, registros, relatórios e futuras solicitações de IA devem respeitar esse mesmo limite. Uma alteração de URL ou identificador de recurso não transfere a sessão nem concede acesso a outra família.

Após o login, a navegação segue os contextos de pessoas e áreas autorizadas dentro da família da conta. A proposta anterior de conta global compartilhada entre famílias está substituída. O detalhamento técnico da URL e dos contratos deve reutilizar a relação existente Usuario/Pessoa/Familia quando suficiente.

### FUN-09 — Boas-vindas e criação da família

Permitir iniciar pela raiz ou por `/f`, cadastrar uma nova família e sua primeira conta pessoal administradora e obter o endereço de acesso na confirmação. E-mail permanece identificador de login; não enviar mensagem de e-mail nesta etapa. Regras e aceite na seção 14.

### FUN-10 — Apresentação no primeiro acesso

No primeiro login de cada conta, apresentar em poucas telas o que é a plataforma, como funciona e, para o administrador, como configurar a família. A apresentação muda conforme o perfil de experiência, pode ser pulada e pode ser revista em **Configurações → Como funciona**. Regras e aceite na seção 17.

### FUN-11 — Sugestões

Qualquer pessoa com conta pode enviar uma ideia ou relatar um problema em **Configurações → Enviar sugestão**. As sugestões são lidas pelo operador da plataforma em uma página própria, só de leitura, sem acesso a dados das famílias (ADR-019). Regras e aceite na seção 17.

### FUN-12 — Desativar pessoa

O administrador desativa uma pessoa da própria família, que sai da lista de pessoas e perde os acessos, com o histórico preservado. O criador da família é protegido. Regras e aceite na seção 18.

## 4. Fluxos

1. **Cadastro:** administrador → adicionar pessoa → nome → vínculo opcional → salvar → cartão de pessoa.
2. **Convite colaboradora:** administrador → pessoa externa → contato → responsabilidade de cuidados + Vovó → enviar → ativar → visualizar só contexto autorizado.
3. **Revogação:** administrador → acesso → revogar → novas operações bloqueadas imediatamente; registros anteriores permanecem.
4. **Navegação:** autenticar → cartões permitidos → pessoa → áreas autorizadas.

## 5. Regras

| ID | Regra |
|---|---|
| FAM-R01 | Pessoa pode existir sem login |
| FAM-R02 | Apenas administrador inicial envia convites |
| FAM-R03 | Parentesco não concede autorização automática |
| FAM-R04 | Usuário pode acumular responsabilidades |
| FAM-R05 | Acesso depende de família, pessoa-alvo e operação |
| FAM-R06 | Colaboradora externa só acessa dados autorizados |
| FAM-R07 | Revogação invalida sessões afetadas |
| FAM-R08 | Remover acesso não apaga histórico |
| FAM-R09 | Campos opcionais não impedem cadastro |
| FAM-R10 | Cartões e conteúdos são filtrados por autorização |
| FAM-R11 | Backend valida todas as operações protegidas |
| FAM-R12 | Dados de famílias diferentes permanecem isolados |
| FAM-R13 | Cada conta pessoal pertence a uma única família; sessão e URL devem concordar com essa família |

## 6. Permissões de referência

- Administrador: pessoas, convites e visão simples de quem acompanha quem; atua como responsável nas áreas habilitadas de todas as pessoas da própria família (decisão 1A, 29/11/2026), sem ampliar acesso a outras famílias.
- Mikaela: desenvolvimento da Laurinha, conforme autorização.
- Colaboradora externa (perfil de experiência **Integrante**): somente rotina autorizada da Vovó; não acessar Laurinha, nem modificar prescrição. O vínculo continua **externo/contratado**, não familiar.
- Laurinha: não precisa possuir conta.
- Vovó: acesso próprio opcional, preservando autonomia.

## 7. Casos excepcionais

Convite expirado ou já utilizado; nomes parecidos; conta revogada durante sessão; tentativa de abrir URL sem autorização; alteração de responsabilidade; pessoa sem login. Mostrar mensagens claras e preservar informações, sem ampliar formulários.

## 8. Critérios de aceitação

- [ ] Cadastrar Vovó apenas com nome.
- [ ] Cadastrar Laurinha sem conta.
- [ ] Convidar colaboradora externa com autorização somente para Vovó.
- [ ] Negar acesso à Laurinha, inclusive URL direta, para colaboradora.
- [ ] Acumular responsabilidades em usuário autorizado.
- [ ] Revogar acesso e sessão sem apagar históricos.
- [ ] Mostrar somente cartões permitidos.
- [ ] Funcionar em telas de celular e computador, com navegação principal centrada nas pessoas, leitura confortável e ações rápidas.
- [ ] Aplicar a mesma navegação básica, restringindo conteúdos e operações a cada autorização.
- [ ] Apresentar somente Administrador, Responsável e Integrante na experiência de gestão, associados a pessoas acompanhadas; nenhuma matriz de permissões por operação ou perfis personalizados no MVP.
- [ ] Administrador autorizado identifica quem acompanha cada pessoa, papel e situação ativa, e atua como responsável nas áreas habilitadas das pessoas da própria família (decisão 1A), sem acesso a outras famílias.
- [ ] Pessoa acompanhada com conta pode entender quem possui acesso ativo aos seus próprios dados, sem adquirir administração.
- [ ] Convites pendentes não aparecem como acesso ativo; revogação mantém isolamento e histórico.
- [ ] Permitir compreender claramente quem pode acessar os cuidados da Vovó, preservando sua autonomia.
- [ ] Não vazar dados sensíveis por cartões, contagens, prévias, avisos ou telas bloqueadas.
- [ ] Em falha de conexão, informar que a operação não foi salva; não confirmar falsamente.
- [ ] Não solicitar dados sem necessidade funcional.
- [ ] Impedir vazamento de dados entre famílias.
- [ ] Autenticar pela URL da família e recusar conta/sessão pertencente a outra família.
- [ ] Trocar slug, pessoaId, anexoId ou relatório na requisição mantém a validação de família e autorização.
- [ ] Seleção pós-login apresenta somente pessoas e áreas da família da conta.

## 9. Integrações

Fornece identidade, família, pessoa, conta, autorizações e dados resumidos para os módulos de cuidados, desenvolvimento e acompanhamento. Não implementa medicamentos nem desafios.

## 10. Fora do escopo

Árvore genealógica, chat, Kanban, agenda genérica, controle financeiro/trabalhista, configurador complexo de permissões, SaaS comercial.

**Princípio de aceite:** cadastro e acesso devem exigir o mínimo de esforço, preservando segurança e autonomia.

## 11. Direção funcional aprovada — pessoa, conta, acompanhamento e entrada (2026-11-20)

**Origem:** nova homologação humana REPROVADA para a gestão administrativa do Módulo 01; análise do código e aceite explícito do Produto à recomendação de preservar distinção Pessoa/Conta/Autorização, permitir autoacompanhamento e múltiplos contextos e simplificar o fluxo. **Essa direção complementa FUN-01..FUN-07 sem substituir controles de acesso existentes.**

### Conceitos e invariantes

- **Pessoa acompanhada** é entidade de acompanhamento e histórico, **com ou sem** conta de login.
- **Conta/usuário** é identidade autenticada vinculada de forma segura à pessoa. E-mail/senha dizem respeito à conta, não à ficha de acompanhamento; senha é segredo escolhido/mantido pelo titular no fluxo autorizado, não fornecida pelo administrador.
- **Participação operacional** (acompanha a si, outros ou ambos) é derivada do conjunto de autorizações reais; **não** criar escolha exclusiva `Ator` vs `Integrante` como papel persistido, nem impedir acúmulo legítimo.
- **Responsabilidade** e **área** são concessões contextuais; **vínculo** (familiar/colaborador externo) não é permissão. Preservar rótulos de experiência Administrador, Responsável, Integrante sem confundi-los com tipo exclusivo.
- Nome permanece o único campo obrigatório no cadastro de uma pessoa; data de nascimento opcional é preferível a idade fixa. Criança ou pessoa acompanhada não precisa ter conta.

### Jornadas a especificar e homologar

1. **Criar pessoa sem conta:** informar nome; opcionalmente data de nascimento/vínculo; acompanhar via adulto legitimamente autorizado; sem senha ou e-mail obrigatórios.
2. **Habilitar acesso com conta:** identificar se a pessoa já existe; vincular a conta de forma confiável em vez de criar cadastro duplicado; convidar/ativar quando necessário, com senha definida pelo próprio titular, convite com prazo/uso único e autorização adequada. Não presumir que só conhecer e-mail prova identidade. Identificar como a pessoa aceita sua associação e quem pode iniciar o vínculo.
3. **Definir acompanhamento:** selecionar participante com conta, pessoa acompanhada, área e responsabilidade **dentre combinações efetivamente suportadas** (ADR-014). A mesma conta pode acompanhar a própria pessoa e outras pessoas, sem conceder acesso às demais por dedução; autorização efetiva validada no backend.
4. **Autoacompanhamento:** pessoa com conta encontra os próprios contextos permitidos, preservando as capacidades atuais do servidor conforme fechamento v1.5 abaixo. Programação e exportação seguem as responsabilidades contextuais existentes.
5. **Pós-login:** se existir um único contexto operacional, abrir diretamente a área correspondente; se houver mais de uma pessoa/área, oferecer escolha contextual simples; administrador sem área operacional autorizada abre gestão. Sempre fornecer navegação para alternar contexto autorizado, sem cair em tela vazia ou vazamento de acesso.
6. **Gestão e revogação:** deixar claro quem acompanha quem/área/função, não expor opções de operação granulares sem necessidade, revogar autorizações com invalidação de sessão e histórico preservado. A segurança da associação Pessoa↔Conta e do acesso direto a URL/API deve ser testada.

### Limites e compatibilidade

- A especificação v1.3 de cadastro progressivo permanece: **não** tornar e-mail, senha, data de nascimento ou tipo operacional obrigatórios para criar pessoa.
- **Não** tornar Ator/Integrante funções exclusivas, não criar quarto papel, não converter checboxes de funcionalidades em autorizações livres. O administrador recebe acesso de responsável na própria família conforme decisão 1A (29/11/2026); demais perfis continuam só com concessão explícita.
- A decisão anterior de mostrar cartões por pessoa em FUN-05/FUN-06 passa a ser **fallback para múltiplos contextos**, não uma etapa obrigatória quando houver apenas um contexto; UX define a transição minimizando toques.
- Não alterar Módulos 02/03/04 nem migrar usuários existentes sem plano e testes; não duplicar dados nem permitir tomada indevida de contas.

### Fechamento de Produto v1.5 — 2026-11-20

**APROVADO expressamente pelo responsável do Produto.** O sistema ainda não foi lançado e não possui usuários em utilização. A implementação desta demanda dispensa fluxo de migração, reconciliação ou associação de contas legadas. O fluxo ordinário de cadastrar pessoa e eventualmente habilitar sua conta deve manter a relação Pessoa/Usuario consistente e preservar o histórico, sem criar uma segunda pessoa para representar a mesma identidade. O vínculo de conta em novos cadastros pode reutilizar a pessoa criada nessa jornada. Contas e dados fictícios de teste devem ser tratados como dados de desenvolvimento; esta decisão não autoriza limpeza destrutiva automática.

**Autoacompanhamento mantém o comportamento efetivo atual.** A referência é `apps/api/src/autorizacoes/servico-autorizacoes.ts` em `develop` @ `89f47d38a5b6e5d05f8145545bfc6b2327f98db8`.

| Capacidade própria em Cuidados | Regra aprovada para esta entrega |
|---|---|
| Consultar cuidados e anexos próprios | Preservar os controles atuais de acesso próprio |
| Registrar relatos próprios | Preservar o controle atual |
| Cadastrar/alterar programação, organizar consultas/exames e exportar Cuidados | Exigir a responsabilidade contextual existente, como no servidor atual |
| Consultar Desenvolvimento próprio | Preservar o controle atual |
| Organizar Desenvolvimento, registrar participações/resgates e exportar | Preservar as verificações de cada operação existente |

A expressão “manter como está” confirma essas capacidades efetivas. Não tomar ausência de responsável selecionado como concessão automática de `responsavel_cuidados` ou `responsavel_desenvolvimento`. Uma responsabilidade legítima pode ter a própria pessoa como alvo, conforme catálogo ADR-014.

**Entrada contextual:** calcular contextos por pessoa e área usando capacidades efetivas do servidor, incluindo acesso próprio. Um contexto abre diretamente a área principal; vários contextos são apresentados em escolha simples agrupada por pessoa, com as áreas autorizadas. Administração permanece acessível para quem a possui; administrador sem contexto operacional abre gestão. Histórico/resumo continuam disponíveis conforme autorização no menu da pessoa e não precisam gerar uma escolha adicional obrigatória no login. Caso o próprio cadastro dê acesso às duas áreas pelos controles atuais, aplicar a escolha de múltiplos contextos. Evitar redirecionamentos por rótulo de perfil ou apenas pelo número de concessões explícitas.

**Critérios para a entrega:** cadastro mínimo sem conta obrigatória; ativação ordinária com relação consistente Pessoa/Usuario; conta que acompanha a si e/ou terceiros; entrada com um ou múltiplos contextos; isolamento por pessoa/família; diferenças entre leitura, registro e gestão; revogação e sessão; testes com dados fictícios e nova homologação humana.

**Encaminhamento funcional fechado:** as duas pendências levantadas no alinhamento (contas legadas e poderes de autoacompanhamento) estão resolvidas para este escopo. UX e Arquitetura podem detalhar e implementar a menor solução compatível pela esteira existente. Novas capacidades exigem decisão própria.

## 12. Delimitação pós-V1 aprovada — 2026-11-21

FUN-08 e FAM-R13 incorporam a correção expressa do responsável de que existe um login por família. A regra mantém contas pessoais com uma única família por conta e substitui a proposta de conta global apresentada no planejamento de evolução. Múltiplos contextos da seção 11 significam pessoas/áreas dentro da mesma família.

A base V1 homologada continua identificada em STATUS-E-ESCOPO.md. A operação com URLs de família e seus testes depende da entrega E1. A direção integrada das demais frentes foi posteriormente aprovada no Documento Mestre §15; os requisitos particulares de cada entrega continuam sujeitos ao seu fechamento. Aplicar os princípios do Documento Mestre e a política pré-uso do §13.

## 13. Recorte E1 — contexto familiar e isolamento

**Aprovação:** direção de Produto e sequência E1–E7 aprovadas em 2026-11-21 sobre o plano integrado v2.0, commit `9193f1660ec2fa06ebdd19d633cc83b86e3a828e`. Esta seção detalha FUN-08/FAM-R12/FAM-R13 para a primeira entrega, preservando FUN-01..07, o acesso próprio da seção 11 e a ADR-014.

### Escopo funcional

- Permitir criar uma nova família e sua primeira conta administradora pessoal pela tela de boas-vindas, conforme seção 14. Essa decisão substitui a exclusividade anterior do provisionamento privado. O utilitário existente pode continuar para desenvolvimento; a concessão genérica de responsabilidades não passa a criar administradores.
- Acessar a família por `/f/{slug}/entrar` e manter esse contexto na navegação protegida. Renomear a família não muda automaticamente seu endereço; edição de slug não integra a UI desta entrega.
- Autenticar credenciais somente quando a conta pertencer à família solicitada. A sessão conserva uma única família. A unicidade global de e-mail existente é preservada.
- Após autenticação, aplicar a entrada já aprovada: um contexto operacional abre diretamente; múltiplos contextos permitem escolher pessoas/áreas; administrador sem contexto operacional abre gestão.
- Criar e ativar convites somente para a família de origem. Trocar contexto, token ou identificadores não permite vincular conta, pessoa, autorização ou documento a outra família.
- Todas as operações privadas preservam limites de família, pessoa e capacidade, inclusive acessos diretos à API, resumos, contagens, anexos e PDFs. Revogação continua invalidando as sessões afetadas.

### Critérios de aceitação E1

| ID | Comportamento verificável |
|---|---|
| E1-ACE-01 | Criar duas famílias fictícias com contas administradoras distintas; colisão de endereço/e-mail é rejeitada sem estado parcial. O cadastro inicial só cria a administração da nova família e não permite alterar ou conceder administração em família existente. Complementado por E1-ENT-01..08. |
| E1-ACE-02 | Credenciais válidas da família A entram na URL A e são recusadas na URL B; autenticação inválida não identifica se outra conta existe. |
| E1-ACE-03 | Sessão A em URL B não mostra dados de A nem B; o usuário recebe orientação de acesso. Recarregar, voltar no navegador e trocar de conta não exibe conteúdo retido do contexto anterior. |
| E1-ACE-04 | A navegação e a entrada pós-login conservam a família em links, pessoas e áreas; administrador, responsável, integrante e autoacompanhamento mantêm seus limites vigentes. |
| E1-ACE-05 | Troca de familiaId/pessoaId/IDs de recurso nega leitura, escrita e vínculos entre famílias; inclui convites, contas e autorizações e não deixa alterações parciais. |
| E1-ACE-06 | Anexos, prévias, histórico, resumo, totais e PDF não revelam conteúdo ou existência de recursos de outra família, inclusive por URL direta. |
| E1-ACE-07 | Convite válido ativa somente na família de origem; token usado/expirado ou contexto trocado é recusado. Revogação bloqueia novas operações mantendo autoria e histórico. |
| E1-ACE-08 | Jornadas dos módulos 01–04 funcionam nas duas famílias após adaptação das rotas, com regressão técnica e homologação humana específicas da E1. |

### Fora da E1

Planos/cobrança, envio de mensagens de e-mail, recuperação de acesso por e-mail, troca de família na mesma conta, papéis novos, Integrante em Desenvolvimento, poderes adicionais de autoacompanhamento, reestruturação visual de acessos da E2, desativação de pessoas, visualizador novo de exames, jogos e IA. O cadastro inicial de família passou a integrar E1 pela decisão da seção 14.

### Execução

O detalhamento de execução E1 foi concluído; os requisitos funcionais deste documento prevalecem sobre planos históricos. Aplicar a política pré-uso do Documento Mestre §13, sem alterar invariantes de histórico, autorização e rastreabilidade durante a execução.

## 14. Boas-vindas, cadastro inicial e endereço de acesso

**Decisão L3 APROVADA pelo responsável do Produto em 2026-11-21.** Após reprovação humana da entrada da E1, o responsável aceitou a proposta de cadastro da família pela interface e esclareceu: dispensar **apenas o envio da mensagem de e-mail** neste momento. Nome, e-mail e senha da primeira conta continuam no cadastro. Esta decisão substitui a exclusividade do provisionamento privado da v1.7 §13; mantém conta pessoal em uma única família, login contextual e autorizações existentes.

**Adendo (13/12/2026):** o conteúdo das boas-vindas públicas evolui conforme a seção 19 (PIL-P01); os caminhos, a jornada e os dados mínimos abaixo permanecem vigentes.

### Jornada e dados mínimos

1. Visitante em `/` ou `/f` encontra boas-vindas com **Criar minha família** e **Acessar minha família**. As duas URLs oferecem o mesmo destino útil; não renderizar tela vazia, instrução técnica isolada ou atalho fixo para família de teste.
2. **Criar minha família** abre `/f/criar`. Pedir nome da família/espaço, nome do titular, e-mail e senha. Não exigir CPF, telefone, nascimento, parentesco ou cadastro de outra pessoa.
3. Sugerir endereço a partir do nome e permitir ajustá-lo antes de concluir, com prévia. Famílias podem ter nomes iguais, mas cada endereço é único. Resolver colisão com alternativa disponível, mantendo a decisão visível ao titular; unicidade deve ser garantida também ao persistir.
4. Criar família, pessoa do titular, conta e autorização de administrador de forma consistente. A pessoa do titular é reutilizada no acompanhamento próprio; não duplicá-la. Não exigir escolha de papel para a primeira conta.
5. Exibir confirmação com o endereço real `/f/{slug}/entrar` e ações **Copiar endereço** e **Acessar minha família**. Acessar leva ao login daquela família; não é necessário gerar sessão automaticamente ao cadastrar.
6. Em **Acessar minha família**, permitir informar o endereço/identificador familiar e seguir para seu login. Não listar famílias existentes. Endereço inválido oferece tentar novamente ou voltar às boas-vindas.
7. Login, convites, navegação e retorno usam o contexto real da família. O login pede e-mail e senha. Contas existentes não são vinculadas automaticamente a um novo cadastro por conhecer seu e-mail.

### E-mail e senha

- E-mail continua obrigatório na conta e globalmente único, conforme modelo vigente.
- O titular define sua senha no cadastro; a mensagem de confirmação não mostra nem envia essa senha.
- Nesta etapa não há envio, confirmação de endereço eletrônico, recuperação por e-mail nem dependência de SMTP/provedor. Não apresentar “e-mail enviado” ou “e-mail verificado”.
- O endereço de acesso é fornecido na própria confirmação. Mensagem por e-mail poderá ser evolução futura com escopo próprio.
- O cadastro não habilita uso público em produção por consequência; publicação do sistema permanece decisão separada.

### Fronteiras de autorização

A criação inicial só concede administração na família recém-criada pelo mesmo fluxo. Não aceitar familiaId de destino, papel arbitrário ou pessoa de outra família para essa operação. O papel administrativo mantém os limites da FUN-04 e ADR-014; o acesso próprio mantém a seção 11. Qualquer responsabilidade de cuidados/desenvolvimento continua contextual.

Reservar os segmentos usados pelas rotas públicas, em especial `criar`, para não serem slugs familiares. Após o cadastro, o slug continua estável; a alteração de nome não muda o endereço.

### Critérios adicionais de aceitação

| ID | Critério |
|---|---|
| E1-ENT-01 | Em sessão anônima, / e /f apresentam boas-vindas com caminhos operáveis para criar e acessar; navegação pública não aponta para oliveira ou outra família fixa. |
| E1-ENT-02 | Cadastrar com os quatro dados mínimos; sugerir endereço válido, tratar nome repetido, colisão e segmento reservado sem exigir recadastro dos campos corretos. |
| E1-ENT-03 | Salvar família, pessoa, conta e primeira administração juntos; falha, concorrência, duplo clique ou retry não geram duplicidade ou estado parcial. |
| E1-ENT-04 | Confirmação mostra a URL correta para o ambiente, copiar funciona com alternativa se indisponível e acessar abre o login da família criada. Não depende de envio de e-mail. |
| E1-ENT-05 | Conta usa e-mail/senha; nenhum e-mail é enviado nem exibido como verificado. Endereço/e-mail já utilizados não permitem tomar conta/família existente. |
| E1-ENT-06 | Nova família não recebe registros, participantes ou capacidades de outra; o servidor ignora/recusa tentativa de selecionar familiaId/papel de destino. Limites de administração e acesso próprio permanecem vigentes. |
| E1-ENT-07 | Acessar por identificador, URL familiar inexistente, raiz, /f/criar e convite têm retorno útil e não causam colisão com slug ou encaminhamento para dados de desenvolvimento. |
| E1-ENT-08 | Nova homologação humana percorre raiz → cadastro → copiar/acessar → login → gestão e regressão de duas famílias, em celular e desktop. Falhas de rede não mostram criação como concluída. |

**Encaminhamento:** complementar o plano E1 com a demanda `DEM-E1-ENTRADA-20261121`. A reprovação e o aceite posterior das correções permanecem rastreáveis em STATUS e no estado da esteira; aprovação desta regra não equivale a implementação.

## 15. E2 — ativação por link e gestão compreensível de acessos

**APROVADO pelo responsável do Produto em 2026-11-22**, após proposta de organizar Pessoas, Acessos e responsabilidades e Convites e concordância expressa com compartilhar o link manualmente nesta etapa. Complementa FUN-01/03/04/07 e preserva as combinações da ADR-014. Trata DEF-E2-ATIVACAO-20261122, sem presumir que o defeito esteja corrigido.

### Pessoas e conta

Cadastrar pessoa apenas com nome. “Esta pessoa precisa entrar no sistema?” permite habilitar conta usando e-mail e convite. Nome da ficha, identidade da conta e pessoa acompanhada permanecem distintos. Pessoa acompanhada sem conta não precisa receber convite.

Apresentar estados compreensíveis derivados dos dados: sem conta, convite pendente, convite expirado e conta ativa. Convite usado indica ativação realizada, não autorização permanente; direitos e revogação continuam nos controles vigentes. Habilitar acesso de pessoa existente reutiliza pessoaId, sem criar outro cadastro.

### Convites e ativação

O administrador escolhe **Gerar convite**. Ao persistir, o sistema mostra **“Convite criado — compartilhe o link para ativar o acesso”**, endereço completo da família, validade e ação **Copiar link de ativação**, com alternativa de seleção manual. O administrador compartilha pelo canal que preferir.

O titular abre o link, define sua senha e ativa a conta. E-mail continua identificador de login, mas não é enviado e não fica marcado como verificado pelo uso do convite. A ativação ocorre apenas na família de origem; após sucesso, apresentar acesso ao login correto. Não enviar ou exibir senha ao administrador.

Gerar o convite não equivale a enviar mensagem nem a ativar conta. Substituir rótulos “Enviar convite” e feedbacks de envio no fluxo abrangido. Envio automático de e-mail fica adiado para evolução própria; o defeito só se encerra após a jornada por link funcionar e receber homologação.

Convites são geridos pelo administrador da família. Preservar prazo e uso único existentes. Convite expirado/usado, e-mail já associado a conta e pessoa já habilitada recebem orientação compreensível, sem vincular conta existente por conhecer seu e-mail. Não adicionar recuperação de senha ou regeneração de convite sem necessidade e escopo definidos.

### Acessos e responsabilidades

Manter três destinos administrativos: Pessoas; Acessos e responsabilidades; Convites. Em Acessos, a visão padrão agrupa por pessoa acompanhada e responde quem, área, responsabilidade e estado. Administração familiar aparece separada das responsabilidades de acompanhamento.

Permitir conceder somente combinações já suportadas: Cuidados com Responsável ou Integrante; Desenvolvimento com Responsável. Quem já possui conta recebe concessão; quem ainda não possui segue para convite. Revisar em frase compreensível, como “Mikaela acompanhará Laurinha em Desenvolvimento como Responsável”. Não pré-conceder acesso só por parentesco ou por cadastrar pessoa.

Retirar acompanhamento bloqueia operações futuras e invalida sessões conforme regra vigente, preservando autoria e histórico. Acesso próprio continua conforme seção 11. Administrador mantém acesso de responsável às pessoas da própria família (decisão 1A); revogar uma concessão isolada de outro participante não remove esse alcance do administrador. Não introduzir matriz técnica na interface, papéis personalizados ou Integrante em Desenvolvimento.

### Critérios de aceite E2

| ID | Critério |
|---|---|
| E2-ACE-01 | Cadastro mínimo sem conta continua possível; habilitar conta em pessoa existente mantém pessoaId e não pede senha ao administrador. |
| E2-ACE-02 | Gerar convite mostra sucesso somente após persistir, link absoluto contextual, validade e copiar/selecionar; não afirma envio de mensagem. |
| E2-ACE-03 | Titular ativa pelo link, define senha e entra na família correta, sem conta/pessoa duplicada; e-mail não é tratado como verificado. |
| E2-ACE-04 | Convite expirado/usado, família trocada, e-mail/conta já existente, concorrência e falha de rede não concedem acesso indevido nem produzem sucesso falso. |
| E2-ACE-05 | Pessoas e Convites distinguem sem conta, pendente, expirado e ativado com dados reais; somente administrador consulta metadados administrativos da própria família. |
| E2-ACE-06 | Acessos mostra quem acompanha quem/área/responsabilidade; concessão e convite oferecem apenas combinações ADR-014 e confirmação compreensível. |
| E2-ACE-07 | Revogação, último administrador, acesso próprio e isolamento entre pessoas/famílias mantêm controles vigentes, inclusive URL/API direta. |
| E2-ACE-08 | Homologar cadastrar/ativar, conceder e retirar acompanhamento em celular/desktop; DEF-E2-ATIVACAO-20261122 só encerra após validação da jornada afetada. |

**Fora:** envio automático de mensagens, recuperação de senha, papéis novos, ampliação de autorizações, alteração de estrelas/IA e publicação. Implementação E2 homologada na V1; histórico técnico recuperável no Git.

## 16. Data de nascimento para Desenvolvimento (aprovada em 2026-11-25; entrada revisada em 2026-11-29)

**Decisão L3 aprovada pelo responsável do Produto em 2026-11-25**, ligada ao catálogo ampliado do [Módulo 03, seção 15](../03-desenvolvimento-laurinha/ESPECIFICACAO.md) (DEV-CAT-P05). **Revisão L3 em 2026-11-29 (homologação M1-CORRECOES-2911):** Desenvolvimento **abre sem** exigir a data; a data é pedida quando a faixa etária for necessária (ex.: sugerir brincadeiras). Vigora a partir da implementação homologada.

- O cadastro de pessoa continua exigindo somente o nome (seções 3 e 11). A data de nascimento continua opcional para quem não usa Desenvolvimento.
- Conceder acompanhamento em Desenvolvimento exige que a pessoa acompanhada tenha data de nascimento. Se faltar, a concessão pede a data no mesmo fluxo, sem criar etapa separada.
- Pessoa com acesso a Desenvolvimento e sem data de nascimento: **abre a área normalmente** (jogos e navegação). Ao iniciar uma ação que prioriza pela faixa (ex.: **Sugerir brincadeiras**), o responsável autorizado informa a data antes de concluir essa ação. Nenhum dado existente é apagado.
- A data é dado pessoal da família: segue o isolamento por família e não aparece para quem não tem acesso à pessoa. Corrigir a data recalcula a faixa padrão sem alterar descobertas ou participações já registradas.
- Cuidados não muda.

| ID | Critério |
|---|---|
| FF-NASC-ACE-01 | Criar pessoa só com nome continua possível. |
| FF-NASC-ACE-02 | Conceder Desenvolvimento sem data de nascimento pede a data e só conclui após persistir; API direta aplica a mesma regra. |
| FF-NASC-ACE-03 | Pessoa com Desenvolvimento e sem data **abre a área**; ao sugerir brincadeiras (faixa), é orientada a informar a data; progresso e histórico continuam preservados. |
| FF-NASC-ACE-04 | Corrigir a data muda a faixa padrão do Módulo 03 sem reescrever registros anteriores. |

## 17. Preparação para o lançamento: apresentação, sugestões e operação (aprovada em 2026-11-27)

**Decisão L3 aprovada pelo responsável pelo Produto em 2026-11-27.** O responsável escolheu, entre as opções apresentadas, só a apresentação no primeiro acesso (sem tour com balões sobre a tela, sem novo conteúdo na tela pública e sem cartão de primeiros passos), o acesso de operação **somente leitura e sem dados das famílias** e sugestões **anônimas por padrão**, com contato opcional. Vigora a partir da implementação homologada. Execução: [`docs/esteira/tickets/preparacao-lancamento/`](../../esteira/tickets/preparacao-lancamento/spec.md). **Adendo (13/12/2026):** a decisão PIL-P01 A (seção 19) substitui exclusivamente a restrição histórica de não ampliar as boas-vindas públicas e a redação anterior da apresentação. Os demais limites continuam vigentes.

### 17.1 Apresentação no primeiro acesso (FUN-10)

- **Quando:** depois do primeiro login bem-sucedido de cada conta, antes da página inicial. A tela pública de boas-vindas (seção 14) não muda na entrega de 27/11/2026; **a evolução pós-V2 aprovada em 13/12/2026 está na seção 19 (PIL-P01)**.
- **Formato:** uma sequência curta de telas, uma ideia por tela, com **Anterior**, **Próximo** e **Pular** sempre visíveis e indicação textual da posição ("2 de 4"). Arrastar para o lado é atalho, nunca o único meio. Sem avanço automático, sem balões sobre a interface e sem vídeo. Ícones da biblioteca vigente; nenhuma imagem é obrigatória para entender o texto.
- **Conteúdo por perfil de experiência (FUN-04):** a versão segue o perfil mais amplo da conta: Administrador, depois Responsável, depois Integrante.
  - **Administrador, até quatro telas:** o que a plataforma faz (lembrar, cuidar, organizar e acompanhar a evolução de cada pessoa); comece pelas pessoas em **Gestão da família**; convide quem ajuda e defina o que cada um acompanha; cada pessoa tem seu espaço (Cuidados, Desenvolvimento, Histórico e Resumo). **Nota 29/11/2026:** a decisão 1A concede ao administrador acesso de responsável na própria família; a decisão 5A manteve a experiência de entrada/ajuda/menu nesta bateria — o texto exibido no tour pode ainda refletir a redação anterior até uma revisão explícita do conteúdo.
  - **Responsável, até três telas:** o que a plataforma faz; você acompanha as pessoas que lhe foram confiadas, na área autorizada; os registros viram Histórico e Resumo sem digitar de novo.
  - **Integrante, até duas telas:** o que a plataforma faz; você vê e registra só o que foi combinado com a família, sem obrigação de preencher tudo.
  - Os textos finais são decisão de UX dentro destes limites: frases curtas, sem jargão, sem cobrança, sem prometer recurso inexistente (por exemplo, lembretes por notificação).
- **Fim:** **Começar** (na última tela) ou **Pular** (em qualquer tela) registram a apresentação como vista e levam à página inicial da família.
- **Registro:** a conta guarda **quando** a apresentação foi vista, no servidor, para não reaparecer em outro aparelho, navegador ou app instalado. Não registrar telas visitadas, tempo nem cliques. Se a gravação falhar, a pessoa segue para a página inicial e a apresentação volta a aparecer no próximo login.
- **Rever:** **Configurações → Como funciona** abre a mesma apresentação do perfil atual, a qualquer momento, sem alterar o registro.
- **Contas existentes:** veem a apresentação uma vez no primeiro login após a publicação.
- **Acessibilidade:** foco na primeira tela ao abrir, título de cada tela anunciado, botões por teclado e toque, contraste do guia de UX, respeito a movimento reduzido e uso em 320 px sem rolagem horizontal.

### 17.2 Sugestões (FUN-11)

- **Nome no domínio:** **sugestão para a plataforma**, para não confundir com as sugestões de Atividades Reais do Módulo 03 (DEV-JOG-P02). Na interface o rótulo continua **Enviar sugestão**.
- **Quem envia:** qualquer pessoa com conta e sessão válida, em qualquer perfil. Pessoa sem conta não envia.
- **Onde:** **Configurações → Enviar sugestão**.
- **Campos:**
  - **Tipo:** Ideia, Problema ou Outro. Obrigatório.
  - **Texto:** obrigatório, de 10 a 1.000 caracteres, com contador.
  - **Pode me contatar por e-mail:** opcional, desmarcado por padrão. Mostra o e-mail da conta que será exibido ao operador.
  - Junto ao texto, o aviso: "Não escreva informações de saúde, de crianças ou senhas."
- **Contexto automático:** a **tela de origem**, como rótulo legível de onde a pessoa abriu o formulário (por exemplo, Cuidados · Consultas e exames, Desenvolvimento · Jogos, Gestão da família), e a versão do aplicativo. **Nunca** guardar endereço completo, identificador da família, nome ou identificador de pessoa.
- **Confirmação:** "Obrigado! Sua sugestão foi enviada." só depois da gravação. Em falha, manter o texto preenchido e permitir tentar de novo; reenvio do mesmo pedido não duplica.
- **Limite:** até 10 sugestões por conta por dia, com mensagem clara ao atingir.
- **Primeira versão:** sem lista de "minhas sugestões", resposta, status, votos, anexos ou notificação.

### 17.3 Acesso de operação (ADR-019)

- **Operador da plataforma:** conta comum de alguma família cujo e-mail consta na lista configurada no servidor da API. Não é papel dentro da família e não aparece na gestão de acessos.
- **O que o operador vê:** a página **Operação → Sugestões**, com as sugestões mais recentes primeiro, filtro por tipo e paginação. Cada item mostra tipo, texto, tela de origem, versão do aplicativo, data e, só quando a pessoa autorizou o contato, o e-mail.
- **O que o operador não vê nem faz:** nome ou endereço da família, nome de pessoa, perfil de quem enviou e qualquer dado de Cuidados, Desenvolvimento, Histórico ou anexos de outras famílias. Não edita nem apaga sugestões nesta versão. Ser operador não amplia nenhuma permissão dentro da própria família.
- **Para quem não é operador:** o item de menu não aparece, e a página e a API respondem como inexistentes. Lista vazia ou ausente significa que não há operador.
- Qualquer ampliação (responder, mudar status, ver dados de família, novas telas de operação) volta para decisão de Produto e revisão da ADR-019.

### 17.4 Critérios de aceitação

| ID | Critério |
|---|---|
| LAN-APR-01 | Primeiro login de uma conta abre a apresentação do seu perfil; Administrador, Responsável e Integrante veem versões diferentes, com no máximo 4, 3 e 2 telas. |
| LAN-APR-02 | Pular ou Começar registram a apresentação como vista no servidor; novo login, em outro navegador, vai direto à página inicial. Reenvio do registro não gera erro nem duplicidade. |
| LAN-APR-03 | Falha ao registrar não bloqueia a entrada; a apresentação volta no próximo login. |
| LAN-APR-04 | Configurações → Como funciona reabre a apresentação do perfil atual sem alterar o registro. |
| LAN-APR-05 | Navegação por Anterior/Próximo/Pular com teclado e toque, posição anunciada em texto, foco correto, movimento reduzido respeitado e 320 px sem rolagem horizontal. |
| LAN-SUG-01 | Pessoa com conta envia sugestão com tipo e texto válidos e vê a confirmação só após gravar; sem sessão a API recusa. |
| LAN-SUG-02 | Texto fora de 10 a 1.000 caracteres ou tipo inválido é recusado no servidor com mensagem junto ao campo. |
| LAN-SUG-03 | A sugestão grava tela de origem e versão, nunca endereço completo, slug, identificador de família ou de pessoa. |
| LAN-SUG-04 | Contato desmarcado por padrão; marcado, o operador vê o e-mail da conta; desmarcado, não vê nenhum dado de identificação. |
| LAN-SUG-05 | A 11ª sugestão da mesma conta no dia é recusada com mensagem clara; repetição do mesmo envio não duplica. |
| LAN-OPE-01 | E-mail na lista vê o item Operação → Sugestões e lista as sugestões de todas as famílias, mais recentes primeiro, com filtro por tipo e paginação. |
| LAN-OPE-02 | Conta fora da lista não vê o item, e página e API respondem como inexistentes; lista vazia ou ausente não libera ninguém. |
| LAN-OPE-03 | A resposta da API de operação não contém nome, slug ou identificador de família, nome ou identificador de pessoa, identificador de conta nem perfil. |
| LAN-OPE-04 | Ser operador não altera as autorizações na própria família nem dá acesso a rotas de outras famílias (regressão `smoke:authz`). |
| LAN-OPE-05 | Texto da sugestão é exibido como texto puro, sem interpretar HTML ou links. |

### 17.5 Encerramento (2026-12-04)

O responsável pelo Produto encerrou a preparação para o lançamento como **entregue**. A revisão posterior da comunicação pública e apresentação (PIL-P01, seção 19) não reabre essa entrega técnica. Ficam vigentes a apresentação por perfil com **Configurações → Como funciona** (17.1), o envio de sugestões (17.2) e a operação só de leitura (17.3), conforme implementados. A homologação de 28/11 reprovou a apresentação e pediu boas-vindas em `/criar` e ajuda por área. Essa correção foi **cancelada** em 2026-12-04, porque a experiência atual atende. A revisão de segurança planejada como ticket 04 não foi executada nesta demanda e continua como pendência antes do uso real (`STATUS-E-ESCOPO.md` §4).

## 18. Desativar pessoa (aprovada em 2026-12-04)

**Decisão L3 aprovada pelo responsável pelo Produto em 2026-12-04**, substituindo a remoção de pessoa da decisão 4A de 29/11/2026 (bateria M1-CORRECOES-2911, Entrega 3). Desativar **não apaga** nada. A desativação, que a E1 deixava fora do escopo, entra a partir desta seção. Execução: [`m1-correcoes-2911/03-remocao-pessoa.md`](../../esteira/tickets/m1-correcoes-2911/03-remocao-pessoa.md).

- **Quem:** só o administrador, na própria família, em **Gestão da família → Pessoas**.
- **Quem pode ser desativado:** qualquer pessoa da família, com ou sem conta, inclusive outro administrador. A exceção é o **administrador que criou a família**: a proteção vale na interface (sem a ação) e na API (recusa).
- **Confirmação:** a pessoa digita o nome de quem será desativado, com uma explicação curta do efeito.
- **Efeitos:**
  - A pessoa sai da lista de pessoas, do menu, dos seletores, do resumo familiar e das telas por pessoa. URL direta responde como inexistente.
  - Deixam de valer os acessos dela e os acessos de outros sobre ela. Convites pendentes ligados a ela são revogados.
  - Com conta, o login é recusado e uma sessão já aberta falha na próxima operação.
- **Preservado:** histórico, registros, anexos, estrelas, progresso e autoria. Nos históricos de outras pessoas, a autoria continua mostrando o nome.
- **Revogar uma permissão isolada** continua sendo outra ação: preserva a pessoa e os demais acessos.
- **Fora desta versão:** reativar pela interface, listar pessoas desativadas, apagar dados, exportar dados da pessoa desativada.

| ID | Critério |
|---|---|
| DES-ACE-01 | Administrador desativa pessoa sem conta, pessoa com conta e outro administrador, confirmando pelo nome. |
| DES-ACE-02 | O criador da família não pode ser desativado: a ação não aparece e a API recusa. |
| DES-ACE-03 | A pessoa desativada some da lista, do menu, dos seletores, do resumo familiar e das telas por pessoa; URL direta responde como inexistente. |
| DES-ACE-04 | Acessos dela e sobre ela deixam de valer e convites pendentes são revogados; com conta, o login é recusado e a sessão aberta falha na próxima operação. |
| DES-ACE-05 | Histórico, registros, anexos e autoria preservados; nada é apagado. |
| DES-ACE-06 | Revogar uma permissão isolada preserva a pessoa e os demais acessos. |
| DES-ACE-07 | Não administrador não desativa, e nenhuma família desativa pessoa de outra (regressão `smoke:authz`). |



## 19. Boas-vindas públicas e apresentação por perfil — evolução pós-V2 (13/12/2026)

**Decisão de Produto L3: P01 A, aprovada em 13/12/2026 na condução do piloto do Conselho.** Evoluir os dois fluxos existentes: página pública de boas-vindas e apresentação autenticada FUN-10 (também acessível em Como funciona). Substitui exclusivamente a restrição histórica de não ampliar a comunicação pública e atualiza o roteiro da seção 17.1. Não reabre o aceite da preparação para o lançamento nem altera papéis, permissões, cadastro ou autenticação. Planejamento aprovado; implementação, homologação e lançamento permanecem etapas distintas. Após a reprovação da V2 em 13/12/2026, o PILOTO-01 foi liberado e seu ticket 19 assume o fechamento anterior. Respeitar apenas as dependências internas.

| ID | Requisito |
|---|---|
| PIL-P01-01 | A página pública compartilhada por `/` e `/f` apresenta de modo acolhedor e convidativo o propósito da plataforma, seu caráter gratuito e o valor de praticar cuidados, brincadeiras e desenvolvimento no cotidiano, para famílias em diferentes contextos. Preservar o destaque para Criar minha família e Acessar minha família, com os destinos e fluxos da seção 14. |
| PIL-P01-02 | Apresentar os três eixos Cuidados, Desenvolvimento e Evolução em blocos enxutos e compreensíveis, com exemplos de recursos existentes e de uso familiar. Mostrar o benefício da prática e do vínculo sem promessa de vantagem escolar/profissional, garantia de resultados, comparações entre crianças ou cobrança. A tecnologia auxilia experiências reais, sem substituir a convivência, a escola ou acompanhamento profissional. Não apresentar recursos planejados (por exemplo, Árvore da Vida, IA ou notificações indisponíveis), nem anunciar lançamento, disponibilidade pública irrestrita ou prometer condições comerciais futuras. |
| PIL-P01-03 | Revisar FUN-10 como minitutorial autenticado, por perfil: Administrador até quatro telas, Responsável até três, Integrante até duas, com uma ideia principal e um próximo passo concreto. Manter seleção do perfil mais amplo, primeiro login, navegação Pular / Anterior / Próximo / Começar e reabertura em Configurações → Como funciona. Não introduzir tour obrigatório, balões, novas permissões ou coleta de dados. |
| PIL-P01-04 | Roteiro por perfil, coerente com FUN-04: Administrador aprende a organizar pessoas, convidar participantes e acompanhar áreas habilitadas das pessoas da própria família (decisão 1A de 29/11/2026), sem ampliar acesso para outras famílias; Responsável conhece a pessoa e área que acompanha, as ações de organização e o Histórico/Resumo conforme a autorização; Integrante conhece a rotina autorizada e as marcações/observações que lhe cabem, sem obrigação de preencher tudo. Exemplos de navegação nunca concedem acesso a recursos indisponíveis. |
| PIL-P01-05 | Os dois fluxos obedecem Família Viva, mobile-first e acessibilidade: texto breve, hierarquia e exemplos legíveis, botões e foco visíveis, toque e teclado, contraste e movimento reduzido, sem rolagem horizontal em 320 px. Ilustrações ou demonstrações de interface são opcionais, genéricas, próprias/licenciadas e sem dados reais; a compreensão não depende delas. |
| PIL-P01-06 | Preservar a semântica e armazenamento unitário de apresentação vista (servidor, por conta), recuperação em caso de falha e regra de revisão sem alterar o registro; contas que já a viram podem consultar a versão atual por Como funciona, sem reexibição automática, reset de estado, novo versionamento ou métricas de cliques. Preservar a jornada pública, autenticação e limites de acesso sem regressão. |

### Direção de comunicação aprovada

Redação de referência para a página pública, não texto imutável: **“Cuide de quem você ama. Acompanhe cada pequena conquista.”** Um espaço gratuito para organizar os cuidados, estimular o desenvolvimento das crianças e acompanhar a evolução das pessoas da família, sem transformar o dia a dia em obrigação.

- **Desenvolvimento:** atividades reais e jogos convidam a praticar memória, atenção, criatividade e raciocínio. Brincar, conversar e solucionar desafios juntos são oportunidades de aprender, respeitando o ritmo individual.
- **Cuidados:** organizar medicamentos, consultas e exames, acompanhar a rotina e dividir o cuidado com quem pode ajudar.
- **Evolução:** consultar histórico e resumos dos registros existentes sem redigitar as informações.

CTA principal Criar minha família e CTA de entrada Acessar minha família, com campo e validação de identificador já existentes. Tom positivo, orientado a benefícios cotidianos, não publicitário enganoso: não sugerir desempenho garantido ou que a criança precise usar jogos para se desenvolver. A gratuidade expressa a intenção de ajudar sem cobrança de uso; não representa autorização de lançamento ou garantia comercial futura. Como fundamento da redação, consultar [UNICEF Brasil — As crianças aprendem por meio das brincadeiras](https://www.unicef.org/brazil/central-da-primeira-infancia/criancas-aprendem-por-meio-das-brincadeiras). A fonte apoia a ideia geral de brincar e aprender, não demonstra eficácia específica da plataforma.

### Roteiro do minitutorial por perfil

Cada linha contém um conteúdo esperado e uma direção de ação. Ajustes de frase, ícones, exemplos e composição são L1/L2 de UX, desde que atendam os requisitos; não exigem aprovação individual.

| Perfil | Tela | Propósito e ação concreta |
|---|---:|---|
| Administrador | 1 | Boas-vindas e impacto: um espaço para cuidados, desenvolvimento e memórias, sem cobrança. |
| Administrador | 2 | Gestão da família → adicionar pessoas e organizar participantes/convites conforme as permissões vigentes. |
| Administrador | 3 | Selecionar uma pessoa → Cuidados (Rotina, Medicamentos, Consultas e exames) ou Desenvolvimento (Biblioteca, atividades reais e jogos, Recompensas), conforme áreas habilitadas. |
| Administrador | 4 | Acompanhar Histórico/Resumo de cada pessoa; rever a explicação em Configurações → Como funciona. |
| Responsável | 1 | Cuidar e estimular no cotidiano, registrar o necessário e valorizar experiências, não pontuações como medida de capacidade. |
| Responsável | 2 | Selecionar a pessoa → Cuidados: encontrar a rotina e organizar os cuidados autorizados, se a área estiver disponível. |
| Responsável | 3 | Desenvolvimento: Biblioteca, atividades reais/jogos e Recompensas; acompanhar Histórico/Resumo quando autorizados. Recurso indisponível é apresentado apenas como exemplo de uma área da plataforma, não como ação concedida. |
| Integrante | 1 | Cuidar em conjunto, com simplicidade e respeito à autonomia de cada pessoa. |
| Integrante | 2 | Selecionar a pessoa e sua Rotina autorizada → consultar o combinado e registrar observação/ocorrência quando necessário e permitido. |

### Critérios de aceitação adicionais

- CA-PIL-P01-01 (PIL-P01-01/02): sessão anônima acessa `/` e `/f` e encontra a mesma proposta de valor, informação de gratuidade, os três eixos e os dois caminhos Criar/Acessar. A criação abre `/f/criar`; endereço válido leva a `/f/{slug}/entrar`; validação de endereço inválido e convite permanecem funcionais. Não aparece referência a família real, promessa de lançamento ou recurso ausente.
- CA-PIL-P01-02 (PIL-P01-02/05): revisão de conteúdo confirma exemplos verídicos das três áreas, linguagem de benefício não determinista, nenhuma promessa clínica/escolar/profissional, nenhum material que incentive comparação, cobrança ou tela em lugar de convívio. Em 320, 390 e 1280 px, título, blocos e CTAs são legíveis e operáveis, sem rolagem horizontal; foco, contraste e alvos de toque conforme guia vigente.
- CA-PIL-P01-03 (PIL-P01-03/04): com contas fictícias dos três perfis, conferir as sequências de 4, 3 e 2 telas, respectivamente, conteúdo específico do perfil e caminhos condizentes com as autorizações. Administrador recebe orientação consistente com a decisão 1A, sem a afirmação antiga de que não vê automaticamente dados da própria família; Responsável e Integrante não recebem promessa de acesso irrestrito. Preservar os títulos anunciados, indicador de posição e controles com toque e teclado.
- CA-PIL-P01-04 (PIL-P01-03/05/06): manter aceites LAN-APR-01 a LAN-APR-05: Pular/Começar registram visto; novo login em outro navegador não reexibe; falha não bloqueia entrada; Configurações → Como funciona exibe o roteiro vigente sem modificar o registro; movimento reduzido, foco e 320 px sem rolagem horizontal. Conta com apresentação já vista não é reiniciada pela atualização da copy.
- CA-PIL-P01-05 (PIL-P01-01/04/06): regressões E1-ENT e FUN-04 passam; nenhuma alteração de permissão, endpoint, regra de persistência, criação de conta, cadastro, convite, sessão, rota de acesso ou dado sensível. Sem métricas novas de apresentação.
