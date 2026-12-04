# 13: Família Viva em todas as telas — Desenvolvimento

**O que entregar:** As telas de Desenvolvimento com os componentes do ticket 12, na cor sol da área:
- painel da criança, com saldo de estrelas em destaque;
- Biblioteca de Atividades Reais, com cartões de atividade com ícone da categoria, estrelas e ações;
- cadastros de atividades personalizadas;
- Recompensas, com cartões de recompensa e saldo bem visível.

O catálogo e a partida dos jogos já seguem a V2 (ticket 04). Aqui só se confere a coerência com o resto. Fluxos, regras de estrelas e permissões não mudam.

**Bloqueado por:** 12

**Status:** READY

**Costura:** `verificar-tela` nas rotas de Desenvolvimento; `smoke:e4`, `smoke:e5` e `smoke:authz` sem regressão

**Risco:** medio

## Critérios

- [ ] VIV-05 — painel, Biblioteca, cadastros e Recompensas com cabeçalho de área, cartões e estados vazios da V2
- [ ] VIV-06 — saldo de estrelas com o mesmo componente em todas as telas da área; contagens com o plural do ticket 01
- [ ] VIV-07 — regras de sugestão, limite, estrelas e recompensa idênticas (smokes PASS)
- [ ] VIV-04 nas rotas da área
