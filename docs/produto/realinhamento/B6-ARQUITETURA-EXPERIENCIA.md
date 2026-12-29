# B6 — Arquitetura e experiência integradas

**Estado:** contratos candidatos, wireframes textuais e cenários de aceitação; protótipo executável e validações pendentes. Base `5aa401577d5defe156d6a714088210f68105eda3`. RE-01..03 aprovadas, [B4](B4-ORGANIZACAO-FUNCIONAL.md), [B5](B5-CURADORIA-ATIVIDADES-JOGOS.md). Parecer Arquitetura/Fluxo/Experiência favorável. Não é ADR aprovada, QP6, schema/API operacional, teste de navegador ou alteração da aplicação.

## 1. Decisões de desenho candidatas

- Preservar Next/React/Mantine, NestJS modular, Prisma/PostgreSQL, sessão e autorizações atuais. Fundação, Desenvolvimento, Cuidados e Evolução continuam fronteiras funcionais. Não distribuir serviços, bancos ou bibliotecas concorrentes por pilar.
- Acrescentar Trilhas no contexto Desenvolvimento, sem substituir Biblioteca, seu acesso direto, jogos, atividades, estrelas ou histórico. Evolução é projeção autorizada; Início/Rotina/Orientação são experiências, não donos de fatos.
- Catálogo pedagógico por ID e revisão, preferencialmente dados editoriais versionados no repositório para primeira fatia; referência opcional por ID/revisão a Desafio/JogoDigital existente, não cópia de conteúdo. Validar referências, ciclos em pré-requisitos e identidades duplicadas, sem construir motor universal.
- Desenvolvimento é dono de vínculo de trilha, realização e evidência; novos registros incrementais apenas depois de QP6 e autorização. Não usar `ServicoParticipacoes` como atalho de Feito de trilha (contrato atual de participação/recompensas); quando prática usa atividade real existente, evitar duplicar conclusão/efeito, especificar integração idempotente. Sem pontos de trilha novos e sem converter histórico de jogos/participações em competência.
- Cuidados conserva seus registros. Propostas H1–H4 (B3) precisam de finalidade/público/direitos e revisão aplicável antes de qualquer coleta; não implementar schema genérico de saúde nem transportar informações para Desenvolvimento automaticamente. Não redesign/reconstrução preventiva.

## 2. Contrato de domínio (conceitual, sem nomes definitivos de tabelas/endpoints)

| Objeto | Identidade/relacionamento | Operação/invariante a provar |
|---|---|---|
| Competência editorial | ID estável, revisão e critério; pode referenciar várias trilhas | Mesmo ID e regra entre projeções; revisão de texto/ordem não muda fatos anteriores |
| Trilha/bloco/experiência | IDs/revisões, refs competências e pré-requisitos justificáveis; refs opcionais de catálogos vigentes | Validar grafo e referências; indisponibilidade explica motivo, alternativa sem jogo |
| Vínculo de trilha | Família, pessoa, trilha e responsável autorizado; ativa/pausada/retomada | Pausa preserva histórico e próxima ação; não criar execução diária obrigatória |
| Participação em experiência | Pessoa, experiência/revisão, autoria, ocasião e identidade da ação | Feito = participação; retry e concorrência mantêm 1 efeito lógico; respeitar origem de estrelas |
| Evidência de competência | Pessoa, competência/revisão, autor, ocasião/contexto, observação e apoio | Uma observação válida aparece nas duas trilhas; transferência requer outra ocasião; ausência não significa falha; correção rastreável |
| Projeção | Consulta neutra, disponibilidade/motivo e fatos autorizados | Rotina e Evolução não gravam segunda cópia; lista e outra projeção mínima leem o mesmo progresso; sem nota clínica ou avaliação global |

Testar idempotência por identidade da operação no servidor, independentemente do botão bloqueado; proteger atualização concorrente e manter autoria/revisões. Migração candidata aditiva após QP6: não reescrever tabelas de origem, sem backfill artificial de registros fictícios, relação opcional/reversível quando fizer sentido. Validar contrato com dados fictícios e fixture editorial. Notas e APIs de fato ficam nas fontes donas depois de aprovadas.

**Autorização:** preservar M01/FUN-04 e regra 1A no escopo atual; não extrapolar automaticamente para novas evidências ou registros de saúde. Definir matriz ler/atribuir/realizar/observar/corrigir/exportar, isolamento por família/pessoa/domínio e operação. Caso pessoa inativa, acesso revogado, conta só Cuidados, criança/terceiro sem ação administrativa ou família distinta: negar conforme política; total, ícone, resumo e PDF não podem revelar fato não autorizado. QP6 não libera coleta real; Segurança revisa, Presidente decide alterações materiais. Para ensaio B8 simulam-se permissões fictícias restritivas, sem conceder direito na aplicação.

