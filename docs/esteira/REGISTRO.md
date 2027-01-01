# Registro da esteira — ciclo atual

**Marco:** 2026-11-24 — V1 aprovada e homologada funcionalmente, em testes restritos à equipe na VPS com HTTPS, conforme o responsável pelo Produto. **Sem autorização de uso público ou de dados familiares reais.**

O estado vigente, o escopo homologado e as pendências estão em [Status e Escopo](../produto/STATUS-E-ESCOPO.md). As regras funcionais ficam nas quatro especificações e as regras de orquestração em [AGENTS.md](../../AGENTS.md).

## Histórico anterior à consolidação

Os registros detalhados de demandas, logs, resultados intermediários e roteiros até 24/11/2026 foram preservados no histórico Git:

- [Árvore do histórico da esteira na revisão anterior](https://github.com/Erikrit/plataforma-evolucao-familiar/tree/f58d029658499bdfc3807c0488662c0bc4557dae/docs/esteira)
- [Registro histórico completo](https://github.com/Erikrit/plataforma-evolucao-familiar/blob/f58d029658499bdfc3807c0488662c0bc4557dae/docs/esteira/REGISTRO.md)
- [Estado completo da última execução anterior](https://github.com/Erikrit/plataforma-evolucao-familiar/blob/f58d029658499bdfc3807c0488662c0bc4557dae/docs/esteira/estado/atual.json)

Essa referência é para auditoria histórica, **não** para reutilizar um QG-3 como evidência de código novo. Reexecutar checagens pertinentes quando os arquivos afetados mudarem.

## Próximas entradas

- **2026-12-22 · PILOTO-01 · conceito da Cobrinha 14x reprovado pelo humano no teste do laboratório.** Direção: o Fácil usa a régua atual do Difícil 14x, o Médio a do Expert 14x, e Difícil e Expert ficam acima; o tabuleiro pode crescer. O 14x segue COMPLETED técnico (`7f25e84`). Criado o [14y](tickets/piloto-01/14y-cobrinha-regua-acima.md); o 14w passa a depender dele. [Ficha](tickets/piloto-01/jogos/cobrinha.md#direcao-vigente).

- **2026-12-22 · PILOTO-01 · mudança de processo aprovada.** [GOV-JOG-22-01](ESTEIRA-JOGOS.md#gov-jog-22-01).

- **2026-12-13 · V2 reprovada pelo Produto; fechamento transferido ao PILOTO-01.** Versão VPS de testes `56fbc7d` informada em 10/12 não recebeu aceite final nem QG-3 PASS. O QG-2 de 09/12 (18/18, `021a4aff`, HEAD `be15b60`, base `fa20322`) permanece histórico. V2-EXPERIENCIA 07 TRANSFERIDO, não COMPLETED por aceite; pendências V2 (06/08/14/15/16, M1-CORRECOES 04, DEV-CAT-M1-CONTEUDO 12) integram somente o fechamento 19, QG-2 e QG-3 integrais e aceite da nova versão. PILOTO-01 READY, ticket 01 liberado, base fixa `7994106a2f766290490eadce4a229ce6e1003305`. Decisões aprovadas incorporadas aos documentos canônicos; patch original preservado no Git, removido da execução. Nenhum reset/deploy ou novo QG da V2 reprovada.

- **2026-12-13 · Piloto 01 do Conselho — planejamento aprovado (P01 A, P02 A, P03 e P04 A).** [Plano, decisões e tickets](tickets/piloto-01/spec.md) PENDING na decisão inicial; bloqueio substituído pela transferência registrada acima. Curadoria: seis títulos, revisão de Canais e aceites individuais. Originalmente decisões canônicas de M01/M03, STATUS e fila estavam preparadas no patch de consolidação, agora incorporadas em decisão posterior de transferência; não tocar `atual.json`, QGs ou ambiente. A publicação deste planejamento não é implementação nem homologação.

- **2026-12-10 · V2 na VPS de testes.** O responsável pelo Produto informou a imagem `56fbc7da67b2c3d41b9428a3a1b23d66ab9577c3` disponível exclusivamente à equipe de testes. QG-2 integral PASS 18/18; QG-3 e aceite final pendentes. Sem disponibilização ampla.

- **2026-12-09 · V2-PALCO 08B homologação PASS.** O responsável pelo Produto confirmou H1–H14. Aceites corretivos de 08E/08F consolidados. PALCO 08D READY para implementação.

- **2026-12-09 · V2-PALCO 08F homologação PASS.** Aceite confirmado pelo responsável pelo Produto após a revisão `3f67e85`. HOM-08F-06 concluído. Lotes 08B H1–H3/H5/H12–H14 continuam pendentes antes do 08D.

- **2026-12-08 · V2-PALCO 08F COMPLETED técnico.** Produto aceitou Fácil 11–15 com 6 cobras (régua). Toque Cobrinha, Orquestra notas/mute, Pontos tema Estrelas. QG-1/verificador PASS (`sha256:11ee6e72…`); QG-2 PENDENTE_ENTREGA; HOM-08F-06 PENDING_HUMAN. Próximo: `/homologar` 08F; depois 08D.
- **2026-12-08 · V2-PALCO 08F NEEDS_DECISION.** Toque Cobrinha realinhado (e2e `--cobrinha` 2/2), Orquestra com notas/mute, Pontos no tema Estrelas. QG-1 PASS (`sha256:ffd3b3a5…`). Pendente: Produto decide Fácil ≤5 vs régua (fases 11–15); depois reaceite H6/H9/H10.
- **2026-12-08 · V2-PALCO 08E homologação aberta.** Entrega ok; QG-3 integral FAIL só em `e2e-partida-2d` (Cobrinha `data-casa=34`; recarga Prisma EPERM); smokes PASS; roteiro 08E-H6..H11 PENDING_HUMAN; verificador do relatório PASS. Próximo: retornos no aparelho; 08D só após reaceite; `/triagem` do e2e se ainda sem ticket.
- **2026-12-08 · V2-PALCO 08E COMPLETED técnico.** Pausa unificada (fecha ao Ver trilha), Feira avança num toque, Orquestra Médio+ com 6 notas dó–lá, Cobrinha com segmentos menores, Ligue os pontos no HUD/placa. QG-1/verificador PASS (`sha256:b6f40e71…`); QG-2 PENDENTE_ENTREGA; HOM-08E-07 PENDING_HUMAN. Próximo: `/homologar` 08E; depois `/clear` e `/implementar` 08D.
- **2026-12-08 · V2-PALCO 08B homologação PARCIAL + 08E READY.** H4 Sudoku PASS (referência). REPROVADOS: H6 layout antigo; H7 pausa+Ver trilha; H8–H11 pausa branca/botões; H11 Conferir→próxima fase; H10 Médio+ 6 notas/melodia; H9 cobrinha a cada 5 fases. Ticket [08E](tickets/v2-palco-jogos/08e-correcao-homologacao-08b.md). H1–H3/H5/H12–H14 PENDING. Próximo: `/clear` e `/implementar` 08E (08D depois).
- **2026-12-08 · V2-PALCO 08B homologação aberta.** Entrega ok; QG-3 integral FAIL só em `e2e-partida-2d` (Cobrinha `data-casa=34`, reproduzível); smoke-e5 85/85 PASS; roteiro humano PENDING_HUMAN (lotes); verificador do relatório PASS. Próximo: retornos no aparelho; `/triagem` do e2e; depois `/clear` e `/implementar` 08D.
- **2026-12-08 · V2-PALCO 08B COMPLETED técnico + QG-2 entrega PASS.** Quatro níveis nos 14 ativos (deslocamento +5/+8/+10); Cobrinha completa; smoke-e5 85/85. Fingerprint `sha256:91ac0dc…`. Homologação lotes PENDING_HUMAN. Próximo: `/homologar` 08B; depois `/clear` e Curadoria 04.
- **2026-12-08 · V2-PALCO 08A homologação PASS.** Responsável aprovou o piloto no celular; 08B READY. Próximo: `/clear` e `/implementar` 08B.
- **2026-12-08 · V2-PALCO 08A COMPLETED técnico.** Progressão por nível (PK com `nivel`, legado Fácil), variantes sem repetir a anterior, piloto Cobrinha Fácil/Médio. QG-1/QG-2/verificador PASS (`sha256:6ef1f699…`); piloto celular PENDING_HUMAN. Próximo: `/homologar` no aparelho; depois `/clear` e `/implementar` 08B.
- **2026-12-08 · V2-PALCO 08C homologação PASS.** MAP-08C-04 aprovado no aparelho; 08 reaceito após correção. Ticket 08A READY. Próximo: `/clear` e `/implementar` 08A.
- **2026-12-08 · V2-PALCO 08C COMPLETED técnico.** Mapa em portal na `.camada` (acima do HUD) + paisagem do protótipo v3 no tabuleiro. QG-1 e verificador PASS; QG-2 PENDENTE_ENTREGA; MAP-08C-04 PENDING_HUMAN. Próximo: `/homologar` no aparelho; depois `/clear` e `/implementar` 08A.
- **2026-12-08 · V2-PALCO 08 homologação REPROVADA.** Sobreposição mapa/jogo, dois Sair, paisagem sumindo na reentrada (caminho ok). Ticket [08C](tickets/v2-palco-jogos/08c-mapa-camadas-e-paisagem.md) READY. 08A permanece após o 08C. Próximo: `/clear` e `/implementar` 08C.
- **2026-12-08 · V2-PALCO 08 COMPLETED técnico.** Mapa de fases comum + catálogo sem Em destaque/progresso; Ver trilha e Próxima fase. QG-1 e verificador PASS; QG-2 PENDENTE_ENTREGA; homologação aparelho PENDING_HUMAN. Próximo: 08A.
- **2026-12-08 · V2-JOGOS-2D 07 QG-2 entrega FAIL.** Homologação aparelho APROVADA; QG-1 `sha256:232cfeb7…` PASS (áudio + destroy Orquestra). QG-2 `--entrega --integral` FAIL: e2e Cobrinha (`data-casa=34` timeout) e smoke-lan-ope (LAN-OPE-03 / EPERM prisma). Ticket [08](tickets/v2-jogos-2d/08-correcao-qg2-entrega.md) READY. Demais smokes e5/carga/peso PASS.
- **2026-12-08 · Som na partida (exceção).** Responsável autorizou áudio só em jogos listados; primeiro = Orquestra. Fontes: JOGOS-2D-V2 · Ritmo e áudio, M03 JOG-V2-05, Guia 2.6.
- **2026-12-08 · Áudio Orquestra (código).** Ticket 07: tons S/O/C/R em apresentação e toque válido (`som-orquestra.ts`); mesma preferência `pef.jogos.som`; homologação aparelho APROVADA; crash ao concluir corrigido.
- **2026-12-07 · V2-JOGOS-2D 07 homologação parcial.** Feira APROVADA; Cobrinha e Orquestra REPROVADAS no aparelho. Correção: sem texto de explicação na tela (lote 2D); Orquestra com personagens do protótipo (emoji). Carga oficial permanece ativa. Trilha ainda pendente.
- **2026-12-07 · V2-JOGOS-2D 07 NEEDS_DECISION.** Lote 2D: 75 fases (15×5) sem falha na régua; jogos ainda `ativo:false`. Ativação na carga oficial espera aceite no aparelho de Orquestra, Feira e Trilha (Jardim e Cobrinha já aprovados).
- **2026-12-07 · V2-JOGOS-2D 05 COMPLETED técnico.** Orquestra do Bosque: motor, 15 fases, Palco Pixi sob demanda, ORQ-ACE. Fingerprint `sha256:90dad715…`; QG-1 e verificador PASS; QG-2 PENDENTE_ENTREGA; `ativo:false` até 07. Homologação PENDING_HUMAN. Próximo: Feira do Quintal (06).
- **2026-12-07 · V2-JOGOS-2D 03A+03B homologação PASS.** Responsável aprovou o Jardim no aparelho. Próximo: protótipo da Cobrinha (04).
- **2026-12-07 · V2-JOGOS-2D 03B COMPLETED técnico.** Visual do Jardim alinhado ao protótipo/Trilha (webp, gemas, madeira). Fingerprint `sha256:43622f57…`; QG-1 e verificador PASS; QG-2 PENDENTE_ENTREGA. Homologação PENDING_HUMAN. Próximo: aceite no aparelho; protótipo da Cobrinha (04).
- **2026-12-07 · V2-JOGOS-2D 03A homologação FAIL (layout).** Mecânica ok; layout ainda antigo vs protótipo/Trilha. Ticket [03B](tickets/v2-jogos-2d/03b-jardim-fidelidade-visual.md) READY. Próximo: `/implementar` 03B.
- **2026-12-07 · V2-JOGOS-2D 03A COMPLETED técnico.** Palco/HUD alinhados à Trilha, arraste Pointer Events e contador na placa. Fingerprint `sha256:7338b277…`; QG-1, e2e e verificador PASS; QG-2 PENDENTE_ENTREGA. Homologação PENDING_HUMAN (URL + PWA). Próximo: aceite no aparelho; protótipo da Cobrinha (04).
- **2026-12-07 · V2-PALCO 05 dupla Do menor ao maior + Sudoku COMPLETED técnico.** Pista das placas e oficina de azulejos, DIF/EST e tempos 50–120 / 52–220. Fingerprint `sha256:273ea3d0…`; QG-1 e verificador PASS; QG-2 PENDENTE_ENTREGA. Homologação PENDING_HUMAN (Letra inicial também).
- **2026-12-07 · V2-PALCO 05 lote Ordenação COMPLETED técnico.** Histórias em cenas + Forme a palavra com cinema/oficina, DIF/EST e tempos 40–100 / 50–110. Fingerprint `sha256:d6c65d7a…`; QG-1 e verificador PASS; QG-2 PENDENTE_ENTREGA. Homologação PENDING_HUMAN (Letra inicial também). Próximo: aparelho; depois Do menor ao maior.
- **2026-12-06 (horário do Produto) · curadoria L3.** CAT-01 A, CAT-02 A e CAT-03 A aprovadas. PALCO 05A é a próxima sessão. Retomar 05 por Letra inicial. Canais do Jardim e Oficina das Pontes seguem para protótipos independentes. [Fila integrada](PLANO-UNIFICADO-V2.md).

Registrar **somente transições materiais** de demandas novas: ID, tipo, branch/commit, decisão de Produto quando necessária, estado, testes pertinentes, resultado do verificador, aceite humano quando houver e próximo passo. Máximo uma entrada concisa por transição significativa; não colar saídas brutas de npm, builds e smokes.

**2026-12-04 — V2-EXPERIENCIA ticket 03 homologado com achado:** responsável aprovou a homologação humana do pop-up de erros. Achado: reseleção de dose na Rotina oferece “Informou que tomou” indevido e falha ao alterar (POST em vez de PATCH). Ticket `11-correcao-relato-dose` READY. Próxima: `/clear` e `/implementar` o 11 (ou o 04, se o responsável priorizar comemorações).

**2026-12-04 — M1-CORRECOES-2911 encerrada:** homologação humana das Entregas 1 (com 01b, `4ef7c81`) e 3 (desativar pessoa, `6a35e44`) aprovada pelo responsável. O ticket 04 (QG-3 integral e aceite na VPS, reconciliação do ticket 12 e M03 §15) foi movido para `v2-experiencia/07-homologacao`, por decisão do responsável. Próxima: V2-EXPERIENCIA, ticket 01.

**2026-12-05 — V2-PALCO: arte a custo zero:** regra de negócio do responsável — a arte não gera custo; só vale obra própria em código ou licença gratuita (CC0). A arte híbrida e a contratação de ilustrador saem; o ticket 03 passa a produzir cenário e raposa em código, sem passo humano de imagem, e o 04 não espera terceiros. Ver [dossiê de arte](tickets/v2-palco-jogos/arte-trilha-dossie.md) e PAL-09 da [spec](tickets/v2-palco-jogos/spec.md).

**2026-12-05 — V2-PALCO aprovada e ordem realinhada:** o responsável aprovou a partida em tela cheia e autônoma, a animação ociosa viva, o palco comum, a arte híbrida e os orçamentos de desempenho ([ADR-020](../arquitetura/DECISOES.md), [spec](tickets/v2-palco-jogos/spec.md)). O ticket 01a de V2-JOGOS-2D foi absorvido pelo V2-PALCO 05; os jogos novos esperam o portão do V2-PALCO 04; o Barquinho segue adiado. Ordem: V2-PALCO 01 (arte em paralelo), 02, 04, 05, 07 → V2-JOGOS-2D 03 a 07 → V2-EXPERIENCIA 07.

**2026-12-05 — V2-JOGOS-2D amplia o perfil visual:** decisão do responsável documentada em `develop` sobre a base `7cb76f8`. [Ticket 01a](tickets/v2-jogos-2d/01a-perfil-jogos-existentes.md) cobre jogos ativos já existentes. A aplicação no Barquinho no Rio faz parte da revisão com aceite próprio. Execução pendente.

**2026-12-04 — V2-JOGOS-2D planejada na `develop`:** cinco protótipos aprovados pelo Produto e [detalhamento para execução](tickets/v2-jogos-2d/spec.md) registrado sobre a base `512b700`. Aguardar dependências do ticket 01. Portões de implementação e homologação humana das partidas permanecem pendentes.

**2026-11-29 — M1-CORRECOES-2911 ticket 01b COMPLETED técnico:** opção 1 (abrir Dev sem data; pedir na faixa). QG-1/QG-2 PASS; fingerprint `sha256:23f82bb8…`; smoke-ff-nasc 20/20, authz (admin sugerir), e5. Homologação humana da Entrega 1 (01+01b) PENDING_HUMAN.

**2026-11-29 — M1-CORRECOES-2911 Entrega 1 homologação:** achado humano — dispensar data de nascimento ao abrir Desenvolvimento (admin) conflita com M01 §16 / FF-NASC-ACE-03 → `NEEDS_DECISION` antes de fechar PENDING_HUMAN.

**2026-11-29 — M1-CORRECOES-2911 Entrega 1 COMPLETED técnico:** ticket `01-acesso-admin-e-status`; QG-1/QG-2 e verificador PASS; fingerprint `sha256:7d57b964…`; homologação humana PENDING_HUMAN. Próximas: Entrega 2 (renovação Atividades Reais), Entrega 3 (remoção/criador), fechamento QG-3 + aceite na VPS.

**2026-11-29 — M1-CORRECOES-2911 Entrega 1 IN_PROGRESS:** triagem em `develop` @ `2e99f97` (L3 APROVADA 1A–5A). Ticket `01-acesso-admin-e-status`: admin com acesso de responsável sem autoconcessão + “Estado”→“Status”. LAN-PREPARACAO pausada (01–03 ok; 04–05 depois).

**2026-11-28 — LAN-PREPARACAO, ticket 03 homologação humana PASS:** responsável confirmou LAN-OPE / Operação → Sugestões. Commit do 03 ainda pendente; depois `/implementar …/04-revisao-seguranca.md`. Homologação LAN integral (05) após 04.

**2026-11-29 — LAN-PREPARACAO, ticket 03 COMPLETED:** Operação → Sugestões só leitura (ADR-019 / LAN-OPE); QG-1/QG-2 e verificador PASS; fingerprint `sha256:c2f12cdd…`. Próximo: commit do 03; depois `/implementar …/04-revisao-seguranca.md`. Homologação LAN (05) após 04.

**2026-11-28 — LAN-PREPARACAO, ticket 02 COMPLETED:** envio de sugestão para a plataforma (FUN-11 / LAN-SUG); QG-1/QG-2 e verificador PASS; fingerprint `sha256:859cd8de…`. Próximo: commit do 02; depois `/implementar …/03-operacao-ler-sugestoes.md`. Homologação LAN (05) após 02–04.

**2026-11-28 — LAN-PREPARACAO, ticket 01 commitido:** `7c63575`/`370017d` na `develop`. Homologação (LAN-APR-05 / ticket 05) **adiada** até a finalização da tela de sugestão e demais bloqueios; 01 e 02 antecipados antes do fechamento documental do Marco 1.

**2026-11-28 — LAN-PREPARACAO, ticket 01 COMPLETED:** apresentação no primeiro acesso por perfil (FUN-10 / LAN-APR); QG-1/QG-2 e verificador PASS; fingerprint `sha256:1d7abb13…`; LAN-APR-05 PENDING_HUMAN.

**2026-11-28 — LAN-PREPARACAO, ticket 01 liberado:** responsável antecipou a apresentação no primeiro acesso (tutorial breve) para implementação antes do fechamento documental do Marco 1; homologação humana do ticket 12 já feita.

**2026-11-28 — DEV-CAT-M1-CONTEUDO, ticket 14 COMPLETED:** carga desativa jogo removido do catálogo (`desativarJogosAusentesDoCatalogo`); QG-1/QG-2 e verificador PASS; fingerprint `sha256:3e747386…`. Em paralelo à homologação do 12. Ticket 13 já COMPLETED em `b99de2a`. Pendente: commit do 14 pelo responsável.

**2026-11-28 — DEV-CAT-M1-CONTEUDO, ticket 12:** roteiro M1-H1 a H7 aprovado pelo responsável; carga do zero PASS (18 jogos ativos, 270 fases, 60 atividades). QG-3 integral pendente (API local antiga travou o `prisma generate`). Próximo: concluir o ticket 14, depois homologação final e encerramento do Marco 1.

**2026-11-27 — DEV-CAT-M1-CONTEUDO, ticket 06:** COMPLETED. E5-HOM PASS com ressalva (dificuldade não sobe de fase; retomar pós-Marco 1). Fingerprint `sha256:0d843fed…`. Próximo: commit e ticket 07 (motor classificar).

**2026-11-27 — DEV-CAT-M1-CONTEUDO, ticket 05:** COMPLETED. E5-HOM PASS pelo responsável após correção visual (placa rosa, `🚶`, tabuleiro quente). Fingerprint `sha256:ae821b1e…`. Próximo: commit e ticket 06 (motor contagem).

**2026-11-27 — DEV-CAT-M1-CONTEUDO, ticket 01:** COMPLETED. Ficha padrão e régua de atividades na `develop` (base `4a5bfc5`), reaproveitando a execução paralela descartada. QG-1, QG-2 e verificador PASS (`sha256:0cf06943…`); revisão em dois eixos aplicada; E5-HOM (320 px) homologado pelo responsável. Decisões: DROP das colunas antigas confirmado, termos no glossário, ticket 13 (refatoração geral) criado antes do encerramento no 12.

**2026-11-26 — DEV-CAT-M1-CONTEUDO:** divisão em 12 tickets aprovada pelo responsável; todos `READY`.

**2026-11-26 — DEV-CAT-M1-CONTEUDO:** planejada. Correção da conferência: DEV-CAT-M1 entregou a fundação, não o Marco 1 do M03 §15. O responsável manteve o Marco 1 em 20 jogos e 60 atividades e acrescentou o jogo 2D Barquinho no rio como fechamento; escolheu os 12 jogos novos (M03 §15 v1.9). Decidiu também que o banco da VPS de testes pode ser limpo e recriado por ele na publicação. Spec e 12 tickets `PENDING` em `docs/esteira/tickets/catalogo-marco1-conteudo/`. Base `3dd147f`.

**2026-11-26 — DEV-CAT-M1:** COMPLETED (fundação do Marco 1). Tickets 01–04 e 06–17 homologados; 05 descartado (jogos sem faixa, P04 revisto). QG-3 PASS sobre `master..1cbe2b9` (`sha256:dc49fe59…`). `master` continua em `dcf901d`; publicação a cargo do responsável.

**2026-11-25 — DEV-CAT-M1 (tickets 01, 08, 04):** divisão aprovada pelo Produto; `EST-V2-CLAUDE-CODE` movida para `demandasConcluidas` aguardando aceite. Ticket 01 COMPLETED; 04 e 08 IN_VALIDATION. lint, typecheck, build e checks PASS; `authz` e smokes BLOCKED no `qg.mjs` (sem Docker no agente) e PASS em ambiente alternativo (ff-nasc 16/16, e2 16/16, e4 20/20, e5 40/40, est-03 15/15, authz e e1-03 exit 0). Verificador: sem defeito objetivo; achados corrigidos. Pendente: qg com Docker e homologação no celular. Falhas anteriores: check:e2 e smoke:e1-ent.

**2026-11-25 — DEV-CAT-M1:** direção do catálogo ampliado aprovada pelo responsável pelo Produto (L3, DEV-CAT-P01 a P09) e registrada no Módulo 03 §15 e no Módulo 01 §16. Spec e dez tickets propostos em `docs/esteira/tickets/catalogo-ampliado/`, `PENDING` até aprovação da divisão e das decisões D1 a D3. ADR-017 em proposta na spec. Base `3af08c0`. Triagem no `atual.json` após o encerramento de `EST-V2-CLAUDE-CODE`. Nada implementado.

**2026-11-25 — EST-V2-CLAUDE-CODE:** esteira v2 (`transversal`, origem humano) em `chore/esteira-claude-code`, base `a07f830`. Núcleo de skills, adaptador, política única, QG determinístico e kit. QG-1, QG-2 e verificador PASS (`sha256:6f01b39e…`); revisão em dois eixos feita. Pendentes: Fase 5.2 (runner de testes), `check:e2` (falha anterior), aceite humano, ADR-016 e glossário (`PROPOSTA`). Estado em `atual.json`.

**2026-11-25 — DEV-JOG-P01..P03:** demanda `DEV-JOG-P01-P03` implementada na `develop` (base `3becc90`). QG-1/QG-2 e verifier PASS; fingerprint `82436f72…`; evidência em `docs/esteira/estado/evidencia-dev-jog-p01-p03-20261125.json`. Homologação humana da aplicação: **PASS** (aceite do responsável pelo Produto em 2026-11-25).

**2026-11-24 — DEV-JOG-P01..P03:** demanda `DEV-JOG-P01-P03` (`melhoria_funcional`) triada na `develop` @ `3becc90` (protótipo v2 e §12/§14 aprovados). Escopo: Atividades Reais (descoberta sob demanda, limite 10, retirada, curadoria). Homologação humana da implementação permanece pendente. Jogos Digitais fora.

**2026-11-24 — UX-01..05:** demanda `UX-01-05` (`melhoria_ux`) implementada na `develop` em [`9320988`](https://github.com/Erikrit/plataforma-evolucao-familiar/commit/9320988556c6353c99f5fd6556411b8c35548251). QG-1/QG-2 e verifier PASS; fingerprint `e60960a1…`. Homologação humana das cinco correções confirmada pelo responsável pelo Produto na conversa de aprovação, sem detalhamento por aparelho.

**2026-11-27 — DEV-CAT-M1-CONTEUDO, ticket 02:** lote 1 com 20 Atividades Reais novas (40 ativas, 7 de Números, sem buraco de faixa × área) na `develop` @ `a9e9e9f`, sem commit. QG-1/QG-2 e verificador PASS; fingerprint `sha256:d6669f8d…`. Teto do catálogo 24 → 60. `PENDING_HUMAN`: E5-HOM da amostra de 5.

**2026-11-27 — DEV-CAT-M1-CONTEUDO, ticket 02 concluído:** E5-HOM aprovado pelo responsável; teto de 60 aprovado; critério de faixa do ticket 03 ajustado (mínimo 20 por faixa, 3 por faixa × área, diferença até 10).

**2026-11-27 — DEV-CAT-M1-CONTEUDO, ticket 03:** lote 2 com 20 Atividades Reais novas (60 ativas; faixas 45/42/44) na `develop` @ `917ab27`, sem commit. QG-1/QG-2 e verificador PASS; fingerprint `sha256:5a5abd97…`. `PENDING_HUMAN`: E5-HOM da amostra de 5.

**2026-11-27 — DEV-CAT-M1-CONTEUDO, ticket 03 concluído:** commit `421e958`; E5-HOM aprovado pelo responsável. Marco 1 com 60 Atividades Reais.


**2026-11-27 — DEV-CAT-M1-CONTEUDO, ticket 04:** primeira E5-HOM reprovada (dificuldade não subia; Metades parecido com Memória). Mãe e filhote e Metades retirados para substituição depois do Marco 1; Letra inicial e Adivinha refeitos com distrações parecidas e régua `dificuldade-trilha`. QG-1/QG-2 e verificador PASS; fingerprint `sha256:f9f9259a…`. `PENDING_HUMAN`: nova E5-HOM.

**2026-11-27 — DEV-CAT-M1-CONTEUDO, ticket 04 concluído:** segunda E5-HOM aprovada pelo responsável.

**2026-11-27 — DEV-CAT-M1-CONTEUDO, ticket 10 concluído (provisório):** protótipo 2D do Barquinho (PixiJS e Phaser sob demanda), peso medido (PixiJS ~112 kB, Phaser ~347 kB gzip; telas +1,13 kB no máximo, folga de 1,5 kB aprovada). ADR-018 em PROPOSTA (PixiJS). Fluidez em Android aprovada provisoriamente, sem medição numérica. Fingerprint `sha256:c02e7330…`.

**2026-11-27 — ADR-018 aprovada:** PixiJS para os jogos 2D; Phaser removido do código e do `package.json`. O ticket 11 segue sem a medição numérica no Android, por decisão do responsável.

**2026-11-27 — DEV-CAT-M1-CONTEUDO, ticket 11:** Barquinho no rio completo (PixiJS, 15 fases, régua com rota e sem becos) na `develop` @ `17006f3`, sem commit. QG-1/QG-2, check-peso-2d e verificador PASS; fingerprint `sha256:1aadadd0…`. `PENDING_HUMAN`: E5-HOM.

**2026-11-27 — DEV-CAT-M1-CONTEUDO, ticket 11 BLOCKED:** E5-HOM do Barquinho no rio reprovada; jogo desativado (`ativo: false`) até a revisão depois do Marco 1. Catálogo com 10 jogos ativos. QG-1 e smoke-e5 PASS após a desativação.

**2026-11-27 — DEV-CAT-M1-CONTEUDO, ticket 05:** Caminho de cores (motor `cores`, 15 fases) na `develop` @ `ac641ef`, sem commit. QG-1/QG-2 e verificador PASS; fingerprint `sha256:78440228…`. `PENDING_HUMAN`: E5-HOM.

**2026-11-27 — DEV-CAT-M1-CONTEUDO, ticket 06 COMPLETED:** Conte e toque e Qual tem mais? com E5-HOM aprovada após a correção da progressão; commit `4bbc8d2` na `develop`.

**2026-11-28 — DEV-CAT-M1-CONTEUDO, ticket 07 IN_VALIDATION:** motor classificar (Separar o lixo e Animais por habitat) sem commit; QG-1 PASS, QG-2 FAIL (build e smoke-e5). Responsável decidiu seguir para o ticket 08, que roda QG-2 e verificador sobre 07+08. M03 v1.10 incorpora as decisões de 2026-11-27 (teto de 60, conta por faixa, Mãe e filhote/Metades, correnteza e desativação do Barquinho).

**2026-11-28 — DEV-CAT-M1-CONTEUDO, tickets 07 e 08 PENDING_HUMAN:** motor diferencas (Encontre as diferenças e Ache o objeto escondido) somado ao classificar, sem commit sobre `653b131`. QG-1/QG-2 PASS sobre 07+08 (a falha do QG-2 do 07 era de ambiente), verificador PASS, revisão sem violação; fingerprint `sha256:727ac0cd…`. Catálogo com 17 jogos ativos. `PENDING_HUMAN`: E5-HOM dos quatro jogos.

**2026-11-28 — DEV-CAT-M1-CONTEUDO, tickets 07 e 08 COMPLETED:** E5-HOM dos quatro jogos (Separar o lixo, Animais por habitat, Encontre as diferenças, Ache o objeto escondido) aprovada pelo responsável; commit `3d8e326` na `develop`. Segue o ticket 09.

**2026-11-28 — DEV-CAT-M1-CONTEUDO, ticket 09 PENDING_HUMAN:** Ligue os pontos (motor `tracado`, 15 fases de 5 a 30 pontos, de 2 em 2 nos Grandes) na `develop` sobre `3d8e326`, sem commit. QG-1/QG-2 PASS, verificador PASS, revisão sem violação; fingerprint `sha256:e2f08c47…`. Catálogo com 18 jogos ativos. `PENDING_HUMAN`: E5-HOM.

**2026-11-28 — DEV-CAT-M1-CONTEUDO, ticket 09 COMPLETED:** E5-HOM de Ligue os pontos aprovada pelo responsável; commit `3315486` na `develop`. Segue o ticket 12.

- **08/12/2026 · níveis nos Jogos Digitais.** Produto aprovou o seletor no mapa do PALCO 08 como referência para todos os jogos ativos e novos. Primeiro mapa comum, depois piloto na Cobrinha e expansão por motor. Ordem e aceites em [fila integrada](PLANO-UNIFICADO-V2.md).

- **2026-12-16 · Transição EST-V3:** **Decisão do Presidente — 16/12/2026 (EST-F0-D01 A, EST-F0-D02 A):** manter PILOTO-01 no fluxo manual vigente, usando `/esteira` e `/implementar <ticket>` sem `--orquestrado`. Suspender a ativação do controlador anterior e liberar as reservas 03/04/05; não reabrir 03 COMPLETED. A nova infraestrutura LangGraph será construída em `experimento/est-v3-langgraph`, isolada, sem segunda demanda ativa, com Claude Code primeiro e Cursor depois; Codex não integra o desenvolvimento. Preservar critérios, QG, verificador, estado, evidências, bases e aceite final. Nenhuma autorização para merge, deploy ou ativação automática. Se houver lock/journal aberto, recuperar pelo procedimento vigente antes de retomar manualmente.  HEAD de referência da develop: `6b9991bd`; 04 READY, commit com alterações ainda não comprova QG/verificador. Reconciliar antes de retomar.

- **2026-12-22 · PILOTO-01 14t BLOCKED no verificador.** Fingerprint QG-1 antigo `sha256:4d5f1f72…` divergiu (`docs/esteira/FILA.md`); evidência invalidada e QG-1 reexecutado PASS `sha256:f4b84c49…`. Verificador Cursor em Ask/readonly recusou shell; sem PASS. Próximo: verificador em sessão Agent com shell.

- **2026-12-22 · PILOTO-01 14t COMPLETED técnico.** Pedido humano para liberar a esteira. QG-1 PASS `sha256:f4b84c49…` reconfirmado após o commit `2b6b30e`. Verificador PASS em sessão independente com shell; subagente Cursor Ask/readonly segue sem shell. QG-2 PENDENTE_ENTREGA. Próximos: 14u e 14v. 14 permanece PENDING_HUMAN.

- **2026-12-19 · GOV-JOG-19-14, remoção dos jogos arquivados.** Presidente (L3): os 14 arquivados saem de código, catálogo, carga e interface, sem reativação; banco resetado pelo humano antes da publicação oficial, se necessário. Criados 14p (catálogo/carga/régua, READY) e 14q (código órfão, PENDING por 14p); 14c BLOCKED por 14p.

- **2026-12-28 · PV3-01..07 — direção estratégica aprovada parcialmente (L3).** Presidente: A em 01, 03–07; B em 02 (forma de fechar V2 em revisão). PILOTO-01 adiado pós-V3, sem concluir/transferir o 19 nem criar nova demanda ativa; preservar critérios e evidências. EST-V3 em preparação para testes, não pronta. Realinhamento V3-F0, Árvore da Vida, quantidade de fases não fixa no planejamento futuro, validação de 15 agentes e fatias incrementais. Fonte: [Plano estratégico V3](../produto/v3/PLANO-ESTRATEGICO.md). Apenas consolidação documental; nenhum novo PASS, implantação ou adoção.

- **2026-12-28 · PV3-02 A condicionada (resposta posterior à B).** Presidente confirmou concluir os testes, validar e adotar formalmente a EST-V3; depois preparar demanda própria para fechamento da V2, transferindo formalmente os critérios do 19; em seguida realinhamento V3, com piloto adiado pós-V3. [Plano V3](../produto/v3/PLANO-ESTRATEGICO.md). Nenhuma transferência, ativação, homologação ou novo PASS agora.

- **2026-12-30 · ADO-01 A — adoção supervisionada da EST-V3 aprovada (L3).** Presidente aceitou as sete condições da [proposta](evolucao-est-v3/ADOCAO-PROPOSTA.md), depois do [ensaio SEQ-01](evolucao-est-v3/ENSAIO-SEQ-01.md). Em vigor só com o código na `develop` e CI verde; o primeiro ticket real exige antes o detector de enfraquecimento no `trazer`. Sem sucessão de demanda, transferência do 19, ticket novo, publicação ou novo PASS.

- **2027-01-01 · V2-FECHAMENTO — sucessão aprovada (L3).** Com a EST-V3 supervisionada em vigor, a demanda de fechamento da V2 sucede a PILOTO-01, suspensa até depois da V3. Linhas `V2` do ticket 19 transferidas pela matriz B7 §2, sem herdar PASS. Primeiro ticket: `check:e1-01`. Um ticket por vez até a revisão dos cinco. [Decisão](FECHAMENTO-V2-PROPOSTA.md).
