# 14p — Remover os jogos arquivados do catálogo, da carga e da régua

**Status:** READY
**QG-2:** PENDENTE_ENTREGA

**Bloqueado por:** nenhum

**Condição de liberação:** decisão L3 do Presidente de 19/12/2026 (GOV-JOG-19-14), registrada abaixo. Desbloqueia o 14c.

**Risco:** alto (carga oficial e persistência; sem schema, sem migração, sem apagar dados).

**Costura:** catálogo composto (`apps/api/prisma/catalogos-oficiais.mjs`) → carga oficial → régua raiz e por nível → checks/smokes do catálogo → API de jogos (`exigirFase`).

## Decisão — GOV-JOG-19-14 (19/12/2026)

Presidente, L3: "os 14 jogos arquivados saem do código, do catálogo, da carga e da interface e não serão reativados; execuções, conquistas e histórico já gravados não interferem porque o banco vai ser resetado, caso necessário, e isso será feito antes da publicação oficial." O reset é ação humana: o agente não apaga, não recria nem migra banco. Pareceres de arquitetura-produto e guardiao-produto (19/12/2026) convergiram no recorte em dois tickets (14p e 14q) e no 404 para jogo inativo, escolhidos pelo Presidente.

Títulos: ache-escondido, ache-intruso, adivinha-pista, animais-habitat, barquinho-rio, caminho-cores, conte-toque, encontre-diferencas, palavra-figura, pares-sombras, qual-tem-mais, robo-setas, separar-lixo, sequencia.

## Critérios de aceite

- [ ] `CATALOGO_JOGOS_E5` só com os 16 jogos ativos: removidas as 14 entradas, os arquivos de catálogo que só tinham arquivados (barquinho, cores, contagem, classificar, diferencas) e as entradas nos arquivos mistos (piloto, expansão, memória-escolha, marco1); nenhum título ativo muda de conteúdo (hash do catálogo por nível igual em `regua:niveis`).
- [ ] Carga oficial: comentários e asserts de "arquivados seguem na carga" atualizados; `desativarJogosAusentesDoCatalogo` continua só com `updateMany ativo:false`, provado por teste com ids ausentes; nenhum DELETE/`deleteMany` novo; `schema.prisma` e `prisma/migrations/` intocados.
- [ ] API: concluir, expirar e abrir fase de jogo inativo respondem 404 controlado ("jogo não encontrado") antes de buscar o motor, sem gravar progresso; teste do serviço cobre os três caminhos.
- [ ] Régua raiz (`regua-jogos.test.mjs`), régua por nível, `check:e5`, `check:cat-03`, `check:cat-04`, `smoke:e5` e `qg:cat-trilhas` ajustados aos 16 ativos, sem baixar critério de jogo ativo; testes sintéticos da régua para mecânicas sem título ficam só se ainda houver motor (o código órfão sai no 14q).
- [ ] `git grep` dos 14 ids em `apps/api/prisma` e `apps/api/scripts` vazio, salvo justificativa escrita; documentos históricos em `docs/` e evidências passadas ficam intactos.
- [ ] Decisão registrada em `docs/produto/STATUS-E-ESCOPO.md` e no Módulo 03 (feito na triagem); QG-1, revisão, verificador; QG-2 no próprio ticket (gatilho `carga-oficial` em `qg2NoTicket`).

Fora: motores, componentes web, laboratório do Barquinho, tipos da API web e mapas visuais (14q); reset de banco (humano); 14c.
