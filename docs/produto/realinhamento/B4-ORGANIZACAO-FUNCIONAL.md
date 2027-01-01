# B4 — Organização funcional centrada na pessoa

**Estado:** inventário e concepção, não contrato executável. Base develop `aa8a39032ea08965414931d8d8b2d14bf03ebadb`. RE-01..03 aprovadas. Parecer Arquitetura/Fluxo/Experiência Familiar; síntese Gestão. [B2](B2-FORMACAO-HUMANA.md), [B3](B3-SAUDE-BEM-ESTAR.md), [estratégia](../REALINHAMENTO-ESTRATEGICO.md). Sem nova decisão L3, QP4 final, teste da aplicação ou liberação de tickets.

## 1. Organização recomendada

A pessoa é o contexto. Manter os quatro donos de informação existentes: Fundação (identidade, família, vínculos, autorização); Desenvolvimento (práticas, futura formação por competências); Cuidados (fatos relacionados à saúde e bem-estar); Evolução (projeção autorizada das fontes, sem recadastro). Início, Rotina e Orientação são experiências que apresentam ações e informação contextualizadas, não novos donos de dados. D1/D2 são eixos de valor e D3/D4 transversais, não quatro novos módulos. Não criar agenda genérica nem duplicar registro.

Hipótese para B6: Início → pessoa → Cuidados, Desenvolvimento e Evolução conforme autorização; Gestão da família separada. Desenvolvimento: Trilhas, Biblioteca (reais/digitais livres), acompanhamento. Cuidados: Rotina e destinos específicos conforme necessidade e autorização. Orientação junto da ação. Preservar design system/layout aprovado quando útil; não redesenhar por estética. Não transformar árvore gráfica em requisito.

## 2. Matriz por jornada, domínio e evidência

Fontes: [M01](../../modulos/01-fundacao-familiar/ESPECIFICACAO.md), [M02](../../modulos/02-cuidados-vovo/ESPECIFICACAO.md), [M03](../../modulos/03-desenvolvimento-laurinha/ESPECIFICACAO.md), [M04](../../modulos/04-evolucao-familiar/ESPECIFICACAO.md), [Arquitetura](../../arquitetura/ARQUITETURA.md), [Guia UX](../../ux-ui/GUIA-DE-EXPERIENCIA.md). Destinos candidatos para B7, sem mudar escopo vigente.

| Necessidade | Jornada/capacidade | Dono e fonte | Permissão e evidência necessária | Destino |
|---|---|---|---|---|
| D3 encontrar/organizar pessoas | Início, pessoa, cadastro, convite e acesso na Gestão | M01 FUN-01..08; Pessoa/Familia/Autorizacao/Convite | Família/pessoa/operação, pessoa ativa, regra 1A, negação por URL/API | Manter, adaptar atalhos se útil |
| D3 entender a plataforma | Boas-vindas, ajuda contextual, sugestões | M01 FUN-09..11; UX; triagem de sugestões em destino próprio | Perfil visual ≠ autorização, aceites P01/P02/passivo 19 | Adaptar orientação à visão RE |
| D2/D3 cuidado cotidiano | Cuidados → Rotina, relato de dose, observação opcional, gestão específica | M02 CUI-F01..04/F07/F08/F11; Medicamento/ProgramacaoMedicamento/RegistroDose/RegistroAtividade | Leitura, relato, edição autorizados; sem confirmação ≠ não tomada | Manter/adaptar por benefício |
| D2 consultas/exames | Cuidados → compromissos, exame e anexo | M02 CUI-F05/F06/E3; Consulta/Exame/Anexo | Acesso, upload/download direto, isolamento e revogação | Manter |
| D1/D3 prática livre | Desenvolvimento → Biblioteca, explorar, selecionar, participar e jogar | M03 DEV-F01..04/§§12–18; Desafio/ParticipacaoDesafio/JogoDigital/ProgressoFaseJogo | Acesso/organização distintos, regra de nascimento M01 §16, adequação B5 | Manter fluxo, adaptar catálogo |
| D1 recompensas | Estrelas e resgate existentes | M03 DEV-F05/F06; MovimentoEstrelas/Recompensa/ResgateRecompensa | Idempotência, saldo; sem nova pontuação por trilha | Manter |
| D1/D3 formação guiada | Trilhas, assumir, próximo passo, Feito, observar, pausar/retomar | M03 futuro, B2 e SEQ-01, Dossiê V3-CA01..08 candidatos | Atribuição, autoria, competência, contexto e autorização; Feito ≠ evidência | Ampliar incrementalmente, B6 |
| D4 acompanhar acontecimentos | Histórico/Resumo/Prévia/PDF | M04 EVO-R03/05/11; ServiçoAcompanhamento (pacote Cuidados) | Igual autorização em indicativo, agregado, detalhe, prévia/exportação; sem duplicação | Manter/adaptar |
| D2 bem-estar | Eventuais medidas, alimentação, hábitos | B3 H1–H4, sem schema definido | Finalidade, minimização, acesso, retenção e revisão profissional | Adiar implementação, estudar B7 |

## 3. Contratos e divergências

As quatro fronteiras funcionais não exigem quatro classes NestJS nem novo serviço por pilar. Inspeção da arquitetura/schema e serviço de autorizações na base confirma entidades atuais. B6 deve definir referência estável e revisão de conteúdo; competência ↔ trilha ↔ prática via relações, sem duplicar catálogo; atribuição, participação, evidência e recompensa são fatos distintos. Não inferir evidência de jogo concluído. Projeções leem fatos autorizados; comandos gravam no dono. Testes negativos: família/pessoa/operação, pessoa inativa, sessão revogada, anexos, ausência de nascimento preexistente, vazamento por agregados e PDF. Idempotência do efeito lógico, preservação de histórico e reversibilidade proporcional. PIL-P03-11 sem backfill artificial, sem reset automático.

**B4-01 — administração:** decisão 1A de 29/11/2026, M01 FUN-04, concede responsabilidade nas áreas habilitadas das pessoas ativas da própria família sem autoconcessão. `apps/api/src/autorizacoes/servico-autorizacoes.ts` (`temResponsabilidadeSobrePessoa`, linhas 465–485 da base) verifica primeiro família e pessoa ativa no caso administrativo. Guia UX, Arquitetura e Mestre tinham trechos anteriores incompatíveis. Reconciliar textos e anotar supersessão de ADR histórica, sem alterar código, teste, autorização ou aceitar segurança por inspeção. A tela de gestão continua distinta do acompanhamento. Estender herança a novos dados sensíveis (medidas, alimentação, evidências novas) ou restringir direitos atuais é decisão material que exige proposta específica, revisão de Segurança e L3 conforme GOV-AG. Não existe autorização universal por parentesco.

## 4. Próximos passos

B6: contratos candidatos e protótipos representativos mobile-first, avaliar esforço real, acessibilidade e permissão, não recodificar. B7: mapa de manter/adaptar/reconstruir/remover/adiar por benefício, risco, dependência e evidência; reconciliar critérios 19 sem mudar fila. B8 escolher piloto somente depois de comparar fatias. PV3-02 condicionado continua; PILOTO-01 adiado, 19 dono provisório, nenhum novo PASS. RE-03 autoriza esta concepção, não execução, novo módulo, coleta real ou intervenção na EST-V3.
