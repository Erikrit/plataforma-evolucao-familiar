# Fila integrada de tickets — V1 em testes / evolução V2

## Revisão de Produto L3 aprovada em 06/12/2026

04B aprovado pelo responsável no celular em 06/12/2026. A curadoria CAT-01 A, CAT-02 A e CAT-03 A insere a retirada dos oito títulos antes da retomada visual do PALCO 05. O pacote 2D aprovado continua na sequência integrada.

**DEC-01 a 04 e VIS-01.** Cartoon 2.5D com ilustrações originais geradas por IA, camadas e animação híbrida. Priorizar sprites prontos ou modelos animados pré-renderizados, depois arte por partes e movimento procedural complementar. PAL-09 admite recursos gratuitos compatíveis com uso familiar não comercial, incluindo CC0, BY, SA, NC e licenças próprias. Conferir por arquivo modificação, distribuição no Git e no cliente, atribuição e compartilhamento pela mesma licença. Registrar origem, termos, data e alterações em CREDITOS.md. Excluir origem incerta ou uso incompatível. Reavaliar antes de comercializar. Custo adicional zero.

**DEC-05, 06 e VIS-02, 03.** Catálogo com ícone, nome e apenas status de conclusão. Remover contagem de fases e percentual também de Continuar. Retomar diretamente a primeira pendência. Jornada e seleção dentro do jogo, preservando bloqueios e liberação vigente. Um cenário por jogo nas 15 fases. Na Trilha, Bosque do Crepúsculo. Vale da Lua e Reino dos Cristais reservados para expansão. Ver E5-F04 e DIF-01 a 10 para tempo e bônus. Sair, progresso local, pausa e Dica visíveis. Pausa reúne continuar, reiniciar, ajuda, seleção quando liberada e sair. Instruções somente em Dica ou Como jogar, sob demanda. Preservar relatórios familiares, filtros, API e idempotência.

**DEC-07.** PAL-10 e ADR-020 item 6 passam a tetos experimentais de 2,5 MB na abertura fria, 800 kB de cenário, 600 kB de personagem e 64 MB de texturas. Medir recursos transferidos e memória decodificada separadamente. Manter +2 kB gzip nas telas comuns, controle frio/quente em até 3 s/1 s no aparelho, média ≥55 fps, p95 ≤25 ms e demais critérios vigentes. Ajustar verificadores na implementação com testes de limite. Carregar por jogo e mundo.

**DEC-08 a 11.** Escolher renderizador pela mecânica, PixiJS na Trilha, DOM/CSS/SVG nos tabuleiros. Acervo interno por origem, licença e título, sob demanda. Conceito → aceite visual → protótipo interativo → aceite de jogabilidade → implementação → homologação móvel. Referência de fidelidade da Trilha aprovada no laboratório V2. Cada título terá aprovação própria.


**Reconciliado em:** 2026-12-06 (horário do responsável, UTC−03).
**Base auditada:** `develop` `c3acf81` (código e estado da esteira). Este documento é um **mapa de ordem e de dependências**, não altera os critérios de negócio dos módulos nem substitui os tickets. Ao executar, consultar o HEAD e a demanda ativa novamente.
**Produto:** V1 aprovada/homologada funcionalmente em VPS HTTPS de testes restritos, com dados fictícios. As entregas V2 permanecem em desenvolvimento/validação; **nenhum aceite da V1 implica homologação da V2**.

## 1. Fonte de verdade e regras da fila

