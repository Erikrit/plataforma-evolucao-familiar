# Registro de decisões arquiteturais

Registro histórico de decisões arquiteturais. **A V1 já possui arquitetura implementada e está em testes restritos na VPS**, mas algumas ADRs permanecem direcionamentos ou foram supersedidas. Este registro não comprova sozinho a implementação: confirmar código, revisões e estado vigente em `docs/produto/STATUS-E-ESCOPO.md`.

| ID | Decisão | Justificativa |
|---|---|---|
| ADR-001 | Monólito modular | Menor operação e acoplamento distribuído |
| ADR-002 | Um PostgreSQL | Modelo relacional e histórico consistente |
| ADR-003 | Next.js + NestJS + Prisma, adotados na V1 | Monólito modular implementado; verificar contratos no código |
| ADR-004 | Direção futura: arquivos privados compatíveis com S3 | A V1 de homologação persiste anexos no PostgreSQL; migração para S3 não está implementada |
| ADR-005 | Pessoas separadas de contas | Pessoas acompanhadas não precisam de login |
| ADR-006 | Autorizações por pessoa/contexto | Restringir colaboradora a dados da Vovó |
| ADR-007 | Prescrição como anexo + horários estruturados | Mínimo preenchimento e lembretes úteis |
| ADR-008 | Estrelas automáticas por participação | Reduzir passos e retirar aprovação manual |
| ADR-009 | Histórico derivado dos registros de origem | Evitar duplicação e recadastro |
| ADR-010 | PDF sob demanda | Evitar duplicação de dados sensíveis |
| ADR-011 | Sem push/esteira de agentes neste repositório inicial | Separação entre concepção de produto e automação (histórico; supersedido por ADR-012 quanto à localização da esteira) |
| ADR-012 | Esteira de desenvolvimento permitida neste repositório | Mantém o mesmo checkout, com separação lógica da documentação funcional do produto; agentes/skills/hooks não alteram requisitos aprovados automaticamente |
| ADR-013 | Disponibilidade atual de brincadeiras/recompensas separada do histórico | Atende CT-20261119-001/002 (DEV-F03/F04/F06 v1.2) com menor adaptação segura sobre o modelo vigente |
| ADR-014 | Gestão de acessos reutiliza as três responsabilidades contextuais | Atende CT-20261119-003 sem matriz nova, sem papel inédito e com fechamento dos controles de administrador |
| ADR-015 | Autenticação enxuta por sessão/cookie (uso familiar privado) | Fecha a lacuna de “auth definitiva” sem JWT nem arquitetura empresarial; corrige só falhas comprovadas |
| ADR-016 | **PROPOSTA** — Esteira v2 no Claude Code com skills componíveis (estende ADR-012) | Separar núcleo reutilizável do adaptador e gerar evidência por script |
| ADR-018 | Jogos 2D com PixiJS, carregado só ao abrir o jogo | Um terço do peso do Phaser; mesma experiência no teste técnico do Barquinho no rio (ADR-017 está em proposta na spec de DEV-CAT-M1) |
| ADR-020 | Palco dos jogos: partida em tela cheia, sem o shell do app | O jogo é autônomo; a criança não precisa de outro lugar para jogar (estende a ADR-018)
| ADR-019 | Acesso de operação por lista de e-mails, só leitura das sugestões | Ouvir quem usa sem criar papel global nem abrir o isolamento entre famílias |

## ADR-019 — Acesso de operação por lista de e-mails, só leitura das sugestões

**Status:** APROVADA pelo responsável pelo Produto em 2026-11-27 (decisão de produto: operador só leitura e sem dados das famílias). Regra funcional no [Módulo 01 §17](../modulos/01-fundacao-familiar/ESPECIFICACAO.md). Execução em `docs/esteira/tickets/preparacao-lancamento/`.

### Contexto

A plataforma precisa de um lugar onde quem desenvolve leia as sugestões para a plataforma enviadas pelas famílias (FUN-11). Todo o modelo de acesso é contextual por família e pessoa (ADR-006, ADR-014), e nem o administrador da família vê dados de saúde ou de crianças. Um "super-administrador" com visão de todas as famílias quebraria esse princípio.

### Decisão

