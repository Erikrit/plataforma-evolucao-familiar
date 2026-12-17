# 10 — Consolidar base visual compartilhada

**Status:** READY — 09 COMPLETED com aceite do Presidente em 17/12/2026 (v1, MOD-01 a MOD-06, ressalva MOD-02).

**Bloqueado por:** 09

**Condição de liberação:** 09 concluído com aceite humano visual explícito da versão do protótipo. Manter 09 PENDING_HUMAN enquanto o aceite faltar.

**Referência:** [modernização visual](../pos-v2/modernizacao-visual.md), PIL-P02-02 e PIL-P02-04; PIL-P02-01 delimita a solução visual aprovada.

**O que entregar:** ajustar tokens e componentes compartilhados do tema Mantine e da identidade Família Viva conforme protótipo aprovado, sem aplicar uma nova biblioteca concorrente. Priorizar `apps/web/src/tema/mantine.ts`, `apps/web/src/componentes/familia-viva.tsx`, `navegacao-app.tsx` e os demais componentes existentes tocados pela proposta. Preservar contratos de componentes e comportamento das telas em convivência com a base atual. Antes de editar componentes de boas-vindas ou jogos, coordenar com seus tickets proprietários; esta frente não altera seu conteúdo nem suas regras.

**Costura:** tema único e componentes reutilizáveis; exemplos isolados e testes de componente; captura de referência antes/depois, comparação de recursos iniciais e comportamento com movimento reduzido. Avaliar POC isolada somente se necessária, com licença, compatibilidade SSR/hidratação, ganho mensurável e aprovação prévia para eventual mudança material de dependência.

**Risco:** médio.

## Critérios

- [ ] PIL-P02-02 — tokens, variantes, espaçamento, ícones, estados, controles e superfícies compartilhados; sem duplicação de fonte de verdade e sem estilo paralelo.
- [ ] PIL-P02-02 — nenhuma atualização major por padrão; versão da stack conferida, eventual POC justificada, comparada com alternativa nativa e submetida à decisão antes da inclusão.
- [ ] PIL-P02-04 — controles em conformidade com Guia, acessibilidade e foco; responsividade 320/390/768/1280 px e sem perda de conteúdo com ampliação de texto.
- [ ] PIL-P02-04 — critérios de bundle, carregamento, estabilidade visual e licença rastreáveis à referência da V2; sem regressão injustificada.
- [ ] Testes dos componentes e regressão das telas representativas sem alteração de regra, campo, autorização ou fluxo.
