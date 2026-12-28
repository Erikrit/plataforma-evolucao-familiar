# 14a — Auditoria transversal de desafio, progressão e acesso aos níveis

**Status:** COMPLETED — técnico; verificador PASS (fingerprint sha256:34f02c948eeb…). Pendências humanas: aprovação do fatiamento 14b–14j pela Governança; leitura da RAP-04 no Fácil 1–5 da Trilha; Cobrinha sem ticket de correção próprio.
**QG-2:** PENDENTE_ENTREGA

**Bloqueado por:** 01, 02, 03, 04, 05, 06, 13

**Condição de liberação:** decisão L3 do Presidente de 18/12/2026 registrada no M03 §18; dependências concluídas. 14 reprovado e suspenso para correção após 14a; não depende do aceite de 14.

**Risco:** alto (contrato compartilhado de partidas/progresso e catálogo).

**Costura:** catálogo oficial → régua por motor → geração/variantes → motor real e entrada do jogador → seletor/mapa/API → progresso e testes. Uma sessão por ticket; manter PILOTO-01 e a esteira manual.

## Parecer do Conselho (18/12/2026; base 3d6d817)

Síntese do planejamento de jogos/desenvolvimento infantil/UX e dos pareceres de arquitetura, Auditoria e reconciliação: favorável à evolução de P03, preservando os princípios. Quebra-cabeça reprovado pelo Presidente: começo trivial, cortes básicos, crescimento insuficiente. Trilha das Estrelas: toque no alvo parece resolver a coleta sem decisão/desvio; verificar colisão e relevância das pedras. O PASS técnico anterior comprova propriedades específicas, não a dificuldade percebida. Não presumir que todos os outros jogos falham ou que o toque direto seja teleporte. O ticket 01 registrou em 13/12 14 ativos, 840 configurações, 1.680 variantes e 1.797 achados, com portão incremental PASS mas diagnóstico geral não aprovado; é baseline histórica, não contagem vigente. Reaproveitar diagnóstico, atualizar contra HEAD e verificar todos os jogos, inclusive Memória, Labirintos, Entrega, Orquestra, Jardim dos Cristais, Histórias, Pontos, Cobrinha, Feira e demais títulos inventariados. Priorizar achados comprovados e testes reais, não lista fixa. Não repetir a aprovação dos conceitos; corrigir jogabilidade, sem alterar identidade ou introduzir pressão de tempo artificial.

## Decisões e recorte

- PIL-P03-09: cada nível tem trilha independente; os quatro disponíveis desde início, sem requisito de completar o anterior. Fases internas sequenciais, replay, estrelas, variante e progresso por nível permanecem. Aplicar a mesma regra no servidor, cliente e fluxo pós-fase. Sem tela/modo de teste novo.
- PIL-P03-10: recalibrar curva de cada nível a partir de sua própria fase 1. Fácil acessível mas com decisão real; Médio/Difícil/Expert com exigência inicial coerente com a denominação. Crescer perceptivelmente nas primeiras fases, depois sustentar evolução; níveis distintos mas sem exigir comparação ponto a ponto da mesma fase entre níveis como portão. Não achatar o desafio nem elevar indiscriminadamente o Fácil. Não confundir quantidade, tempo, aparência ou dificuldade motora/acessibilidade com desafio cognitivo.
- PIL-P03-11: dados atuais fictícios de ambiente restrito, não liberado. Não projetar migração, backfill, recálculo de estrelas, conversão de histórico, versões paralelas de regra ou compatibilidade especial para partidas antigas. Reutilizar chaves/modelo/progresso existentes; quando necessário usar apenas fixtures descartáveis locais. Sem alteração de schema por conveniência, sem apagar/resetar VPS ou banco compartilhado. Autorizações, integridade, idempotência e novos registros continuam obrigatórios.

## Entregáveis e critérios de aceite

