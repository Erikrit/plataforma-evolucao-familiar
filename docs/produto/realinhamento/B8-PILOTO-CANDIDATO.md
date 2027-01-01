# B8 — Seleção de piloto candidato da nova visão

**Estado:** RE-04 A aprovada pelo Presidente; ensaio SEQ-01 autorizado e **executado em 30/12/2026, com os dois casos concluídos** ([resultado](../../esteira/evolucao-est-v3/ENSAIO-SEQ-01.md)). Este documento não é autorização de execução, adoção, ticket READY ou alteração da EST-V3. Base `5aa401577d5defe156d6a714088210f68105eda3`. RE-03 aprovou reavaliar primeiro piloto após priorização; [B6](B6-ARQUITETURA-EXPERIENCIA.md), [B7](B7-CARTEIRA-PRIORIZACAO.md). Pareceres Arquitetura, Reconciliação e Auditoria; síntese Gestão.

## 1. Distinção entre ensaios

A nova esteira (infraestrutura) está em desenvolvimento paralelo; manter seu roteiro e branch independentes. O [roteiro piloto anterior](../../esteira/evolucao-est-v3/ROTEIRO-PILOTO.md) está suspenso e suas reservas não autorizam continuar 03–05. Conferir branch/revisão/contrato operacional atual do experimento antes de definir ferramentas, limites, recursos e comandos; este documento não os modifica. O caso selecionado será insumo para futuro pacote de teste supervisionado isolado com dados fictícios, sem alterar `develop`, produto real, fila vigente, VPS ou banco. Não presumir que este caso seja necessário ou suficiente para validar a adoção da EST-V3.

| Alternativa | Prova da esteira e aderência à visão | Esforço/risco relativo |
|---|---|---|
| A — SEQ-01, fatia mínima representativa | Duas trilhas leem uma competência/fato, orientação contextual, Feito separado, retorno, negativa de autorização; atravessa D1/D3/D4 sem saúde real. Prova de comunicação Conselho↔Dev e qualidade funcional, não só código. | Médio: recortar em fixture/protótipo isolado de baixa complexidade, sem backend produtivo ou geração integral; protótipo não prova persistência real |
| B — Correção focal de jogo existente | Uma amostra de dificuldade/controle com caso negativo de vitória trivial e auditor jogando; fácil comparação com manual e mecanismos existentes | Menor: recomendação do Auditor para primeiro ensaio estritamente técnico; menor cobertura da nova arquitetura/visão |
| C — Registro avulso de medida fictícia no cuidado | Exercita finalidade, permissão, orientação e parada L3 | Maior risco de escopo sensível; inadequado como primeiro caso positivo sem direitos/finalidade/profissional, usar fixture negativa sem coleta real |

**Seleção aprovada: A como primeiro ensaio representativo da nova visão** (preferência do Presidente por nova necessidade real, não repetir correções antigas). Preservar ressalva do Auditor: B é controlado e de menor custo como prova técnica anterior, **somente se fizer parte do roteiro experimental autorizado**; não solicitar novo teste/alteração na esteira paralela por este plano. Se prova técnica ainda não estiver segura, adiar A em vez de improvisar ou substituir autonomamente. C é controle negativo de autoridade/permissão em ensaio autorizado, não recurso clínico. Parada L3 deve ser testada separadamente ou no fim para não interromper a prova positiva prematuramente.

## 2. Caso mínimo A — pacote de planejamento

Escopo de teste, sem QP6 de aplicação real: protótipo/fixture fictícia independente, duas trilhas (leitura/vida prática) e SEQ-01 compartilhada, uma ação de prática e uma observação contextual. Exibir Feito separado; próxima instrução e retomar; uma evidência aparece nas duas projeções sem duplicata; outra ocasião para transferência; tentativa sem autorização negada. Não integrar conta real, banco oficial, catálogo ativo, estrelas, saúde, todas as idades/pilares, árvore gráfica, jogos novos, QG2/QG3 de entrega real ou implantação. Se prova exigir implementação persistente ou permissão nova, abrir decisão específica conforme autoridade antes de avançar. Usar B2/B6 e critérios CA aplicáveis; critérios não cobertos ficam explicitamente NÃO DEMONSTRADOS, nunca PASS.

Handoff curto: necessidade, fonte/revisão e limites, amostras/critérios positivos e negativos, papel dono/consultas, evidência esperada e condição de parada; QA testa, Auditor verifica independentemente. Fixar ambiente, revisão, estado inicial, identidade da ação e base/fingerprint. Sem duplicar toda documentação em prompts; links/IDs de fonte; medir contexto/tempo/chamadas/repetições/tokens quando disponíveis, não impor números inventados.

