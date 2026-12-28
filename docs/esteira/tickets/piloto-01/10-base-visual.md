# 10 — Consolidar base visual compartilhada

**Status:** COMPLETED — 17/12/2026, base a646e2e2a4e846eb63a92dc74278c1bbaec27576; QG-1 PASS (sha256:df44fb8c…, refeito após regenerar a FILA); verificador PASS.

**QG-2:** PENDENTE_ENTREGA

**Bloqueado por:** 09

**Condição de liberação:** 09 concluído com aceite humano visual explícito da versão do protótipo. Manter 09 PENDING_HUMAN enquanto o aceite faltar.

**Referência:** [modernização visual](../pos-v2/modernizacao-visual.md), PIL-P02-02 e PIL-P02-04; PIL-P02-01 delimita a solução visual aprovada.

**O que entregar:** ajustar tokens e componentes compartilhados do tema Mantine e da identidade Família Viva conforme protótipo aprovado, sem aplicar uma nova biblioteca concorrente. Priorizar `apps/web/src/tema/mantine.ts`, `apps/web/src/componentes/familia-viva.tsx`, `navegacao-app.tsx` e os demais componentes existentes tocados pela proposta. Preservar contratos de componentes e comportamento das telas em convivência com a base atual. Antes de editar componentes de boas-vindas ou jogos, coordenar com seus tickets proprietários; esta frente não altera seu conteúdo nem suas regras.

**Costura:** tema único e componentes reutilizáveis; exemplos isolados e testes de componente; captura de referência antes/depois, comparação de recursos iniciais e comportamento com movimento reduzido. Avaliar POC isolada somente se necessária, com licença, compatibilidade SSR/hidratação, ganho mensurável e aprovação prévia para eventual mudança material de dependência.

**Risco:** médio.

## Critérios

- [x] PIL-P02-02 — tokens, variantes, espaçamento, ícones, estados, controles e superfícies compartilhados; sem duplicação de fonte de verdade e sem estilo paralelo.
- [x] PIL-P02-02 — nenhuma atualização major por padrão; versão da stack conferida, eventual POC justificada, comparada com alternativa nativa e submetida à decisão antes da inclusão.
- [x] PIL-P02-04 — controles em conformidade com Guia, acessibilidade e foco; responsividade 320/390/768/1280 px e sem perda de conteúdo com ampliação de texto.
- [x] PIL-P02-04 — critérios de bundle, carregamento, estabilidade visual e licença rastreáveis à referência da V2; sem regressão injustificada.
- [x] Testes dos componentes e regressão das telas representativas sem alteração de regra, campo, autorização ou fluxo.

## Evidências

- Fonte única: `apps/web/src/tema/tokens.ts` (cores do PARECER, tons de selo, paleta `cuidados`, TIPOGRAFIA, ALVOS, `varsLeituraCuidados`); `mantine.ts` reexporta `coresPef` e expõe `--pef-sombra-alta` e `--pef-alvo-*` ao CSS global.
- Stack conferida: Next 15.5.29, React 19.3.1, Mantine 8.3.18; nenhuma dependência nova, sem POC. First Load JS compartilhado 104 kB.
- `scripts/base-visual.test.mjs` 6/6: contraste ≥ 4,5:1 em todos os selos e pares do protótipo, tom 6 de `cuidados` = #0B6B53, corpo 17/18 px, alvos ≥ 44 px.
- verificar-tela (build novo) 320/390/1280 em 8 rotas e verificação extra 320/768/1280 em 12 rotas (Início, Rotina, Medicamentos, Consultas, Biblioteca, Jogos, Recompensas, Resumo, Gestão, Como funciona, /f, /f/criar): 0 alvos < 44, 0 console nas autenticadas. Pré-existentes: 401 no console das rotas públicas (igual à evidência V2 de 05/12) e axe `aria-prohibited-attr` na Rotina (`icones-experiencia.tsx:34`).
- Achado corrigido: SegmentedControl cortava "Personalizado" em 320 px; rótulo em 15 px com quebra de linha.
- Revisão 2 eixos: Padrões 0 violações (4 julgamentos corrigidos); Especificação sem erro. Verificador PASS.
- Não verificado (11c): leitor de tela, texto 200%, aparelho, comparação de bundle com a V2; revisão humana das telas fora do protótipo, que recebem a escala global.
- Propostos ao 11a: `aria-label` em ThemeIcon sem role; teal 2,55:1 → `color="cuidados"`.

## mensagemCommit

```
feat(experiencia): base visual Família Viva do protótipo aceito

Tokens em fonte única (tema/tokens.ts): corpo de 17 px (18 px em Cuidados pelo 11a),
seções a 28 px, botão de 52 px, selos com contraste ≥ 4,5:1, cor Mantine de Cuidados
no lugar do teal e menu com 52/48 px, em gaveta até ~1000 px. Sem dependência nova.
```