1. **Operador da plataforma** é uma conta comum cujo e-mail consta em `PEF_OPERADORES_EMAILS`, variável de ambiente **da API** (lista separada por vírgulas, comparação sem diferenciar maiúsculas e sem espaços). Ausente ou vazia: nenhum operador.
2. Não há tabela, coluna, responsabilidade ou `Autorizacao` nova para o operador. A condição é calculada a cada requisição a partir da sessão válida e da lista; mudar a lista vale sem migração.
3. O operador acessa **apenas** a leitura das sugestões para a plataforma (`GET /operacao/sugestoes-plataforma`), protegida por guarda própria depois da `GuardaSessao`. Para quem não é operador, a rota responde **404**, como inexistente.
4. A resposta é uma **projeção fechada**: tipo, texto, tela de origem, versão do aplicativo, data e e-mail somente quando a pessoa autorizou o contato. Nunca família, slug, pessoa, identificador de conta ou perfil.
5. A sugestão guarda o autor apenas para o limite diário e para mostrar o e-mail autorizado. A tela de origem é gravada como rótulo legível, sem endereço completo, slug ou identificadores.
6. O `GET /me` pode informar `operador: true|false` para a interface mostrar o item de menu; a decisão de acesso é sempre do servidor.
7. Ser operador não altera nenhuma verificação contextual existente.

### Alternativas

- **Papel global de super-administrador no banco:** rejeitado. Cria um caminho de acesso transversal às famílias, exige tela de gestão de papéis e aumenta a superfície de ataque sem necessidade da primeira versão.
- **Ler as sugestões por consulta direta ao banco ou script:** mais simples, mas exige acesso ao servidor para cada leitura e não atende ao pedido de uma tela.
- **Enviar por e-mail:** não há envio de e-mail no sistema (Módulo 01 §14).

### Consequências

- Quem tem acesso ao banco ou aos logs da VPS consegue, tecnicamente, relacionar uma sugestão ao autor. A garantia de anonimato é da interface e da API, não do banco; por isso o formulário avisa para não escrever dados de saúde, de crianças ou senhas.
- Trocar o operador exige alterar a variável e reiniciar a API.
- Responder sugestões, mudar status, novas telas de operação ou qualquer leitura de dados de família exigem nova decisão de Produto e revisão desta ADR.

## ADR-020 — Palco dos jogos: partida em tela cheia, sem o shell do app

## Revisão de Produto L3 aprovada em 06/12/2026

04B aprovado pelo responsável no celular em 06/12/2026. Próximo trabalho: V2-PALCO 05 por lotes com DIF-01 a 10.

**DEC-01 a 04 e VIS-01.** Cartoon 2.5D com ilustrações originais geradas por IA, camadas e animação híbrida. Priorizar sprites prontos ou modelos animados pré-renderizados, depois arte por partes e movimento procedural complementar. PAL-09 admite recursos gratuitos compatíveis com uso familiar não comercial, incluindo CC0, BY, SA, NC e licenças próprias. Conferir por arquivo modificação, distribuição no Git e no cliente, atribuição e compartilhamento pela mesma licença. Registrar origem, termos, data e alterações em CREDITOS.md. Excluir origem incerta ou uso incompatível. Reavaliar antes de comercializar. Custo adicional zero.

**DEC-05, 06 e VIS-02, 03.** Catálogo com ícone, nome e apenas status de conclusão. Remover contagem de fases e percentual também de Continuar. Retomar diretamente a primeira pendência. Jornada e seleção dentro do jogo, preservando bloqueios e liberação vigente. Um cenário por jogo nas 15 fases. Na Trilha, Bosque do Crepúsculo. Vale da Lua e Reino dos Cristais reservados para expansão. Ver E5-F04 e DIF-01 a 10 para tempo e bônus. Sair, progresso local, pausa e Dica visíveis. Pausa reúne continuar, reiniciar, ajuda, seleção quando liberada e sair. Instrução inicial dispensada no primeiro gesto. Preservar relatórios familiares, filtros, API e idempotência.

**DEC-07.** PAL-10 e ADR-020 item 6 passam a tetos experimentais de 2,5 MB na abertura fria, 800 kB de cenário, 600 kB de personagem e 64 MB de texturas. Medir recursos transferidos e memória decodificada separadamente. Manter +2 kB gzip nas telas comuns, controle frio/quente em até 3 s/1 s no aparelho, média ≥55 fps, p95 ≤25 ms e demais critérios vigentes. Ajustar verificadores na implementação com testes de limite. Carregar por jogo e mundo.