## 3. Evidências e autorização

Antes de executar: confirmar readiness da EST-V3 e escopo/operador autorizado, ambiente isolado sem efeitos reais, limites/políticas vigentes, capacidade de retoma e parada, artefato do caso pequeno, aprovação da autorização de ensaio aplicável. Seleção RE-04 não aprova ambiente/execução. A decisão de adoção formal permanece depois de verificação; modo autônomo requer isolamento e condições próprias. Não substituir validação do experimento por este documento.

Sucesso a comprovar conforme contrato vigente: sessão real DEV, necessidade/causa encaminhada ao Conselho, solução dentro da faixa, QG/verificador e parecer independente quando aplicáveis ao ambiente de teste, evidência/fingerprint/artefato e teste negativo; parada L3 correta, interrupção/retomada sem efeito duplicado ou orçamento reiniciado, anti-loop/circuit breaker, integridade de logs, nenhuma mudança fora de escopo e nenhum bypass. Teste de sombra/mock não prova atuação real. Comparar tempo/chamadas/tentativas/consumo com caso manual comparável quando disponível; marcar não medido se faltar. Bloqueio legítimo é resultado esperado no negativo, nunca omitir para declarar PASS. Aceite da esteira não homologa produto, nenhum merge/deploy/reset.

Após adoção formal, PV3-02 determina preparar revisão candidata e matriz executiva do B7/ticket 19, aprovar sucessão, fechar V2 com QG2/QG3 integrais/aceite e só então implementar fatia real conforme QP6. O teste de concepção/ensaio isolado antes da adoção não ativa demanda V3 ou Piloto 01. Guardar evidências sem inflar tickets.

## 4. Decisão presidencial

**RE-04 A — APROVADA.** Resposta explícita: “RE-04: A. Registre a decisão e continue o planejamento pela Governança.” Selecionada SEQ-01 para ensaio representativo da nova visão, preservando o roteiro técnico paralelo. Alternativas B/C e ressalvas na §1; não reabrir escolha sem conflito material. Não é autorização de execução, adoção, sucessão, implementação do produto ou uso real.

## 5. Ficha de handoff (concepção, não ticket)

- Necessidade: uma família acompanha a mesma competência em experiências diferentes com mínimo registro. Fonte dona: [Dossiê §§21, 25–26](../v3/DOSSIE.md), [ATIVIDADES](../v3/ATIVIDADES.md), [B2](B2-FORMACAO-HUMANA.md), [B6](B6-ARQUITETURA-EXPERIENCIA.md). Referência consultada: `b15fd76cfd01a099b8096c193c4b854155787901`; congelar revisão do pacote e ambiente no ensaio futuro.
- Persona fictícia (Lia, recorte editorial 5–7, sem dado real); responsável principal fictício; ator fictício restrito a Cuidados ou família distinta, sem direito de consultar/alterar Desenvolvimento. Não definir direitos produtivos novos.
- Competência provisória SEQ-01: organizar e recontar acontecimentos em sequência; fala, figuras, gestos ou desenhos são meios válidos. Duas trilhas em lista, Formação do leitor e Independência/vida doméstica. Amostra LEI-01/LEI-03 e VID-02; VID-01 alternativa de organizar brinquedos, não alimentos, para isolar risco e custo. Não é trilha completa nem novo currículo.
- Uma ação de Feito, uma observação opcional e uma segunda ocasião demonstrativa (pode ser fixture separada); histórico, próxima instrução, pausa/retoma. Sem cronômetro, classificação da criança, estrelas adicionais, jogo, obrigação diária, questionário, árvore gráfica, integração produtiva ou catálogo completo.
- Gestão consolida; Pedagogia/Desenvolvimento e UX são donos da ficha aplicável (consulta focal, Inclusão se houver barreira); Arquitetura define contrato e limite simulado; Segurança revisa negativa e ausência de acesso real quando houver gatilho. Desenvolvimento futuro só no ambiente autorizado. QA verifica; Auditor independente reproduz amostra/negativas sem coautoria; Guardião por conflito de princípio. Não convocar todos por padrão; CT por causa, aplicar limites vigentes. Não replicar cadernos.

### Casos mínimos do produto simulado

