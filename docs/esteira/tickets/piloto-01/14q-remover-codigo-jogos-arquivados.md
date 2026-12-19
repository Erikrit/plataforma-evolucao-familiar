# 14q — Remover o código órfão dos jogos arquivados (motores e telas)

**Status:** PENDING
**QG-2:** PENDENTE_ENTREGA

**Bloqueado por:** 14p

**Condição de liberação:** 14p concluído (catálogo sem os 14 arquivados). Não bloqueia o 14c. Decisão GOV-JOG-19-14 (ver [14p](14p-remover-jogos-arquivados.md)).

**Risco:** medio (API e web dos jogos; sem schema, sem dados).

**Costura:** `MOTORES` em `apps/api/src/desenvolvimento/jogos/motores-jogos.ts` → `partida-jogo.tsx` e tabuleiros → tipos de `apps/web/src/lib/api.ts` → mapas visuais → checks web.

## Critérios de aceite

- [ ] Saem os 7 motores sem título ativo (sequencia, robo, cores, contagem, classificar, diferencas, barquinho), seus tipos e entradas em `MOTORES`; `obterMotor` desses tipos falha de forma controlada; motores em uso intactos.
- [ ] Web: saem `tabuleiro-{sequencia,robo,cores,contagem,classificar,diferencas}.tsx`, `caminho-cores.ts`, a pasta `jogos/barquinho/`, o laboratório do Barquinho (`app/laboratorio/barquinho`, `componentes/laboratorio/laboratorio-barquinho.tsx`), os `case`/imports em `partida-jogo.tsx`, os tipos `Conteudo*` órfãos em `lib/api.ts` e os 14 ids de `icone-jogo-catalogo.tsx` e `lib/catalogo-visual-jogos.ts`; trechos órfãos de `dicas-jogos.ts`, CSS e `tempos-jogos.mjs` removidos (não confundir "sequencias" da Orquestra).
- [ ] Régua e checks: código de avaliação das mecânicas removidas sai de `lib-regua-jogos.mjs` com os testes sintéticos delas; `e2e-partida-2d.mjs`, `check-peso-2d.mjs` e `temas-palco.test.mjs` ajustados, sem apagar checagem de jogo ativo; ADR-018 (PixiJS) segue pelos jogos 2D ativos.
- [ ] `git grep` dos 14 ids e dos 7 tipos em `apps/**/*.{ts,tsx,mjs}` vazio, salvo justificativa; `npm run build`, lint, typecheck, `test:afetados`; QG-1, revisão, verificador; QG-2 pelo gatilho.

Fora: catálogo/carga (14p), banco, histórico, documentos e evidências históricas.
