# Governança de Produto — Plataforma de Evolução Familiar

**Versão:** 1.1
**Aprovação:** 2026-11-16 — estrutura mínima, autonomia e implantação incremental aprovadas pelo responsável pelo produto.  
**Aprovação complementar:** 2026-12-13 — Conselho de Desenvolvimento e Qualidade do Produto; GOV-01 B (com ressalva), GOV-02 A, GOV-03 A, GOV-04 A, GOV-05 A.  
**Aprovação complementar:** 2026-12-28 — Conselho especializado; GOV-AG-01 a GOV-AG-05.
**Escopo:** decisões, transferência de contexto, rastreabilidade e reconciliação. Este documento não altera requisitos funcionais, decisões arquiteturais ou a esteira de desenvolvimento.

## 1. Princípio operacional

O repositório GitHub é a fonte oficial **após a incorporação da decisão na documentação vigente**. Conversas são ambientes de discussão, não fontes canônicas. Não exigir que uma nova conversa leia o histórico completo de chats; carregar apenas o contexto necessário à especialidade.

Governança deve reduzir retrabalho: **nenhum registro por formalidade, nenhuma duplicação de regras, nenhum novo agente por padrão**. Respeitar evolução familiar, esforço mínimo e organização sem cobrança.

## 2. Onde está a verdade de cada assunto

| Assunto | Fonte canônica | Não confundir com |
|---|---|---|
| Visão e princípios estratégicos (RE-01..03) | `docs/produto/REALINHAMENTO-ESTRATEGICO.md` | Proposta funcional, estado ou autorização de execução |
| Baseline de visão, princípios e requisitos do MVP | `docs/produto/DOCUMENTO-MESTRE.md` | Status de implementação |
| Regras e critérios de aceite | `docs/modulos/<módulo>/ESPECIFICACAO.md` | Uma proposta em conversa |
| Padrões de UX | `docs/ux-ui/GUIA-DE-EXPERIENCIA.md` e revisões de UX | Alteração de regra funcional |
| Soluções e decisões técnicas | `docs/arquitetura/ARQUITETURA.md` e `DECISOES.md` | Endpoint candidato sem contrato validado |
| Estado consolidado, lacunas e homologação | `docs/produto/STATUS-E-ESCOPO.md` | Registro histórico da execução |
| Ciclo ativo e evidências novas | `docs/esteira/estado/atual.json` e `docs/esteira/REGISTRO.md` | Arquivos e relatórios de ciclos encerrados, recuperáveis pelo Git |
| Processo de governança | Este arquivo | Repetição de todas as decisões |
| Operação e papéis do conselho | `docs/agents/conselho-produto.md` | Esteira técnica ou regra funcional |

A implementação **é o código da branch e commit inspecionados**. Uma especificação aprovada não comprova código; QG-3 registrado não substitui teste independente, homologação com usuários ou revisão de segurança.

## 3. Responsabilidades e autonomia

| Especialidade | Autonomia | Escalar quando |
|---|---|---|
| Produto (Visão Geral) | Escopo, regras de negócio, prioridades e requisitos funcionais | Solução técnica/UX precisar de especialista |
| UX e Usabilidade | Layout, rótulos, componentes e interações compatíveis com as regras vigentes | Mudar obrigação, permissão, privacidade, dados ou comportamento |
| Arquitetura | Soluções técnicas dentro do escopo aprovado; contratos e restrições técnicas | Afetar comportamento, risco relevante, escopo ou decisão estrutural |
| Acompanhamento e Qualidade | Constatar estado, evidências e divergências; sugerir correções | Nova regra ou alteração de especificação for necessária |
| Governança | Classificar, localizar fontes, reconciliar e encaminhar conflitos | Aprovar decisão funcional/estrutural: **não pode decidir unilateralmente** |

### Conselho de Desenvolvimento e Qualidade do Produto — aprovado em 13/12/2026

