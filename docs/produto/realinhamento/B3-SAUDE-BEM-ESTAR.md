# B3 — Saúde, bem-estar e cuidados ao longo da vida

**Estado:** estudo inicial de necessidades e opções de produto, não escopo aprovado de coleta ou implementação. Base `e217f902`. Direção D2 aprovada em [Realinhamento](../REALINHAMENTO-ESTRATEGICO.md). Parecer Arquitetura/Fluxo e Experiência Familiar, síntese Gestão. Ainda não é parecer clínico, jurídico, de nutricionista ou validação humana. Acionar Saúde/Cuidados, Pesquisa e Segurança nos gates pertinentes antes de especificar orientação, novo dado sensível ou uso real.

## 1. Partir do que existe

[M02](../../modulos/02-cuidados-vovo/ESPECIFICACAO.md): medicamentos, consultas, exames, observação breve opcional na Rotina (CUI-F02/F07), autonomia/visibilidade (CUI-F11), autorizações. [M04](../../modulos/04-evolucao-familiar/ESPECIFICACAO.md) EVO-R03/05/11 projeta fatos autorizados sem recadastro, inclusive resumos/PDF. Antes de criar novo cadastro, verificar se relato existente resolve o problema. Não converter observação em diário de acompanhamento nem em pendência diária.

| Pessoa/necessidade | Experiência a estudar | Limite |
|---|---|---|
| Criança | Responsável autorizado acompanha medidas já informadas, acontecimentos de cuidados e orientação geral conforme idade. | Não expor peso na interface infantil como padrão; não ranquear, estabelecer meta ou diagnosticar. Revisão pediátrica e de privacidade antes de desenhar visualização, conteúdo ou periodicidade. |
| Adulto | A própria pessoa registra medida ou cuidado quando útil; pode compartilhar com quem autorizar. | Não presumir acesso familiar, inferir condição clínica ou sugerir dieta individual. |
| Idoso | A pessoa mantém autonomia; apoio autorizado para rotina, consultas, medicamentos e fatos registrados. | Não pressupor incapacidade ou ampliar permissões por parentesco/idade. Apoio somente nas operações necessárias. |

## 2. Hipóteses priorizadas para estudo (não ordem executável)

| Iniciativa | Menor hipótese de valor | Condição antes de expandir |
|---|---|---|
| H1 Medidas pessoais (altura/peso) | Registro avulso da informação, valor/unidade, data da medição; autoria/pessoa/momento automáticos e correção autorizada. Contexto opcional. Evolução mostra apenas fatos autorizados. | Validar finalidade por público, origem, permissão, visualização, retenção/correção, revisão profissional. Lembretes opcionais, configuráveis e adiáveis somente se úteis; sem frequência arbitrária, cobrança ou incentivo a pesar-se. |
| H2 Alimentação | Estudar organização simples e orientação educativa revisada, preferências gerais apenas se úteis; reutilizar observação opcional para relato sem criar diário. Se houver valor próprio demonstrado, propor área em Cuidados. | Revisão nutricional por público/idade, riscos e acesso. Não prescrever dieta, calorias, restrição, meta de peso, pontuação ou prometer melhora/tratamento; necessidade clínica demanda profissional. Não coletar alergias/condições por antecipação. |
| H3 Descanso, movimento e autocuidado | Conteúdo educativo simples, necessidades reais e participação voluntária, aproveitar trilhas de autonomia e cuidados existentes. | Não criar rastreador de sono/atividade ou cobrança; finalidade e benefício de qualquer registro próprio antes da modelagem. |
| H4 Cuidados existentes | Aperfeiçoar jornada das rotinas, consultas, exames e observações autorizadas, incluindo clareza de autoria e histórico. | Inventário B4/B7 e regressão; não alterar instrução de medicamento ou escopo funcional sem critérios próprios. |