1. **Estado em voo:** `docs/esteira/estado/atual.json` e código da branch ativa; **não sobrescrever QG, fingerprint, commit ou ticket em validação por mera reorganização documental**.
2. **Ordem de execução:** este arquivo. **Requisitos/aceites:** `spec.md` e ticket de cada demanda; **decisões:** Módulos, `DECISOES.md` e Governança.
3. **Uma entrega não equivale a três testes completos:** cada ticket mantém seus testes afetados. `V2-PALCO 04` tem portão **humano visual da Trilha**; `V2-PALCO 07` consolida regressão técnica do palco; `V2-JOGOS-2D 07` homologa/ativa os jogos novos; **somente `V2-EXPERIENCIA 07` executa o QG-3 integral e aceite final da versão na VPS**, incorporando `M1-CORRECOES 04` e `DEV-CAT-M1-CONTEUDO 12`.
4. **Ticket `COMPLETED` não é para reimplementar**, mesmo que um resumo antigo diga READY; `SUPERSEDED` e `CANCELADO` não entram na fila. `PENDING_HUMAN` é verificação pendente, não código pendente.
5. **Nenhum agente faz deploy, reset da VPS ou publicação automática.** A ordem técnica não autoriza uso real. Sem novas bibliotecas, armazenamento ou sistemas de IA por conveniência; manter arte própria/custo zero e limites de PAL-09/PAL-10.

## 2. Inventário por frente — estado verificado

| Frente | Concluído / cancelado / movido | Ainda relevante |
|---|---|---|
| `DEV-CAT-M1` | 01–04 e 06–17 **COMPLETED**; 05 **DESCARTADO** (não reabrir) | Nenhum ticket funcional novo; recorte homologado |
| `DEV-CAT-M1-CONTEUDO` | 01–10, 13 e 14 **COMPLETED**; 11 **REPROVADO/BLOCKED** (Barquinho desativado); aceite humano do 12 registrado | **12: somente fechamento QG-3** já **transferido** a `V2-EXPERIENCIA 07`; não executar homologação duplicada |
| `M1-CORRECOES-2911` | 01, 01b, 03 **COMPLETED/homologados**; 02 **CANCELADO**; 04 **TRANSFERIDO** | **05 contraste `dimmed`**: proposta de correção real de acessibilidade, aguardando priorização |
| `LAN-PREPARACAO` | 01–03 concluídos e aceitos; 05 encerrado, não reabrir | **04 revisão de segurança NÃO EXECUTADA**: portão **antes de dados reais/lançamento**, independente do palco |
| `V2-EXPERIENCIA` | 01–06, 08, 11–16 **COMPLETED** no código; 06, 08 e 16 possuem **testes humanos em aparelho pendentes** | **07** fechamento final integrado; **09** resumo por área proposto sem decisão; **10** smoke instável proposto, corrigir somente se reproduzido |
| `V2-JOGOS-2D` | 01 integração e 02 Trilha **COMPLETED**; 01a **SUPERSEDED/absorvido por PALCO 05** | 03 Jardim, 04 Cobrinha, 05 Orquestra, 06 Feira e 07 homologação/ativação |
| `V2-PALCO` | 01 tela cheia **COMPLETED tecnicamente, sem aceite imersivo**; 03 arte em código **COMPLETED** | **02 COMPLETED**; **01B** correção imersiva aprovada/documentada; **04** Trilha viva/portão humano; **05A** retirada, **05** motores DOM ativos; **07** regressão/higiene; **06 Barquinho BLOCKED/adiado** |
| Esteira `EST-V2-CLAUDE-CODE` | Ferramentas da esteira v2 em uso; apontamento antigo de Fase 5.2/aceite parcial em histórico | **Passivo histórico sem ticket atual acionável**: só abrir correção se falha reproduzida por `esteira:validar`/`esteira:testar` ou governança. Não reabrir automaticamente |

**Observações:** a V1 original tinha 8 jogos/40 fases, mas o **Marco 1 do catálogo** versionado na `develop` passou a **18 jogos ativos/270 fases e 60 atividades reais** (aceite humano do catálogo em 28/11; fechamento QG-3 ainda aberto). A VPS pode estar em outro commit; verificar na homologação final. A Trilha foi construída, mas sua ativação no catálogo depende do pacote V2-JOGOS-2D 07.

## 3. Ordem executável única (sem retrabalho)