- **Presidente do Produto (humano):** visão, princípios, pilares, prioridades e decisões L3. Diretor de Produto coordena o planejamento, não substitui a autoridade humana. Conselho permanente com Diretor, Guardião, Pedagogia, Desenvolvimento Infantil, Pesquisa Científica, Experiência Familiar, Inclusão e Segurança, UX/UI, Jogos, Arquitetura de Produto e Auditor de Produto. Convocar especialistas complementares, como cuidados e envelhecimento, sob demanda.
- **GOV-01 B com ressalva:** Guardião e Auditor emitem parecer, não vetam unilateralmente. Encaminham ao Diretor conflitos materiais com princípios e pilares aprovados; divergências de padrão são tratadas diretamente pelo dono e especialidades afetadas. Padrões são evolutivos: podem ser aprimorados em L1/L2 com benefício, justificativa, impacto, evidência e atualização da fonte canônica. Não apagar histórico nem alterar princípio sob pretexto de padrão. Limites de autoridade, segurança, privacidade e exigência de revisão profissional continuam obrigatórios, inclusive quando houver divergência de parecer.
- **GOV-02 A:** Presidente aprova metodologia e padrões, novos conceitos de jogos (com exceção delegada e delimitada em GOV-JOG-21-05) e mudanças estratégicas. Agentes avaliam e aprovam conteúdos individuais e variações dentro da metodologia vigente, documentando critérios e limitações. Não dispensar homologação técnica/humana já exigida para tickets existentes, nem confundir parecer com evidência de teste ou validação profissional.
- **GOV-03 A:** revisar conteúdos existentes progressivamente, por risco, inconsistência e área em evolução, sem auditoria integral obrigatória nem reabrir entregas aprovadas sem causa concreta.
- **GOV-04 A:** especialistas adicionais sob demanda, com mandato e limites claros; não aumentar equipe permanente por padrão.
- **GOV-05 A:** até três tentativas por mesma causa raiz, correções incrementais; depois registrar diagnóstico, pendência e decisão necessária, interrompendo aquele ciclo sem bloquear trabalho independente. Não repetir revisão quando a evidência permanece válida.
- **Separação de poderes:** auditoria examina revisão identificada e não é autora da proposta. O Diretor consolida pareceres, registra divergências e decide o encaminhamento dentro de L1/L2; se a proposta violar princípio/pilar sem solução compatível ou exigir L3, consulta o Presidente. Nenhum consenso de agentes dispensa aprovação humana exigida, segurança ou revisão profissional qualificada.

### Conselho especializado — GOV-AG, aprovado em 28/12/2026

Decisões do Presidente em 28/12/2026, para levar o desenvolvimento até a V4/V5 com os agentes, antes da validação por profissionais humanos e da publicação ampla. Prevalecem sobre os itens acima onde houver conflito.

- **GOV-AG-01 — Quinze especialistas com caderno.** Conselho permanente: gestao-produto, guardiao-produto, pedagogia, desenvolvimento-infantil, pesquisa-cientifica, experiencia-familiar, acessibilidade-inclusao, seguranca-privacidade, ux-ui, especialista-jogos, arquitetura-produto, auditor-produto, saude-cuidados, qa-testes e operacao-infra. Afins ficam fundidos: psicologia educacional e funções executivas em desenvolvimento-infantil; aprendizagem por competências em pedagogia; autonomia e vida prática em experiencia-familiar; modelagem de domínio em arquitetura-produto. Cada um tem um caderno curto em `docs/agents/cadernos/`, só com o vigente, atualizado pela sessão principal no mesmo commit da fonte dona. Modelo de custo-benefício (sonnet) para todos, inclusive o Auditor, que roda a cada mudança.
- **GOV-AG-02 — Faixa padrão por especialidade.** O que cada papel decide sozinho, consulta ou leva ao Presidente fica no caderno. A faixa delegada do ticket parte dos cadernos e registra só as exceções.
- **GOV-AG-03 — O que para no Presidente.** Mudança de visão, princípio ou pilar; módulo novo ou metodologia nova; qualquer custo financeiro; aceite de fechamento de versão (V3, V4, V5). Aceites intermediários (protótipo, ficha de jogo, jogabilidade, ticket) fecham com auditor-produto + qa-testes, com evidência, nas demandas abertas a partir desta data. PILOTO-01 mantém os aceites já registrados nos tickets.
- **GOV-AG-04 — Segurança e privacidade delegadas durante os testes.** Enquanto os dados forem fictícios e o uso restrito à equipe, o agente seguranca-privacidade decide também temas de segurança, privacidade, saúde, criança e permissão com impacto material, registrando decisão e risco aceito. Continuam com o Presidente: uso de dados reais, publicação aberta, operação destrutiva no banco da VPS e custo. A revisão profissional humana antes do uso real permanece. A esteira automática (`scripts/esteira/roteamento.mjs`) ainda encaminha segurança ao Presidente; adaptar essa rota exige ticket próprio com testes, por EST-V3 §5.
- **GOV-AG-05 — Nomes.** "Diretor" é só o Presidente humano (EST3-D1). O agente diretor-produto passa a gestao-produto e inclusao-seguranca se divide em acessibilidade-inclusao e seguranca-privacidade. Em textos anteriores, "Diretor de Produto" = gestao-produto e "Inclusão/Segurança" = os dois novos papéis; documentos históricos não são reescritos.

