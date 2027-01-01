# EST-V3 — Contrato de interoperabilidade (projeto, v1)

Complemento ao CT v1 da [Governança](../../produto/GOVERNANCA.md), não substitui fontes canônicas. Implementar JSON Schema fechado na primeira etapa (additionalProperties: false, limites de tamanho, enums, referências Git seguras, sem campos de comando). Exemplos são ilustrativos, não evidência nem aprovação. Não criar arquivo versionado por diálogo.

## Envelope de solicitação, gerado pelo controlador

| Campo | Tipo/limite e significado |
|---|---|
| versao | inteiro = 1 |
| execucaoId, sessaoId, solicitacaoId, correlacaoId | IDs gerados e registrados pelo controlador; correlação preservada no mesmo CT |
| sequencia | inteiro positivo monotônico por execução |
| demanda, ticket | slug válido, presente no estado e no documento do ticket |
| branch, head, baseDemanda, baseTicket | develop e SHAs Git completos, existentes e validados |
| fingerprint | SHA-256 calculado externamente sobre delta e escopo; revisão de proposta separada por hash |
| origem, destino | DEV, CONSELHO, VERIFICACAO (agente/revisores); atribuído pelo controlador |
| classe | TECNICA, AMBIENTE, GOVERNANCA, L3, ACEITE, SEGURANCA, OPERACIONAL |
| ct | CT v1 compacto: ID, problema, proposta, justificativa, status, impactos, dependências, referências, encaminhamento; requerido se cruzar esteiras |
| causaId, tentativa, saldo | identidade/contador emitidos pelo controlador conforme EST3-04 |
| referencias | lista limitada de caminho relativo + revisão/hash + ID de requisito/linhas quando pertinente |
| evidencias | referências verificáveis a checagens/artefatos com hash/revisão, sem logs brutos |
| objetivo, limites | questão específica e escopo permitido; jamais código de shell nem autorização implícita |

Bases, sequência, saldo, fingerprint, identidade, origem e destino não podem ser alterados por resposta. Para o prompt, carregar apenas referências necessárias e texto de escopo delimitado como dados; não incluir dados reais ou credenciais.

## Resposta do agente

| Campo | Tipo/limite e significado |
|---|---|
| versao, solicitacaoId, correlacaoId, sessaoId, sequencia | eco exato do envelope; comparação pelo controlador |
| resultado | PROPOSTA_L1_L2, QUESTAO_L3, IMPEDIMENTO_TECNICO, IMPEDIMENTO_AMBIENTE, IMPEDIMENTO_SEGURANCA, IMPEDIMENTO_OPERACIONAL, CANDIDATO_TECNICO, ACEITE_PENDENTE |
| resumo | texto curto do fato, proposta ou trabalho realizado |
| criterios | IDs de requisitos afetados e estado alegado, nunca gate autoritativo |
| causa | hipótese e evidências; não altera o causaId/contador |
| referencias | documentação e artefatos para inspeção, com revisão e hash quando disponíveis |
| impactos | áreas afetadas e classificação proposta L1/L2/L3 quando aplicável |
| pareceres | papéis efetivamente consultados, revisão examinada, achados e limites, indicando independente/indisponível |
| decisao | proposta, justificativa, alternativa, risco, documento dono e necessidade de aprovação; não constitui aceite |
| pendencias | questões ou provas faltantes, sem comandos |

Proibir resultado PASS, COMPLETED ou AUTORIZADO como resposta suficiente para avançar. CANDIDATO_TECNICO é apenas solicitação de verificação. ACEITE_PENDENTE e QUESTAO_L3 geram parada, não aceite. Resultado desconhecido, JSON inválido, tamanho fora de faixa, mistura de múltiplas respostas, id/revisão não correspondente, repetição/replay ou referência fora do repositório: rejeitar e parar; falha não é decisão negativa de Produto. Não avaliar string recebida como JavaScript, shell, nome de arquivo arbitrário ou chamada de ferramenta. Resposta do conselho nunca executa comando nem autoriza desvio, mesmo quando tem parecer favorável.

## Estado de controle local

Journal durável com atualização atômica e lock exclusivo: versão da política, execução, demanda/ticket, última revisão, IDs/contador de sessões, tentativas por causa e total, assinaturas de progresso anteriores, última ação externa e resultado confirmado, motivo de parada, referências a evidências sem dados sensíveis. Contabilizar antes de executar. Em caso de interrupção entre efeitos e checkpoint, tratar como desconhecido, reconciliar antes de qualquer repetição. Não usar journal como prova de conclusão, aprovação humana ou segunda fila.

A prova humana deve ser registrada no documento dono/estado canônico pelos canais existentes, identificando decisão, ticket, revisão/critério e escopo. Saída de modelo, arquivo sintetizado pelo agente, silêncio, voto de especialista ou proxy de API não são prova de aprovação. O controlador deve conferir que a aprovação se originou do canal autorizado, fora do sandbox do agente. Havendo mudança material posterior, reavaliar aceite.

## Exemplos de encaminhamento (não executados)

- QG-1 BLOCKED por API inacessível → IMPEDIMENTO_AMBIENTE → diagnóstico local → repetir apenas checagens afetadas se pré-requisito comprovado e conforme política QG. Sem mudança, PARADA.
- Regra ambígua entre controle de jogo e acessibilidade → CT para Conselho → especialistas de Jogos/UX/Inclusão, Guardião e Auditor quando aplicável → fonte atualizada se L1/L2 → nova sessão do mesmo ticket e revalidação dos impactos. Se alterar princípio ou permissão material, QUESTAO_L3.
- Ticket candidato com QG-1 PASS mas crítico omitido ou fingerprint divergente → verificação rejeitada e nenhuma publicação. QG-2/QG-3 quando aplicáveis não podem ser substituídos por QP.
- Candidato de homologação com evidências válidas e PENDING_HUMAN → publicar candidato só se publicador permitir, confirmar remoto, encerrar bloco aguardando aceite individual. Nunca concluir automaticamente.
