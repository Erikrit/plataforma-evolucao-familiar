# 05 (proposto): Contraste do texto secundário (`dimmed`)

**O que entregar:** textos secundários (`c="dimmed"`, descrições de campo e do menu lateral) com contraste de pelo menos 4,5:1 em todas as telas.

**Origem:** achado do `verificar-tela` no QG-2 do ticket 03 (2026-12-04). Em Gestão da família, axe `color-contrast` serious: `#868e96` sobre `#f6f8fc` = 3,1:1, com 4 nós em 320/390 px e 6 em 1280 px (subtítulo do cabeçalho, descrição da página, dica do formulário, descrição do checkbox e descrições do menu). Já existia antes do ticket 03; o responsável aceitou como fora do escopo.

**Bloqueado por:** nenhum. Pode entrar no ticket V2-EXPERIENCIA 02 (tema Família Viva).

**Status:** PENDING — proposto, aguarda priorização do responsável.

**Costura:** `verificar-tela` (axe) nas rotas de `telasPorArea`

**Risco:** baixo

## Critérios

- [ ] Nenhuma violação `color-contrast` serious nas rotas verificadas pelo `verificar-tela`.