Direção recomendada: uma capacidade de registro e orientação coerente ao longo da vida, adaptada ao contexto; não módulo novo por categoria de cuidado. Se estudo demonstrar necessidade de módulo separado, submeter L3. H1/H2 não constituem autorização de dado novo; frequência de medida e conteúdo de orientação dependem de pessoa/contexto e profissionais habilitados. Não usar dados de peso/alimentação para desbloquear jogos ou sugerir trilhas automaticamente. Não computar nota global, IMC, curva/percentil interpretado ou alerta clínico por antecipação.

**Exemplos de jornada de baixa fricção (para protótipo futuro fictício):** pessoa → Cuidados → registro avulso opcional → confirmar informação já conhecida → histórico autorizado em Evolução. Eventual lembrete aparece no contexto apropriado e a pessoa pode adiar/recusar/desativar. Observação textual permanece útil para acontecimentos gerais. Não integrar cadernetas oficiais, importar dados do SUS ou solicitar documentos sem necessidade/decisão.

## 3. Limites e fontes de pesquisa

O produto organiza informação relatada e apoio cotidiano; não substitui acompanhamento clínico. Fontes oficiais consultadas para formular os estudos, não transpor integralmente orientações ou critérios: [Caderneta da Criança — Ministério da Saúde](https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/s/saude-da-crianca/caderneta) (acompanhamento de saúde/crescimento/desenvolvimento); [Caderneta Brasileira da Pessoa Idosa](https://www.gov.br/saude/pt-br/composicao/saps/publicacoes/cadernetas-e-cartoes/caderneta-brasileira-da-pessoa-idosa/view) (contexto de saúde, apoio/autocuidado); [Guia Alimentar para a População Brasileira](https://www.gov.br/saude/pt-br/assuntos/saude-brasil/publicacoes-para-promocao-a-saude/guia_alimentar_populacao_brasileira_2ed.pdf/view); [Guia Alimentar para Crianças Brasileiras Menores de 2 Anos, versão resumida](https://bvsms.saude.gov.br/bvs/publicacoes/guia_alimentar_crianca_brasileira_resumidareimp.pdf). Pesquisa/Cuidados deve conferir edição, público, finalidade, atualização, eventual licença e revisão profissional antes de publicar conteúdo próprio. Referência não autoriza reprodução, prescrição, classificação infantil ou dados reais.

**Pré-condições de qualquer nova informação sensível:** finalidade e necessidade demonstradas; autoria e origem; autorização por pessoa/operação (ler, gravar, corrigir, compartilhar, exportar); visibilidade infantil e de terceiros; retenção, correção e eliminação/saída; minimização; abordagem de privacidade/proteção e revisão profissional aplicável. Até autorização, apenas hipóteses e dados fictícios restritos. Em testes fictícios, aplicar GOV-AG-04; em coleta real, novo escopo/módulo, uso cruzado sensível, custo ou publicação, aplicar reservas L3. Não declarar conformidade por este documento.

## 4. Encaminhamento para B4

Fundação continua dona de pessoa, vínculos, identidade e autorização; Cuidados é dono de fatos de saúde relatados; Desenvolvimento é dono de competências e práticas; Evolução faz projeções autorizadas sem recadastro. Uma brincadeira de preparar lanche permanece experiência educativa: Feito/observação de competência ≠ diário alimentar. Se existir fato de Cuidados pertinente, registrar apenas com finalidade própria e permissão; não converter automaticamente. Rotina contextual reúne próximas ações sem ser agenda genérica. Definir contratos e isolamento por operação na organização funcional, sem pressupor mudanças de schema, interface ou permissões atuais.

**Situação:** H1–H4 entram no inventário B4/B7; sem conteúdo clínico, prazo de implementação, módulo novo ou dado real aprovados. V3-AL02..04 são incorporados como insumos de estudo, não como aceite de funcionalidades. L3 será submetida com problema/benefício, menor solução, direitos, riscos e revisão aplicável, não antes.
