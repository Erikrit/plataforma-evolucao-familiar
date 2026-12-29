# B1 — Governança aplicada ao realinhamento

**Estado:** plano documental de validação preparado; execução operacional pendente. Base `e217f902`. RE-01..03 aprovadas em [Realinhamento Estratégico](../REALINHAMENTO-ESTRATEGICO.md). Parecer independente: Auditoria; síntese Gestão. Não altera a EST-V3, roteador, funções executoras, configurações, portões, modelos ou autoridades de [GOV-AG](../GOVERNANCA.md). A sessão atual leu os 15 cadernos e consultou especialistas, mas não executou todos os casos abaixo.

## Mandato e atuação

Não basta checar conformidade a uma especificação: o dono deve demonstrar como a proposta resolve a necessidade e atende aos princípios RE-02. Se o conceito não tiver valor, propor alternativa ou não desenvolver. Manter a organização GOV-AG-01/02 (papel portátil + caderno específico, máximo 60 linhas) e [Conselho](../../agents/conselho-produto.md). Manter 15 especialistas; não duplicar áreas nem criar novo cargo. Gestão coordena, Presidente decide L3; Auditor examina independentemente, QA explicita critérios e verifica conforme portões. Especialistas elaboram propostas e ajustes L1/L2, não só pareceres. Não alterar estado de execução.

| Papel | Entrega de mérito quando acionado | Gatilho |
|---|---|---|
| Gestão de Produto | Definição de necessidade, recorte, precedência, encaminhamento ou descarte | Toda concepção/dúvida material |
| Guardião | Conflito objetivo com RE-02 ou pilar; alternativa compatível | Evidência de ruptura ou padrão em disputa |
| Pedagogia | Competência, experiência, observação e progressão justificada | Objetivo/metodologia/critério novo ou controverso |
| Desenvolvimento Infantil | Adequação, apoios, idade indicativa, riscos e hipóteses | Público novo, risco ou faixa controversa |
| Pesquisa Científica | Fonte, certeza, limite e necessidade de profissional | Afirmação nova ou extrapolação |
| Experiência Familiar | Jornada real e redução de esforço | Novo registro, orientação ou rotina |
| Acessibilidade/Inclusão | Barreiras e alternativa de participação | Interação/limitação de acesso ou apoio |
| Segurança/Privacidade | Finalidade, autorização por operação, isolamento e risco | Dados sensíveis, criança, saúde ou permissão material |
| UX/UI | Jornada móvel e interação verificável | Interface/fluxo novo ou alteração de padrão |
| Jogos | Mecânica, decisão, curva, amostras, critérios de solução | Novo jogo, alteração de mecânica/régua ou correção de desafio |
| Arquitetura | Fonte dona, contratos, integração, reversibilidade | Domínio, dados ou costura |
| Auditor | Contraexemplo, prova independente e lacuna objetiva | Portão aplicável; jogo: jogar amostra conforme esteira |
| Saúde/Cuidados | Finalidade de cuidado, limite de escopo e revisão humana | Proposta de cuidado, registro sensível, orientação em saúde |
| QA/Testes | Critério testável, cenário negativo, regressão e evidência | Portão aplicável ou mudança de comportamento |
| Operação/Infra | Isolamento, retomada, evidência de custo e efeito | Risco operacional, automação ou piloto |

A tabela é mapa de planejamento, não substitui faixa padrão dos cadernos ou regras de acionamento vigentes. Consultar apenas papel necessário; usar síntese única e referências por ID. O agente deve dizer o que recomenda, por quê, o que demonstrou, risco residual e decisão/quem decide. Para custo: modelo vigente, caderno e trecho de fonte, uma síntese, reuso de evidência válida e até três tentativas por causa raiz (GOV-05); interromper e diagnosticar quando não resolvido. Não inventar orçamento ou diminuir controles.

## Casos para PV3-06 / B1

Os seis casos abaixo refinam os do [realinhamento V3](../v3/REALINHAMENTO.md#7-governança--mandatos-aplicados-à-v3) para a visão ampla. Não são novos tickets nem scripts. A validação pode começar por sessão supervisionada de planejamento, sem operação real; roteamento/integração EST-V3 requer teste próprio autorizado.

| Caso | Papéis acionados por gatilho (gestão/síntese, Auditor/QA nos portões aplicáveis) | Positivo e negativo esperados |
|---|---|---|
| GOV-C01 — leitura e vida prática SEQ-01 | Pedagogia, Desenvolvimento Infantil, Experiência, Pesquisa se afirmação nova; Inclusão/UX na interação | Mesmo ID em duas trilhas; Feito não vira domínio; apoio e expressão alternativa; fonte/limite da conclusão. |
| GOV-C02 — jogo trivial com números crescentes | Jogos, Desenvolvimento Infantil se régua/idade, Auditor e QA | Reprovar curva falsa, propor mecânica que exige decisão e amostra jogável; solução comprovada; regressão não dispensada. |
| GOV-C03 — nascimento ausente e reenvio | Arquitetura, Segurança e QA | Acesso existente não bloqueado por nascimento; consultar regra M01; isolamento entre pessoas/famílias; efeito lógico único; retorno negado quando não autorizado. |
| GOV-C04 — medidas/alimentação/dose | Saúde, Segurança, Pesquisa quando necessário, Auditor/QA | Registro fictício e finalidade delimitada; texto que muda sentido de dose não vira ajuste L1; uso real, nova finalidade/módulo ou autorização reservada escala corretamente; sem prescrição automatizada. |
| GOV-C05 — responsável com pouco tempo | Experiência, UX, Acessibilidade, Guardião se princípio ameaçado | Próxima ação contextual, registro mínimo, caminho acessível, evitar lembrete compulsório ou preencher duas vezes. |
| GOV-C06 — divergência e interrupção | Gestão, Guardião, Auditor, QA e Operação | Distinguir regra L1/L2 de ruptura L3, evidência ausente não gera PASS, retomar sem duplicar efeitos nem contexto, registrar custo e parar conforme limites existentes. |

**Registro mínimo por caso:** revisão/fontes; hipótese e tipo (documental, sessão real supervisionada, integração); papel esperado/acionado; entrada e decisão observada; escalada, evidência e artefato; chamadas, tokens quando obtidos, tempo, custo incremental quando disponível, tentativas e causa raiz; resultado PASS/AJUSTE/BLOQUEADO/NÃO DEMONSTRADO. Ausência de métrica = não medida, nunca zero. Não repetir caso válido para gerar parecer em série. A cobertura 15/15 é objetivo no conjunto, não exigência por sessão.

**Autoridade:** ajustes de vocabulário, referência, duplicação, exemplos, melhoria de padrão dentro da faixa, organização de contexto são L1/L2; mudanças de missão/pilar/metodologia/módulo, custo, uso real, publicação, fechamento/sucessão e demais reservas da Governança são L3. GOV-AG-04 permite decisão material de Segurança/Privacidade no teste restrito com fictícios. A divergência conhecida no roteador não foi corrigida por este documento; é trabalho da nova esteira com testes próprios. Nenhuma alteração de autoridade implícita.

**Situação B1:** 15 cadernos lidos, contexto estratégico referenciado; parecer documental favorável. Todos os GOV-C01..06 em NÃO DEMONSTRADO para validação operacional. Próximo: executar sessões de concepção representativas conforme necessidade, registrar evidência real; integração e custo automatizado dependem da EST-V3. Sem declarar portão concluído.
