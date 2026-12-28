# 01 — Régua de dificuldade por nível e diagnóstico do catálogo

**O que entregar:** Aumentar a confiabilidade da régua sem travar a migração editorial. Diagnosticar todos os jogos ativos e preparar uma fiscalização estrita e incremental dos corrigidos e novos.

**Bloqueado por:** nenhum.

**Status:** COMPLETED — base b54603e446ca6755592829ba4a0cd77ee7cf130a; QG-1 PASS sha256:3777473bcafd21ae3ecefbd63ecc8fe187435edf8143621be1a429c2f709e088; verificador PASS.

**QG-2:** PENDENTE_ENTREGA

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

- [x] PIL-P03-01a — Teste de infraestrutura red/green detecta repetição de configuração mesmo se houver quatro níveis montáveis; detecta regressão e aceita aumento real por métrica secundária; cobre ambas as dimensões e todas variantes.
- [x] PIL-P03-01b — Relatório inicial de todos ativos com 4×15 e variantes (inventário atual, sem número de títulos fixo), estados por critério e versão/hash; saturação real dos cinco jogos não passa silenciosamente.
- [x] PIL-P03-01c — Cenário de teste: título fora da migração com falha baseline continua explicitamente diagnosticado; nova regressão reprova; título marcado migrado/novo com a mesma falha reprova; aprovação após correção não reabre o achado antigo. Nenhuma dispensa de testes obrigatórios existentes.
- [x] PIL-P03-01d — Testes apresentam comandos reexecutáveis e referência da baseline; nenhum conteúdo do catálogo é dado como corrigido neste ticket.

## Decisões de implementação

- 2026-12-13: o verificador da Orquestra na régua (`lib-regua-jogos.mjs`) aceitava só `SOCR`; o motor (`motores-jogos.ts`) aceita `SOCRTE` desde a HOM-08E-05 (seis músicos no Médio+). Alinhado ao motor, com teste; sem isso a régua por nível dava 261 falsos achados de solução. Correção de verificador defasado, não mudança de regra: a raiz continua aprovada sem alteração do catálogo.

## Evidências

- `npm run test:regua-niveis -w @pef/api` 18/18; `npm run test:regua -w @pef/api` 72/72.
- `npm run regua:niveis -w @pef/api -- --estrito` exit 0: 14 ativos × 4 × 15 = 840 configurações, 1680 variantes; 1797 achados pendentes; portão incremental PASS; diagnóstico NÃO APROVADO (sem PASS geral).
- Linha de base `apps/api/scripts/regua-niveis-baseline.json` (catálogo sha256:063e7e772d378219dd90c639ea98adbfa78d7103f09a7854d9d1525d362fae91); migrados `regua-niveis-migrados.json` vazio.
- Pendências para a calibração: o hash cobre a configuração bruta (mudança só em `regras-niveis` é pega por ids/piora, não por `catalogoMudou`); piora só em métrica secundária não é detectada (atalho declarado).

**mensagemCommit:**

```
feat(jogos): régua de progressão por nível e linha de base do catálogo

Mede os quatro níveis × 15 fases × variantes dos jogos ativos (PIL-P03-01): acusa a
saturação do deslocamento na fase 15, versiona a linha de base e fiscaliza só migrados e
novos, sem dar conteúdo por corrigido.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
```

## Execução no Claude Code

Após as dependências internas, com PILOTO-01 ativo, seguir `/implementar` para este ticket, usando TDD conforme costura, revisão de código, verificador, QG-1 e evidências/fingerprints reais da esteira. QG-2 por ticket somente se acionar `qg2NoTicket`; do contrário QG-2 como entrega no fechamento 19. Não modificar arquitetura ou requisitos fora do recorte; preservar dados fictícios no ensaio e histórico real, sem operação destrutiva. Entregar mensagem de commit e roteiro de homologação aplicável, com publicação controlada em develop após portões; sem deploy automático.

## Atualização de 18/12/2026 (histórico preservado)

A regra de fechamento parcial de progressão foi supersedida por PIL-P03-09..11 e 14a: exigir challenge real e PASS de todos os ativos no 19, sem reabrir 01. A baseline acima continua ponto de partida histórico e não representa os títulos/variantes do HEAD.