**DEC-08 a 11.** Escolher renderizador pela mecânica, PixiJS na Trilha, DOM/CSS/SVG nos tabuleiros. Acervo interno por origem, licença e título, sob demanda. Conceito → aceite visual → protótipo interativo → aceite de jogabilidade → implementação → homologação móvel. Referência de fidelidade da Trilha aprovada no laboratório V2. Cada título terá aprovação própria.

### Texto anterior e requisitos complementares

**Status:** **APROVADA** pelo responsável pelo Produto em 2026-12-05 (itens 1 a 6). Os orçamentos do item 6 são ponto de partida: o ticket 04 de V2-PALCO mede e ajusta, e subir um teto exige nova aprovação. Estende a ADR-018.

### Contexto

A partida roda como página dentro do `AppShell`, do `main` de 40 rem e de dois containers com padding. Em 390 × 844 a cena da Trilha ocupa cerca de 35 a 40% da altura (cálculo). Não há `dvh`, `safe-area`, controle de toque nem tela cheia. O responsável quer que os jogos sejam bons a ponto de a criança não precisar de outro lugar para jogar. O Laboratório de Jogos (observado em 2026-12-05) alcança o acabamento com uma ilustração WebP de 134 kB sobre canvas, e não com formas desenhadas em código.

### Decisão

1. A rota de partida tem layout próprio, sem `AppShell`, em `100dvh`. Título, Dica, Como jogar, pausa, reinício e **Sair** viram HUD sobre o palco. **Sair** volta ao catálogo com categoria e filtros.
2. Palco PixiJS comum, sob demanda, com escala por cobertura, `ResizeObserver`, pausa em aba oculta e entrada por `pointerdown`. Jogos de tabuleiro em DOM usam só a moldura CSS.
3. Biblioteca `vida` de animação procedural: idle vivo, easing, partículas e rig articulado. Com movimento reduzido, pose estática.
4. Alvo: PWA instalado na tela inicial (Android e iPhone); navegador comum é degradação.
5. Arte em código, a custo zero (revisado em 2026-12-05 por regra de negócio do responsável; substitui a arte híbrida): cenário e personagem desenhados pelo projeto em formas vetoriais, só com elementos próprios ou de licença gratuita (CC0). Sem ilustrador, contrato ou ferramenta paga. Origem registrada em `CREDITOS.md` (PAL-09 de V2-PALCO).
6. Orçamentos do jogo aberto (tabela PAL-10 da spec): primeira abertura de 500 kB (teto 800 kB), cena até 250 kB, personagem até 80 kB, controle em até 3 s com cache frio, média de 55 fps e p95 do quadro de 25 ms, texturas até 48 MB, com governador de qualidade.

### Consequências

- Folga de 2 kB das telas comuns (ADR-018) mantida; o peso do palco e das cenas é medido por `check:peso-2d`, que passa a conferir também os tetos do item 6.
- J2D-VIS-02 ("começar em repouso") foi revisto: personagens e cenário têm animação ociosa viva; em movimento reduzido, pose estática.
- Fluidez em Android deve ser **medida** (meta de 55 fps na Trilha, fase 13), ao contrário do teste técnico do Marco 1.

### Complemento aprovado — identidade imersiva por jogo (2026-12-05)

**Decisão de Produto L3 — Opção A aprovada.** A partida não será apenas uma viewport sem AppShell: deve oferecer **um mundo visual próprio por jogo**. Cenário até as bordas com HUD *sobreposto e integrado ao mundo*, sem faixas brancas permanentes ou botões genéricos de aplicativo. **Sair, Dica, Como jogar, pausa/reinício quando disponíveis, progresso e comemoração** conservam contrato semântico, acessibilidade e a lógica compartilhada, mas assumem aparência coerente com o jogo. Ações não podem encobrir peças ou reduzir drasticamente a área jogável.

**Desdobramento técnico:** o ticket 01 de V2-PALCO permanece concluído **tecnicamente**, porém o visual em faixas não obteve aceite de experiência. Abrir correção documental **01B** e homologar primeiro a Trilha das Estrelas em aparelho. Só após o aceite humano da Trilha (ticket 04) propagar o padrão aos motores DOM (ticket 05), preservando uma identidade temática distinta por jogo. Não reimplementar motores ou acoplar PixiJS aos jogos DOM: compartilhar contratos, *não* o mesmo tema visual.

