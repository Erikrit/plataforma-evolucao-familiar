# 08C — Correção: mapa acima do HUD e paisagem da trilha

**Demanda:** V2-PALCO · **Status:** COMPLETED · **Depende de:** 08 (COMPLETED técnico; homologação REPROVADA) · **Risco:** medio.

**Base:** `75badad`

**QG-1:** PASS — `sha256:abd1d0821b4a7a2b5d7b342963dec9e6d84cd406dc4959c3c4f3bc3c1af37f24`  
**QG-2:** PASS — entrega `sha256:91ac0dc47b8c26e2059579fea56f5ffa22612dcab273aa4b2fb2ba2d5d09500f` (fechada no 08B)  
**Verificador:** PASS  
**Homologação humana:** PASS — responsável aprovou MAP-08C-04 no aparelho em 2026-12-08

**Origem:** homologação humana do ticket 08 no aparelho (2026-12-08). Achados: imagens da trilha e do jogo se sobrepondo; dois controles **Sair**; ao reabrir o mapa, a paisagem de fundo some e só o caminho permanece (toque nas fases segue ok).

## Diagnóstico

1. `MapaFases` renderiza dentro de `.area` (`z-index: 0`), sem portal para `.camada` (`z-index: 3`). O HUD do palco (`z-index: 2`) fica por cima: **Sair**, título e ações do jogo continuam visíveis sobre o mapa.
2. O fundo do mapa no app é só degradê semitransparente; o protótipo aprovado (`referencia-08-mapa/Mapa-da-Trilha-das-Estrelas-v3.html`) usa degradê + imagem de paisagem em `#map-board`. Sem a imagem e com o jogo por baixo, a reentrada deixa o caminho sozinho.

## O que entregar

- Abrir o mapa na `.camada` do palco (mesmo padrão de dica/pausa/comemoração), cobrindo a tela por cima do HUD. Enquanto o mapa estiver aberto, o **Sair** do HUD não compete com o mapa; o mapa mantém **Voltar** (fecha o mapa e preserva a tentativa).
- Restaurar a paisagem de fundo do tabuleiro do mapa a partir do protótipo v3 aprovado (arte já embutida no HTML de referência). Caminho, nós e marcador ficam sobre essa paisagem.
- Garantir a mesma pilha na primeira abertura e na reentrada (Ver trilha, após concluir, `?mapa=1`).
- Não alterar regras de progressão, persistência nem o contrato do 08A.

**Costura:** teste de empilhamento/portal do mapa (ou e2e/verificar-tela na partida com mapa aberto); regressão do `mapa-fases.test.mjs` se o contrato de pontos/estados mudar.

## Critérios

- [x] MAP-08C-01 — Com o mapa aberto, existe um único controle de saída da partida no HUD oculto ou inacessível; o mapa mostra **Voltar** e não deixa o **Sair** do palco à vista por cima
- [x] MAP-08C-02 — O tabuleiro do mapa exibe a paisagem de fundo do protótipo v3 sob o caminho e os nós, na primeira abertura e ao reabrir
- [x] MAP-08C-03 — Fechar o mapa (Voltar) ou escolher fase continua preservando/abrindo tentativa conforme o 08; sem regressão de toque nas fases liberadas
- [x] MAP-08C-04 — Conferir pelo menos Trilha das Estrelas e um jogo DOM no aparelho (retrato) antes de dar o 08 como homologável de novo — APROVADO 2026-12-08

## Evidências

- QG-1: lint, typecheck, testes-afetados, check-e4, check-e5 PASS — `docs/esteira/evidencias/V2-PALCO/qg1-2026-12-08T18-06-11-822Z.json`
- Revisão: Padrões 0 violações; Especificação MAP-08C-01..03 ok
- Verificador: PASS
- Testes MAP-08C em `apps/web/scripts/mapa-fases.test.mjs`

**mensagemCommit:** |
  fix(jogos): mapa na camada do palco e paisagem da trilha

  Abre o mapa acima do HUD para não competir com Sair; restaura a
  paisagem do protótipo v3 sob o caminho na abertura e na reentrada.

## Execução no Claude Code

`/implementar` este ticket. Reusar `useCamadaDoPalco` / portal; extrair a webp do HTML de referência sem inventar arte nova.
