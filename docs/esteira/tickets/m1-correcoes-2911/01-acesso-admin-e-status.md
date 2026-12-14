# 01: Acesso de responsável do administrador e rótulo Status

**O que entregar:** Todo administrador da família age como responsável nas áreas habilitadas de todas as pessoas da própria família (atuais e futuras), sem autoconcessão; na mensagem identificada, “Estado” passa a “Status”, preservando entrada, ajuda por área e menu.

**Bloqueado por:** nenhum

**Status:** COMPLETED — homologação humana PASS em 2026-12-04, junto com 01b e Entrega 3

**Costura:** `npm run smoke:authz -w @pef/api` (API) e checagem estática do rótulo na UI de convites/boas-vindas identificada

**Risco:** alto (autorização, isolamento familiar)

**Fingerprint:** `sha256:7d57b964f8bd44e6bb9c13ed97c8a0dffeab737184168f47cb7f509e8ca68fed`

## Critérios

- [x] M1-CORR-01A — Administrador (novo ou já cadastrado) consulta e age como responsável em Cuidados e Desenvolvimento das pessoas da própria família sem conceder permissão a si mesmo
- [x] M1-CORR-01A-FUT — Pessoa adicionada depois do cadastro do administrador já entra no alcance efetivo, sem nova concessão ao admin
- [x] M1-CORR-01A-ISO — Integrante/comum e famílias distintas mantêm limites vigentes (sem vazamento entre famílias)
- [x] M1-CORR-02A — Na mensagem identificada, o rótulo “Estado” é “Status”; entrada, ajuda por área e menu permanecem como estão

## Portões

- QG-1 PASS · verificador PASS · QG-2 PASS · revisão: 0 violações de padrões; especificação ok

## Decisões

- 2026-11-29: Produto aprovou 1A e 2A (STATUS-E-ESCOPO; `2e99f97`)

## mensagemCommit

```
fix(fundacao): admin age como responsável sem autoconcessão

Administradores passam a acompanhar Cuidados e Desenvolvimento das
pessoas da própria família desde o primeiro acesso; rótulo Estado
vira Status na mensagem identificada.
```