| Ordem | Dono / ticket | Estado na auditoria | Regra de entrada e saída |
|---|---|---|---|
| **0** | **V2-PALCO 02** | **COMPLETED** | QG-1, QG-2 do ticket e verificador PASS em 2026-12-05; realce de toque em Android real fica para a homologação do 04/07. |
| 1 | 01B | COMPLETED | Integrado em dfcbdc2. |
| 2 | 04 | BLOCKED | Reprovado no aparelho. |
| 2B | [04B](tickets/v2-palco-jogos/04b-fidelidade-visual.md) | COMPLETED | Aceite humano informado. |
| **3A** | [V2-PALCO 05A — retirar oito jogos](tickets/v2-palco-jogos/05a-retirada-catalogo.md) | COMPLETED | Oito títulos desativados com histórico preservado. |
| **3B** | [V2-PALCO 05 — jogos DOM ativos](tickets/v2-palco-jogos/05-jogos-dom.md) | COMPLETED | Lotes visuais homologados. QG-2 de entrega no fechamento da V2. |
| **3C** | [V2-PALCO 05B — retirar Robô com setas](tickets/v2-palco-jogos/05b-retirada-robo.md) | COMPLETED | Robô com setas arquivado. Catálogo-base com 9 títulos ativos e 135 fases. |
| **4** | **V2-PALCO 07 — higienização** | COMPLETED | D8 resolvido e script obsoleto removido; QG-2 PENDENTE_ENTREGA. |
| **5** | **V2-JOGOS-2D 03A → 03B → 04 → 05 → 06** | Implementados | Jardim e Cobrinha com aceite registrado. |
| **6** | **V2-JOGOS-2D 07 — homologar/ativar** | Implementado, aceite humano pendente | Concluir aceite de Orquestra, Feira e Trilha. |
| **6A** | [V2-PALCO 08 — mapa de fases e catálogo](tickets/v2-palco-jogos/08-mapa-de-fases.md) | COMPLETED técnico; homologação REPROVADA | Achados no aparelho: sobreposição, dois Sair, paisagem ausente. |
| **6A.0** | [V2-PALCO 08C — camadas e paisagem do mapa](tickets/v2-palco-jogos/08c-mapa-camadas-e-paisagem.md) | COMPLETED + homologação PASS | Portal na camada + paisagem v3; MAP-08C-04 aprovado. |
| **6A.1** | [V2-PALCO 08A — níveis e piloto na Cobrinha](tickets/v2-palco-jogos/08a-niveis-piloto.md) | COMPLETED + homologação PASS | Contrato compartilhado validado no celular em 2026-12-08. |
| **6A.2** | [V2-PALCO 08B — expansão por motor](tickets/v2-palco-jogos/08b-niveis-catalogo.md) | COMPLETED técnico; QG-2 entrega PASS; homologação PARCIAL | H4 PASS; H6–H11 REPROVADOS; H1–H3/H5/H12–H14 PENDING_HUMAN. |
| **6A.3** | [V2-PALCO 08E](tickets/v2-palco-jogos/08e-correcao-homologacao-08b.md) | COMPLETED técnico; reaceite parcial | H7/H8/H11 PASS; H6/H9/H10 reprovados. |
| **6A.4 — PRÓXIMA IMPLEMENTAÇÃO** | [V2-PALCO 08F](tickets/v2-palco-jogos/08f-reaceite-jogos.md) | Revisão pendente; protótipos aprovados | Concluir H6 (título e ajuda de Pontos), H9 (Cobrinha) e H10 (Orquestra). Homologar antes de 08D. |
| **6C** | [V2-PALCO 08D — visual do catálogo de Jogos Digitais](tickets/v2-palco-jogos/08d-capas-catalogo.md) | PENDING | Após reaceite do 08F + homologação restante do 08B, antes do fechamento da V2. |
| **7 — FECHAMENTO INTEGRAL** | **V2-EXPERIENCIA 07** | PENDING | Após o lote 2D, PALCO 08/08A/08B/08D. Reset local, regressão e QG-2 de entrega. Depois reset da VPS de homologação, QG-3 e aceite final. |

**Checkpoints pequenos no meio:** QG por ticket e aceite visual da Trilha são indispensáveis, mas **não** são um segundo QG-3 global.

