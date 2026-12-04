# 02: Tema Família Viva

**O que entregar:** A identidade aprovada no Guia de Experiência §2 aplicada no tema central:
- tokens de cor;
- Baloo 2 e Atkinson Hyperlegible via `next/font`;
- cartões com cantos de 24 px e botões com base;
- cor por pessoa.

Telas de referência: **Início da família**, com cartões de pessoa com faixa colorida, avatar com inicial e resumo por área, e **navegação inferior** escura com o item atual em destaque. O topo das telas por pessoa usa a cor da pessoa. As demais telas herdam o tema, com ajustes só onde o contraste exigir.

**Bloqueado por:** nenhum

**Status:** READY

**Costura:** teste unitário da cor por pessoa; `verificar-tela` em Início, telas por pessoa, Cuidados e Desenvolvimento

**Risco:** medio (toca todas as telas)

## Critérios

- [ ] V2-VIS-01 — tokens do guia no tema Mantine e no `globals.css`; nenhuma cor fixa nova fora do tema
- [ ] V2-VIS-02 — fontes servidas pela aplicação, sem requisição a terceiros em tempo de uso
- [ ] V2-VIS-03 — cor por pessoa determinística, das seis da paleta, com teste; aparece no cartão do Início, no avatar e no topo das telas da pessoa
- [ ] V2-VIS-04 — Início e navegação conforme o protótipo aprovado, sem perder informação nem permissão (menu continua consequência da autorização)
- [ ] V2-VIS-05 — `verificar-tela` sem erro de axe sério ou crítico, sem alvo menor que 44×44 px e sem animação fora de `prefers-reduced-motion` nas telas tocadas
- [ ] Smokes de autorização sem regressão
