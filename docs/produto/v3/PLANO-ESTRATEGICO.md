# V3 do produto — decisões estratégicas e plano de transição

**Decisão do Presidente do Produto (Erik): 28/12/2026.** Base consultada: `develop` `ca855ed7f4b3766e8aa0b6673ee9dd208fba5873`. Registro L3 de direção, não QP6 nem autorização de implementação, homologação ou ativação da EST-V3. Este documento é a fonte das decisões PV3; as atividades e regras detalhadas continuam nas fontes donas.

## 1. Decisões

> 29/12/2026 — o Presidente autorizou concepção ampla independente de versão em [Realinhamento Estratégico](../REALINHAMENTO-ESTRATEGICO.md). A ordem operacional, os critérios, estados e aprovações PV3 deste documento permanecem; a nova iniciativa pode reavaliar propostas de roteiro sem ativar execução.

| ID | Resposta | Decisão registrada |
|---|---|---|
| PV3-01 | A — APROVADA | Adiar o PILOTO-01 para depois da V3 do produto. Preservar tudo que foi entregue, pendências, reaceites, bases, evidências, dependências e protótipos. Não reverter código, não reabrir concluídos nem declarar o piloto encerrado. |
| PV3-02 | A — APROVADA CONDICIONALMENTE (após B) | Primeiro concluir testes, validação e adoção formal da EST-V3. Depois preparar demanda específica de fechamento da V2, com transferência formal dos critérios herdados no Piloto 01. Em seguida iniciar o realinhamento V3 pela nova esteira. O piloto permanece adiado pós-V3. A aprovação da direção não ativa a EST-V3, não efetua a sucessão agora nem libera ticket ou homologação. |
| PV3-03 | A — APROVADA | Realinhamento obrigatório e profundo antes da implementação V3: documentação, regras, código, governança, experiência e arquitetura, com foco em Desenvolvimento. |
| PV3-04 | A — APROVADA | Árvore da Vida como eixo estratégico da V3: concluir o planejamento de trilhas, competências e integração de atividades reais e jogos digitais. V3-P01 continua: lista vertical inicial; árvore gráfica adiada, sem reabrir visual ou metodologias já decididas sem conflito material. |
| PV3-05 | A — APROVADA | Remover a quantidade fixa de 15 fases como obrigação do planejamento futuro. Dimensionar quantidade de fases, níveis e variantes pela necessidade pedagógica, mecânica, progressão e provas de qualidade. Quantidades, limiares e desenho detalhados ainda serão especificados. |
| PV3-06 | A — APROVADA | Validar operacionalmente a governança e os 15 agentes, incluindo alinhamento de autoridade, fontes, autonomia, qualidade e custo. Não presumir validação pela configuração dos agentes. |
| PV3-07 | A — APROVADA | Desenvolvimento incremental: validar uma primeira fatia funcional completa antes de expandir todos os pilares e trilhas. Preservar recorte PV-03 (5–7 anos, leitura e prática cotidiana conectadas) salvo nova decisão material. |

**Atualização (01/01/2027):** EST-V3 supervisionada em vigor e [V2-FECHAMENTO](../../esteira/FECHAMENTO-V2-PROPOSTA.md) como única demanda ativa; PILOTO-01 suspenso. Onde o texto abaixo disser o contrário, vale esta atualização.

**Atualização (30/12/2026):** adoção supervisionada aprovada na [ADO-01 A](../../esteira/evolucao-est-v3/ADOCAO-PROPOSTA.md), em vigor quando o código estiver na `develop` com CI verde. A condição da PV3-02 se cumpre nesse momento; a PV3-06 continua aberta. A observação abaixo é de 28/12/2026.

**Observação explícita do Presidente:** a EST-V3 está sendo alinhada para testar; **ainda não está pronta para uso**. EST-V3 é infraestrutura de desenvolvimento, distinta da V3 do produto. A branch experimental permanece isolada; nenhuma autorização de integração, adoção ou execução produtiva. Os controles manuais vigentes permanecem até adoção expressa e evidências aplicáveis.

## 2. Transição V2 / Piloto 01 (PV3-02 aprovada, execução condicionada)

