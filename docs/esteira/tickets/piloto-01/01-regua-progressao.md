# 01 — Régua de dificuldade por nível e diagnóstico do catálogo

**O que entregar:** Aumentar a confiabilidade da régua sem travar a migração editorial. Diagnosticar todos os jogos ativos e preparar uma fiscalização estrita e incremental dos corrigidos e novos.

**Bloqueado por:** Fechamento V2-EXPERIENCIA 07 com QG-3 PASS e aceite humano na VPS, conforme fila vigente

**Status:** PENDING — planejado e aprovado; fora da execução até o bloqueio externo e dependências estarem satisfeitos. Não alterar a demanda ativa.

**Costura:** `apps/api/scripts/lib-regua-jogos.mjs`, `check-niveis-catalogo.mjs`, `niveis-catalogo.mjs`, catálogo composto (funções/testes focalizados).

**Risco:** medio

**Fonte funcional:** [M03 §18](../../../modulos/03-desenvolvimento-laurinha/ESPECIFICACAO.md#18-piloto-do-conselho--progressão-ajuda-e-controles-p03). Os critérios abaixo especificam evidências de execução da fonte aprovada; não reabrem as decisões anteriores.

## Escopo técnico e limites

Ler as regras canonizadas PIL-P03-01 e as métricas atuais dos motores. A condição de saída é a infraestrutura verificável e a baseline, não a correção editorial dos cinco jogos. Separar (a) diagnóstico abrangente, (b) fiscalização das migrações por lista explícita/revisada de títulos (começa vazia, nenhuma dispensa para novos e migrados) e (c) fechamento global (ticket 19).

- Reaproveitar a régua existente e expandir a entrada para a configuração real do nível; comparar as variantes da partida realmente montada, sem depender de metadados descritivos. Avaliar dificuldade fase a fase e mesma fase entre níveis. Testar caso em que simples contagem/presença/nomes diferentes não demonstram desafio, casos de configuração idêntica e regressão e um caso válido com aumento por dimensão secundária.
- Baseline versionada: por jogo/nível/fase/variante e critério, resultado real, métricas, achados e contexto da versão/hash do catálogo. Distinguir cobertura executada de aprovação. Se mecânica/medição não tiver verificador, registrar lacuna e risco, não aprovar por ausência de verificação. Usar formato legível e reexecutável, sem duplicar dumps extensos de dados pessoais ou execução.
- Regra incremental: a execução abrangente continua relatando achados; a política de entrega exige não regressão dos achados preexistentes fora de escopo, zero falhas novas e aprovação integral dos já migrados/novos. A lista de migração só avança quando a régua do título passa todas as variantes. Não reduzir o conjunto fiscalizado sem decisão; não desativar testes/regressões existentes, alterar seus significados ou inventar fingerprint. Resultado de diagnóstico com falhas preexistentes não é PASS geral, e tampouco obriga a repetir QG até corrigir todos os títulos fora de escopo.
- No fechamento, exigir PASS de progressão dos cinco jogos do P03 e de todos os novos do P04, sem apagar o diagnóstico explicitamente pendente dos demais, encaminhando lacunas fora do escopo. Não executar fechamento integral aqui.

## Critérios

- [ ] PIL-P03-01a — Teste de infraestrutura red/green detecta repetição de configuração mesmo se houver quatro níveis montáveis; detecta regressão e aceita aumento real por métrica secundária; cobre ambas as dimensões e todas variantes.
- [ ] PIL-P03-01b — Relatório inicial de todos ativos com 4×15 e variantes (inventário atual, sem número de títulos fixo), estados por critério e versão/hash; saturação real dos cinco jogos não passa silenciosamente.
- [ ] PIL-P03-01c — Cenário de teste: título fora da migração com falha baseline continua explicitamente diagnosticado; nova regressão reprova; título marcado migrado/novo com a mesma falha reprova; aprovação após correção não reabre o achado antigo. Nenhuma dispensa de testes obrigatórios existentes.
- [ ] PIL-P03-01d — Testes apresentam comandos reexecutáveis e referência da baseline; nenhum conteúdo do catálogo é dado como corrigido neste ticket.

## Execução no Claude Code

Depois de satisfeitos os bloqueios e ativado o piloto pela triagem, seguir `/implementar` para este ticket, usando TDD conforme costura, revisão de código, verificador, QG-1 e evidências/fingerprints reais da esteira. QG-2 por ticket somente se acionar `qg2NoTicket`; do contrário QG-2 como entrega no fechamento 19. Não modificar arquitetura ou requisitos fora do recorte; preservar dados fictícios no ensaio e histórico real, sem operação destrutiva. Entregar mensagem de commit e roteiro de homologação aplicável, sem commit/deploy automático.
