# 01b: Abrir Desenvolvimento sem data; pedir na faixa

**O que entregar:** Desenvolvimento abre sem exigir data de nascimento; a data é pedida ao sugerir brincadeiras (quando a faixa etária importa). Homologação do admin deixa de travar na entrada.

**Bloqueado por:** nenhum (achado da homologação humana da Entrega 1)

**Status:** COMPLETED — homologação humana PASS em 2026-12-04, junto com Entrega 1 e Entrega 3

**Costura:** `npm run smoke:ff-nasc -w @pef/api` (FF-NASC-ACE-03 revisado) + `smoke:authz` (admin sugerir) + `smoke:e5`

**Risco:** alto (criança / faixa)

**Fingerprint:** `sha256:23f82bb8a3d3504b3de1773a848f709c92eb44c725636c7046b949aecde76114`

## Critérios

- [x] FF-NASC-ACE-03 — Pessoa com Desenvolvimento e sem data abre a área (listagem/desafios); ao sugerir, a UI pede a data; progresso preservado
- [x] M1-CORR-01A-NASC — Admin (e demais autorizados) entra em Desenvolvimento sem preencher data na entrada

## Decisões

- 2026-11-29: Produto escolheu opção 1 (dispensar na entrada; pedir quando a faixa for necessária)

## mensagemCommit

```
fix(desenvolvimento): abre área sem data; pede na faixa

Desenvolvimento deixa de bloquear na entrada sem nascimento; a data é
pedida ao sugerir brincadeiras. Admin organiza na API e na UI (1A).
```

