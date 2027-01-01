# 19 — Regressão, fechamento do Piloto 01 e validações transferidas da V2

**Status:** PENDING

**Decisão do Presidente:** RESPONDIDA em 28/12/2026 — PV3-02 A condicionada (após B): concluir testes, validar e adotar formalmente a EST-V3; depois preparar demanda específica de fechamento V2 com matriz integral de transferência dos critérios, submetida à aprovação antes de executar. Em seguida realinhamento V3; PILOTO-01 permanece adiado pós-V3 (PV3-01 A). Fonte: [Plano estratégico V3](../../../produto/v3/PLANO-ESTRATEGICO.md).

**Transferência (01/01/2027, L3):** as linhas `V2` da [matriz B7, §2](../../../produto/realinhamento/B7-CARTEIRA-PRIORIZACAO.md) passaram para [V2-FECHAMENTO 90](../v2-fechamento/90-fechamento.md). Este ticket conserva as linhas `P` e, no seu escopo, as `V2+P`, e fica suspenso com o piloto. O texto abaixo é a fonte integral dos critérios das duas demandas.

**Limite vigente:** PV3-01 adia o piloto; este ticket permanece PENDING e dono formal provisório dos critérios herdados. A pergunta anterior (fechar o piloto sem os jogos adiados) não foi aprovada; a direção de fechamento em demanda própria da V2 foi aprovada sob condição, sem sucessão imediata. Não retirar dependências, descartar critérios, mudar base nem declarar conclusão; QG-2/QG-3 integrais e aceite final permanecem.

**Bloqueado por:** 01, 02, 03, 04, 05, 06, 07, 08, 09, 10, 11, 11a, 11b, 11c, 11d, 11e, 12, 13, 14a, 14b, 14c, 14d, 14e, 14f, 14g, 14h, 14i, 14j, 14k, 14l, 14m, 14n, 14o, 14p, 14q, 14r, 14s, 14, 15, 16, 17, 18, 14t, 14u, 14v, 14w

**Condição de liberação:** GOV-JOG-21-05: 14w concluído com escopo e dependências reconciliados.  01–18, inclusive subtickets 11a/11b/11c/11d/11e, 14a e todos os lotes derivados da auditoria, concluídos; protótipos e aceites intermediários de produto aplicáveis registrados (09/12 e 13–18). Aceites finais já transferidos ao 19 não bloqueiam sua abertura; continuam obrigatórios no fechamento.

**Fecha entrega:** sim

**QG-3 obrigatório:** sim

**Aceite humano obrigatório:** sim

**Risco:** alto (regressão de autorizações e persistência no fluxo de entrega).

**Costura:** matriz do catálogo e fixtures de jogos; fluxo por perfil e telas mobile; contrato comum de partida/mapa; build, testes e smokes do portão de entrega.

## Critérios

- [ ] PIL-P01/P02 — Boas-vindas e tutorial por perfil, Pular/Começar/Como funciona, UX mobile, privacidade, contraste, foco e ausência de regressão visual/funcional nos módulos; evidência dos protótipos aceitos e telas implementadas.
- [ ] PIL-P03 — Matriz de todos os jogos ativos, níveis/fases/variantes e diagnóstico integral; PASS estrito e evidência de desafio real de todos os ativos conforme PIL-P03-09..11; todos os achados de baixa dificuldade corrigidos, com testes por motor e ausência de saturação/equivalência indevida; nenhuma lacuna ou falso PASS geral; verificar ajuda e controles com amostras em dispositivo.
- [ ] PIL-P04 — Seis jogos integrados e aceites individuais registrados, incluindo cenário temático e evidências de escala/controle conforme J2D-VIS-01 e J2D-VIS-ACE-01..03 nos tickets 13–18; catálogo/carga repetível e progresso independente; nenhuma reativação indevida; dispensar migração/backfill de dados fictícios conforme PIL-P03-11, preservar segurança e novos registros.
- [ ] QP6 — Auditor de produto confere critérios e evidências; registrar limitações e achados concretos, sem declarar teste humano ou desempenho que não tenha sido executado. Preservar QG-2 histórico da V2 e registro de reprovação; não existe QG-3 aprovado anterior a reaproveitar.
- [ ] Entrega técnica — Portões QG-2 e QG-3 integrais obrigatórios, um de cada no mesmo diff desde base fixa do Piloto 01, mais homologação humana solicitada apenas sobre amostras representativas e riscos/aceites obrigatórios; atualizar estado da demanda ativa só quando este piloto estiver formalmente ativo.

