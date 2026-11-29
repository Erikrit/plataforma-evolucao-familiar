# 14: Carga desativa jogo removido do catálogo

**O que entregar:** A carga oficial passa a desativar no banco todo `JogoDigital` cujo id não está mais no catálogo composto. Assim, jogos retirados (ex.: Mãe e filhote, Metades) deixam de ficar ativos quando a VPS não recria o banco do zero.

**Bloqueado por:** 13

**Status:** COMPLETED — 2026-11-28; fingerprint `sha256:3e74738605527bbd30ed3a25afca3bf9ff0de26056c4d2aa69b532e1c5f96614`

**Costura:** carga oficial em banco descartável (`qg:cat-trilhas`) e teste unitário da desativação

**Risco:** alto (persistência do catálogo)

## Critérios

- [x] Após a carga, jogo presente no banco e ausente do catálogo fica `ativo: false`
- [x] Jogos do catálogo (ativos e arquivados) continuam com o `ativo` da ficha
- [x] Carga ×2 idempotente; totais do Marco 1 inalterados (18 ativos, 270 fases nos ativos, 60 atividades)
- [x] Nenhuma remoção física de linha; só desativa

## Contexto

Adiado no ticket 13 por decisão de 2026-11-28; aprovado para execução pelo responsável em 2026-11-28, em paralelo à homologação do ticket 12.

## Resultado

- `desativarJogosAusentesDoCatalogo` na transação da carga: `updateMany` com `id notIn` catálogo e `ativo: true` → `ativo: false`.
- Ensaio em `qg:cat-trilhas`: legado `mae-filhote` criado ativo; após a carga fica `ativo: false`; 18 ativos do catálogo preservados.
- QG-1 e QG-2 PASS; verificador PASS; revisão sem violação objetiva.

## mensagemCommit

```
fix(carga): desativa jogo removido do catálogo oficial

Evita que Mãe e filhote ou Metades fiquem ativos na VPS quando o
banco não é recriado; só soft-deactivate, sem apagar linhas.
```