- [x] Inventariar todos os jogos ativos da carga oficial no HEAD, incluindo Canais do Jardim e Quebra-cabeça integrado mas reprovado; não usar número congelado nem reativar arquivados. Diagnosticar 4 × 15 × todas as variantes de cada jogo: completude, solução, equivalência/repetição, curvas e esforço/decisões efetivas por motor. Matriz versionada com parâmetros, variante mais fácil, achados reproduzíveis, evidência, risco, classificação PASS/FAIL/não demonstrado e encaminhamento por jogo.
- [ ] Definir com Especialista em Jogos e UX/pedagogia métricas materialmente ligadas ao desafio real: piso inicial e marcos 1/3/5/8/15 por nível, solução e controles. Verificar crescimento perceptível cedo e não regressão da dificuldade real dentro da trilha; variar configurações sem quebra de acessibilidade. Definir faixas por mecânica com justificativa e dados; não impor porcentagem universal. Testar casos negativos (configuração que cresceu apenas em contagem, alvo automático, obstáculos irrelevantes, variantes equivalentes, início trivial) e provas de solução; não aprovar só por métrica ou existência de fases. Usar amostras jogáveis nos quatro níveis (início, meio, fim e pontos de mudança) no navegador em viewport móvel/desktop, registrar interação e limitações de dispositivo. Não afirmar teste com criança/dispositivo físico não executado.
- [x] Corrigir regra comum: API regras-niveis.ts/servico-jogos.ts e web mapa-fases.ts/consumidores; todos níveis com conteúdo completo disponíveis, fase 1 de cada acessível; fase 2+ bloqueada até progresso no próprio nível, mesmo por URL/API; manter revisita conforme contrato e histórico normal, autenticação e isolamento. Não anunciar desbloqueio pós-conclusão; CTA próximo nível apenas ao concluir trilha, respeitando progresso independente. Retomada padrão existente sem criar estado persistente novo. Conteúdo faltante/nível inválido deve ser diagnosticado, não mostrar trilha fantasma. Atualizar testes, smokes e mensagens antigos que exigem bloqueio entre níveis, sem enfraquecer fase/segurança.
- [x] Trilha das Estrelas: reproduzir toque direto, física de movimento e colisão; demonstrar quando desvio é necessário e quando trajeto livre pode ser direto. Pedras precisam afetar escolhas/rotas; proibir atravessar/contornar automaticamente obstáculo de modo que uma única indicação resolva o desafio que deveria exigir navegação. Garantir rota alcançável e controles responsivos, calibrar obstáculos relevantes, decisões e percurso; corrigir e provar com testes do controlador e jogadas.
- [x] Quebra-cabeça: diagnóstico e critérios de reexecução do 14 (formas/cortes assimétricos e plausíveis, discriminação, decisões de pareamento, bandeja/alvos legíveis >=44 px conforme guia ou solução acessível equivalente aprovada). Manter duas partes por figura inicialmente; mais partes ou mudança de conceito só se indispensável e após parecer material. No 14 implementar e provar a correção específica; nenhum aceite anterior é inferido.
- [ ] Demais ativos: corrigir todos os defeitos comprovados, agrupando por motor quando comportar execução segura. Se escopo inviável em uma sessão, fatiar em subtickets 14b, 14c etc. aprovados pela Governança, com matriz de correspondência achado → teste → ticket, dependências sem ciclo e antes do ticket 19; achados transversais de navegação antes do 14, e não liberar 15 enquanto 14/falhas críticas do contrato estiverem pendentes. Sem criar demanda concorrente. Para baixa dificuldade confirmada, correção obrigatória antes do fechamento; não classificar como mero legado. 15–18 já nascem sob o novo contrato, não repetir auditoria geral a cada título.
- [x] Evidências focais API/web: usuário novo inicia F1 dos quatro níveis; F2 Expert não liberada por concluir Fácil; F2 liberada após F1 do próprio nível; nível inválido/ausente rejeitado, duas famílias/pessoas isoladas, replay/estrelas e idempotência; troca/retomada e CTA pós-trilha. Regressão focal 13 e demais contratos afetados. QG-1, críticos, verificador, QG-2 somente pelo gatilho qg2NoTicket; QG-2/QG-3 integrais e aceite final no 19. Nenhum PASS geral enquanto houver defeito ou lacuna; respeitar limite anti-loop existente.

## Decisões de implementação

- [regra comum] `niveisLiberados` = níveis com trilha completa (configuração em todas as 15 fases); nível parcial responde 404 e não aparece. Removido `NIVEL_BLOQUEADO`; a fase 2+ segue em `FASE_BLOQUEADA` pela própria trilha.
- [retomada] `nivelContinuar` passa a ser o nível aberto por último (`ultimaAberturaEm`, campo existente) e, sem abertura, o primeiro disponível. Antes era "primeiro nível com pendência", o que ignoraria a escolha do jogador com níveis livres.
- [CTA] "Jogar no …" só ao concluir a trilha inteira do nível (`proximoNivelAposTrilha`), também no replay da fase 15.
- [web] Saiu a regra REJ-02 duplicada em `lib/mapa-fases.ts` (só testes a usavam); na falta do campo, o fallback vem de `niveisComConteudo`.
- [Trilha] Física: só o raspão desliza (`COSSENO_RASPAO = 0,5`); de frente, a raposa para e pede outro toque (RAP-02/RAP-ACE). Régua: métrica principal `desvios` e falha `desvio` para pedra decorativa. Gerador: piso de desvios por nível (F 0/1/1, M 1/2/2, D 2/2/3, E 3/3/3 por faixa) e até 8 sementes de reserva.
- [Trilha] Fácil 1–5 mantém a clareira sem pedras da RAP-04 (desafio de percurso e ordem); pôr pedras ali muda a especificação.
- [fatiamento] Ticket fatiado conforme a linha "Demais ativos": 14b (régua por mecânica), 14c–14i (níveis próprios por motor), 14j (amostras no navegador e prova dos NÃO DEMONSTRADO). O 14 é retomado pelos critérios da matriz.
- [smoke] `smoke-e5` esperava 14 jogos ativos (obsoleto desde 13/14); atualizado para 16.

## Evidências