- V1 homologada funcionalmente em testes restritos; V2 reprovada em 13/12/2026, não homologada. Fechamento da V2 transferido historicamente para o [ticket 19](../../esteira/tickets/piloto-01/19-fechamento-piloto.md). PV3-01 suspende a continuidade do piloto, não apaga nem encerra esse passivo.
- Até a validação e adoção formal da EST-V3 e a reconciliação da transferência, PILOTO-01 permanece a única demanda formal no estado, sem tickets elegíveis; não executar o 19 nem jogos adiados. Manter a base imutável, os estados e as evidências existentes; nenhum novo PASS. A fila oficial é gerada, não editada manualmente.
- **Direção aprovada (condicionada à adoção formal da EST-V3):** sucessão L3 controlada para um fechamento específico da V2, separado do piloto adiado. Inventariar critérios do 19, identificar a revisão candidata, mapear cada requisito para um dono e destino (regressão/fechamento V2 ou pendência explícita do piloto), resolver defeitos que impeçam homologação da V2, preservar QG-2/QG-3 integrais, críticos, aceite humano final e condições de segurança. Não dispensar critérios materiais por mudança de nome ou número de ticket. Não reabrir entregas concluídas. O 19 continua dono provisório dos critérios até a transferência efetiva, sem declarar o piloto concluído.
- Após validação e adoção formal da EST-V3, preparar a demanda específica e submeter a matriz de transferência ao Presidente antes de mudar status, base, dependências, reservas, fila ativa ou criar ticket executável. Não repetir a decisão estratégica já aprovada; obter apenas a autorização de adoção e sucessão efetiva com critérios reconciliados. Até atender as condições, nenhuma demanda nova fica ativa.
- Homologação funcional não libera publicação pública ou dados reais. Sem merge, deploy ou reset automático; revisão profissional, segurança, restauração e condições operacionais aplicáveis continuam obrigatórias.

## 3. Marcos de planejamento (proposta de organização, não tickets READY)

| Marco | Resultado verificável / condição de saída |
|---|---|
| Preparação EST-V3 | Testar em ambiente autorizado e isolado; evidenciar comunicação, pausa/retomada, decisões, anti-loop, verificação, segurança, regressão, consumo e atuação dos 15 agentes. Adoção expressa só após condições aplicáveis. |
| Fechamento V2 | Após validação e adoção formal da EST-V3 e transferência formal dos critérios, escopo e donos reconciliados; evidências de QG-2/QG-3 integrais e aceite humano final. |
| V3-F0 — Diagnóstico e realinhamento | Relatório e matriz de incompatibilidades por requisito/arquivo/código/critério, dono, classificação, evidência e destino; fontes canônicas reconciliadas; parecer independente e decisões L3 apenas quando materiais. |
| V3-F1 — Metodologia | Concluir dossiê da Árvore da Vida e objetivos de formação, critérios observáveis, limites, orientação familiar, inclusão, regras de evidência e adaptação. |
| V3-F2 — Domínio e contratos | Especificar competências/trilhas, dependências, catálogo/progresso, autorização e preservação de histórico; alinhar jogos e atividades; revisar regras numéricas e contratos de geração/validação. |
| V3-F3 — Experiência | Validar protótipo representativo de lista vertical e fluxo do responsável/criança; não reintroduzir árvore gráfica como requisito. |
| V3-F4/F5 — Primeira fatia integrada | Implementar somente após QP6, sucessão autorizada e nova esteira adotada; percursos de leitura e vida prática com práticas opcionais dos catálogos, critérios V3-CA01..08 e evidências separadas de participação. |
| V3-F6/F7 — Validação e expansão | Validar funcionalidade, acessibilidade, autorização, pedagogia e regressões; expandir em lotes somente após evidência da primeira fatia. |
| V3-F8 — Fechamento | Homologação integral conforme governança, revisão profissional aplicável e aceite presidencial. |
| Pós-V3 — Retomada PILOTO-01 | Reavaliar pendências, conceitos e catálogo à luz da V3; preservar evidências históricas e destino dos critérios, sem reativação automática. |

A nomenclatura V3-F0..F8 refere-se ao **produto**, não às fases F0..F7 da EST-V3. Detalhamento, sequência executável e critérios finais serão definidos progressivamente nos portões QP; esta decisão não abre uma segunda demanda ativa.

