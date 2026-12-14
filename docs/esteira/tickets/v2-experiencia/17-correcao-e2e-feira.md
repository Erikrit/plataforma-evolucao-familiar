# 17: Correção do e2e da Feira do Quintal ao avanço num toque

**Demanda:** `V2-EXPERIENCIA` · **Tipo:** correcao · **Origem:** QG-2 de entrega do ticket 07 (2026-12-09)

**O que entregar:** o e2e da partida 2D volta a cobrir a Feira do Quintal com o comportamento homologado: conferir um pedido certo mostra "Pedido certo! Novo pedido." e já passa ao pedido seguinte, sem segundo toque.

**Bloqueado por:** nenhum

**Status:** COMPLETED · base `9594b39` · ampliado pelo humano em 2026-12-09 ao e2e do Ligue os pontos (enunciado removido do tabuleiro em `08fd0f8`)

**QG-2:** PASS — entrega sha256:021a4aff06db356321ab788b5ba434c95819f39ec72851f80bf3acc463d45b21 (07, 2026-12-09, qg2-2026-12-09T23-09-34-183Z.json)

**Aprovação:** comportamento aprovado em HOM-08E-04 (`docs/esteira/tickets/v2-palco-jogos/08e-correcao-homologacao-08b.md:34`) e entregue em `e1dbb27`. A correção alinha só o teste; o jogo não muda.

**Costura:** `apps/web/scripts/e2e-partida-2d.mjs`, função `jogarFeira` (por volta das linhas 1152–1213)

**Risco:** baixo

## Diagnóstico

- Evidência: `docs/esteira/evidencias/V2-EXPERIENCIA/qg2-2026-12-09T16-18-34-727Z.json`. 17 de 18 checagens PASS; `e2e-partida-2d` FAIL com `waiting for getByText('Novo pedido.')`, na linha 1181.
- `feira/partida.ts:71` `conferir()` com cesta certa já avança a rodada e esvazia a cesta (`"proximo"`). `feira/tabuleiro.tsx:100` informa "Pedido certo! Novo pedido.".
- O e2e ainda faz Conferir → "Pedido certo!" → segundo Conferir ("Próximo pedido") → "Novo pedido.". O segundo clique cai numa cesta vazia, devolve `erro` e a mensagem de ajuste substitui o aviso.
- O trecho "Três pedidos da referência" (linhas 1186–1206) repete o clique extra depois de cada "Pedido certo!".
- O erro de recarga na mesma evidência (`prisma:generate` EPERM) é secundário: a API local em execução trava `query_engine-windows.dll.node`. Não exige mudança de código.

## Critérios

- [x] COR-17-01 — Em `jogarFeira`, cada pedido certo é conferido uma vez só; o teste espera "Pedido certo! Novo pedido." e o contador seguinte ("Pedido 2 / 3" etc.) sem clique extra.
- [x] COR-17-02 — A dica, o Escape, a pausa com Recomeçar, a saída e a conclusão continuam cobertas, nos dois modos (`reduzido=false/true`).
- [x] COR-17-03 — `node scripts/esteira/qg.mjs --checagem e2e-partida-2d --demanda V2-EXPERIENCIA` em PASS, com a API e a web locais no ar.

**Depois:** retomar o fechamento de entrega do [07](07-homologacao.md) (QG-2 `--entrega --integral`).

## Conclusão

- **QG-1:** PASS — `sha256:f3eed960cc627bcadec81f6c604b0af9555f6b539fee6365ed450176dc4291cf` (lint, typecheck, testes-afetados).
- **COR-17-03:** checagem `e2e-partida-2d` PASS, 31/31, mesmo fingerprint.
- **QG-2:** PENDENTE_ENTREGA (gatilho `qg2NoTicket`: nenhum arquivo).
- **Revisão:** Padrões sem violação; Especificação sem ausência. Sugestão opcional em aberto: prova negativa de que o tabuleiro do Ligue os pontos não mostra o enunciado.
- **Verificador:** PASS.
- **Ampliação:** as provas do Ligue os pontos esperam o quadro (`Quadro com N pontos numerados`) em vez do enunciado; a dica temática prova o enunciado em Como jogar (spec PALCO, regra "Instruções durante a partida").

**mensagemCommit:**

```
test(jogos): alinha e2e da Feira e do Ligue os pontos às mudanças aprovadas

Feira confere cada pedido certo uma vez só (HOM-08E-04); Ligue os pontos espera
o quadro e acha o enunciado em Como jogar (08fd0f8). O jogo não muda.
```
