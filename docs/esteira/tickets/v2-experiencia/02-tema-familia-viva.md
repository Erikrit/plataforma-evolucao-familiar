# 02: Tema Família Viva

**O que entregar:** A identidade aprovada no Guia de Experiência §2 aplicada no tema central:
- tokens de cor;
- Baloo 2 e Atkinson Hyperlegible via `next/font`;
- cartões com cantos de 24 px e botões com base;
- cor por pessoa.

Telas de referência: **Início da família**, com cartões de pessoa com faixa colorida, avatar com inicial e resumo por área, e **navegação inferior** escura com o item atual em destaque. O topo das telas por pessoa usa a cor da pessoa. As demais telas herdam o tema, com ajustes só onde o contraste exigir.

**Bloqueado por:** nenhum

**Status:** COMPLETED

**QG-2:** PASS — entrega sha256:021a4aff06db356321ab788b5ba434c95819f39ec72851f80bf3acc463d45b21 (07, 2026-12-09, qg2-2026-12-09T23-09-34-183Z.json)

**Costura:** teste unitário da cor por pessoa; `verificar-tela` em Início, telas por pessoa, Cuidados e Desenvolvimento

**Risco:** medio (toca todas as telas)

## Critérios

- [x] V2-VIS-01 — tokens do guia no tema Mantine e no `globals.css`; nenhuma cor fixa nova fora do tema
- [x] V2-VIS-02 — fontes servidas pela aplicação, sem requisição a terceiros em tempo de uso
- [x] V2-VIS-03 — cor por pessoa determinística, das seis da paleta, com teste; aparece no cartão do Início, no avatar e no topo das telas da pessoa
- [x] V2-VIS-04 — Início e navegação conforme o protótipo aprovado, sem perder informação nem permissão (menu continua consequência da autorização)
- [x] V2-VIS-05 (com herdados aceitos) — `verificar-tela` sem erro de axe sério ou crítico, sem alvo menor que 44×44 px e sem animação fora de `prefers-reduced-motion` nas telas tocadas
- [x] Smokes de autorização sem regressão

## Conclusão

- Fingerprint: `sha256:35e31c970a61f40553537ee855b6f5dabdd3e6a7bcf9bbb49544b22a98372e1f`
- Teste `npm run test -w @pef/web`: 12/12 (5 novos de cor por pessoa: paleta, determinismo, só as seis, uso das seis, contraste ≥ 4,5:1).
- QG-1: lint, typecheck, authz, check-e1..e5 PASS. QG-2: build e 13 smokes PASS. Fontes servidas pelo build (`.next/static/media`), sem `fonts.googleapis`.
- `verificar-tela`: Início, Cuidados, Desenvolvimento, Biblioteca, pessoa, Histórico e Gestão sem axe, console ou animação; o `color-contrast` do texto `dimmed` sumiu (cobre o proposto 05 da M1-CORRECOES-2911); menu lateral e campos com 44 px.
- Herdados aceitos pelo responsável em 2026-12-04: axe `list` em Medicamentos e alvos de 20 px em Gestão da família (ticket 08); `smoke-lan-ope` falha no portão por interferência do `smoke-lan-sug` e passa isolado (ticket 10).
- Desvios do protótipo aceitos pelo responsável em 2026-12-04: item "Menu" no lugar de "Configurações"; áreas do cartão com ícone e rótulo, sem a frase de resumo (ticket 09); textos do topo do Início mantidos; no celular, a navegação inferior substitui o botão de menu do cabeçalho. Revertido pelo responsável em 2026-12-04 (homologação reprovada): sem navegação inferior; no celular volta o botão de menu do cabeçalho com o menu lateral à esquerda.
- Revisão: Padrões 0 violações (julgamentos corrigidos: sombras derivadas dos tokens, destino do cartão unificado, rótulo da área pelo segmento da rota). Verificador: NEEDS_DECISION resolvido pelas decisões acima.

**mensagemCommit:**

```
feat(experiencia): aplica a identidade Família Viva no tema central

Tokens, Baloo 2 e Atkinson servidas pela aplicação, cartões de 24 px, botões
com base e cor por pessoa no Início, no avatar e no topo, com navegação
inferior no celular e o menu ainda montado pela autorização.
```