Quem registra uma proposta não adquire autoridade sobre o domínio de destino. A revisão por outra área deve ser solicitada **apenas quando o impacto for material**.

## 4. Classificação de decisões

- **L1 — Local, simples, reversível:** a especialidade resolve; atualiza seu documento existente somente se criar/alterar um padrão reutilizável. Ex.: trocar rótulo mantendo a regra.
- **L2 — Transversal:** especialista proprietário decide dentro de sua competência, consulta apenas áreas efetivamente afetadas e referencia a decisão aprovada. Ex.: experiência de confirmação que toca UX e registro, mas preserva os estados funcionais.
- **L3 — Estrutural ou mudança de produto:** exige aprovação **explícita** do responsável pelo produto antes de mudar a fonte canônica. Ex.: novo módulo, alteração de acesso sensível ou regra de estrelas.

**Regra de proteção:** não tratar mudança envolvendo saúde, criança, permissão, segurança ou perda de dados como L1 se houver impacto material. Durante os testes com dados fictícios, quem decide esses casos materiais é o agente seguranca-privacidade, nos limites de GOV-AG-04. Resolver ambiguidades consultando a fonte aprovada antes de iniciar novas aprovações.

## 5. Estados e rastreabilidade

Estados da **decisão**: `PROPOSTA`, `NEEDS_DECISION`, `APROVADA`, `REJEITADA`, `DOCUMENTADA`.

- `APROVADA`: autorização humana explícita quando exigida, com destino documental identificado.
- `DOCUMENTADA`: texto aprovado incorporado à fonte canônica, com referência à alteração; **não** significa implementado.
- `NEEDS_DECISION`: decisão fora da autonomia local; não presumir aprovação por silêncio.
- Estados de implementação e testes continuam exclusivamente no registro/estado da esteira. Não acrescentar estados paralelos de desenvolvimento à governança.
- Para documentos alterados, usar revisão Git/histórico de alterações como registro principal; preservar IDs de requisitos e decisões arquiteturais já existentes.

## 6. Contrato compacto de transferência — CT v1

Usar **somente quando necessário** cruzar especialidades, registrar conflito material ou obter aprovação. Não criar um arquivo individual para cada CT.

```yaml
CT: CT-AAAAMMDD-NNN
origem: UX
destino: Produto
problema: "Fato ou dúvida objetiva"
decisao_ou_proposta: "Mudança pretendida ou decisão aprovada"
justificativa: "Impacto para a família ou produto"
status: PROPOSTA
impactos: [UX, REGRA]
dependencias: ["CUI-F03"]
referencias: ["docs/modulos/02-cuidados-vovo/ESPECIFICACAO.md"]
encaminhamento: "Decidir se altera o comportamento existente"
```

Campos mínimos: identificador, origem/destino, problema, decisão/proposta, justificativa, status, impactos/dependências, fontes e encaminhamento. Usar `CT-AAAAMMDD-NNN` apenas como referência na conversa/alteração documental. Se for resultado de inspeção de código, **informar branch e SHA do commit examinado**.

Reutilizar o mesmo CT durante o encaminhamento. Se rejeitado, registrar o motivo somente quando necessário para evitar rediscussão. Se aprovado, atualizar o documento **dono da regra**; os demais documentos referenciam, não copiam. CT é mecanismo de transporte, não banco de dados paralelo.

## 7. Reconciliação e conflitos

1. Confirmar **branch e commit** usados para falar de implementação, e versão/status para falar de decisão.
2. Classificar: proposta, decisão aprovada, texto antigo, regra contraditória, código divergente ou evidência insuficiente.
3. Identificar qual fonte tem autoridade sobre **a pergunta concreta** (tabela da seção 2).
4. Se for apenas status desatualizado, atualizar `STATUS-E-ESCOPO.md` com evidências; não reaprovar requisito.
5. Se a proposta contrariar regra aprovada, encaminhar ao proprietário e, sendo L3, pedir aprovação explícita. Não corrigir unilateralmente a regra para adequá-la ao código.
6. Se o código divergir da especificação, registrar não conformidade para Acompanhamento; somente mudar a especificação por decisão de Produto.
7. Corrigir referências derivadas que induzam erro, mantendo uma **única fonte primária** para cada regra. Marcar decisões arquiteturais substituídas em `DECISOES.md` em vez de apagá-las.

