# 02 — Progressão de Histórias em cenas e Ligue os Pontos

**O que entregar:** Recalibrar narrativas e traçados, com desafio real nos quatro níveis e quinze fases sem descaracterizar as mecânicas aprovadas.

**Bloqueado por:** 01

**Status:** COMPLETED técnico — encerramento registrado em 15/12/2026, commit c09d1c6; base a486514a6b2394d2d5e3a0db3b8dadb931a6d42a; QG-1 PASS sha256:e6aa6e5e8deaad4cebf364e80d60220da327fe5261cfa21713a91a7e6c51e509; verificador PASS. Aceite humano no aparelho PENDING_HUMAN transferido ao ticket 19, conforme estado da demanda; não implica homologação.

**QG-2:** PENDENTE_ENTREGA

**Costura:** `catalogo-jogos-historias-e5.mjs`, `catalogo-jogos-tracado-e5.mjs`, métricas dos motores ordenacao/tracado; régua progressiva e partidas reais.

**Risco:** medio

**Fonte funcional:** [M03 §18](../../../modulos/03-desenvolvimento-laurinha/ESPECIFICACAO.md#18-piloto-do-conselho--progressão-ajuda-e-controles-p03). Os critérios abaixo especificam evidências de execução da fonte aprovada; não reabrem as decisões anteriores.

## Escopo técnico e limites

Revisar os 60 casos por título e suas variantes com as métricas do §18; conservar Mecânica/IDs, histórico, liberação e padrões de HUD, arte, som e dica. Histórias: encadeamento causal defensável, cenas/intrusos realmente mais relevantes ou mais discrimináveis, adequação de leitura. Pontos: complexidade espacial, sequência, densidade e hitbox; não se limitar a aumentar números ou reduzir espaçamento; preservar tema aprovado. Alterar catálogos/métricas e lógica de carregamento somente se for necessário para expressar o desafio; migrar dois títulos na lista fiscalizada após aprovação completa pela régua. Não reduzir critérios para obter PASS.

## Critérios

- [x] PIL-P03-01/02 — Todas as variantes de Histórias passam solução/variedade e progressão fase × nível; nenhum encadeamento ambíguo é exigido; documentação de métricas e amostra de fronteiras 1/8/15 em todos níveis.
- [x] PIL-P03-01/03 — Todas as variantes de Pontos passam solução/variedade e progressão fase × nível; complexidade espacial/numérica mensurável, figuras legíveis e toque/teclado funcionais em 320 px, retrato/paisagem.
- [ ] PIL-P03-01 — Testes não regressão nos títulos que compartilham motor; histórico e liberação permanecem; execução no aparelho registrada nas amostras/fronteiras, tempo conferido conforme DIF/EST, fiscalização estrita dos dois títulos ativada.

## Evidências (14/12/2026)

- QG-1 PASS 9/9 (lint, typecheck, testes-afetados, authz, check-e4, check-e5, regua-jogos, regua-niveis, smoke-lan-sug): `docs/esteira/evidencias/PILOTO-01/qg1-2026-12-14T10-20-57-967Z.json`, sha256:e6aa6e5e8deaad4cebf364e80d60220da327fe5261cfa21713a91a7e6c51e509. Gatilho qg2NoTicket: nenhum arquivo.
- `npm run regua:niveis -w @pef/api -- --jogo historias-cenas` e `--jogo ligue-pontos`: PASS [estrito], 60 configurações por jogo; portão incremental 0 novos. Métricas por fase/nível (inclui fronteiras 1/8/15) saem desse relatório. Títulos em `regua-niveis-migrados.json`.
- Fácil igual à base nos dois jogos (configuração, IDs); exceção: texto do `objetivo` das Histórias deixou de dizer quantas cenas, porque é compartilhado pelos 4 níveis.
- Revisão: Padrões 0 violações; Especificação sem ausência automática. Verificador PASS.
- PENDING_HUMAN (critério 3 e partes dos critérios 1–2): aparelho nas fases 1/8/15 de cada nível; tempo conforme DIF/EST; toque/teclado em 320 px retrato/paisagem; revisão editorial das histórias e intrusas plausíveis (ex.: `catalogo-jogos-historias-niveis.mjs:80` e `:176`); tema das figuras novas de Pontos; ratificar o texto do objetivo do Fácil. Ciência: no Expert de Pontos as curvas recuam entre algumas fases enquanto os pontos sobem (permitido pelo §18).

**mensagemCommit:**

```
feat(jogos): progressão real em Histórias em cenas e Ligue os Pontos

Médio, Difícil e Expert ganham histórias e figuras próprias por fase no lugar do
deslocamento com teto (PIL-P03-02/03): intrusas plausíveis e curvas entram na régua,
o Fácil fica intacto e os dois títulos passam à fiscalização estrita.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
```

## Execução no Claude Code

Após as dependências internas, com PILOTO-01 ativo, seguir `/implementar` para este ticket, usando TDD conforme costura, revisão de código, verificador, QG-1 e evidências/fingerprints reais da esteira. QG-2 por ticket somente se acionar `qg2NoTicket`; do contrário QG-2 como entrega no fechamento 19. Não modificar arquitetura ou requisitos fora do recorte; preservar dados fictícios no ensaio e histórico real, sem operação destrutiva. Entregar mensagem de commit e roteiro de homologação aplicável, com publicação controlada em develop após portões; sem deploy automático.