## 4. Conteúdo mínimo do realinhamento V3-F0

[Realinhamento documental inicial (29/12/2026)](REALINHAMENTO.md): inventário inicial, mandatos, propostas de organização e futuro. Não conclui F0 nem antecipa a execução.

- Inventariar documentos canônicos, decisões, especificações, cadernos, arquitetura, código, catálogos, testes e portões afetados; localizar inconsistências, cópias divergentes, requisitos obsoletos, funcionalidades sem critério e critérios sem implementação; não corrigir regra unilateralmente para fazer teste passar.
- Priorizar módulo Desenvolvimento: modelo pedagógico, níveis/faixas, competências, trilhas, progressão, jogos, atividades reais, sugestões, recompensas, observações, histórico e integração com Fundação, Cuidados e Evolução Familiar. Preservar princípios, permissões, dados e economia de estrelas vigente (V3-M02).
- Validar o Conselho com casos e evidências verificáveis: papéis e faixas, escalonamento L1/L2/L3, qualidade e independência dos pareceres, custo, contexto e tempo, ausência de loops e duplicações. Não presumir PASS ou alterar GOV-AG sem decisão material. Guardião, Auditor e QA conferem coerência, evidências e critérios conforme governança.
- Para cada achado, distinguir defeito técnico, conflito documental, proposta de produto ou risco. Resolver L1/L2 dentro da autoridade; L3 ao Presidente. Registrar fontes donas e cadernos no mesmo trabalho; deixar o histórico no Git.
- Resultado: inventário reconciliado, critérios e dependências, riscos e dúvidas materiais, parecer QP4 independente e definição do que precisa de QP5/QP6. Nenhuma implementação da V3 liberada só por este documento.

## 5. PV3-05 — evolução da progressão dos jogos

O número 15 de fases por nível e o lote de 120 variantes são **baseline/contrato da V2 e dos pilotos existentes**, não regra universal para a V3 e novos planejamentos. Não impor números hipotéticos nem alterar catálogo atual, IDs, progresso, níveis, idades, estrelas, regras de acesso, variantes, testes ou portões agora. Qualquer mudança operacional requer especificação e evidência.

Na concepção futura, a ficha de cada jogo justificará objetivo e competências, público, níveis e sua relação com idades, quantidade de fases por nível (variável), variantes por fase, curva mensurável, solução e diversidade, critérios de expansão e manutenção. Nível é uma faixa de complexidade; fase é um desafio; variante é outra configuração de um desafio equivalente. A quantidade será definida pelo conteúdo e pela qualidade, não por preencher uma quota. Não confundir progresso ou pontuação de jogo com domínio de competência. Validar acessibilidade, dificuldade, solução, persistência e regressão; não usar quantidade como prova de desafio. Rever referências F15, geradores, schemas, mapas, régua, checks e JQ3/JQ4 antes de qualquer implementação, sem reduzir cobertura ou aceitar falso PASS. A curadoria/expansão do catálogo permanece pós-V3; referências existentes podem ser usadas como prática opcional na primeira fatia, conforme adequação.

## 6. Fontes e retomada

- [Dossiê](DOSSIE.md) e [Atividades](ATIVIDADES.md): metodologia e recorte.
- [Governança](../GOVERNANCA.md), [Conselho](../../agents/conselho-produto.md) e cadernos: autoridade e validação.
- [Fila](../../esteira/FILA.md), [estado](../../esteira/estado/atual.json), [Piloto 01](../../esteira/tickets/piloto-01/spec.md) e [19](../../esteira/tickets/piloto-01/19-fechamento-piloto.md): retomada e critérios herdados.
- [M03](../../modulos/03-desenvolvimento-laurinha/ESPECIFICACAO.md), [perfil mínimo](../../modulos/03-desenvolvimento-laurinha/PERFIL-MINIMO.md) e [esteira de jogos](../../esteira/ESTEIRA-JOGOS.md): referências vigentes do legado e revisão futura.

**Limite desta publicação:** consolidação documental de decisão presidencial, sem implementação, alteração de algoritmo, mudança de gates, execução de testes, auditoria independente, QP6 ou PASS.
