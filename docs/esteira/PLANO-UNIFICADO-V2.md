# Fila integrada de tickets — V1 em testes / evolução V2

**Reconciliado em:** 2026-12-05 (horário do responsável, UTC−03).  
**Base auditada:** `develop` `6bbd2f3` (código e estado da esteira). Este documento é um **mapa de ordem e de dependências**, não altera os critérios de negócio dos módulos nem substitui os tickets. Ao executar, consultar o HEAD e a demanda ativa novamente.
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
| `V2-PALCO` | 01 tela cheia **COMPLETED tecnicamente, sem aceite imersivo**; 03 arte em código **COMPLETED** | **02 IN_VALIDATION (QG-2 pendente)**; **01B** correção imersiva aprovada/documentada; **04** Trilha viva/portão humano; **05** motores DOM; **07** regressão/higiene; **06 Barquinho BLOCKED/adiado** |
| Esteira `EST-V2-CLAUDE-CODE` | Ferramentas da esteira v2 em uso; apontamento antigo de Fase 5.2/aceite parcial em histórico | **Passivo histórico sem ticket atual acionável**: só abrir correção se falha reproduzida por `esteira:validar`/`esteira:testar` ou governança. Não reabrir automaticamente |

**Observações:** a V1 original tinha 8 jogos/40 fases, mas o **Marco 1 do catálogo** versionado na `develop` passou a **18 jogos ativos/270 fases e 60 atividades reais** (aceite humano do catálogo em 28/11; fechamento QG-3 ainda aberto). A VPS pode estar em outro commit; verificar na homologação final. A Trilha foi construída, mas sua ativação no catálogo depende do pacote V2-JOGOS-2D 07.

## 3. Ordem executável única (sem retrabalho)

| Ordem | Dono / ticket | Estado na auditoria | Regra de entrada e saída |
|---|---|---|---|
| **0 — AGORA** | **V2-PALCO 02** | **IN_VALIDATION** | **Finalizar QG-2 e verificação do ticket já iniciado**; não refazer código do campo/Pixi. Revalidar fingerprint se a `develop` avançar. Só avançar após evidência válida e `COMPLETED`. |
| **1** | **V2-PALCO 01B — Imersão visual** | PENDING | Após 02 fechado (01/03 já completos), retirar barras brancas, integrar Sair/Dica/Como jogar ao cenário, sem alterar motores. **Demonstrar Trilha + um DOM**; não propagar todos os jogos aqui. |
| **2 — PORTÃO** | **V2-PALCO 04 — Trilha viva** | PENDING | Combina 02, 03 e 01B: animação ociosa, arte, HUD imersivo, métricas e teste humano no **Android/PWA real** (iPhone quando disponível). **Se a pessoa ainda sentir “aplicativo com jogo dentro”, reprovar e corrigir antes dos demais motores**. |
| **3** | **V2-PALCO 05 — jogos DOM** | PENDING | Só após portão 04 aprovado. Migrar a identidade específica **em lotes pequenos de 2–3 motores**, utilizando HUD/contratos comuns. Ticket `V2-JOGOS-2D 01a` permanece superseded. |
| **4** | **V2-PALCO 07 — regressão técnica/higiene** | PENDING | Após 05, revisar acessibilidade e exemplos de todos os motores, performance, crédito/licenças e retirar `.claude/worktrees` do versionamento (D8), **sem repetir o QG-3 final**. A higiene D8 pode ser isolada mais cedo, se não interferir com 02/01B; não criar novo plano funcional. |
| **5** | **V2-JOGOS-2D 03 → 04 → 05 → 06** | PENDING | Só após 04 aprovado e interface comum estabilizada (preferencialmente após 05/07 para evitar colisão em `partida-jogo.tsx`). Um jogo/ticket por sessão, com identidade própria. Não refazer Trilha (02 concluído) nem integração (01 concluída). |
| **6** | **V2-JOGOS-2D 07 — homologar/ativar** | PENDING | Após 03–06 e PALCO 07; verificar catálogo, carga oficial repetível, regressão de fases, jogos desativados, autorização e aceite dos quatro jogos novos + Trilha. **Não executar reset/deploy da VPS pelo agente.** |
| **7 — ÚNICO FECHAMENTO INTEGRAL** | **V2-EXPERIENCIA 07** | PENDING | Depois de PALCO 07 e JOGOS-2D 07. QG-3 integral + versão real da VPS + homologação humana da V2, incluindo conferência humana pendente de V2-EXPERIENCIA 06/08/16, M1-CORRECOES 04 e DEV-CAT-M1-CONTEUDO 12. Reconciliar STATUS/REGISTRO/M03, **sem reexecutar tickets concluídos**. |

**Checkpoints pequenos no meio:** QG por ticket e aceite visual da Trilha são indispensáveis, mas **não** são um segundo QG-3 global.

**Operação em paralelo permitida sem colisão de código:** checar contraste e isolamento dos smokes; revisão documental de segurança; higiene D8 antes do 07 caso seja claramente isolada. **Não iniciar desenvolvimento simultâneo de PALCO 01B/02 nem dos jogos que editam o mesmo arquivo central de partida.**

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

**Próxima ação válida agora:** terminar a validação `V2-PALCO/02-campo-em-pe-palco-pixi` já aberta na esteira, base/fingerprint reconciliados com o HEAD da `develop`. O ticket 03 (arte) **já está concluído**. Depois executar `V2-PALCO/01b-imersao-visual`. O ticket 04 fecha a primeira experiência imersiva com aprovação humana no aparelho.

Conforme `docs/esteira/COMO-USAR.md`, uma sessão por ticket em Claude Code; `/clear` entre tickets. Não criar novo `/planejar` para decisões já aprovadas. QG-2 segue a política da esteira (ticket crítico ou entrega), e QG-3 integral pertence ao fechamento indicado.

**Manutenção:** atualizar este índice **somente quando mudar uma dependência, transferência, cancelamento ou portão**; o estado de execução e fingerprints continuam pertencendo ao `atual.json`. Não copiar a lista de 83 arquivos nem os testes brutos para prompts.
