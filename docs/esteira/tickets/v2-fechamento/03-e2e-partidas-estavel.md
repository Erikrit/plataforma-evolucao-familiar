# 03: Teste das partidas mede a tela já assentada

**O que entregar:** `npm run e2e:partida-2d -w @pef/web` passa de forma repetível no jogo atual, sem afrouxar nenhuma medida. Hoje ele reprova o QG-2 e o QG-3 da entrega.

**Bloqueado por:** 02

**Status:** PENDING

**Risco:** baixo

**Muda:** `apps/web/scripts/e2e-partida-2d.mjs`. Nenhum jogo muda.

**Contexto:** ler primeiro `.esteira-local/contexto/03-e2e-partidas-estavel.md`. Abrir outro arquivo só se faltar algo nele, além do código acima.

**Causa conhecida (01/01/2027):** `verificarCenaCanais` e `verificarCenaQuebraCabeca` medem logo depois de `setViewportSize`, antes de o layout assentar. Canais falhou 5 de 5 vezes, em medidas diferentes. Com espera fixa de 1,5 s, passou 5 de 5. Com a mesma espera nas nove trocas de tamanho, todos os passos da suíte passaram. O defeito é do teste.

**Faixa delegada:**
- Desenvolvimento decide: forma da espera; nome da função; em quais das nove trocas aplicar
- Especialistas: medida que continuar falhando com a tela assentada → qa-testes
- Presidente: mudar limite ou cobertura; mudar um jogo

## Requisitos

- PIL-P03-08 — docs/modulos/03-desenvolvimento-laurinha/ESPECIFICACAO.md, linhas 487–491

## Critérios

- [ ] Depois de trocar o tamanho, o teste espera a tela parar de mudar antes de medir, com tempo máximo e erro claro. Espera fixa só com motivo registrado
- [ ] Nenhuma asserção, tamanho, limite ou cenário é retirado ou reduzido
- [ ] `npm run esteira:qg -- --checagem e2e-partida-2d --demanda V2-FECHAMENTO` passa três vezes seguidas
- [ ] Uma medida realmente errada continua reprovando: a espera não repete a asserção até passar

## Preparação (fora da sessão)

Este ticket usa banco e servidor, e a cópia não recebe `.env`. Antes de `iniciar`, quem opera:
1. Fecha a web e a API locais (portas 3000 e 3001). O portão usa o servidor que achar na porta se ele for mais novo que o build da cópia, e assim testaria outra pasta; se for mais antigo, encerra esse servidor.
2. Liga o Docker e prepara um banco só de teste, nunca o de desenvolvimento nem o da VPS.
3. Na cópia, roda `npm run build`; a sessão não tem permissão para isso.
4. Define `DATABASE_URL` e `COMPOSE_PROJECT_NAME` no terminal de onde a EST-V3 é iniciada.
5. Confere quanto a suíte leva. Três rodadas mais o desenvolvimento precisam caber nos 75 min da sessão.

É a primeira vez que isso roda numa sessão da EST-V3. Se a checagem der `BLOCKED` por ambiente, parar e relatar; não trocar o critério.

## Conferência depois do `trazer`

O detector de enfraquecimento não reconhece este arquivo como teste, pelo nome. Conferir no diff, à mão, que nenhuma asserção ou limite saiu.
