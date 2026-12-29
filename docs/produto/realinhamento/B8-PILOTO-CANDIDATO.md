# B8 — Seleção de piloto candidato da nova visão

**Estado:** proposta de escolha presidencial RE-04, não autorização de execução, adoção, ticket READY ou alteração da EST-V3. Base `5aa401577d5defe156d6a714088210f68105eda3`. RE-03 aprovou reavaliar primeiro piloto após priorização; [B6](B6-ARQUITETURA-EXPERIENCIA.md), [B7](B7-CARTEIRA-PRIORIZACAO.md). Pareceres Arquitetura, Reconciliação e Auditoria; síntese Gestão.

## 1. Distinção entre ensaios

A nova esteira (infraestrutura) está em desenvolvimento paralelo; manter seu roteiro e branch independentes. O [roteiro piloto anterior](../../esteira/evolucao-est-v3/ROTEIRO-PILOTO.md) está suspenso e suas reservas não autorizam continuar 03–05. Conferir branch/revisão/contrato operacional atual do experimento antes de definir ferramentas, limites, recursos e comandos; este documento não os modifica. O caso selecionado será insumo para futuro pacote de teste supervisionado isolado com dados fictícios, sem alterar `develop`, produto real, fila vigente, VPS ou banco. Não presumir que este caso seja necessário ou suficiente para validar a adoção da EST-V3.

| Alternativa | Prova da esteira e aderência à visão | Esforço/risco relativo |
|---|---|---|
| A — SEQ-01, fatia mínima representativa | Duas trilhas leem uma competência/fato, orientação contextual, Feito separado, retorno, negativa de autorização; atravessa D1/D3/D4 sem saúde real. Prova de comunicação Conselho↔Dev e qualidade funcional, não só código. | Médio: recortar em fixture/protótipo isolado de baixa complexidade, sem backend produtivo ou geração integral; protótipo não prova persistência real |
| B — Correção focal de jogo existente | Uma amostra de dificuldade/controle com caso negativo de vitória trivial e auditor jogando; fácil comparação com manual e mecanismos existentes | Menor: recomendação do Auditor para primeiro ensaio estritamente técnico; menor cobertura da nova arquitetura/visão |
| C — Registro avulso de medida fictícia no cuidado | Exercita finalidade, permissão, orientação e parada L3 | Maior risco de escopo sensível; inadequado como primeiro caso positivo sem direitos/finalidade/profissional, usar fixture negativa sem coleta real |

**Recomendação Gestão: A como primeiro ensaio representativo da nova visão** (preferência do Presidente por nova necessidade real, não repetir correções antigas). Preservar ressalva do Auditor: B é controlado e de menor custo como prova técnica anterior, **somente se fizer parte do roteiro experimental autorizado**; não solicitar novo teste/alteração na esteira paralela por este plano. Se prova técnica ainda não estiver segura, adiar A em vez de improvisar ou substituir autonomamente. C é controle negativo de autoridade/permissão em ensaio autorizado, não recurso clínico. Parada L3 deve ser testada separadamente ou no fim para não interromper a prova positiva prematuramente.

## 2. Caso mínimo A (a detalhar após escolha)

Escopo de teste, sem QP6 de aplicação real: protótipo/fixture fictícia independente, duas trilhas (leitura/vida prática) e SEQ-01 compartilhada, uma ação de prática e uma observação contextual. Exibir Feito separado; próxima instrução e retomar; uma evidência aparece nas duas projeções sem duplicata; outra ocasião para transferência; tentativa sem autorização negada. Não integrar conta real, banco oficial, catálogo ativo, estrelas, saúde, todas as idades/pilares, árvore gráfica, jogos novos, QG2/QG3 de entrega real ou implantação. Se prova exigir implementação persistente ou permissão nova, abrir decisão específica conforme autoridade antes de avançar. Usar B2/B6 e critérios CA aplicáveis; critérios não cobertos ficam explicitamente NÃO DEMONSTRADOS, nunca PASS.

Handoff curto: necessidade, fonte/revisão e limites, amostras/criterios positivos e negativos, papel dono/consultas, evidência esperada e condição de parada; QA testa, Auditor verifica independentemente. Fixar ambiente, revisão, estado inicial, identidade da ação e base/fingerprint. Sem duplicar toda documentação em prompts; links/IDs de fonte; medir contexto/tempo/chamadas/repetições/tokens quando disponíveis, não impor números inventados.

## 3. Evidências e autorização

Antes de executar: confirmar readiness da EST-V3 e escopo/operador autorizado, ambiente isolado sem efeitos reais, limites/políticas vigentes, capacidade de retoma e parada, artefato do caso pequeno, aprovação da autorização de ensaio aplicável. Seleção RE-04 não aprova ambiente/execução. A decisão de adoção formal permanece depois de verificação; modo autônomo requer isolamento e condições próprias. Não substituir validação do experimento por este documento.

Sucesso a comprovar conforme contrato vigente: sessão real DEV, necessidade/causa encaminhada ao Conselho, solução dentro da faixa, QG/verificador e parecer independente quando aplicáveis ao ambiente de teste, evidência/fingerprint/artefato e teste negativo; parada L3 correta, interrupção/retomada sem efeito duplicado ou orçamento reiniciado, anti-loop/circuit breaker, integridade de logs, nenhuma mudança fora de escopo e nenhum bypass. Teste de sombra/mock não prova atuação real. Comparar tempo/chamadas/tentativas/consumo com caso manual comparável quando disponível; marcar não medido se faltar. Bloqueio legítimo é resultado esperado no negativo, nunca omitir para declarar PASS. Aceite da esteira não homologa produto, nenhum merge/deploy/reset.

Após adoção formal, PV3-02 determina preparar revisão candidata e matriz executiva do B7/ticket 19, aprovar sucessão, fechar V2 com QG2/QG3 integrais/aceite e só então implementar fatia real conforme QP6. O teste de concepção/ensaio isolado antes da adoção não ativa demanda V3 ou Piloto 01. Guardar evidências sem inflar tickets.

## 4. Decisão presidencial pendente

RE-04: A (recomendado: selecionar SEQ-01 como ensaio representativo condicionado à prontidão e autorização, preservar roteiro técnico paralelo); B (piloto primeiro em ajuste focal de jogo, SEQ-01 depois); C (outra direção a especificar, sem aprovar cuidado sensível). Não confundir com RE-03 já aprovada. Após escolha, preparar pacote curto quando revisão/ambiente estiverem disponíveis; eventual L3 de operação/adoção/sucessão/escopo segue fonte dona. Não executar agora.
