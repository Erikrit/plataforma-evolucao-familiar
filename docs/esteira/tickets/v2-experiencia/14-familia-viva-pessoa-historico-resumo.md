# 14: Família Viva em todas as telas — página da pessoa, Histórico e Resumo

**O que entregar:**
- **Página da pessoa:** cartões grandes por área autorizada (Cuidados em menta, Desenvolvimento em sol, Histórico, Resumo), com ícone e rótulo.
- **Histórico:** linha do tempo com marcadores na cor e com o ícone da área de cada registro, filtros em pílula e período em destaque.
- **Resumo:** blocos por área com os componentes do ticket 12; a prévia e o PDF continuam como estão.

Nada muda em conteúdo, período, autorização ou exportação.

**Bloqueado por:** 12

**Status:** COMPLETED

**Costura:** `verificar-tela` em pessoa, Histórico e Resumo; `smoke:e4`/`check:e4` de evolução e `smoke:authz` sem regressão

**Risco:** medio

## Critérios

- [x] VIV-08 — página da pessoa com cartões de área coloridos, mostrando só as áreas autorizadas
- [x] VIV-09 — Histórico com marcadores por área (cor, ícone e rótulo) e filtros em pílula
- [x] VIV-10 — Resumo com blocos por área; PDF e prévia inalterados
- [x] VIV-04 nas rotas tocadas

## Conclusão

**QG-1:** PASS — sha256:4759d90279f5a7bd116dd8ccde44c37dc457c7245c160004aeb5487c29c45849
**QG-2:** PASS — entrega sha256:021a4aff06db356321ab788b5ba434c95819f39ec72851f80bf3acc463d45b21 (07, 2026-12-09, qg2-2026-12-09T23-09-34-183Z.json)
**Revisão:** Padrões, 0 violações (julgamentos aplicados: `areas` calculado uma vez, `LinkOrigem` no Resumo, indentação); Especificação, VIV-04/08/09/10 atendidos, 0 faltas (cartão "Estrelas no período" voltou à posição original).
**Verificador:** PASS
**Evidências:** unit web 38/38 (areas-pessoa 5/5, vermelho → verde); verificar-tela PASS em pessoa, Histórico e Resumo (320/390/1280; 0 console, 0 axe grave, 0 alvo pequeno; telas/resumo.json), Cuidados e Biblioteca também PASS após o ajuste do `CabecalhoArea`; smoke:e4 24/24; smoke:authz exit 0.

**Pendente humano:** marcador e traço da linha do tempo do Histórico com eventos reais (o seed não tem eventos no período; não aparece nas capturas).

**Decisões levadas ao responsável:**
- `CabecalhoArea` sem lateral deixava um vão vertical de 14rem (flex numa coluna); corrigido no componente, o que também melhora Cuidados (Rotina) e telas já homologadas.
- Título "Histórico · Nome" e "Resumo · Nome" repete o rótulo da área acima dele (padrão da Biblioteca); mantido.
- Filtro do Histórico segue "Brincadeiras" (conteúdo inalterado), enquanto o marcador diz "Desenvolvimento".
- Página da pessoa sem nenhuma área autorizada mostra estado vazio novo: "Nenhuma área disponível para você nesta pessoa".
- Herdado: rótulos das pílulas cortados em 320 px ("Personaliza…", "Brincadeira…") — candidato ao proposto 08.

**mensagemCommit:**

```text
feat(experiencia): aplica Família Viva na pessoa, no Histórico e no Resumo

Página da pessoa com cartões por área autorizada, Histórico em linha do tempo
com marcador da área e período em destaque, Resumo em blocos por área; prévia,
PDF, período e autorização sem mudança. Cabeçalho de área sem vão vertical.
```
