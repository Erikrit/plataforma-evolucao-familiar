# 15: Família Viva em todas as telas — telas públicas, gestão e conta

**O que entregar:**
- **Telas públicas:** boas-vindas, Criar família, Entrar, Ativar convite. Fundo com formas suaves nas cores da paleta, título em Baloo 2, cartão central de 24 px e botão principal com base.
- **Gestão da família:** pessoas com avatar na cor da pessoa, acessos em cartões e ações claras.
- **Como funciona:** apresentação com ícone grande por tela.
- **Enviar sugestão:** formulário em cartão, com os tipos em pílula.
- **Operação → Sugestões:** lista em cartões, com o tipo em selo.

Nada muda em fluxo, validação, permissão, convite ou na regra de operação (ADR-019).

**Bloqueado por:** 12

**Status:** READY

**Costura:** `verificar-tela` nas rotas públicas e de gestão; `smoke:e1-*`, `smoke:lan-sug`, `smoke:lan-ope` e `smoke:authz` sem regressão

**Risco:** medio

## Critérios

- [ ] VIV-11 — telas públicas com a identidade V2, sem perder nenhum campo, mensagem ou link
- [ ] VIV-12 — Gestão da família com avatar na cor da pessoa e cartões; desativar pessoa e revogar acesso inalterados
- [ ] VIV-13 — Como funciona, Enviar sugestão e Operação com os componentes da V2
- [ ] VIV-04 nas rotas tocadas