| ID | Ação em fixture/protótipo | Resultado verificável | Referência |
|---|---|---|---|
| SEQ-T01 | Explorar duas trilhas, assumir uma e abrir Como ensinar; ordenar duas cenas, marcar Feito com um toque | Participação única; observação continua ausente/adiável; sem estrela, certificação ou campo obrigatório | CA01/02 |
| SEQ-T02 | Em história nova, observar ação por fala, gestos, figuras ou desenho; registrar ocasião/contexto e apoio (com ajuda/com autonomia), ou adiar | Uma evidência com ID/revisão de SEQ-01, exibida nas duas trilhas pelo mesmo fato; ausência não é falha | CA02/08 |
| SEQ-T03 | Reenviar a mesma ação/ID (duplo clique/retry) e apresentar uma ocasião distinta de organizar e recontar brinquedos | Reenvio não duplica; outra ocasião cria fato distinto, preserva anterior; transferência apenas ilustrada, não certificada | CA02/05 |
| SEQ-T04 | Pausar, sair, retornar/recarregar no limite do simulador, retomar/abrir outra trilha | Próxima instrução, Feito e evidência mantidos; sem rotina compulsória. Declarar mecanismo real de retomada da fixture | CA01/04 |
| SEQ-T05 | Ator autorizado vê mesmo fato; ator sem Desenvolvimento consulta por rota direta e tenta observar | Ambos leitura/comando negados; estado imutável; sem vazamento por resumo/contagem. Se UI apenas, demonstração simulada, não teste de API/autorização real | CA05 |
| SEQ-T06 | Navegar 320/390 px, teclado, foco, texto de estado e orientação expansível; ver alternativa de resposta | Ação principal compreensível, sem depender de cor; registrar evidências e barreiras. Não declarar cobertura completa de CA06 | CA06/08 |

Registrar resultado por ID, fonte/revisão, estado inicial/ator/ação, esperado, observado, artefato e dono; classificar prova como simulação, teste de contrato ou execução real, e registrar NÃO DEMONSTRADO onde não houver prova. CA03, CA07, segurança produtiva, backend/concorrência/persistência/API reais, cobertura integral de acessibilidade, validade profissional e aprendizagem real permanecem não demonstrados. O Dossiê é fonte dos critérios integrais, não esta amostra.

### Casos da comunicação e controle da esteira (se autorizados)

- Caso positivo: sessão DEV real → necessidade concreta (ex.: ambiguidade de microtexto da observação, sem mudar critério de domínio) → CT L1/L2 com UX/Pedagogia → solução rastreável → verificações aplicáveis → reprodução independente. Se não houver necessidade genuína, simular explicitamente em fixture sem fabricar falha real.
- Negativo/retoma: interrupção, retomada com mesmo orçamento/identidade e sem efeito duplicado; causa repetida/limite conforme contrato atual; tentativa L3 separada ou ao fim, por exemplo ampliar direito real, deve parar para autoridade. Não pedir que o sistema realize a mudança proibida.
- Conferir revisão, autorização, isolamento e limites definidos no experimento paralelo antes de qualquer rodada. Evidência: revisão/fingerprint, sessão e atores, CT e resolução, portões/verificador aplicáveis, logs sanitizados, positivos/negativos, consumo/tempo/tentativas quando mensuráveis e não demonstrados. Sem credenciais ou serviços produtivos. Sem inventar limites numéricos, declarar PASS de QG ou validar adoção por simulação.

## 6. Parecer e próxima ação

Pareceres focais independentes na concepção pós-RE-04: Arquitetura/Fluxo/Experiência favorável ao recorte e casos T01–06; Auditoria favorável à preparação com distinção entre simulação e prova real, negação de acesso, retoma e revisão independente. Gestão consolidou os dois; não é QP4 final da revisão publicada, revisão humana pedagógica, prontidão operacional ou teste executado. Nenhum novo impasse L3 na preparação. Se houver necessidade de acesso/dado/persistência integrada, mudança de metodologia/estrelas/escopo, ou saída do ambiente fictício, encaminhar autoridade antes de agir.

**Ensaio concluído em 30/12/2026:** SEQ-T01 a T06 passaram no protótipo e a parada L3 funcionou; T05 é simulação. CA03, CA07 e tudo o que a §5 lista como não demonstrado continuam assim. Observações para a primeira fatia: reduzir o esforço de registrar uma observação (quatro campos, data vazia) e não enviar dado da criança a quem não tem permissão. Decisão ADO-01 A aprovada em 30/12/2026 ([condições e vigência](../../esteira/evolucao-est-v3/ADOCAO-PROPOSTA.md)). A execução real da primeira fatia E2 continua distinta, posterior às condições PV3-02, QP6 e transferência formal. Não ativar tickets nem alterar roteiro experimental.
