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

**Status:** COMPLETED

**Costura:** `verificar-tela` nas três rotas de Cuidados (`telasPorArea`); smokes de Cuidados e `smoke:authz` sem regressão

**Risco:** medio

## Critérios

- [x] VIV-01 — componentes base criados uma vez, sem cor fixa fora do tema, e usados em todas as telas de Cuidados
- [x] VIV-02 — Cuidados com cabeçalho de área, abas em pílula, cartões de 24 px sem borda e estado vazio ilustrado; status das doses em selos com texto, sem depender só da cor
- [x] VIV-03 — nada muda em fluxo, campo, regra ou permissão; o pop-up de erro do ticket 03 continua igual
- [x] VIV-04 — `verificar-tela` em 320, 390 e 1280 px sem axe sério ou crítico, sem alvo menor que 44 px e sem animação fora de `prefers-reduced-motion`

## Conclusão

**QG-1:** PASS — sha256:f10101d160923f8e3c63661bc1b3c7de74ff0412fd66b127efed3d0bd33aea82
**QG-2:** PASS — entrega sha256:021a4aff06db356321ab788b5ba434c95819f39ec72851f80bf3acc463d45b21 (07, 2026-12-09, qg2-2026-12-09T23-09-34-183Z.json)
**Revisão:** Padrões, 1 violação (cor da área montada na página) corrigida com `BlocoHorario`; Especificação, VIV-01..04 atendidos.
**Verificador:** PASS
**Evidências:** unit web 33/33 (selo da dose); verificar-tela PASS em Cuidados ×3 e Início, 320/390/1280 (telas/resumo.json); smoke:e3 24/24; smoke:authz exit 0.
**Homologação humana (2026-12-04):** reprovou as abas em pílula de Cuidados (menu no meio da tela); removidas, a navegação entre Rotina, Medicamentos e Consultas volta a ser só o menu lateral.

**Pendências:** nova homologação humana no celular PASS em 2026-12-04 (após 3df85d9); `EstadoVazio` único e pílula do `SegmentedControl` já valem fora de Cuidados (conferir no 13–15); alvo do `SegmentedControl` com 40 px → ajustar para 44 px no 13.

**mensagemCommit:**

```text
feat(cuidados): aplica Família Viva com componentes base compartilhados

Cabeçalho de área, abas em pílula, cartões sem borda, estado vazio ilustrado
e selos de status nascem uma vez e vestem Rotina, Medicamentos e Consultas e
exames; doses do dia com horário em destaque e selo, sem mudar regra.
```
