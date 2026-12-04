# 12: Família Viva em todas as telas — componentes base e Cuidados

**O que entregar:**

1. **Componentes compartilhados** do vocabulário visual (spec, seção "Família Viva em todas as telas"):
   - `CabecalhoArea`: ícone da área num quadrado colorido, título em Baloo 2 e subtítulo opcional;
   - abas em pílula, como no protótipo de Cuidados;
   - `CartaoSecao`: 24 px, sombra do tema, sem borda;
   - `EstadoVazio`: ícone grande, uma frase e a ação principal;
   - linha de item com ícone da área e status em selo.
2. **Cuidados** com esses componentes: Hoje (Rotina), Remédios e Consultas e exames. As doses do dia aparecem como cartões com horário em destaque e selos de status ("Tomou conforme relato", "Informou que não tomou", "Sem confirmação"), na cor menta da área.

Fluxos, campos, textos de regra e permissões não mudam.

**Bloqueado por:** nenhum

**Status:** READY

**Costura:** `verificar-tela` nas três rotas de Cuidados (`telasPorArea`); smokes de Cuidados e `smoke:authz` sem regressão

**Risco:** medio

## Critérios

- [ ] VIV-01 — componentes base criados uma vez, sem cor fixa fora do tema, e usados em todas as telas de Cuidados
- [ ] VIV-02 — Cuidados com cabeçalho de área, abas em pílula, cartões de 24 px sem borda e estado vazio ilustrado; status das doses em selos com texto, sem depender só da cor
- [ ] VIV-03 — nada muda em fluxo, campo, regra ou permissão; o pop-up de erro do ticket 03 continua igual
- [ ] VIV-04 — `verificar-tela` em 320, 390 e 1280 px sem axe sério ou crítico, sem alvo menor que 44 px e sem animação fora de `prefers-reduced-motion`
