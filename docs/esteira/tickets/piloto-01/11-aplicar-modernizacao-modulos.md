# 11 — Aplicar modernização visual: Fundação, Início e Conta

**Status:** COMPLETED — 17/12/2026, base 554f679153721379722fae493c9e3a91ae7087ac; QG-1 PASS (sha256:3a3575fa…); verificador PASS.

**QG-2:** PENDENTE_ENTREGA

**Bloqueado por:** 10

**Condição de liberação:** 10 concluído.

**Referência:** [modernização visual](../pos-v2/modernizacao-visual.md), PIL-P02-01, PIL-P02-03 e PIL-P02-04.

**O que entregar:** aplicar a base homologada ao Início e telas de Fundação/Conta, com os componentes existentes. Preservar cores por pessoa/área, fluxos de acesso, cadastros, permissões e navegação. Em boas-vindas, preservar o conteúdo e as regras do P01; alinhar somente os elementos visuais compartilhados, após verificar a versão vigente para evitar conflito com o ticket proprietário. Não acrescentar dados ao Início.

**Costura:** aplicação por rota/módulo com dados fictícios; `verificar-tela`, smoke de autenticação/autorização e comparação com os estados representativos da V2. Conferir cada perfil aplicável.

**Risco:** médio.

## Critérios

- [x] PIL-P02-01/03 — aparência correspondente ao protótipo aceito, sem alterar textos de regra, campo, controle de acesso, navegação ou funcionalidade aprovada em P01.
- [x] PIL-P02-04 — capturas e comparação em 320/390/768/1280 px; contraste, alvos, foco, teclado, movimento reduzido e estados vazio/carregando/erro; sem overflow indevido.
- [x] PIL-P02-03 — testes da Fundação e autorizações sem regressões, sem nova exposição de informações ou dados de crianças.
- [x] PIL-P02-04 — recursos e resultados de desempenho registrados conforme a base; não aceitar regressão injustificada.

## Evidências

- Início pelo protótipo 09 v1 (`painel-fundacao.tsx`): saudação como título com a data; um botão de 56 px por área autorizada no cartão da pessoa (`lib/inicio.ts` → `acoesCartaoInicio`, mesmos destinos da V2); "Para acompanhar" com ícone da área, ponto na cor da pessoa e quando (`quandoDestaque`, dados que a API já envia); Gerenciar família tracejada; ilustração só no vazio; duas colunas acima de 700 px de conteúdo. Em falha de carregamento, o aviso aparece no topo e o falso "nenhuma pessoa" some.
- Base compartilhada: `MensagemFeedback` com tons de erro do tema e botão de fechar de 44 px (axe acusava contraste do título e alvo de 28 px); cartão-link com foco de 3 px e sombra no ponteiro; `teal` 2,5:1 → `cuidados.7` em Criar família e Gerenciar família.
- Defeito anterior corrigido: `main { max-width: 40rem }` também limitava o `<main>` do AppShell, que inclui os 280 px do menu; a 1280 px toda tela autenticada tinha ~330 px úteis. Agora o limite vale só para o `<main>` de cada página. Biblioteca e Cuidados conferidos a 1280 px, sem esticar.
- `scripts/inicio.test.mjs` 7/7; `npm test -w @pef/web` 187/187. QG-1 PASS (lint, typecheck, testes afetados, isolamento, e2). `check-m01-simp-cad` e `check-e1-ent` ok. `check-e1-01` `home-sem-login-global` falha também na base (pré-existente).
- verificar-tela 320/390/1280 em Início, Gerenciar família e página da pessoa: axe 0, alvos 0, console 0. Rotas públicas: axe 0, alvos 0, só o 401 de console pré-existente. Verificação extra local 320/768/1280 dos estados pessoas, próprios dados, vazio, contexto único e erro: axe 0, alvos 0, movimento reduzido sem animação; teclado a 390 px na ordem visual, sem rolagem horizontal.
- Desempenho (build de produção, base × atual): `/f/[slug]` 5,92 kB / 149 kB → 8,2 kB / 151 kB (layout novo, botões por área e ilustração); `/f/criar` e Gerenciar família iguais; compartilhado 104 kB igual; sem dependência nova.
- Revisão: Padrões 0 violações (ícone de área reaproveita `Bolha`); Especificação sem erro. Verificador PASS.
- Para o humano (julgamentos, sem bloquear): (1) saudação "Olá, <nome>" em vez de "Boa tarde" do protótipo, para não criar regra por horário; (2) erro sem o botão "Tentar de novo" do protótipo (seria função nova); (3) "Quem acompanha você" na coluna lateral; (4) rótulos "Cuidados/Desenvolvimento" no modo Escolha e "Rotina de hoje/Biblioteca" no modo Pessoas.
- Não verificado (11c/19): leitor de tela, texto a 200%, aparelho, tempos de carregamento e CLS; Desenvolvimento a 1280 px por inteiro no 11b/11c.
- Pré-existentes confirmados (já propostos ao 11a): `aria-prohibited-attr` na Rotina; "Ver licença" em texto corrido (aviso).

## mensagemCommit

```
feat(fundacao): Início do protótipo aceito com um botão por área

Saudação com data, áreas autorizadas como botões, Para acompanhar com pessoa
e quando, Gerenciar família secundária; telas autenticadas deixam de ficar
com ~330 px úteis no computador. Mesmos dados, permissões e destinos.
