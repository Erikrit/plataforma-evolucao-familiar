# 14q — Remover o código órfão dos jogos arquivados (motores e telas)

**Status:** COMPLETED
**QG-2:** PENDENTE_ENTREGA

**Bloqueado por:** 14p

**Condição de liberação:** 14p concluído (catálogo sem os 14 arquivados). Não bloqueia o 14c. Decisão GOV-JOG-19-14 (ver [14p](14p-remover-jogos-arquivados.md)).

**Risco:** medio (API e web dos jogos; sem schema, sem dados).

**Costura:** `MOTORES` em `apps/api/src/desenvolvimento/jogos/motores-jogos.ts` → `partida-jogo.tsx` e tabuleiros → tipos de `apps/web/src/lib/api.ts` → mapas visuais → checks web.

## Critérios de aceite

- [x] Saem os 7 motores sem título ativo (sequencia, robo, cores, contagem, classificar, diferencas, barquinho), seus tipos e entradas em `MOTORES`; `obterMotor` desses tipos falha de forma controlada; motores em uso intactos.
- [x] Web: saem `tabuleiro-{sequencia,robo,cores,contagem,classificar,diferencas}.tsx`, `caminho-cores.ts`, a pasta `jogos/barquinho/`, o laboratório do Barquinho (`app/laboratorio/barquinho`, `componentes/laboratorio/laboratorio-barquinho.tsx`), os `case`/imports em `partida-jogo.tsx`, os tipos `Conteudo*` órfãos em `lib/api.ts` e os 14 ids de `icone-jogo-catalogo.tsx` e `lib/catalogo-visual-jogos.ts`; trechos órfãos de `dicas-jogos.ts`, CSS e `tempos-jogos.mjs` removidos (não confundir "sequencias" da Orquestra).
- [x] Régua e checks: código de avaliação das mecânicas removidas sai de `lib-regua-jogos.mjs` com os testes sintéticos delas; `e2e-partida-2d.mjs`, `check-peso-2d.mjs` e `temas-palco.test.mjs` ajustados, sem apagar checagem de jogo ativo; ADR-018 (PixiJS) segue pelos jogos 2D ativos.
- [x] `git grep` dos 14 ids e dos 7 tipos em `apps/**/*.{ts,tsx,mjs}` vazio, salvo justificativa; `npm run build`, lint, typecheck, `test:afetados`; QG-1, revisão, verificador; QG-2 pelo gatilho.

Fora: catálogo/carga (14p), banco, histórico, documentos e evidências históricas.

## Conclusão (20/12/2026)

- **Base:** f8cf03f3c89539fe19b74e900d27a182578b40ae · **Fingerprint:** sha256:bc6e9030a1945e15a2530a607b77e83fb265b7bc2235f55af7e396d08b85aa52
- **QG-1:** PASS (lint, typecheck, testes-afetados, authz, check-e4, check-e5, regua-jogos, regua-niveis) — evidencias/PILOTO-01/qg1-2026-12-20T03-08-05-763Z.json. Build PASS; testes web 231/231. Gatilho do QG-2: falso.
- **Revisão:** dois eixos sem violação objetiva. **Verificador:** PASS.
- Régua: `regua:niveis` e `regua:jogos` com saída idêntica antes e depois nos 16 ativos; saíram 29 testes sintéticos das mecânicas removidas.
- Ocorrências restantes dos ids e tipos, justificadas: listas `REMOVIDOS_14P` e provas de remoção, 400 e 404 (carga-oficial.test, qg-cat-trilhas, smoke-e5, servico-jogos.test, regua-jogos.test, check-e5); histórico no smoke-e5 (E5-ACE-12); "robo"/🤖 como figura do Ligue os pontos; `contagem` como variável comum. A regra "pista" fica por ser da mecânica ativa Escolha.
- `tempos-jogos.mjs` fica em `apps/api/prisma/` e já não tinha trecho órfão.
- Não verificado: smokes, e2e:partida-2d e verificar-tela sobre este diff (QG-2 de entrega). O último e2e-partida-2d registrado (19/12, antes deste ticket) está FAIL, com falha registrada na recarga do banco (prisma:migrate:deploy).
- Fora do escopo, registrado: DECISOES.md (ADR-018, l.113 e l.133) ainda cita a simulação e o laboratório do Barquinho. Build local antigo em `.next-qg-palco` precisa ser regenerado em quem o tiver, senão o typecheck acusa a rota removida.

**mensagemCommit:**

```
refactor(jogos): remove motores e telas órfãos dos 14 jogos arquivados

GOV-JOG-19-14: saem os 7 motores sem título ativo, seus tabuleiros, o laboratório do Barquinho e a régua deles;
pedir um desses tipos falha com 400 e os 16 jogos ativos mantêm a mesma medição na régua.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
```
