# Ficha do projeto

Resumo de uma página para o pacote de contexto. Não cria regra: em conflito, vale a fonte apontada.

- **O que é:** Plataforma de Evolução Familiar. Famílias isoladas, dados de saúde e de crianças; V1 em testes restritos, só com dados fictícios.
- **Demanda ativa:** `docs/esteira/estado/atual.json`; fila em `docs/esteira/FILA.md`.

## Pastas

- `apps/api`: NestJS e Prisma. `apps/web`: Next.js, React e Mantine.
- `docs/modulos/<id>/ESPECIFICACAO.md`: regra funcional e critérios. `docs/arquitetura/DECISOES.md`: decisões.
- `docs/esteira/tickets/<demanda>/`: tickets. `docs/esteira/evidencias/`: evidência local, fora do Git.

## Comandos

Um por vez, da raiz. Fonte: `package.json` e `esteira.config.json`.

- Testes do ticket: `npm run test:afetados`. Também `npm run lint` e `npm run typecheck`.
- QG-1: `npm run esteira:qg -- --perfil qg1 --demanda <id> --base <SHA completo da base do ticket>`.
- Gatilho do QG-2: `npm run esteira:qg -- --gatilho-qg2 --base-ticket <SHA>`. Sem gatilho, o QG-2 fica para o fechamento de entrega.
- Conferir antes de concluir: `npm run esteira:qg -- --verificar-fingerprint --demanda <id> --perfil qg1`.

## Limites

Fonte: `docs/agents/projeto.md`.

- Até 3 tentativas por causa raiz; na terceira falha, `BLOCKED` com diagnóstico.
- Saúde, criança, permissão, segurança e perda de dados com impacto material não são L1. As checagens críticas são obrigatórias quando o diff toca essas áreas.
- Incerteza de autorização, saúde ou criança: `NEEDS_DECISION`.
- Catálogos `apps/api/prisma/catalogo-*.mjs` não são lidos inteiros: `grep -n` pelo id e leitura da faixa.
- Não ler `.env` nem `backups/`. Não resetar banco.
- Dependência nova é decisão humana.

## Reservado ao Presidente

Fonte: `docs/produto/GOVERNANCA.md`, GOV-AG-03 e GOV-AG-04.

- Visão, princípio ou pilar; módulo ou metodologia nova; custo financeiro; fechamento de versão.
- Uso de dados reais, publicação aberta e operação destrutiva no banco da VPS.

Merge, PR, tag, release e deploy são humanos. Commit e push só pelo publicador controlado; no modo orquestrado, a sessão não publica.