## Validações transferidas da V2 (sem repetição de entrega)

O [V2-EXPERIENCIA 07](../v2-experiencia/07-homologacao.md) foi TRANSFERIDO por reprovação humana da V2 em 13/12/2026. Nenhum PASS do QG-3/aceite final foi registrado. O QG-2 18/18 de 09/12 permanece histórico, não serve como PASS deste ciclo. Todos os critérios ainda pendentes da V2 abaixo integram o único fechamento 19; não reabrir tickets tecnicamente concluídos ou repetir os aceites anteriores válidos sem motivo de regressão. Usar dados fictícios e evidência da versão efetivamente examinada em aparelho.

- [ ] V2-TXT, V2-VIS, CUI-V2-ACE e JOG-V2-ACE: plurais; Início com cores por pessoa; erro de horários repetidos em pop-up; comemorações de fase/trilha, som e silenciar; movimento reduzido.
- [ ] J2D-VIS-ACE-01..03 e PAL-IM: palco imersivo por motor, cinco jogos 2D e amostra DOM, Sair/Dica temáticos, acessibilidade, progresso e desempenho; preservar o aceite histórico do portão visual da Trilha (PALCO 04) e fazer regressões pertinentes. Mapa, níveis, variantes e progresso em todos os títulos ativos; catálogo final conforme P04/regra vigente, removidos fora de sugestões e histórico preservado. Não exigir a contagem antiga de 14 títulos após integração dos seis.
- [ ] V2-EXPERIENCIA 06: localizar e baixar anexos de exames no celular, checar autorizações/escopo; 08: toque e leitor de tela em Medicamentos e Gestão da família; 14: marcador/linha do Histórico com eventos de teste; 15: Operação → Sugestões com conta fictícia operador (320/390/1280) e teclado de pílulas em Enviar sugestão; 16: toque em 320 px, leitor de tela em pop-up Relato R2 e lista dividida C2 e demais itens humanos já pendentes, conforme critérios dos tickets respectivos.
- [ ] M1-CORRECOES 04/M1-CORR-05A: QG-3 e aceite das correções vigentes da M1 na nova versão; regressão das Entregas 1, 01b e 3 com seus aceites anteriores preservados. DEV-CAT-M1-CONTEUDO 12: incorporar o aceite de catálogo anteriormente registrado, reconciliar M03 §15 e REGISTRO sem duplicar homologação.
- [ ] Nota de publicação ao responsável: identificar nova imagem/commit da VPS de testes, confirmar migrações/carga oficial compatíveis e dados fictícios sem reset automático; registrar QG-3, resultados humanos e aceite da **nova versão**. Acesso restrito à equipe; não declarar aprovação pública nem executar deploy/reset automático. LAN-PREPARACAO 04 e demais condições de segurança antes de uso real permanecem obrigatórias.

## Execução no Claude Code

Um ticket por sessão. /implementar este fechamento; executar QG-2 `--entrega --integral` e QG-3 `--entrega --integral`, ambos obrigatórios e únicos sobre a base fixa, incluindo smokes herdados não tocados pelo diff. Reaproveitar validações elegíveis apenas com evidência válida, mesma base e fingerprint. QG-2 no próprio ticket apenas pelo gatilho qg2NoTicket fora do fechamento. `/homologar` depois dos PASS, sem repetir QG-3 válido; registrar aceite na nova versão e consolidar o histórico. Publicar candidato técnico validado em develop pelo publicador, sem declarar aceite final pendente como PASS. Não executar deploy ou reset automático. Não usar dados reais na homologação.

