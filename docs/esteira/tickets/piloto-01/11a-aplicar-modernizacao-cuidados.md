# 11a — Aplicar modernização visual: Cuidados

**Status:** PENDING.

**Bloqueado por:** 11

**Condição de liberação:** 11 concluído (usa a base visual do 10).

**Referência:** [modernização visual](../pos-v2/modernizacao-visual.md), PIL-P02-01, PIL-P02-03 e PIL-P02-04.

**O que entregar:** aplicar a base aceita nas telas de Rotina, Medicamentos e Consultas e exames. Priorizar legibilidade, horários, status inequívocos e ações importantes; não infantilizar a experiência. Manter fluxo, dados, permissões, relato de dose, avisos de segurança, menu lateral, erro em pop-up e navegação atualmente aprovados. Não reintroduzir abas no conteúdo.

**Costura:** aplicação por módulo com componentes compartilhados; `verificar-tela` nas rotas de Cuidados, smokes relevantes e smoke de autorização. Comparação com protótipo e V2 reprovada (baseline identificada).

**Risco:** médio.

## Critérios

- [ ] PIL-P02-01/03 — correspondência ao visual aprovado; horários, rótulos e estados identificáveis sem depender de cor; ações e campos inalterados.
- [ ] PIL-P02-03 — ordem das ações, relato de dose, navegação lateral, erro e permissão sem regressões; sem exposições novas de dados sensíveis.
- [ ] PIL-P02-04 — capturas 320/390/768/1280 px, contraste, alvos, foco, teclado, movimento reduzido e ampliação de texto; estados de carregamento, erro e vazio utilizáveis.
- [ ] PIL-P02-04 — recursos e impacto de desempenho verificados; sem regressão injustificada.