- Matriz: [14a-matriz-desafio.md](14a-matriz-desafio.md) (16 ativos, 960 configurações, 1.920 variantes; 9 FAIL, 1 FAIL humano, 5 NÃO DEMONSTRADO, 1 PASS técnico).
- Trilha antes/depois: variantes com pedras concluídas só tocando nas estrelas, 79/110 → 0/110; com ordem toda livre, 69/110 → 0/110. Testes: `apps/web/scripts/estrelas-desvio.test.mjs` (vermelho comprovado na física antiga) e `apps/api/scripts/estrelas-desvio-catalogo.test.mjs` (vermelho comprovado na física antiga).
- QG-1 PASS: `docs/esteira/evidencias/PILOTO-01/qg1-2026-12-19T02-02-29-964Z.json`.
- Checagem `smoke-e5-jogos` PASS (contrato de níveis pela API: F1 dos quatro níveis, F2 Expert não liberada pelo Fácil, liberada pela F1 do próprio nível, nível inválido 400, outra família 404, idempotência, retomada, CTA no replay).
- Checagem `e2e-partida-2d` FAIL no Canais (fora do diff; layout instável entre 844 e 1280 px), transferida ao 14j.
- Não verificado: amostras jogáveis no navegador nos quatro níveis (14j); teste com criança ou aparelho físico (não executado).

## Sequência e aceite

Ao concluir 14a (contrato, diagnóstico, Trilha corrigida, lotes concretos e evidências), retomar 14 para correção e aceite individual do Presidente. Se houver lotes de correção anteriores obrigatórios, explicitar dependências na FILA. 15–18 continuam dependentes do aceite de 14; 19 depende também de todos os subtickets abertos. O Conselho/Guardião verifica padrões evoluíveis e Auditor evidencia; encaminhar ao Presidente exclusivamente conflito com pilar/princípio, mudança de conceito indispensável ou aceites humanos já previstos. Sem nova sabatina, sem deploy, sem reset. Publicar pela esteira vigente após portões.

## mensagemCommit

```
feat(jogos): níveis livres desde o início e Trilha das Estrelas com desvio real

Os quatro níveis abrem sem exigir o anterior (PIL-P03-09); na Trilha, a raposa não contorna pedra sozinha e cada nível tem piso de desvios. Matriz de desafio dos 16 ativos e lotes 14b–14j para os achados.
```

Critérios ainda abertos: "Definir com Especialista…" (métricas por mecânica e amostras no navegador → 14b e 14j) e "Demais ativos" (correções → 14c–14i), fatiados conforme a própria linha.

## Parecer da Governança — 19/12/2026 (L2; base 3dd36f9)

Direção de Produto consolida os pareceres de Especialista em Jogos, UX/Pedagogia/Desenvolvimento Infantil e Auditor/Guardião. QP4 favorável ao fatiamento com as condições abaixo; não equivale a PASS dos jogos, nem a aceite do Presidente.

1. **Fatiamento 14b–14j aprovado (GOV-JOG-19-01).** 14 mantém reexecução e aceite individual, independente de 14b. 14b define régua antes dos lotes por motor e das novas integrações (15–18). 14j depende também de 14 e 14k e prova todos os ativos então existentes. 19 depende de todos os lotes, inclusive correções adicionais comprovadas. Não duplicar planejamento nem reabrir 14a.
2. **Trilha Fácil (GOV-JOG-19-02).** Atualizar RAP-04 de modo focal: fases 1–2 abertas para familiarização; introduzir pedra fixa realmente relevante até a fase 3, com crescimento perceptível nas fases 3–5, passagem ampla e rota solucionável. Fundamento: a fase aberta permite concluir só por cinco toques em qualquer ordem, e distância isolada não comprova decisão. Preservar F1 referência, cenário, cinco estrelas, controles e física corrigida. Sem aumento artificial via cronômetro ou precisão motora; não alterar o restante do catálogo por conveniência. Criar 14k após 14b para correção e prova, antes de 14j/19.
3. **Cobrinha (GOV-JOG-19-03).** Manter grade 8×8, limite de 6 cobras e ergonomia já aprovados. Quantidade constante não prova ausência de progressão. 14b mede precedências essenciais (não arestas redundantes), profundidade real, opções legalmente livres nos estados alcançáveis e variedade de soluções; não premiar segmentos cosméticos ou sequência única. Preservar as condições vigentes da curva e do Expert (ao menos duas livres, solução não única). 14j verifica marcos jogáveis; abrir correção específica somente se FAIL demonstrado. Vincular todo achado de correção à matriz e ao 19, sem nova decisão presidencial salvo conflito material com pilares/conceito aprovado.

**Ressalvas QP4:** registrar resultados reais por variante; o PASS técnico do 14a não é homologação. O E2E do Canais falhou e deve ser reproduzido/corrigido (não pressupor flake ou regressão preexistente); e2e ponta a ponta verde no 14j. O 19 exige PASS de todos os ativos finais, incluindo as quatro novas integrações. Nenhum teste em dispositivo físico ou com criança foi executado nesta revisão documental. Sem mudança de schema, migração de dados fictícios, reset/deploy, redução de segurança ou portões.
