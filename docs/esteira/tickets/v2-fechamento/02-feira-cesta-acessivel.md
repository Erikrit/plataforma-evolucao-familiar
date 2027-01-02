# 02: Cesta da Feira do Quintal acessível

**O que entregar:** na Feira do Quintal, o leitor de tela anuncia a cesta e seus itens corretamente, e os textos da cesta são legíveis. O jogo continua igual.

**Bloqueado por:** nenhum

**Status:** COMPLETED

**QG-2:** PENDENTE_ENTREGA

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

- [x] Com itens, cada um fica num item de lista; vazia, a cesta não é anunciada como lista sem itens
- [x] "Cesta" e "Cesta vazia" têm pelo menos 4,5:1 contra as duas cores do fundo, contando a opacidade
- [x] Acrescentar e retirar itens por toque e teclado continuam iguais, e o foco segue para o próximo item, o anterior ou a banca
- [x] Os botões da cesta mantêm pelo menos 44 × 44 px
- [x] O teste novo falha no código anterior e passa no corrigido

## Decisões de implementação

- [elementos da lista] Com itens, a cesta é `ul` com um `li` por botão; `role="list"` fica explícito porque o VoiceOver ignora lista sem marcador.
- [como anunciar a cesta vazia] Vazia, a cesta é um parágrafo "Cesta vazia", sem lista.
- [tom do fundo ou do texto dentro da paleta do jogo] Fundo listrado escurecido para `#7d4a22`/`#87562b`; título com o creme `#fff7d7` já usado na cesta; "Cesta vazia" sem opacidade.

## Evidências

- Antes: 3 testes novos falharam (cesta vazia como lista; foco perdido ao retirar o último item; "Cesta" a 3,34:1). O de 44 px já passava e fica como guarda.
- Depois: QG-1 PASS (lint, typecheck, testes afetados, check-e4, check-e5), fingerprint `sha256:a6eef34f1b9d3bce0351034bc50d0ee78ce00f84fab850e7393da7f0282b2126`.
- Contraste calculado: cerca de 6,8:1 e 5,8:1 nas duas cores do fundo.
- Revisão em dois eixos sem correção pedida; verificador PASS.
- Não verificado: axe, aparência e foco no navegador. O teste usa uma árvore mínima, sem DOM, e não prova a ordem real entre o React e o foco.

**mensagemCommit:**

```
fix(web): cesta da Feira do Quintal anunciada como lista e legível

A cesta se declarava lista sem ter itens de lista, e os textos ficavam abaixo de 4,5:1 sobre o fundo. Agora cada item é anunciado na lista, a cesta vazia é só texto, o fundo escureceu e o foco volta à banca ao retirar o último item.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
```

## Conferência depois do `trazer`

Fora da sessão, no navegador: axe na fase 1 da Feira em 320, 390 e 1280 px, com a cesta vazia e com itens, e o foco ao retirar. Quem conduz a revisão roda isso antes da junção. A sessão não tem esse meio e não deve declará-lo feito.