**Evidência:** aceitar fullscreen, safe areas e CI não comprova imersão; exigir teste ponta a ponta com controles temáticos, dica integrada, sem chrome do aplicativo, progresso preservado, responsividade, movimento reduzido e registro explícito do responsável ("parece um jogo próprio"). Critérios detalhados em [V2-PALCO §Revisão de Produto](../esteira/tickets/v2-palco-jogos/spec.md#revisão-de-produto--opção-a-imersão-por-jogo-2026-12-05).

**Permanecem vigentes:** PAL-09 (arte custo zero/autoria/licença conferida), PAL-10 (orçamento), ADR-018 (carga Pixi sob demanda), retorno ao catálogo com filtros, backend, idempotência, permissões, estrelas e progresso sem alteração.

## ADR-018 — Jogos 2D com PixiJS, carregado só ao abrir o jogo

**Status:** APROVADA pelo responsável pelo Produto em 2026-11-27. Teste técnico em DEV-CAT-M1-CONTEUDO, ticket 10.

### Decisão

1. O primeiro jogo 2D (Barquinho no rio) e os seguintes usam **PixiJS** (pixi.js 8, licença MIT) como biblioteca de desenho.
2. A biblioteca entra só por `import()` ao abrir o jogo. Nenhuma outra tela a baixa (`apps/web/scripts/check-peso-2d.mjs`).
3. O jogo 2D implementa o contrato único de tabuleiro (`contrato-tabuleiro.ts`): montar, dica sob demanda e aviso de conclusão. Os contratos de servidor de início, conclusão e versão não mudam.
4. A regra do jogo fica numa simulação sem biblioteca (`simulacao-barquinho.ts`), testada no `check-e5`. A biblioteca só desenha.
5. Movimento reduzido: o barco anda por linhas inteiras, sem deslizar. Toque e teclado são obrigatórios. A saída fica sempre visível na tela da partida.

**Atualização de 2026-12-05:** a folga de 2 kB vale para as telas comuns. O orçamento do jogo já aberto, com arte, fica na [ADR-020](#adr-020--palco-dos-jogos-partida-em-tela-cheia-sem-o-shell-do-app).

### Medições comparadas (protótipo de uma fase, build de produção)

| | PixiJS | Phaser |
|---|---|---|
| Peso sob demanda (gzip) | cerca de 112 kB (133 kB somando todos os pedaços) | cerca de 347 kB |
| Telas existentes | no máximo +1,13 kB gzip no protótipo (ticket 10); com o jogo completo, +1,58 kB na tela de jogar (ticket 11). Origem: mapa de pedaços sob demanda do webpack. Folga de 1,5 kB aprovada pelo responsável e ampliada para 2 kB no ticket 11 | igual |
| Fluidez, toque e movimento reduzido em Android | aprovados **provisoriamente** pelo responsável, sem números registrados | idem |

### Alternativas

**Phaser** (motor de jogo completo: física, cenas, áudio). Fica descartado: tem três vezes o peso, e o Barquinho não usa física nem áudio. **Canvas sem biblioteca**: mais código próprio de desenho e de escala de tela, sem ganho de peso relevante sobre o PixiJS.

### Consequências

- O Phaser saiu do `package.json` e do código com a aprovação (2026-11-27).
- A fluidez em Android simples ainda não tem medição numérica. O responsável decidiu seguir com o ticket 11 sem ela; a página `/laboratorio/barquinho` (só com `PEF_LABORATORIO_2D=1`) continua disponível para medir.
- Pela página de laboratório, os pedaços JS do protótipo ficam em `/_next/static` mesmo com a página desligada. Não contêm dados.

## ADR-016 — Esteira v2 no Claude Code com skills componíveis

**Status:** PROPOSTA (2026-11-25); aguarda aprovação do responsável pelo Produto.  
**Estende** a ADR-012. Não altera requisitos funcionais nem a arquitetura da aplicação.

### Decisão proposta

1. `.claude/` é a fonte única de skills, subagentes e hooks; os espelhos de Codex e Cursor são gerados.
2. O núcleo é genérico; o que é do projeto fica em `docs/agents/*` e `esteira.config.json`, com separação verificada por script.
3. `scripts/esteira/qg.mjs` gera status e fingerprint (SHA-256, finais de linha LF); o agente só interpreta.
4. Uma política única bloqueia commit, publicação e operações destrutivas nos três ambientes.
5. A revisão usa dois subagentes novos, além do verificador, todos instruídos a somente ler.

### Alternativas

Instalar o plugin externo (gatilhos duplicados, sem governança L1–L3) ou manter duas cópias manuais das skills (divergência).

### Consequências

A política é heurística textual e não garante segurança absoluta. O uso em Codex e Cursor depende de conferência humana nesses produtos.

## ADR-015 — Autenticação enxuta por sessão/cookie (pré-uso / uso familiar privado)

**Status:** APROVADA pelo responsável do Produto (2026-11-22) e DOCUMENTADA pela Arquitetura.  
**Demanda:** `ESTABILIZACAO-PRE-USO-20261122` · incremento EST-02.  
**Não substitui** ADR-006 (autorização por pessoa/contexto) nem ADR-014 (gestão de acessos).  
**Não altera** requisitos funcionais dos módulos; define o recorte de autenticação para estabilização e uso familiar privado.

### Decisão

1. Manter autenticação por **sessão server-side** com cookie HttpOnly (`pef_sessao`), token opaco armazenado com hash, validade finita e logout/revogação que apagam a sessão no servidor.
2. **Não migrar para JWT** e não introduzir provedor IdP, OAuth obrigatório, SSO ou matriz empresarial de autenticação.
3. Reutilizar as **autorizações contextuais** já existentes (ADR-006 / ADR-014) para isolamento entre famílias e pessoas e para documentos de saúde/dados infantis.
4. Em EST-02 e evoluções de estabilização: **corrigir somente falhas comprovadas** (reproduzidas por teste ou inspeção). Mudança estrutural inevitável exige `NEEDS_DECISION` antes de implementar.

### Controles já previstos pela baseline (não redesenhar)

- Cookie: `httpOnly`, `sameSite=lax`, `secure` quando `COOKIE_SECURE=true`.
- CORS com origem configurável (`WEB_ORIGIN`) e `credentials: true`.
- Guarda de sessão nas rotas privadas; login contextual por slug da família.
- Invalidação de sessões na revogação de autorização (ADR-014).

### Fora desta ADR

JWT; autenticação multi-fator empresarial; redesenho de convites além do escopo E2 homologado; declaração de prontidão de produção (permanece nos critérios de bloqueio da estabilização).

## ADR-013 — Disponibilidade atual ≠ histórico (Módulo 03)

**Status:** APROVADA pela Arquitetura (2026-11-19), dentro do escopo funcional L3 já DOCUMENTADO em `docs/modulos/03-desenvolvimento-laurinha/ESPECIFICACAO.md` v1.2.  
**Referências:** `CT-20261119-001`, `CT-20261119-002`; inspeção `develop` @ `609829ea3a7e6a778722bd9978332879bd82470a`.  
**Não substitui** ADR-008 (estrelas) nem ADR-009 (histórico derivado).

### Problema reconciliado

A implementação vigente trata **Guardadas** (`DesafioGuardado`) como favoritos e permite **múltiplas participações/resgates** sem estado de “disponível para a próxima ocorrência”. A v1.2 exige abas mutuamente exclusivas de **disponibilidade atual** (Explorar/Executadas; Disponíveis/Resgatadas), reativação autorizada sem apagar histórico, e idempotência/concorrência sem débito duplicado.

### Decisão (menor adaptação segura)

1. **Não reutilizar `DesafioGuardado` como Executadas.** Manter a tabela e os endpoints de guardar/retirar para compatibilidade/retenção; não migrar, renomear nem apagar. A UX aprovada deixa de expor Guardadas como aba principal; descarte futuro exige decisão explícita de Produto.
2. **Brincadeiras — estado por `(pessoaId, desafioId)`:** nova entidade mínima `DisponibilidadeDesafio` (nome de implementação livre desde que único por pessoa+desafio) com `disponivelParaNovaParticipacao` (boolean), auditoria leve (`atualizadoEm`, `atualizadoPorId` opcional) e opcionalmente referência à última participação ativa usada na listagem.  
   - Ausência de linha **ou** `disponivel=true` ⇒ Explorar.  
   - `disponivel=false` ⇒ Executadas (exige ao menos uma participação `versaoAtiva`).  
   - `POST participacoes` bem-sucedido (não idempotente) ⇒ `disponivel=false` na mesma transação da participação+estrelas.  
   - Reenvio com a mesma `execucaoChave` ⇒ sem nova transição.  
   - `POST …/disponibilizar` (reativação) ⇒ `disponivel=true` **sem** criar participação nem movimento de estrelas.  
   - Nova participação sem disponibilidade atual ⇒ **409/409-equivalente** (não criar registro).  
   - Correção de participação (`versaoAtiva`/ajuste de estrelas) **não** reabre Explorar por si só.
3. **Migração de brincadeiras:** para cada `(pessoaId, desafioId)` com participação `versaoAtiva`, criar/atualizar disponibilidade `false` (Executadas). Sem participação ⇒ permanece Explorar. Guardados intactos.
4. **Recompensas — ciclo de disponibilidade no próprio `Recompensa`:** campos `disponivelParaResgate` (default `true` em cadastro) e `geracaoDisponibilidade` (inteiro, default `0`). Em `ResgateRecompensa`: persistir `geracaoDisponibilidade` + `@@unique([recompensaId, geracaoDisponibilidade])` e `solicitacaoChave` opcional `@unique` (idempotência de cliente, análogo a `execucaoChave`).  
   - Resgate: exige `ativa && disponivelParaResgate`, saldo suficiente, cria resgate com a geração corrente, débito e `disponivelParaResgate=false` na **mesma** transação (Serializable como hoje).  
   - Disponibilizar novamente: exige item em Resgatadas (`disponivelParaResgate=false`), incrementa `geracaoDisponibilidade`, `disponivelParaResgate=true`; **zero** crédito/estorno.  
   - Retry da mesma `solicitacaoChave` devolve o resgate existente; segunda tentativa na mesma geração falha pela unique (sem segundo débito).
5. **Migração de recompensas:** ordenar resgates existentes por `resgatadoEm`; atribuir gerações `0..n-1`; setar `geracaoDisponibilidade = n-1` (ou `0` se nenhum) e `disponivelParaResgate = (n == 0)`.
6. **Autorização:** reutilizar `responsavel_desenvolvimento` (mesmo gate já usado para cadastro/organização no Módulo 03). **Não** inventar responsabilidade nova nem ampliar quem só não tinha acesso. Listagem/consulta de estados continua no mesmo `podeVerDesenvolvimento`. Endpoints de disponibilizar devem checar o gate no servidor, não só ocultar botão.
7. **Contratos:** estender listagens existentes (`GET …/desafios`, `GET …/recompensas`) com flags/filtros de disponibilidade e metadados de última ocorrência quando úteis; novos `POST` de disponibilizar por pessoa+desafio e por recompensa. Deprecar o uso de `?guardados=` na UX principal sem remover o backend de retenção.
8. **Módulo 04:** continua lendo apenas `participacao_desafio` e `resgate_recompensa` (ADR-009). Disponibilizar **não** gera evento de evolução nem segunda fonte de verdade. Smokes de histórico/resumo/PDF são regressão, não nova feature.

### Lacuna para Produto

Nenhuma lacuna **bloqueante** para iniciar implementação das regras já aprovadas.  
**Confirmação opcional (não bloqueia se silêncio):** se no futuro existir adulto com visão de desenvolvimento **sem** poder organizar, a reativação continuará restrita a `responsavel_desenvolvimento` — não criar permissão implícita mais ampla. Descarte de `DesafioGuardado` permanece **fora** desta ADR.

### Fora desta ADR

Mudança de tabela de estrelas; novo módulo; remoção física de Guardadas; eventos de auditoria no Histórico do Módulo 04 para “disponibilizar”; redesign UX além do necessário aos critérios DEV-F03/F04/F06.

## ADR-014 — Gestão de acessos sem matriz nova (Módulo 01)

**Status:** DOCUMENTADA pela Arquitetura (2026-11-19), como reconciliação L2 do `CT-20261119-003` com FUN-03/FUN-04/FUN-07 já aprovados na especificação v1.3.  
**Inspeção:** `develop` @ `efee45267afcfb5f7312b12db268377a1e644dc2`.  
**Não substitui** ADR-006 (autorização por pessoa/contexto) nem a ADR-013 (não criar permissão de desenvolvimento só de leitura).  
**Não altera** a especificação funcional. Remoção ou desativação de pessoa permanece fora. Código de produto não foi modificado neste registro.

### Combinações que os gates já sustentam

A interface continua com três rótulos (Administrador, Responsável, Integrante). Área e responsabilidade de apresentação são só a leitura das responsabilidades técnicas já usadas pelos módulos. Não há quarta opção.

| Área | Responsabilidade na interface | Responsabilidade técnica | Efeito já implementado |
|---|---|---|---|
| Cuidados | Responsável | `responsavel_cuidados` | Ver rotina, registrar, programar, consultar anexo e exportar, só na pessoa-alvo |
| Cuidados | Integrante | `colaboradora_cuidados` | Ver rotina e registrar apoio/dose na pessoa-alvo; sem programação, anexo clínico nem exportação |
| Desenvolvimento | Responsável | `responsavel_desenvolvimento` | Ver, participar, organizar e exportar o desenvolvimento da pessoa-alvo |
| — | Administrador | `administrador` | Metadados da família, pessoas, convites e acessos. Sem conteúdo clínico ou infantil por esse papel na revisão histórica de 19/11 | 

> **Supersessão parcial (29/11/2026, M01 FUN-04, decisão 1A):** o administrador passou a atuar como responsável nas áreas habilitadas das pessoas ativas da própria família, sem autoconcessão. A tabela, inspeção e evidências abaixo retratam a revisão histórica, não o contrato vigente. Conferir verificações por operação; nenhuma extensão automática a novos dados sensíveis.

`participante_limitado` está no enum e passa em `conceder`/`criar` convite, mas nenhum gate de cuidado ou desenvolvimento o consulta. A pessoa-alvo entra em `idsPessoasVisiveis` e pode aparecer no início sem área autorizada. Por isso sai da lista concedível. Integrante em Desenvolvimento não existe: a ADR-013 já manteve organização e reativação em `responsavel_desenvolvimento`. Acesso da própria conta aos próprios dados também não entra no seletor.

A pessoa-alvo pode ser qualquer pessoa da mesma família. O exemplo da colaboradora com a Vovó é o fluxo aprovado, não uma trava extra por tipo de pessoa. Isolar a Laurinha continua sendo consequência de não conceder essa dupla.

### Menor ajuste

1. **Um catálogo, duas pontas.** Centralizar em `responsabilidades.ts` o mapa área + rótulo ↔ responsabilidade técnica e a lista concedível: as três linhas contextuais da tabela. `conceder` e `criar` convite aceitam só essa lista. `administrador` e `participante_limitado` recebem recusa. O corpo atual (`usuarioId`, `responsabilidade`, `pessoaAlvoId`) permanece.
2. **Quem já tem conta** usa `POST /familias/:familiaId/autorizacoes`. **Quem não tem conta** usa o convite já existente, com a mesma lista e a mesma pessoa-alvo. Convite pendente, expirado ou usado continua fora de `GET /acessos`. A ativação segue criando pessoa nova com vínculo `colaboradora`; o rótulo exibido vem da autorização. Ajuste de vínculo continua na pendência já registrada do seletor, fora deste CT.
3. **Escopo na listagem.** `GET /acessos` ganha `area`: `Cuidados`, `Desenvolvimento` ou `null` no administrador. O campo `papel` permanece (`Administrador`, `Responsável`, `Colaborador`); a interface continua traduzindo `Colaborador` para Integrante. A lista administrativa agrupa por pessoa acompanhada e lê “pessoa · área · responsabilidade · ativo”, sem enum cru e sem operação granular.
4. **Participante no seletor.** Para o administrador, a listagem de pessoas passa a incluir `usuarioId` quando a pessoa tem conta. Sem conta, o fluxo segue para convite. Quem não administra não recebe `usuarioId`.
5. **Administrador.** O fluxo genérico não concede esse papel, alinhado ao convite, que já recusa. `revogar` recusa a operação se ela deixasse a família sem administrador ativo; a contagem e a baixa ocorrem na mesma transação. Um administrador excedente, se já existir, pode ser revogado por outro administrador. Revogação de responsabilidade contextual continua como está: inativa a autorização, preserva histórico e apaga as sessões daquele usuário. No próximo login, as autorizações restantes valem porque os gates leem o banco, não a sessão.
6. **O que não criar.** Sem tabela de permissão, sem papel novo, sem endpoint paralelo e sem checagem só na interface. URL direta e outra família continuam nos gates já existentes (`podeVerCuidados`, `podeVerDesenvolvimento` e `garantirFamilia`).

### Classificação dos achados

- **Lacuna de UX:** a aba Acessos concede desenvolvimento só à própria conta, o convite fixa `colaboradora_cuidados` e a lista não mostra a área. O rótulo Integrante já existe na interface.
- **Limitação funcional:** o serviço aceita qualquer responsabilidade do enum, inclusive as que não abrem área; a ativação de convite não vincula pessoa já cadastrada.
- **Falha de controle, confirmada por inspeção:** `conceder` aceita `administrador`; `revogar` aceita remover administrador, e o botão oculto na interface não impede o `DELETE`. A suíte `smoke-authz-critico` já cobre administrador sem acesso clínico, colaboradora isolada na pessoa autorizada e sessão invalidada na revogação dela. Essa suíte não cobre concessão nem preservação do último administrador. Nesta etapa a API não foi chamada de novo.

### Lacuna para Produto

Nenhuma decisão funcional nova. As três combinações e a separação do administrador já estão na especificação v1.3 e nos gates. Sucessão de administrador e Integrante em Desenvolvimento ficam fora até uma decisão L3 explícita. Exclusão de pessoa não entra neste CT.

### Fora desta ADR

Layout móvel/desktop da aba, texto final da confirmação, seletor de vínculo, remoção de pessoa e revisão de autenticação para produção.

## A validar

- Revisão de autenticação para produção e dispositivos reais: recorte de produto fechado pela **ADR-015** (sessão/cookie enxuta, sem JWT). Invalidação de sessão na revogação e catálogo fechado de concessão permanecem na ADR-014; a suíte existente ainda não cobre o último administrador. Gaps operacionais (ex.: limite de tentativas de login, HTTPS/`COOKIE_SECURE` no ambiente alvo) seguem na estabilização EST-02/EST-04, sem redesenho.
- Casos-limite e validação técnica da programação de medicamentos: **comportamento funcional do MVP já aprovado na especificação v1.3 do Módulo 02**; não reabrir a regra nem inventar horários clínicos.
- Confiabilidade e canais dos lembretes em dispositivos reais.
- Contratos exatos da API, restrições e política de dados — **parcialmente endereçado por ADR-013 para disponibilidade/reativação; detalhe de payloads na implementação**.
- Necessidade de PWA ou alternativa móvel adicional.

## Esclarecimento da ADR-014 após decisão de Produto — 2026-11-20

**Referência funcional:** Módulo 01 v1.5, seção 11. **Base estática:** develop @ 89f47d38a5b6e5d05f8145545bfc6b2327f98db8.

Produto informou que o sistema ainda não possui usuários em utilização e dispensou o tratamento de contas legadas nesta entrega. Preservar o modelo Pessoa/Usuario e o catálogo fechado da ADR-014 no fluxo ordinário de novos cadastros e eventual ativação. Ao habilitar conta da pessoa cadastrada na jornada, manter o mesmo pessoaId e distinguir essa identidade da pessoa-alvo do acompanhamento. Não criar procedimento de migração ou reconciliação de contas como pré-condição desta demanda.

Produto decidiu manter o autoacompanhamento exatamente conforme as capacidades atuais. Consulta própria e relato próprio já possuem controles específicos; programação/organização de consultas e exportação de Cuidados dependem de responsabilidade contextual. Preservar os controles das demais operações. O mapa funcional de referência fica na especificação v1.5.

A navegação deve obter contextos a partir de capacidades efetivas do servidor, incluindo acessos próprios, e usar uma única representação para menu, ações e entrada pós-login. Reutilizar os contratos atuais quando suficientes. Se faltar capacidade de representação, aplicar o menor ajuste contratual mantendo a autorização no servidor.

Esta atualização documenta o fechamento funcional e a orientação técnica para execução. A implementação e a validação dinâmica pertencem à próxima demanda da esteira.
