# 14p — Remover os jogos arquivados do catálogo, da carga e da régua

**Status:** COMPLETED
**QG-2:** PASS no ticket (gatilho carga-oficial) — sha256:5f606219ffdc018283d02f3b4b02149797a46f690d0afbdb915aa7216ae79c3d

**Bloqueado por:** nenhum

**Condição de liberação:** decisão L3 do Presidente de 19/12/2026 (GOV-JOG-19-14), registrada abaixo. Desbloqueia o 14c.

**Risco:** alto (carga oficial e persistência; sem schema, sem migração, sem apagar dados).

**Costura:** catálogo composto (`apps/api/prisma/catalogos-oficiais.mjs`) → carga oficial → régua raiz e por nível → checks/smokes do catálogo → API de jogos (`exigirFase`).

## Decisão — GOV-JOG-19-14 (19/12/2026)

Presidente, L3: "os 14 jogos arquivados saem do código, do catálogo, da carga e da interface e não serão reativados; execuções, conquistas e histórico já gravados não interferem porque o banco vai ser resetado, caso necessário, e isso será feito antes da publicação oficial." O reset é ação humana: o agente não apaga, não recria nem migra banco. Pareceres de arquitetura-produto e guardiao-produto (19/12/2026) convergiram no recorte em dois tickets (14p e 14q) e no 404 para jogo inativo, escolhidos pelo Presidente.

Títulos: ache-escondido, ache-intruso, adivinha-pista, animais-habitat, barquinho-rio, caminho-cores, conte-toque, encontre-diferencas, palavra-figura, pares-sombras, qual-tem-mais, robo-setas, separar-lixo, sequencia.

## Critérios de aceite

- [x] `CATALOGO_JOGOS_E5` só com os 16 jogos ativos: removidas as 14 entradas, os arquivos de catálogo que só tinham arquivados (barquinho, cores, contagem, classificar, diferencas) e as entradas nos arquivos mistos (piloto, expansão, memória-escolha, marco1); nenhum título ativo muda de conteúdo (hash do catálogo por nível igual em `regua:niveis`).
- [x] Carga oficial: comentários e asserts de "arquivados seguem na carga" atualizados; `desativarJogosAusentesDoCatalogo` continua só com `updateMany ativo:false`, provado por teste com ids ausentes; nenhum DELETE/`deleteMany` novo; `schema.prisma` e `prisma/migrations/` intocados.
- [x] API: concluir, expirar e abrir fase de jogo inativo respondem 404 controlado ("jogo não encontrado") antes de buscar o motor, sem gravar progresso; teste do serviço cobre os três caminhos.
- [x] Régua raiz (`regua-jogos.test.mjs`), régua por nível, `check:e5`, `check:cat-03`, `check:cat-04`, `smoke:e5` e `qg:cat-trilhas` ajustados aos 16 ativos, sem baixar critério de jogo ativo; testes sintéticos da régua para mecânicas sem título ficam só se ainda houver motor (o código órfão sai no 14q).
- [x] `git grep` dos 14 ids em `apps/api/prisma` e `apps/api/scripts` vazio, salvo justificativa escrita; documentos históricos em `docs/` e evidências passadas ficam intactos.
- [x] Decisão registrada em `docs/produto/STATUS-E-ESCOPO.md` e no Módulo 03 (feito na triagem); QG-1, revisão, verificador; QG-2 no próprio ticket (gatilho `carga-oficial` em `qg2NoTicket`).

Fora: motores, componentes web, laboratório do Barquinho, tipos da API web e mapas visuais (14q); reset de banco (humano); 14c.

## Conclusão (19/12/2026)

- **Base:** f6750e9f24881f8e79f95e90e678613598b5075f · **Fingerprint:** sha256:5f606219ffdc018283d02f3b4b02149797a46f690d0afbdb915aa7216ae79c3d
- **QG-1:** PASS (lint, typecheck, testes-afetados, authz, check-e4, check-e5, regua-jogos, regua-niveis, smoke-lan-sug) — evidencias/PILOTO-01/qg1-2026-12-20T00-12-08-189Z.json
- **QG-2 no ticket:** PASS (build, testes, authz, regua-niveis, carga-trilhas, smokes histórico/E4/E5, verificar-tela) — evidencias/PILOTO-01/qg2-2026-12-20T00-18-11-109Z.json
- **Revisão:** dois eixos sem violação objetiva; acatado o teste do ramo "Fase não encontrada.". **Verificador:** PASS.
- Catálogo: 16 ativos, conteúdo idêntico (hash por nível sha256:2845f990… antes e depois).
- Ocorrências restantes dos ids, justificadas: listas `REMOVIDOS_14P` de prova (carga-oficial.test, qg-cat-trilhas, smoke-e5), "sequencia" como mecânica/motor (lib-regua-jogos, regua-jogos.test, check-e5), módulo web `caminho-cores` em check-e5 e histórico de pares-sombras no smoke (E5-ACE-12) — motores e componentes saem no 14q.
- Fora do escopo, registrado: `apps/web/scripts/e2e-partida-2d.mjs` perdeu o caso de falha de carga do Barquinho (importava o catálogo apagado). `check:catalogo-visual` falha também sem o diff (asserção `cols={4}` na página de jogos); pré-existente.
- Mudança de contrato pretendida: expirar e concluir de jogo inativo, antes aceitos, agora respondem 404.

**mensagemCommit:**

```
feat(jogos): remove do catálogo os 14 jogos arquivados e responde 404 a jogo inativo

GOV-JOG-19-14: catálogo, carga, régua e checks só com os 16 ativos; a carga desativa os removidos sem apagar,
e abrir, expirar e concluir fase de jogo inativo respondem 404 antes do motor, sem gravar progresso.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
```
