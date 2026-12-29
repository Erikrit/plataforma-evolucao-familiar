# B7 — Carteira de entregas e reconciliação do legado

**Estado:** ordenação candidata e inventário de destinos, não fila/tickets, matriz de transferência executiva ou autorização de sucessão. Base `5aa401577d5defe156d6a714088210f68105eda3`. RE-03 A aprovada; PV3-01/02 e condições operacionais preservadas. Parecer Reconciliação e Auditoria, síntese Gestão. [B4](B4-ORGANIZACAO-FUNCIONAL.md), [B5](B5-CURADORIA-ATIVIDADES-JOGOS.md), [B6](B6-ARQUITETURA-EXPERIENCIA.md).

## 1. Sequência de valor e dependências

Separar três fluxos: **planejamento** segue agora sem restrição de versão; **teste e adoção EST-V3** seguem projeto paralelo isolado, com autorização do operador e resultados; **execução do produto** depende da adoção formal, reconciliação/sucessão e fechamento V2. Roteiro de planejamento não altera fila. Não adiar prova de falha legítima para depois do fechamento se ela afeta a revisão candidata da V2.

| Ordem proposta de entregas (não tickets) | Valor e escopo mínimo | Dependência / saída verificável |
|---|---|---|
| E0 — Preparar teste representativo da nova visão | Caso estreito B8, validar fluxo e qualidade; não implementar produto real | Condições do experimento, autorização e evidências; no impacto de adoção seguir ramo paralelo |
| E1 — Fechamento específico V2 | Entrega estável no escopo reconciliado, sem novas funções | Adoção formal EST-V3 + matriz de transferência autorizada, base candidata, QG-2/QG-3 integrais + aceite final |
| E2 — Formação primeira fatia | SEQ-01, leitura/vida prática, catálogo/progresso/evidência e orientação; Biblioteca livre | B6 QP3/QP4/QP6, permissões definidas, sucessão autorizada; CA01..08; validar uma fatia antes de expandir |
| E3 — Formação e orientação incremental | Matriz B2, ampliar competências por famílias de experiências; aproveitar reais existentes e UX aprovada | E2 evidência funcional/pedagógica, conteúdo revisado; expansão em pequenos lotes |
| E4 — Curadoria reavaliada de jogos | 16 ativos, pisos/curvas e diferenciação B5, reaproveitar 14y/14v conforme prova; quatro novos só quando realmente úteis | Preservar condição temporal PV3-01/GOV-JOG-28-02; avaliar pela fatia e fronteiras antes de retomar piloto; 14w mantém critérios e estado |
| E5 — Saúde e bem-estar | Estudos H1–H4, melhor aproveitar Cuidados; medir utilidade/esforço, revisão humana e autorização | Planejamento pode ocorrer em paralelo. Entrega nova depende de escopo concreto, finalidade, privacidade e aprovação; não aumentar E2 |
| E6 — Evolução/expansão | Projeções necessárias incorporadas a cada fatia; revisar prioridades restantes e expansão para outras idades | Provas de uso e valor, segurança e revisão humana antes de dados reais/publicação |

A ordem prioriza primeira fatia de formação (que já tem recorte/candidatos/aceites históricos) sobre grande expansão de jogos e saúde sensível. E2 pode incluir projeção mínima D4 e orientação D3; não deixa esses direcionamentos para uma entrega isolada tardia. H1 (medidas) é hipótese preferencial de estudo em Cuidados, não previsão clínica. E3/E4/E5 podem ser reordenadas na carteira por evidência; relação temporal com adiamento do Piloto continua reservada, não decisão de reativação implícita. Não forçar nomes V3/V4; em execução formal respeitar condições vigentes até nova decisão material.

## 2. Passivo e inventário do 19