**Operação em paralelo permitida sem colisão de código:** checar contraste e isolamento dos smokes; revisão documental de segurança; higiene D8 antes do 07 caso seja claramente isolada. **Não iniciar desenvolvimento simultâneo de PALCO 01B/02 nem dos jogos que editam o mesmo arquivo central de partida.**

### Curadoria de reposições

| Ordem | Ticket | Estado | Dependência |
|---|---|---|---|
| C1 | [V2-CURADORIA 01 — Canais do Jardim](tickets/v2-curadoria/01-canais-do-jardim.md) | Protótipo anterior aprovado | Revisão de mecânica e integração pós-V2 em CURADORIA 04. |
| C2 | [V2-CURADORIA 02 — Oficina das Pontes](tickets/v2-curadoria/02-oficina-das-pontes.md) | Protótipo reprovado | Escolher substituto em C3. |
| C3 | [V2-CURADORIA 03 — selecionar as três vagas restantes](tickets/v2-curadoria/03-selecao-e-integracao.md) | ADIADO para pós-V2 | Após a V2, selecionar três títulos no [acervo de protótipos aprovados](tickets/v2-curadoria/referencias-aprovadas/README.md). |

O acervo já registra os protótipos aprovados. A seleção das vagas restantes e a integração desses títulos ficam para depois da entrega da V2. Canais do Jardim fica para depois da V2, junto da curadoria dos outros jogos. A mecânica será revisada e homologada antes da integração. A [modernização visual do sistema](tickets/pos-v2/modernizacao-visual.md) será planejada em frente própria pós-V2.

## 4. Itens fora da fila principal (não esquecer, não antecipar)

| Item | Classificação | Decisão recomendada |
|---|---|---|
| `M1-CORRECOES 05` — contraste `dimmed` | **PENDING priorização**, evidência séria: cerca de 3,1:1 em alguns textos onde se pede 4,5:1 | **Priorizar triagem curta antes do QG-3 final**; se reproduzido, pequeno ajuste dos tokens do tema Família Viva + `verificar-tela`, sem criar outro ticket de contraste |
| `V2-EXPERIENCIA 10` — smoke `lan-ope` flakey | **PENDING** técnico | Rodar com a sequência completa de QG. Se a interferência temporal existir, corrigir **o isolamento/fixtures do teste**, mantendo assertivas; não alterar regra do produto nem criar novo smoke paralelo |
| `V2-EXPERIENCIA 09` — resumo por área no Início | **PENDING/NEEDS_DECISION** | **Retirar da fila V2 atual**: implica novo payload, possível exposição de dados de saúde/criança e testes contextuais. Retomar somente com benefício demonstrado e aprovação L3 |
| `LAN-PREPARACAO 04` — autenticação/segurança | **Não executado** | **Obrigatório antes de uso com dados reais**, não bloqueia testes internos fictícios. Tratar login/limites, senhas, cookies Secure, headers, anexos, CORS e isolamento; só corrigir achados comprovados e com teste |
| `V2-PALCO 06` / `DEV-CAT-M1-CONTEUDO 11` — Barquinho | **BLOCKED — desativado/reprovado** | **Não adaptar nem publicar agora.** Só reabrir após decisão específica e aceite do jogo-base; assim não se desperdiça trabalho com um jogo fora do catálogo |
| `DEV-CAT-M1 05` e `M1-CORRECOES 02` | **DESCARTADO / CANCELADO** | Não executar. Preservar registro de decisão |
| `V2-JOGOS-2D 01a`, `M1-CORRECOES 04`, `DEV-CAT-M1-CONTEUDO 12` | **SUPERSEDED / TRANSFERIDOS** | Um único dono indicado nas tabelas; **nenhuma execução separada** |
| `EST-V2-CLAUDE-CODE` (Fase 5.2 histórica) | **Pendência sem ticket acionável e sem bloqueio reproduzido** | Validar apenas se houver falha; não reexecutar implantação da esteira já funcional |
| Expansão para 200 atividades/100 jogos, E6/E7 IA, Push, offline geral | **Direção futura** | Não inserir na fila de jogos imersivos por antecipação. As necessidades serão reavaliadas após homologação |

