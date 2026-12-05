# 03: Operação → Sugestões, só leitura (ADR-019)

**O que entregar:** Uma conta cujo e-mail está em `PEF_OPERADORES_EMAILS` (API) vê o item **Operação → Sugestões** e lê as sugestões para a plataforma de todas as famílias, das mais recentes para as mais antigas, com filtro por tipo e paginação. Cada item mostra tipo, texto, tela de origem, versão, data e, só com contato autorizado, o e-mail. Para quem não é operador, o item não aparece, e a página e a API respondem como inexistentes. Regras em M01 §17.3 e ADR-019.

**Bloqueado por:** 02

**Status:** COMPLETED

**Costura:** API de operação (`smoke:lan-ope`, novo), `smoke:authz` e interface

**Risco:** alto (autorização)

## Critérios

- [x] LAN-OPE-01 — operador lista sugestões de duas famílias fictícias, mais recentes primeiro, com filtro por tipo e paginação
- [x] LAN-OPE-02 — conta fora da lista recebe 404 na API e "não encontrada" na página; variável ausente ou vazia não libera ninguém; e-mail com maiúsculas ou espaços na lista é reconhecido
- [x] LAN-OPE-03 — a resposta não contém família, slug, pessoa, identificador de conta nem perfil (o teste verifica as chaves exatas da projeção)
- [x] LAN-OPE-04 — ser operador não muda as autorizações na própria família nem dá acesso a rotas de outras famílias; `smoke:authz` PASS
- [x] LAN-OPE-05 — texto exibido como texto puro (teste com `<script>` e link no conteúdo)
- [x] `GET /me` informa `operador` só como dica de interface; a guarda do servidor decide
- [x] `PEF_OPERADORES_EMAILS` documentada em `deploy/homolog/env.example`, vazia; nenhum e-mail real versionado
- [x] `smoke:lan-ope` registrado em `esteira.config.json` e PASS

## Evidência

- Fingerprint: `sha256:c2f12cddc460c3a5d356c8b8b4ec14a31e1ace048e46eb30b6898edd7ac969d8`
- QG-1 / QG-2 / verificador: PASS
- Base: `0d1a0cf`
- Homologação humana: PASS — responsável pelo Produto confirmou em 2026-11-28 (conversa de aceite do ticket 03 / LAN-OPE).

## mensagemCommit

```
feat(fundacao): leitura de sugestões só para operadores

Operação → Sugestões lista a projeção fechada via PEF_OPERADORES_EMAILS,
com 404 para quem não é operador e sem ampliar autorizações familiares.
```