Fonte formal: [ticket 19](../../esteira/tickets/piloto-01/19-fechamento-piloto.md), [spec do piloto](../../esteira/tickets/piloto-01/spec.md), [PV3-01/02](../v3/PLANO-ESTRATEGICO.md), [fila gerada](../../esteira/FILA.md). PILOTO-01 única demanda IN_PROGRESS sem elegíveis; 14/14w BLOCKED, 19 PENDING. V2-EXPERIENCIA 07 TRANSFERIDO/reprovado, QG-2 histórico 18/18 base fa20322/head be15b60/fingerprint 021a4aff, **não** novo PASS; QG-3/aceite final inexistentes. Não confundir aceite técnico com homologação funcional.

01–13 e 11a–e concluídos tecnicamente, aceites específicos/documentais consultar fonte; 14a–i/14k–q/14t–v/14x/y concluídos no respectivo escopo; 14j,14r,14s,15–19 PENDING, 14/14w bloqueados; 14x reprovado laboratório, 14y aceito humano laboratório 3c77b17 com ajustes e sem integração; 14v prova laboratório a rever. 14x/y não constam na dependência explícita de 19, devem ter destino reconciliado no 14w, sem inferir cancelamento/integração. Rechecar status/refs na transferência real.

### Matriz candidata de destino, por obrigação

V2 = fechar/rever na revisão candidata V2; P = preservar no Piloto adiado; V2+P = obrigação de cada escopo, não duplicar teste válido sem revalidação da mesma base/fingerprint; S = segurança/uso amplo, não confundir com aceite funcional restrito. Cada linha mantém vínculo com 19; nenhuma transferência efetiva. Dono indica especialidade responsável pelo requisito, não agente autorizado a executar sozinho.

| Origem/critério do 19 | Destino candidato | Dono/condição de evidência |
|---|---|---|
| PIL-P01/P02 (boas-vindas, tutorial, Pular/Começar/Como funciona, UX) | P; V2 regressão se incluído em revisão candidata | UX/Experiência + QA: protótipos/aceites, telas, contraste/foco e privacidade |
| PIL-P03-09..11; todos ativos, nível/fase/variante, ajuda/controle; GOV-JOG-19-01..08 | P; V2 defeitos/regressões no catálogo efetivo não dispensados | Jogos/Auditor/QA: matriz estrita sem métrica ausente, achados, provas por motor, amostras, e2e-partida-2d |
| PIL-P04 13–18; J2D-VIS-01/ACE, progresso, carga, ativos/inativos | P; regressão V2 da composição candidata | Jogos/QA: 6 integrações/aceites próprios de P04, sem contagem antiga ou backfill fictício; V2 não promete novas integrações adiadas |
| QP6 e entrega técnica | V2+P | Auditor/QA, base fixa e fingerprint de cada demanda/revisão, QG-2/QG-3 integrais e único aceite final de cada escopo; não atribuir PASS histórico |
| V2-TXT/V2-VIS/CUI-V2-ACE/JOG-V2-ACE | V2 | UX/Cuidados/Jogos/QA: plural, cores de pessoas no Início, erro horários pop-up, comemorações, som/silenciar/movimento reduzido |
| J2D-VIS-ACE-01..03/PAL-IM | V2+P conforme revisão | Jogos/Auditor: 5 motores 2D + DOM, Sair/Dica, imersão, acessibilidade, desempenho, mapa/níveis/variantes/progresso e catálogo final aplicável; preservar aceite PALCO 04; P quatro novas integrações e reaceites conforme seus critérios |
| V2-EXPERIENCIA 06 | V2 | Cuidados/Segurança/QA: anexo exame no celular, download e escopo |
| V2-EXPERIENCIA 08 | V2 | UX/QA: toque/leitor de tela Medicamentos e Gestão |
| V2-EXPERIENCIA 14 | V2 | UX/QA: marcador/linha do Histórico com evento fictício |
| V2-EXPERIENCIA 15 | V2 | Operação/UX/QA: Sugestões conta operador fictícia 320/390/1280 e teclado pílulas |
| V2-EXPERIENCIA 16 | V2 | UX/Cuidados/QA: toque 320, leitor de tela pop-up Relato R2 e lista C2, demais itens pendentes |
| M1-CORRECOES 04/M1-CORR-05A; Entregas 1/01b/3 | V2 | QA/Auditor: nova versão, QG-3 e aceite aplicável; preservar anteriores |
| DEV-CAT-M1-CONTEUDO 12 | V2 | Gestão/Jogos: incorporar aceite anterior de catálogo, M03 §15/REGISTRO, não duplicar homologação |
| Nota de publicação/ambiente/commit | V2+P/S | Operação: imagem/commit real, migração/carga fictícia compatíveis, sem reset/deploy automático; LAN-PREPARACAO 04 e condições de segurança S |
| Humano 11/11a/11b/11c/11e e limitações | P; V2 se afeta revisão candidata | UX/QA: leitor/aparelho/texto ampliado, vazios, contraste estrelas, saudação/erro/lateral/rótulos, textos/visual; 200% em 320/390; aceite teste unitário+navegador do 11e |
| Produto 13 + 14/14o | P | Jogos/Auditor: faixa 5–12 vs menção 4–8/metadados/tempo/títulos/42 px e teclado; reaceite individual e evidência visual/tátil 14, IoU 0,80 hipótese |
| GOV-JOG-19-09..12 | P | Jogos/QA: Feira sem achados/sem exceção, Canais E2E completo 14j, 14o/14 reaceito |
| GOV-JOG-20-01; 14k/14m/14r | P | Jogos: 25 casos e demais confirmados, barreira móvel real, texto e prova espacial/temporal, 14r dono do delta |
| GOV-JOG-21-01..04; 14s/14p/q/14j | P | Jogos/QA/Auditor: resíduos, retirada autorizada, partida/aceites materiais; 14w reconcilia destino de 14u/v/x/y e 15–18 |
| GOV-JOG-19-04..08 profissional + condições de segurança | S, registrar pendência no fechamento V2/P | Gestão/Saúde/Desenvolvimento/Pesquisa/Segurança: calibração profissional com matriz/amostras; homologação funcional restrita pode ter pendência explícita, nunca alegar adequação definitiva ou liberar dados reais/público |

