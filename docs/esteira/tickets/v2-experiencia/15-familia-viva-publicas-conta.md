# 15: Família Viva em todas as telas — telas públicas, gestão e conta

**O que entregar:**
- **Telas públicas:** boas-vindas, Criar família, Entrar, Ativar convite. Fundo com formas suaves nas cores da paleta, título em Baloo 2, cartão central de 24 px e botão principal com base.
- **Gestão da família:** pessoas com avatar na cor da pessoa, acessos em cartões e ações claras.
- **Como funciona:** apresentação com ícone grande por tela.
- **Enviar sugestão:** formulário em cartão, com os tipos em pílula.
- **Operação → Sugestões:** lista em cartões, com o tipo em selo.

Nada muda em fluxo, validação, permissão, convite ou na regra de operação (ADR-019).

**Bloqueado por:** 12

**Status:** COMPLETED

**Costura:** `verificar-tela` nas rotas públicas e de gestão; `smoke:e1-*`, `smoke:lan-sug`, `smoke:lan-ope` e `smoke:authz` sem regressão

**Risco:** medio

## Critérios

- [x] VIV-11 — telas públicas com a identidade V2, sem perder nenhum campo, mensagem ou link
- [x] VIV-12 — Gestão da família com avatar na cor da pessoa e cartões; desativar pessoa e revogar acesso inalterados
- [x] VIV-13 — Como funciona, Enviar sugestão e Operação com os componentes da V2
- [x] VIV-04 nas rotas tocadas

## Conclusão

**QG-1:** FAIL só por herdado — sha256:8eba5e9a0e1b4b1394a90d824b0e5798044533c29cb4d42aced93e78252c707b (lint, typecheck, check-e1/e2/e4/e5, smoke-lan-apr, smoke-lan-sug PASS; smoke-lan-ope FAIL herdado, ticket proposto 10, API intocada)
**QG-2:** PASS — entrega sha256:021a4aff06db356321ab788b5ba434c95819f39ec72851f80bf3acc463d45b21 (07, 2026-12-09, qg2-2026-12-09T23-09-34-183Z.json)
**Revisão:** Padrões, 0 violações objetivas; Especificação, 0 faltas.
**Verificador:** PASS (2ª rodada; a 1ª deu FAIL pelo link "← Entrar na família" de 20 px em Ativar convite, corrigido para botão).
**Evidências:** unit web 42/42 (selos-estado 4/4, vermelho → verde); verificar-tela em 33 telas (públicas, gestão, Como funciona, Enviar sugestão, Início, pessoa) com 0 axe grave, 0 alvo < 44 px e 0 animação — FAIL só por console 401 nas 4 rotas públicas; smoke:authz, smoke:e1-ent, smoke:e1-03, smoke:e2 exit 0; check-e2 pegou a duplicação dos rótulos de conta/convite (corrigida: o texto segue de `rotuloEstadoConta`/`rotuloEstadoConvite`).

**Pendente humano:** Operação → Sugestões não capturada (exige conta operador); conferir à mão em 320/390/1280 e o teclado das pílulas de tipo em Enviar sugestão.

**Herdados / propostos:**
- Console 401 nas rotas públicas vem da sonda de sessão anônima `obterMe()` (`contexto-sessao.tsx`), inalterada; só aparece porque as rotas públicas passaram a ser verificadas (a entrada antiga de `telasPorArea` quebraria com `{familia}` sem perfil). Proposta: o `verificar-tela` aceitar o 401 de `/me` em rota sem perfil, ou a sonda evitar o 401.
- smoke-lan-ope → ticket proposto 10.

**Decisões levadas ao responsável:**
- `PasswordInput` no tema (46 px por fora, botão de mostrar senha de 44 px) e `CartaoMarcacao` no lugar das caixas de marcação valem em todo o app.
- Links "Voltar às boas-vindas", "Criar minha família", "Abrir perfil" e "← Entrar na família" viraram botões secundários (mesmo texto e destino); o " · " entre os links de Entrar saiu.
- Selos de conta e convite mostram o rótulo de sempre, em minúsculas ("conta ativa", "pendente").
- Filtro Tipo da Operação continua `Select` (o ticket pede só cartões e selo).
- Julgamentos de padrão: Ideia/Problema/Outro em três mapas (formulário, Operação, tom); cast de `component` em `CartaoSecao`; abas em pílula por CSS em `globals.css`; `c="red.9"` repetido em Desativar e Retirar; rotas públicas literais `/f/oliveira/...` em `telasPorArea`.

**mensagemCommit:**

```text
feat(experiencia): aplica Família Viva nas telas públicas e na gestão

Boas-vindas, Criar família, Entrar e Ativar convite com fundo suave e cartão
central; gestão com avatar na cor da pessoa e cartões; Como funciona com ícone
por tela, sugestão com tipos em pílula e Operação em cartões, sem mudar regras.
```
