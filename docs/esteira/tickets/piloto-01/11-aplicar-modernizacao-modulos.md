# 11 — Aplicar modernização visual: Fundação, Início e Conta

**Status:** READY — 10 COMPLETED em 17/12/2026.

**Bloqueado por:** 10

**Condição de liberação:** 10 concluído.

**Referência:** [modernização visual](../pos-v2/modernizacao-visual.md), PIL-P02-01, PIL-P02-03 e PIL-P02-04.

**O que entregar:** aplicar a base homologada ao Início e telas de Fundação/Conta, com os componentes existentes. Preservar cores por pessoa/área, fluxos de acesso, cadastros, permissões e navegação. Em boas-vindas, preservar o conteúdo e as regras do P01; alinhar somente os elementos visuais compartilhados, após verificar a versão vigente para evitar conflito com o ticket proprietário. Não acrescentar dados ao Início.

**Costura:** aplicação por rota/módulo com dados fictícios; `verificar-tela`, smoke de autenticação/autorização e comparação com os estados representativos da V2. Conferir cada perfil aplicável.

**Risco:** médio.

## Critérios

- [ ] PIL-P02-01/03 — aparência correspondente ao protótipo aceito, sem alterar textos de regra, campo, controle de acesso, navegação ou funcionalidade aprovada em P01.
- [ ] PIL-P02-04 — capturas e comparação em 320/390/768/1280 px; contraste, alvos, foco, teclado, movimento reduzido e estados vazio/carregando/erro; sem overflow indevido.
- [ ] PIL-P02-03 — testes da Fundação e autorizações sem regressões, sem nova exposição de informações ou dados de crianças.
- [ ] PIL-P02-04 — recursos e resultados de desempenho registrados conforme a base; não aceitar regressão injustificada.
