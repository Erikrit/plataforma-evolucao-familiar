# 02: Cesta da Feira do Quintal acessível

**O que entregar:** na Feira do Quintal, o leitor de tela anuncia a cesta e seus itens corretamente, e os textos da cesta são legíveis. O jogo continua igual.

**Bloqueado por:** nenhum

**Status:** READY

**Risco:** baixo

**Muda:** `apps/web/src/componentes/desenvolvimento/jogos/feira/tabuleiro.tsx`, `apps/web/src/componentes/desenvolvimento/jogos/feira/tabuleiro.module.css` e `apps/web/scripts/base-visual.test.mjs` (só acrescentar teste).

**Costura:** teste em `base-visual.test.mjs`, que já roda em `npm run test:afetados`. Arquivo de teste novo exigiria mudar `package.json`, que é controle da esteira.

**Contexto:** ler primeiro `.esteira-local/contexto/02-feira-cesta-acessivel.md`. Abrir outro arquivo só se faltar algo nele, além do código acima.

**Causa conhecida (01/01/2027):**
- A cesta (`tabuleiro.tsx`, linha 212) tem `role="list"`, mas os filhos são `<span>` ou `<button>`, nunca itens de lista. O axe acusa falha crítica `aria-required-children` em 320, 390 e 1280 px.
- O título "Cesta" herda a cor global `#1d2550` sobre o fundo listrado `#a66b37`/`#ad7944`: 3,34:1 e 3,91:1. O texto `#fff7d7` no mesmo fundo dá 4,09:1 e 3,49:1, e "Cesta vazia" ainda tem opacidade 0,85. O piso é 4,5:1. O axe não acusa isso, porque o fundo é gradiente.

**Cuidado:** ao retirar um item, o foco vai para `cestaRef.current.children[indice]` (linhas 83 a 86). Se o botão ganhar um elemento em volta, esse trecho precisa focar o botão, não o elemento novo.

**Faixa delegada:**
- Desenvolvimento decide: elementos da lista; como anunciar a cesta vazia; tom do fundo ou do texto dentro da paleta do jogo; nomes internos
- Especialistas: dúvida de leitor de tela → acessibilidade-inclusao; dúvida de aparência → ux-ui
- Presidente: mudança de regra, pedido, tempo ou dificuldade; troca da identidade visual do jogo

## Requisitos

- E5-ACE-10 — docs/modulos/03-desenvolvimento-laurinha/ESPECIFICACAO.md, linhas 279–279

## Critérios

- [ ] Com itens, cada um fica num item de lista; vazia, a cesta não é anunciada como lista sem itens
- [ ] "Cesta" e "Cesta vazia" têm pelo menos 4,5:1 contra as duas cores do fundo, contando a opacidade
- [ ] Acrescentar e retirar itens por toque e teclado continuam iguais, e o foco segue para o próximo item, o anterior ou a banca
- [ ] Os botões da cesta mantêm pelo menos 44 × 44 px
- [ ] O teste novo falha no código anterior e passa no corrigido

## Conferência depois do `trazer`

Fora da sessão, no navegador: axe na fase 1 da Feira em 320, 390 e 1280 px, com a cesta vazia e com itens, e o foco ao retirar. Quem conduz a revisão roda isso antes da junção. A sessão não tem esse meio e não deve declará-lo feito.
