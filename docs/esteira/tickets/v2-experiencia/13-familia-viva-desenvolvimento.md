# 13: Família Viva em todas as telas — Desenvolvimento

**O que entregar:** As telas de Desenvolvimento com os componentes do ticket 12, na cor sol da área:
- painel da criança, com saldo de estrelas em destaque;
- Biblioteca de Atividades Reais, com cartões de atividade com ícone da categoria, estrelas e ações;
- cadastros de atividades personalizadas;
- Recompensas, com cartões de recompensa e saldo bem visível.

O catálogo e a partida dos jogos já seguem a V2 (ticket 04). Aqui só se confere a coerência com o resto. Fluxos, regras de estrelas e permissões não mudam.

**Bloqueado por:** 12

**Status:** COMPLETED

**Costura:** `verificar-tela` nas rotas de Desenvolvimento; `smoke:e4`, `smoke:e5` e `smoke:authz` sem regressão

**Risco:** medio

## Critérios

- [x] VIV-05 — painel, Biblioteca, cadastros e Recompensas com cabeçalho de área, cartões e estados vazios da V2
- [x] VIV-06 — saldo de estrelas com o mesmo componente em todas as telas da área; contagens com o plural do ticket 01
- [x] VIV-07 — regras de sugestão, limite, estrelas e recompensa idênticas (smokes PASS)
- [x] VIV-04 nas rotas da área

## Conclusão

**QG-1:** PASS — sha256:6320be6f8b793782ccc73f6a37859b4d984a2f0e15c889bf047fb0626b415291
**QG-2:** PASS — entrega sha256:021a4aff06db356321ab788b5ba434c95819f39ec72851f80bf3acc463d45b21 (07, 2026-12-09, qg2-2026-12-09T23-09-34-183Z.json)
**Revisão:** Padrões, 0 violações (julgamentos aplicados: quebra do nome na sugestão, `IconeEstrela` em `icones-experiencia`); Especificação, VIV-04..07 atendidos, 0 faltas objetivas.
**Verificador:** PASS
**Evidências:** verificar-tela PASS (telas/resumo.json; Biblioteca, Jogos, Cadastros e Recompensas em 320/390/1280, 0 console, 0 axe grave; só aviso no link em texto "Ver licença"); smoke:e4 24/24; smoke:e5 54/54; smoke:authz exit 0; unit web 33/33.

**Homologação humana (2026-12-04):** PASS — responsável aprovou a entrega como implementada.

**Decisões levadas ao responsável:**
- "Painel da criança" = Biblioteca (a rota `/desenvolvimento` só redireciona); o saldo fica no cabeçalho dela.
- Estrelas no cartão de atividade só em Executadas (`estrelasConcedidas` do servidor): a API não devolve estrelas por atividade ativa e calcular no cliente repetiria a regra.
- Custo da recompensa em Cadastros sem as setas (`hideControls`), que tinham 24 px; o valor continua digitado.
- Menu (Burger) e `SegmentedControl` com 44 px no tema: vale para todas as telas.

**mensagemCommit:**

```text
feat(desenvolvimento): aplica Família Viva nas telas da criança

Biblioteca, Jogos, Cadastros e Recompensas ganham cabeçalho de área na cor
sol, saldo de estrelas em destaque num componente único, ícone por categoria e
estados vazios ilustrados; menu e filtros com alvo de 44 px, sem mudar regra.
```