**Regra de convergência:** candidata V2 pode conter código de Piloto já entregue. Verificar versão efetiva, catálogo ativo, capacidades e riscos; requisitos de P que afetem a revisão são regressão/impedimento de V2, sem alegar aceite do pacote P. Nenhum critério descartado por mudança de nome, quantidade ou versão. Portões e aceite final por escopo; não recortar QG2/QG3 integral ao separar entrega. Em caso de reprovação ou critério sem destino, manter impedimento explícito. Dados fictícios e autorização contextual continuam. Todos os IDs e complementos do 19 permanecem nas fontes, esta é matriz de trabalho L1/L2, não registro de execução.

Após adoção formal EST-V3, construir matriz executiva em revisão alvo identificada, mapear cada item a teste/evidência/base/dono/estado/limitação e submeter transferência efetiva (L3) antes de mudar qualquer estado/base/dependência/atividade. Não pedir nova ratificação de PV3-02, não executar o 19 nesta concepção. PILOTO-01 adiado; critérios de V2 efetivamente transferidos só após aprovação. B8 escolhe ensaio de infraestrutura/visão em escopo de teste, não substitui homologação de produto.

## 3. Decisões

B7 não abre tickets. Recomendação de planejamento: comparar três ensaios em [B8](B8-PILOTO-CANDIDATO.md), escolher com Presidente apenas qual caso representa primeiro a nova visão. Direitos de novos dados, adoção, autorização de execução, sucessão e escopo de produto são decisões posteriores pelas fontes donas. Parecer documental favorável com ressalvas; não QP4 sobre redação final nem prova real de todas as obrigações.