## 3. Wireframes textuais mobile-first (proposta de interação)

Usar uma pessoa fictícia (ex. Lia), sem exigir idade para acesso já existente quando não necessária. Uma ação principal por estado; não obrigar questionário para explorar. São especificação de concepção, não protótipo de navegador homologado.

| Tela | Conteúdo e ações | Critério de utilidade |
|---|---|---|
| Pessoa / Desenvolvimento | Trilhas · Biblioteca · Evolução; próxima atividade das trilhas assumidas, acesso a Cuidados separado | Contexto claro, não abrir menu duplicado ou voltar ao início para trocar área autorizada |
| Trilhas em lista | Formação do leitor; Vida doméstica; objetivo curto, disponibilidade e motivo; abrir/detalhar | Explorar sem assumir; sem árvore gráfica/percentual global da criança |
| Detalhe | “Organizar acontecimentos” · próximo passo · materiais e alternativa · Como ensinar (expansível) · Assumir/Feito conforme estado | Um toque em Feito; não aciona observação compulsória, estrela ou pontuação extra |
| Marco | “O que foi possível observar?” opções de apoio/contexto adequadas à experiência, registro opcional; adiar | Uma observação, outro contexto quando aplicável; não diagnosticar nem classificar criança |
| Rotina + Evolução | Próxima instrução de cada trilha; pausar/retomar; observação aparece em ambas as referências ao mesmo fato | Não repetir registro, não gerar obrigação/alerta; retorno preserva posição e histórico |
| Biblioteca | Atividades/jogos livres conforme contratos atuais, referência opcional de prática | Sem pré-requisito em jogo ou filtro por idade novo |

Ensaio sugerido: SEQ-01 em LEI-01..03 e VID-01..02 de [ATIVIDADES](../v3/ATIVIDADES.md). B5 sugere reaproveitar Guardar brinquedos/Preparar a mesa como alternativa adequada de vida prática; fichas e critérios finais Pedagogia/Desenvolvimento/Inclusão, não substituir unilateralmente a proposta. JOGO-REF Histórias em cenas apenas se adequado, não necessário ao ensaio. Usar diferentes meios de expressão, apoio conta como contexto. O ensaio não valida transferência pedagógica real.

## 4. Critérios de saída e evidência requerida

Mapear V3-CA01..08 ([Dossiê §25](../v3/DOSSIE.md) é fonte dona) a provas; não replicar portões e não marcar PASS por esta redação.

| Critério | Prova focal prevista |
|---|---|
| CA01 jornada | Protótipo isolado e teste de fluxo conhecer/assumir/Feito/observar opcional/continuar/pausar/retomar; nova sessão preserva estado |
| CA02 compartilhamento | Um fato SEQ-01 visível nas duas trilhas; retry/concorrência sem duplicata; outra ocasião = transferência; Feito/jogo não inferem domínio |
| CA03 catálogo | Nova revisão/reordenação mantendo IDs/histórico; referência inválida/ciclo rejeitados |
| CA04 apresentação | Mesma consulta neutra alimenta lista e segunda projeção mínima de teste, sem árvore gráfica obrigatória |
| CA05 segurança | Matriz positiva/negativa por família/pessoa/operação/autorização, revogação, inativa, terceiro, concorrência, resumo/exportação |
| CA06 experiência | 320/390/768/1280 px, teclado, foco, leitor de tela, contraste, ampliação, toque (meta 44 px), sem depender de cor, scroll horizontal não intencional |
| CA07 regressões | Biblioteca, sugestões, progresso, saldo/estrelas, Cuidados, V2 na revisão candidata; preservar contratos e aceites |
| CA08 qualidade pedagógica | Fichas/ações observáveis, inclusão, revisão humana aplicável e limites; não usar idade/velocidade como diagnóstico ou certificação |

Aceite de conceito/UX pelo Conselho sob GOV-AG-03, com Auditor/QA independentes e evidência (não voltar ao Presidente para cada detalhe); revisão profissional antes de alegações aplicáveis. QP3 protótipo representativo e testes ainda pendentes, QP4 revisão independente final pendente, critérios finais QP6 depois de adoção/condições. B7 organiza entregas; B8 propõe ensaio distinto da execução real.

**Impasse material futuro:** autorização dos novos fatos, incluindo alcance administrativo e correção/compartilhamento; extensão de metodologia/escopo ou coleta de saúde. Não decidir antes de proposta concreta. Nenhuma alteração efetiva de permissões, arquitetura, código, dados ou esteira.
