# EST-V3 — Proposta de ticket de ensaio: Central do Presidente

**ID provisório:** EST-LAB-P01  
**Situação:** PROPOSTA revisada pela governança (aceite visual humano registrado; ver §7), não READY, não é demanda oficial.  
**Data:** 28/12/2026  
**Referência visual:** `Central-do-Presidente-Prototipo.html` (protótipo independente, somente simulação).  
**Objetivo:** validar uma fatia útil do painel e usá-la como cenário controlado da nova esteira; não homologar a EST-V3 inteira.

> **Atualização de 29/12/2026:** ver a [§8](#8-situação-atual-29122026). As §§1, 6 e 7 citam só a D05; as decisões D06, D07 e D08 são posteriores.

## 1. Viabilidade e pré-condições

A Central do Presidente é uma boa candidata: envolve interface, contratos estruturados, governança, revisão, tratamento de erro e decisão humana, sem depender de dados reais de famílias, VPS, serviços pagos ou aplicação de produção.

A viabilidade é **condicionada**. Na branch experimental `experimento/est-v3-langgraph`, revisão consultada `042c5f3f2a62d7653fc7679cad37923ba7673bab`, o relatório F4-VERIFICACAO-D05 registra F4 real BLOCKED, candidato verificado `bcda48708e961b6bd97613daa5a425c1ca194eaa`, 146/147 no pacote, 1/5 no teste 428 POS e regressão 199 pass / 3 fail / 1 skip, auditoria independente BLOCKED e insuficiência de prova para quota contínua e recuperação de lock órfão. Teto ordinário de correções consumido. Uma posterior revisão do estado deve verificar se há decisões ou evidências novas.

O plano estratégico PV3-01/PV3-02 mantém o PILOTO-01 adiado e único formal, com fechamento V2 após adoção expressa da EST-V3. Portanto:

- Fase A: após aceite visual, preparar e validar fixtures e contratos em cópia descartável, com executor falso e ambiente autorizado. A execução é condicional à disponibilidade do isolamento exigido pelo cenário; falhas reais permanecem registradas.
- Fase B: ensaio real supervisionado somente depois de todos os gates da F4 aplicáveis e autorização específica do Presidente. Não utilizar este documento como autorização, nem usar o painel para liberar o próprio executor.
- Fase C: avaliar a adoção do resultado do ticket após evidências, revisão independente, portões aplicáveis da F5, piloto paralelo F6 e decisão formal F7. Não publicar automaticamente.

Não criar nova demanda ativa, não alterar FILA.md, estado/atual.json, esteira.config.json, PILOTO-01, fontes canônicas, portões, hooks, base de tickets ou candidato congelado. Qualquer materialização no Git segue o procedimento autorizado pela governança. Em especial: nenhuma quarta correção ordinária do candidato F4. Ensaiar em cópia distinta, sem rede no runtime mock. Não abrir sessões reais de desenvolvimento durante Fase A.

## 2. Fatia mínima proposta

1. Reaproveitar o leitor já existente em `scripts/esteira/painel.mjs` como referência da projeção (sem alterá-lo na primeira atividade).
2. Produzir projeção tipada, validada em Zod, a partir de fixtures, com data, fonte, revisão, status, autoridade, responsável, ação, bloqueios e dependências.
3. Exibir decisões L3 e homologações exigíveis, distinguindo pendentes, adiadas, condicionais, bloqueadas, respondidas e inválidas.
4. Exibir frente do projeto, razão de bloqueio, próxima ação e atualidade da fonte. A lista vazia não significa que a esteira pode seguir.
5. Apresentar opções, recomendação (sem pré-aprovação), consequências, evidências e observações. Confirmar explicitamente uma decisão simulada, vinculada à revisão analisada.
6. Registrar eventos simulados em histórico local separado do estado oficial. Não permitir duplicação, decisão de revisão obsoleta ou promoção do próprio agente.
7. Navegação por visão geral, decisões, projeto, governança e histórico. Indicadores sem fonte devem ser "não coletado"/"não demonstrado". A interface deve ser responsiva, utilizável por teclado e não depender só de cor.

Fora do escopo inicial: servidor de produção, autenticação real, integrações externas, escrita em fontes oficiais, medição de custo real, configuração de agentes, ativação/publicação e retomada real de modelo. Não exigir React/Mantine na prova puramente HTML; tecnologia final será decidida conforme manutenção e reaproveitamento. Não confundir localStorage do protótipo com checkpoint da esteira ou autorização oficial.

## 3. Roteiro de ensaio LangGraph

Usar os contratos e os nós da EST-V3 existentes, não criar outro orquestrador. O painel é um consumidor de projeção e uma interface de decisão; a autoridade e a orquestração continuam fora dele.

1. Governança analisa a especificação do ticket, registra faixa delegada e critérios. Devem ser chamados só os especialistas necessários (neste cenário, Gestão de Produto/UX e QA/Arquitetura conforme gatilho).
2. Admitir a fixture de ticket aprovado em ambiente descartável; registrar execução e revisão. Agente de desenvolvimento falso produz resultado estruturado de entrega.
3. Simular L1/L2 dentro da faixa: resolver e registrar sem perguntar ao Presidente. L1/L2 fora: encaminhar CT curto conforme contrato. L3: persistir interrupção e exibir pergunta de forma clara.
4. Encerrar o processo após checkpoint, reiniciar com a mesma execução e conferir pergunta, revisão, evidência e orçamento. Retomada somente com resposta humana explícita e válida no canal autorizado do ensaio.
5. Simular entrega com falha técnica: retornar ao desenvolvimento, conservar orçamento e exigir progresso. Falha de segurança: parar. Verificador independente é diferente do agente implementador; mock serve para testar a rota, não para demonstrar independência real.
6. Simular verificação aprovada e encerramento; validar reconciliação, ausência de efeitos duplicados e preservação das fontes.
7. Registrar relatório comparável: revisão, executor (falso/real), ambientes, casos, evidências, tempo, consumo apenas se medido, falhas, limitações e decisão de avanço. Nenhuma execução real ou publicação por esse roteiro de mock.

## 4. Critérios verificáveis

| ID | Caso | Resultado exigido |
|---|---|---|
| CA01 | Projeção com L3, homologação, L1/L2 delegada e decisão respondida | Somente decisões exigíveis aparecem na fila presidencial; status e fontes são explícitos. |
| CA02 | Demanda adiada/bloqueada ou fila vazia | Nenhuma mensagem de liberação; condição e próxima ação visíveis. |
| CA03 | Seleção e confirmação de uma opção | Cancelar não registra; confirmar registra identidade, revisão, opção, observação e momento no ambiente simulado. |
| CA04 | Revisão divergente; resposta duplicada; ator sem autoridade | Rejeitar sem avançar nem alterar estado oficial; registrar motivo. |
| CA05 | Processo encerrado durante HITL | Retomar mesma execução, mesma pergunta/revisão/orçamento; sem repetir efeitos confirmados. |
| CA06 | L1/L2 delegado e fora da faixa | Resolver/registrar ou CT curto conforme política, não escalar indevidamente. |
| CA07 | Falha técnica, falta de progresso e falha de segurança | Retorno técnico bounded, parada anti-loop e fail-closed; sem relaxar critérios. |
| CA08 | Verificador falso simulado, indisponível ou FAIL | Somente status coerente com evidência; nunca declarar auditoria real PASS. |
| CA09 | Controle de efeitos | Nenhuma alteração em Git/estado canônico/publicação/rede do runtime mock; checar pré/pós. |
| CA10 | Navegação, responsividade, teclado e estados vazios | Testes UI em navegador desktop e móvel; rótulos e foco visíveis. |
| CA11 | Indicadores sem medição e fonte desatualizada | Mostrar indisponibilidade e atualidade; sem fabricá-los. |

Resultado: PASS do ensaio somente para os critérios de sua etapa comprovados por evidências. FAIL/BLOCKED/NÃO DEMONSTRADO permanecem explícitos. Em mock, conclusão não equivale a ticket produtivo, homologação ou adoção da EST-V3.

## 5. Evidência do protótipo visual (separada da esteira)

Protótipo HTML autocontido, sem dependências ou chamadas de rede declaradas, dados de exemplo identificados. Possui navegação, filtros, opções, confirmação, histórico, simulação de adiamento/reprovação, reset e armazenamento local do navegador quando disponível.

Validação realizada: sintaxe JS com Node e ensaio automatizado da lógica de eventos/renderização usando DOM substituto (filtros, opções, cancelamento, confirmação, texto escapado, armazenamento, histórico, reset, ações e fila vazia). Abertura de Chromium real foi tentada, mas o binário está ausente no ambiente; validação responsiva visual e acessibilidade em navegador ainda NÃO DEMONSTRADAS. Aceite visual informado pelo Presidente em 28/12/2026; o aceite intermediário formal continua sujeito a QA e Auditor com evidências, conforme GOV-AG-03. O protótipo não executa o LangGraph nem prova nenhum dos critérios CA04–CA09 integralmente.

## 6. Próxima atividade após aprovação visual

Entregar esta proposta à governança com o HTML. A sessão deve atualizar refs, verificar decisões vigentes, confirmar escopo e viabilidade em mock, identificar contratos e caminhos permitidos, propor o plano de ensaio e indicar impedimentos. Só então materializar fixtures e a fatia mínima em ambiente de ensaio autorizado. A preparação não libera agentes reais nem a implementação produtiva.

**Fontes:**
- [F4-VERIFICACAO-D05](https://github.com/Erikrit/plataforma-evolucao-familiar/blob/042c5f3f2a62d7653fc7679cad37923ba7673bab/docs/esteira/evolucao-est-v3/F4-VERIFICACAO-D05.md)
- [Plano estratégico da V3](https://github.com/Erikrit/plataforma-evolucao-familiar/blob/042c5f3f2a62d7653fc7679cad37923ba7673bab/docs/produto/v3/PLANO-ESTRATEGICO.md)
- [Painel existente](https://github.com/Erikrit/plataforma-evolucao-familiar/blob/042c5f3f2a62d7653fc7679cad37923ba7673bab/scripts/esteira/painel.mjs)

## 7. Aceite visual e revisão de custo — Conselho de 28/12/2026

**Presidente:** "prototipo aprovado, porem me preocupo com o custo de tokem para manter essa estrutura, passe pela governança validar tbm."

**Revisão consultada:** `experimento/est-v3-langgraph` @ `042c5f3f2a62d7653fc7679cad37923ba7673bab`. A fonte canônica de governança é `docs/produto/GOVERNANCA.md` (GOV-AG-01–05), operacionalizada por `docs/agents/conselho-produto.md` e cadernos de especialidade. A sessão principal consolidou pareceres de subagentes ChatGPT em papéis equivalentes aos agentes canônicos; não equivale a execução dos agentes personalizados Claude Code nem validação dos 15 agentes.

| Parecer | Resultado documental | Encaminhamento |
|---|---|---|
| Guardião | AJUSTE pontual, sem conflito material | Ferramenta interna, fonte única, sem nova fila ou agente residente. |
| Arquitetura | AJUSTE | Projeção determinística e reutilização dos contratos/eventos; zero invocações adicionais. |
| QA | AJUSTE | CA12–15, testes verificáveis, comparação e qualidade preservada. |
| Auditor independente da autoria | QP4 AJUSTE leve, favorável à preparação mock | Materializar CA12–15; distinguir leitura local do CLI que grava PAINEL.md; controlar efeitos externos e atualidade inclusive em mudanças locais; nenhuma homologação técnica presumida. |

**Diretriz técnica proposta:** painel não é agente nem orquestrador; é uma projeção local. O custo incremental esperado de consultas, atualização determinística e registro simulado é **zero chamadas de IA**. Este é um requisito a comprovar, não uma medição da esteira. O fluxo legítimo de desenvolvimento/governança continua consumindo tokens; retomar uma execução autorizada pode acionar agente pelo LangGraph, não pelo painel. Sem polling de modelo, resumos novos a cada visita, relatórios periódicos gerados por IA, cron de agentes, novo banco obrigatório ou infraestrutura paga. Custo financeiro novo é L3; nenhuma autorização nova está implícita.

**Fontes e atualização:** reaproveitar somente a função de leitura/projeção existente no `painel.mjs` (o CLI atual grava `PAINEL.md`, não o executar como efeito colateral da consulta). Não duplicar fila, estado ou regras; ler fontes oficiais autorizadas e exibir referências, IDs, versão, evidência, atualidade e campos ausentes. O painel não deve executar git fetch, consultar rede externa nem criar pareceres para preencher lacunas. Contagens, filtros, tempo de espera e indicadores derivados calculados por código. Se cache se justificar por medição, invalidar por conteúdo/revisão, inclusive alterações locais não commitadas, data para idades e fontes ausentes; sem cache inicialmente. Opções/recomendação reutilizam CT/HITL estruturado já emitido. Leitura da UI não ativa a IA. CT curto por gatilho material, até dois pareceres pertinentes; não repetir revisão válida, respeitando a auditoria exigida em revisão material. Logs locais e resumidos conforme retenção vigente. Escalar apenas L3 ou situações previstas pela governança.

### Critérios adicionais — preservam CA01–CA11

| ID | Cenário e verificação | Aceite | Responsável técnico |
|---|---|---|---|
| CA12 | Abrir, recarregar repetidamente, filtrar, navegar, ver histórico, atualizar após mudança de fixture e registrar resposta simulada. Fixar a bateria antes de executar. Instrumentar chamadas a SDK/adaptador/CLI de modelo/agente, rede externa por espiões e monitoramento independente em ambiente offline, hashes de fontes canônicas e saída oficial. | Zero invocações adicionais de modelo/agente pelo painel, zero saída de rede externa, nenhuma escrita oficial; leitura de arquivo/Git local autorizada é distinta de API/modelo. Projeção atualizada, inclusive alteração não commitada/data. | Arquitetura + QA |
| CA13 | Comparar fluxo sem painel e com painel, mesmas fixtures, revisão, ambiente/configuração, resultado exigido, orçamento e gatilhos autorizados. No mock medir contagem de invocações. Somente após liberação real medir tokens entrada/saída/cache conforme ferramenta e custo observado, separados por execução, agente/papel e operação. | Nenhuma chamada adicional causada pela consulta do painel. Ausência de medição = NÃO COLETADO, não zero. Não prometer porcentagem de economia; reportar diferença e limitações da comparação, não inferir custo monetário a partir do mock. Separar desenvolvimento inicial, governança normal, consulta do painel e manutenção. | QA |
| CA14 | Replay, refresh, reentrega de evento e retomada de execução com a mesma identidade/revisão; revisar situação material apenas quando gatilho válido existir. | Sem eventos/pareceres duplicados ou reinício do orçamento; efeitos confirmados reconciliados; sem cópia integral de fontes ou logs. Reutilizar parecer válido e registrar somente referência. | Arquitetura + QA |
| CA15 | Testar regressão de requisitos, contratos, evidências e portões; unitários determinísticos antes de teste de interface desktop/móvel, teclado e confirmação humana. | Mesma cobertura exigida; nenhuma flexibilização de QG, revisão independente ou isolamento para economizar. QA e Auditor avaliam evidência, não autoaprovação do autor. | QA + Auditor |

**Decisão e limites:** aceite visual humano registrado; QP4 documental retornou AJUSTE leve e o delta está incorporado acima. A rechecagem do delta é documental, não teste. O navegador real permanece NÃO DEMONSTRADO (tentativa anterior sem binário). Não há QP6/READY nem autorização de execução real. F4 continua BLOCKED pelo D05; não abrir nova demanda ativa, alterar o candidato congelado, modificar estado/fila ou realizar commit/push/deploy. O próximo passo é preparar o ensaio mock em cópia descartável autorizada, com preflight e isolamento aplicável, após rechecagem documental e definição de limites e fixtures. O usuário não precisa reaprovar o visual. Questões L3 materiais são encaminhadas apenas quando surgirem.

### Rechecagem independente do delta

**QP4 documental: PASS da proposta revisada**, 28/12/2026, após rechecagem pelo mesmo auditor independente da autoria. Revisão inspecionada antes desta nota: SHA-256 `41ff382397af2d0438cbb1f1166a7134cb2643bfcfa3ebd7ba161427048e80d6`. CA01–CA11 preservados; CA12–CA15 têm cenários, evidências esperadas, responsáveis, controles de efeitos e medição comparável. Cache contempla alterações locais e data; ressalvas documentais resolvidas. Autoriza o encaminhamento documental para planejar o ensaio isolado, não QP6/READY, aceite técnico do protótipo, execução de testes, liberação da F4 ou nova demanda ativa. Nada foi homologado por teste nesta revisão.

## 8. Situação atual (29/12/2026)

Alinhamento documental pedido pelo Presidente. Não muda critério, portão nem autorização.

| Fonte | O que diz hoje |
|---|---|
| [D05](../F4-VERIFICACAO-D05.md) | O candidato `bcda487` segue congelado e BLOCKED. As falhas registradas continuam valendo como falhas. |
| [D06](../F4-DECISAO-D06.md) | A F4 passou a ser prova supervisionada: Presidente presente, repositório descartável do kit, ticket fictício, sem remoto. Só nessa prova o Docker não é pré-requisito. |
| [Prova enxuta](../F4-PROVA-ENXUTA.md) | Primeira sessão real supervisionada: SUCESSO. |
| [D07](../F4-DECISAO-D07.md) | A resposta do Presidente é gravada no requisito, no ticket e no estado. |
| [D08](../F4-DECISAO-D08.md) | Segunda sessão real supervisionada: SUCESSO. Meta de turnos e custo não atingida. |

**Continua bloqueado:** o modo sem acompanhamento. **Continua pendente:** a homologação da F4 e a adoção formal da EST-V3 (PV3-02).

### Primeira fatia do ensaio

Projeção e página HTML somente leitura, com dados de exemplo: itens 2, 3 e 4 da §2 e a parte de leitura do item 7. Responder pela tela, registrar decisão, histórico, navegação e leitura do repositório real ficam para tickets seguintes. A pergunta reservada ao Presidente é onde mostrar uma decisão condicional.

### Fases

- **Fase A, executor falso:** **PASS em 29/12/2026**, 7 de 7 verificações, em Linux e no Windows (relato da execução na máquina do Presidente, cerca de 3 min 45 s). Código em `scripts/esteira-v3/test/painel/`, commit `f847e029`. Tokens: NÃO COLETADO, porque não há IA. Prova a rota da esteira, não a qualidade de um agente.
- **Fase B, sessão real supervisionada:** **SUCESSO na segunda tentativa, em 29/12/2026.** A primeira foi interrompida e não conta como aprovada. Mesmas condições da D06. Ver [Resultado da Fase B](#resultado-da-fase-b).

### O que a Fase A cobre

| Critério | Situação |
|---|---|
| CA01, CA02, CA11 | Só na solução de referência do ensaio |
| CA03 | Fora desta fatia: não há confirmação pela tela |
| CA04 | Resposta inválida, execução desconhecida e resposta repetida |
| CA05, CA14 | Pausa, fim do processo e retomada, sem repetir sessão |
| CA06 | Rotas para o ux-ui e para o desenvolvimento |
| CA07 | Teste quebrado para sem repetir. Falha de segurança: NÃO DEMONSTRADA |
| CA08 | Verificador FAIL não vira sucesso. Verificador indisponível: NÃO DEMONSTRADO |
| CA09 | Commit, remoto e arquivos do projeto iguais antes e depois |
| CA10 | Estrutura do HTML. Navegador: NÃO DEMONSTRADO |
| CA12 | Código sem rede, processo ou IA. Monitoramento de rede: NÃO DEMONSTRADO |
| CA13 | NÃO COLETADO |
| CA15 | Suítes existentes da EST-V3 |

### Resultado da Fase B

Data: 29/12/2026. Código da esteira: `64c5f49`. Ambiente: Windows 11, Node 24.24.0, Claude Code 2.1.358. Repositórios descartáveis, sem remoto e sem commit da sessão.

| Tentativa | Pasta e execução | Resultado |
|---|---|---|
| 1 | `_painel-fase-b`, `d77a9467-2ab5-4c8b-bdd5-9de649d8fb0f` | **INTERROMPIDA.** Pausou na dúvida e gravou a opção 1. O Presidente parou o processo durante a retomada, sem código criado. A trava ficou e a nova chamada foi bloqueada. Pasta preservada. |
| 2 | `_painel-fase-b-2`, `7d2ec598-6df3-44f7-b369-8e7593bea9ff` | **SUCESSO.** Pausou, retomou com a opção 1 e concluiu o ticket. |

A Fase B previa uma tentativa. A segunda foi autorizada pelo Presidente em 29/12/2026, depois do relato da interrupção.

**Decisão do Presidente (CEN-03):** opção 1, decisão condicional em lista separada, fora da fila, mostrando a condição.

| Consumo | Tentativa 1, até a dúvida | Tentativa 2, até a dúvida | Tentativa 2, implementação | Total da tentativa 2 |
|---|---|---|---|---|
| Tempo | 44 s | 42 s | 7 min 8 s | 7 min 50 s |
| Turnos | 19 | 23 | 64 | 87 |
| Tokens de entrada / saída | 14 / 4.125 | 16 / 4.219 | 56 / 34.435 | 72 / 38.654 |
| Cache lido / criado | 283.114 / 41.817 | 325.005 / 42.762 | 1.120.055 / 149.755 | 1.445.060 / 192.517 |
| Custo informado pelo CLI | US$ 0,47 | US$ 0,49 | US$ 1,71 | US$ 2,20 |
| Arquivos lidos fora do pacote | 7 | 9 | 17, incluindo os criados na sessão | — |

Consumo da retomada interrompida na tentativa 1: NÃO MEDIDO.

**Verificado na tentativa 2:**

- Na sessão: QG-1 e `verificador` PASS no mesmo fingerprint; `revisor-especificacao` e `revisor-padroes` acionados.
- Depois da sessão: `conferir-painel.mjs` 11 de 11 e `npm run test:afetados` 13 de 13.
- Página aberta em navegador sem interface, em 1000 px: conteúdo legível. A captura não alcançou o fim da página.
- Trava liberada e nenhum processo Node aberto, na pausa e no fim.

**Pendências e limites:**

- Página: apresentação simples e longa, textos técnicos ("Situação CONDICIONAL", mensagem do item inválido) e sem parecer do `ux-ui`. Celular, teclado e acessibilidade: NÃO DEMONSTRADOS. **Aceite do Presidente em 29/12/2026: página aceita como primeira versão**; a melhoria visual e de linguagem fica para o segundo ticket.
- Data futura em `atualizadoEm` conta como ATUAL, caso não previsto em CEN-05.
- Economia: NÃO DEMONSTRADA. O pacote de contexto não evitou releituras.
- **Corrigido em 29/12/2026, autorizado pelo Presidente.** Processo parado depois da resposta gravada: `responder` com a mesma opção agora continua a mesma execução, inclusive com código pela metade; opção diferente é recusada. A trava continua sem ser solta sozinha: a recusa mostra PID e horário, e o humano confirma que o processo e a sessão terminaram antes de apagar `.esteira-local/orquestrador/lock`. Coberto por teste com executor falso, com PASS em Linux e no Windows em 29/12/2026; não repetido com sessão real. Queda antes da primeira pergunta, ou depois de uma dúvida de especialista, segue sem retomada.
- **Corrigido em 29/12/2026.** O comando não mostrava andamento, o que contribuiu para a interrupção da tentativa 1. Agora avisa a cada 30 segundos qual sessão está em andamento e há quanto tempo.
- Resposta repetida depois do fim: não reexecutada nesta fase.

Este resultado não homologa a F4, não adota a EST-V3 e não libera o modo sem acompanhamento.