## Pendências humanas preservadas da suspensão do 14 (18/12/2026)

- [ ] Humano (19): leitor de tela, aparelho, texto ampliado no sistema, vazios de Histórico/Resumo/Cuidados, contraste das estrelas (roteiro em regressao-11c/RELATORIO.md)
- [ ] Humano: saudação sem horário, erro sem Tentar de novo, Quem acompanha você na lateral, rótulos por modo (ticket 11)
- [ ] Humano (11a/11b): textos e decisões visuais listadas nos tickets
- [ ] Limitação: texto a 200% em 320/390 px (menos achados que a V2)
- [ ] Humano (19): aceitar teste unitário + navegador no lugar do teste de componente do 11e (sem jsdom/RTL)
- [ ] Produto (19, ticket 13): faixa 5–12 × menção 4–8, metadados/tempo/títulos; limitação de casas com 42 px em 640×320 (alternativa por teclado).

As pendências específicas de 14 ficam no próprio ticket e exigem reaceite individual.

## Complemento GOV-JOG-19-01..03

19 depende também de 14k e de cada ticket de correção adicional que 14b/14j comprovar (registrar dependências diretamente). Validar a matriz final de TODOS os ativos, inclusive 15–18 com provas próprias da nova régua e amostras; e2e-partida-2d verde. Não confundir aprovação de fatiamento/PASS técnico histórico com aceite de produto.

## Complemento GOV-JOG-19-04..08 — revisão do 14b

- [ ] Todos os IDs de desafio e achados anteriores sanados, sem métrica ausente/não finita; régua revisada 14n e simulador Cristais 14h; matriz final dos ativos, amostras e E2E verde. Aceite do 14 e integrações permanece.
- [ ] Registrar encaminhamento da calibração profissional: responsável de Produto organiza revisão por profissional qualificado de psicopedagogia/desenvolvimento infantil, com matriz/amostras representativas por mecânica/perfil e limites; registrar evidência real ou pendência explícita sem inventar aprovação. Homologação funcional restrita pode prosseguir com pendência declarada; nenhuma alegação de adequação pedagógica definitiva, uso público/dados reais sem a revisão profissional aplicável e condições de segurança já previstas. Não tratar aceite presidencial de software como avaliação profissional.

Manter QG-2/QG-3 integrais, segurança e demais critérios existentes. 14n e quaisquer novos tickets de defeito comprovado são dependências de 19.

## Complemento GOV-JOG-19-09..12

14o e 14 reaceito são obrigatórios, com prova visual/tátil atualizada; limiar IoU 0,80 analítico sujeito a revisão profissional, sem alegação pedagógica definitiva. Feira com zero achados após 14m e nenhuma exceção aberta, Canais E2E completo no 14j. Preservar QG-2/QG-3 integrais e aceite final.

## Complemento GOV-JOG-20-01

14m deve resolver os 25 casos do 14k e demais falhas confirmadas na varredura da Trilha, com barreiras móveis efetivas onde previstas, texto coerente e prova de solução/desafio espacial e temporal em 14j. Nenhuma passagem fechada atravessável ou aprovação por mero parâmetro. Manter integração, QG2/QG3 e aceite final.

## Complemento GOV-JOG-21-01..04

14r é dono do delta Trilha de 14m; 14s fecha resíduos focais, 14p/14q remoção autorizada ficam explicitamente entre dependências. 14j reúne roteiro e aceites materiais aplicáveis (não repetir ratificações editoriais); 14/13–18 mantêm aceites individuais, QG2/QG3 e final 19. Revisão profissional/adequação antes de público/dados reais permanece pendente; registrar resultados reais em aparelho e versões. Sem reset/deploy automático.