**Falha segura:** diante de incerteza de autorização, saúde ou dados de crianças, não alargar acesso nem inventar regras; classificar `NEEDS_DECISION` e continuar apenas o trabalho independente.

## 8. Entrada em uma conversa nova

**Camada 1 — orientação (leitura curta):** `docs/produto/GOVERNANCA.md` e `docs/produto/STATUS-E-ESCOPO.md`.

**Camada 2 — assunto:** carregar somente a especificação do módulo, guia de UX ou ADR aplicável.

**Camada 3 — evidências (sob demanda):** branch/commit relevantes, arquivos de código, testes e relatórios específicos. Não transcrever o Documento Mestre inteiro em prompts e não confiar em resumo antigo sem conferir a fonte atual.

Para continuação, informar: objetivo atual, especialista, caminhos relevantes, CT pendente (se houver), branch/commit (se pertinente) e o próximo encaminhamento. Não reconstituir a conversa completa.

## 9. Interface com o desenvolvimento existente

A governança entrega **especificação aprovada e suas referências** ao fluxo de desenvolvimento contínuo (`triagem` → `/sabatina` e `/planejar` quando necessário → `/implementar` → `/homologar`, conforme `docs/esteira/COMO-USAR.md`). O fluxo devolve evidências, divergências e `NEEDS_DECISION`, sem tornar testes uma aprovação de produto.

A esteira (`.cursor/`, `scripts/esteira/`, `docs/esteira/`, `AGENTS.md`) evolui para receber correções, melhorias, CTs aprovados, módulos e homologação, **sem** criar requisitos novos nem duplicar decisões. Alterações de processo da esteira não substituem aprovação L3 de produto. Em 13/12/2026, o Presidente autorizou commit e push automáticos da esteira exclusivamente para develop pelo publicador controlado após portões; merge, PR, deploy e operações destrutivas continuam exigindo ação humana. O Conselho publica documentação por autorização específica; QP não substitui QG. Reprovação com sucessor aprovado transfere critérios pendentes e fechamento único sem exigir aceite da versão reprovada.

## Higiene de contexto e evidências — consolidação 2026-11-24

- **Status vigente curto:** manter `STATUS-E-ESCOPO.md` com estado atual, pendências e referências; revisões antigas ficam no histórico Git e evidências da esteira.
- **Requisitos detalhados:** apenas na especificação do módulo; o Documento Mestre registra visão e limites, não reproduz cada fluxo.
- **Execução:** preservar o formato compatível de `atual.json` para demandas **ativas**. Após uma V1 homologada e com autorização explícita de limpeza, o histórico de demandas concluídas e arquivos brutos pode permanecer exclusivamente no Git. Não eliminar evidência necessária a aceite ainda pendente ou incidente aberto.
- **Logs:** saídas extensas de `npm install`, build, lint, smoke e screenshots de ensaio são artefatos de execução. Produzir e manter localmente por padrão; versionar só evidência resumida necessária ao aceite ou incidente, sem dados sensíveis.
- **Planejamentos encerrados e revisões de UX:** não carregá-los automaticamente na inicialização de novas tarefas. Ler apenas quando o requisito/CT/evidência os referenciar.
- **Limpeza:** remover documentos e arquivos obsoletos apenas após verificar referências e preservar em Git a revisão anterior, sem reabrir decisões homologadas.

## 10. Quando revisar a governança

Revisar apenas se houver confusão recorrente de autoridade, decisões contraditórias que escaparam ao fluxo ou excesso comprovado de manutenção. Não exigir cerimônias, reuniões, relatórios ou atualizações periódicas sem necessidade demonstrável.

**Critério de sucesso:** uma conversa entende a regra vigente, toma decisões dentro da própria autonomia e encaminha exceções com contexto mínimo, sem exigir que a família — ou o responsável pelo produto — mantenha um sistema adicional.

## GOV-JOG-21-05 — delegação especializada de jogos (21/12/2026)

Fontes canônicas: [GOV-JOG-21-05](../esteira/ESTEIRA-JOGOS.md) e [GOV-JOG-22-01](../esteira/ESTEIRA-JOGOS.md#gov-jog-22-01).