## 5. Revisões de adequação (melhor solução para a mesma necessidade)

- **Opção A de Produto mantida:** **cada jogo tem seu próprio mundo**. Reutilizar o **contrato do HUD**, não a mesma imagem/cores para todos. Para motores DOM, CSS/SVG e arte própria bastam; Pixi só para cenas animadas que o exigem.
- **Não transformar tela cheia em novo AppShell:** PALCO 01 técnico está feito; 01B remove faixas/Modal genérico e coloca controles na cena. Não refazer roteamento, `Fullscreen API`, o motor de cada jogo, nem regras de fase/estrelas.
- **Portão de qualidade antes de escala:** Trilha funciona como prova de experiência. Se o visual for reprovado, corrigir só um jogo e o contrato comum; evita retrabalho em 11 motores + quatro títulos novos.
- **Ticket PALCO 04 está amplo:** envolve animações, performance e service worker de cache. **Sugestão (não mudança aprovada):** medir ganho real do cache e a complexidade de invalidação; caso adicione risco desnecessário, propor ao Produto separar PAL-12 em incremento posterior. **Não cancelar PAL-12 automaticamente**, pois a especificação atual o aprovou.
- **Não refazer a homologação três vezes:** preservar aceites humanos anteriores como histórico, fazer somente regressões atuais necessárias e um único QG-3 final com versão/fingerprint na VPS.
- **Não corrigir teste instável mexendo no produto:** `smoke-lan-ope` deve ficar determinístico por sua própria massa/IDs. Não relaxar validações de autorização nem ordem.
- **Privacidade antes de conveniência:** resumo do Início não deve expor próximo medicamento ou dados infantis a quem só enxerga o cartão da pessoa.

## 6. Portões e próximo comando

Iniciar V2-PALCO 08 enquanto a Curadoria prototipa os novos jogos e o pacote 2D aguarda aceite humano.

### Ordem revisada de execução (07/12/2026)

1. **Agora — PALCO 08:** implementar o mapa comum em paralelo aos protótipos da Curadoria e ao aceite humano do pacote 2D.
2. **PALCO 08A:** níveis, sorteio e persistência compartilhados com a Cobrinha — homologado no celular em 2026-12-08.
3. **PALCO 08B** (técnico fechado): homologação parcial; lotes H6–H11 reprovados.
4. **PALCO 08E:** corrigir achados do 08B (pausa, Pontos, Feira, Orquestra, Cobrinha).
5. **PALCO 08D:** visual do catálogo de Jogos Digitais, após reaceite do 08F + homologação restante do 08B.
5. **Fechamento local:** recriar o banco local de testes, aplicar as migrações e a carga oficial e executar regressão consolidada e QG-2 de entrega sobre a versão integrada.
6. **Homologação na VPS e entrega:** na janela final, recriar exclusivamente o banco da VPS de homologação, aplicar migrações e carga oficial compatíveis com a versão identificada e preparar dados fictícios. Executar V2-EXPERIENCIA 07, QG-3 e aceite humano antes da entrega.

**Reset de dados de teste.** A decisão de Produto admite descartar os dados atuais dos bancos local e da VPS de homologação. Os resets são operações separadas da higienização. Conferir o destino e a versão em cada ambiente antes da operação, reconstruir o ambiente com migrações versionadas e carga oficial e validar o catálogo e o acesso após a carga.


Conforme `docs/esteira/COMO-USAR.md`, uma sessão por ticket em Claude Code; `/clear` entre tickets. Não criar novo `/planejar` para decisões já aprovadas. QG-2 segue a política da esteira (ticket crítico ou entrega), e QG-3 integral pertence ao fechamento indicado.

**Manutenção:** atualizar este índice **somente quando mudar uma dependência, transferência, cancelamento ou portão**; o estado de execução e fingerprints continuam pertencendo ao `atual.json`. Não copiar a lista de 83 arquivos nem os testes brutos para prompts.
