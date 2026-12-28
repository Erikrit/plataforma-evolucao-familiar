# 14o — Quebra-cabeça: ajustes focais antes do reaceite

**Status:** COMPLETED — 19/12/2026, técnico (base 225059c): QG-1 PASS 5/5 sha256:d1a7b74b18e99112ae50b1c354c223cd11ef115b2045d5eb13e958b618b7187e, revisão sem violação, verificador PASS. Reaceite do 14 no celular continua pendente (PENDING_HUMAN no 14).
**QG-2:** PENDENTE_ENTREGA

**Bloqueado por:** 14a, 14n

**Condição de liberação:** reexecução técnica do 14 publicada em 8ff39e0, 14a e 14n concluídos; GOV-JOG-19-12. Não depende de 14 COMPLETED (aguarda este ajuste e reaceite).

**Risco:** medio (visual/toque e precisão de medição; sem schema/autorização).

## Entrega

Corrigir apenas lacunas verificadas no 14: alvos efetivos na paisagem baixa, contraste sobre a lua e união das máscaras da métrica geométrica. Preservar conceito, tema, cortes, duas partes, matriz e tempo; 14 mantém reaceite individual após este lote. Não reexecutar todo o 14 nem criar modo novo.

- [x] Em 667×375 e 844×390, medir a área de toque real das peças/seleção; garantir ≥44×44 px ou alternativa tátil equivalente comprovada sem sobreposição/ambiguidade (não só teclado). Se medição atual já cumprir, registrar prova e não alterar por conveniência. Ajustar hitbox/layout responsivo com menor impacto, preservar proporção/âncora, arraste/toque e rotação sem perda de estado.
- [x] Corrigir redução de contraste da silhueta sobre a lua em 390 px (opacidade/posição decorativa, contorno/superfície com contraste legível). Verificar elementos essenciais não textuais conforme Guia, referência mínima 3:1, texto/estado/foco, retrato/paisagem e reduzir movimento; sem alterar cenário/conceito.
- [x] IoU: união integral |A|+|B|−interseção mesmo com translação além da grade; testar simetria, limites, pares de fronteira e lados possíveis; confirmar 120 variantes e que não surgem novos achados. Manter 0,80 provisório, pisos, sem adaptar catálogo só para PASS; se houver diferença material, evidenciar antes de mudar. A auditoria em cópia não substitui testes do lote.
- [x] Regressão focal em build atual: solução/todas variantes, referência histórica fora da trilha, arraste/seleção/toque, teclado, pausa e dicas, progresso idempotente, QG-1/críticos, revisão/verificador e fingerprint do delta; QG-2 pelo gatilho. Não declarar E2E integral (Canais no 14j) ou aceite humano.
- [ ] Após COMPLETED, devolver ao Presidente versão/commit e evidência focal do 14 + 14o; registrar aceite real do 14 no celular, liberar 15 somente depois. 14j/19 dependem também de 14o. Se solução exigir mudança material no conceito/princípio ou inviabilidade demonstrada, encaminhar exclusivamente essa decisão.

Sem migração, reset/deploy, dados reais, alterações fora do escopo ou segunda demanda.

## Decisões de implementação

Base 225059c. Motor, catálogo, cortes, matriz, tempo, cenário e conceito sem mudança.

- [alvos] Medição antes da correção, no build atual da base, na fase de 12 peças (Expert f15) e no protótipo: menor vaga com 39 px em 667×375 e 41 px em 844×390. Quadro com 262 e 276 px. Não cumpria, por isso o ajuste. Correção em duas partes, sem mexer no desenho das peças:
  - Em duas linhas, a bandeja passa a ocupar a faixa inteira: centros em 386 e 474, vaga de 88 unidades. A área de toque é a vaga menos 2 unidades, sem sobreposição entre vizinhas. A escala desenhada não mudou (0,86/0,74/0,74/0,74/0,633).
  - Na paisagem baixa, o quadro usa a altura livre com 4 px de folga em vez de 16 px.
  - A âncora, a tolerância do arraste, o toque peça → silhueta e as silhuetas (alvo de 100 unidades) não mudaram.
- [contraste] O tracejado claro da silhueta (#fcdda2) sobre a lua tinha 1,37:1. Ele ganhou uma faixa escura por baixo (`.halo`, #1d2b22, traço 6), e o contorno passa a ter 3:1 ou mais sobre céu, lua, morros e chão (mínimo calculado 3,37). O anel de foco e de dica (#fff3a0), nas silhuetas e nas peças, ganhou uma borda escura pelo filtro SVG `qc-anel`, a mesma da faixa. A lua, o céu e o tema não mudaram. Texto e estado do placar não mudaram: já ficam numa placa escura própria.
- [união] A IoU passou a usar a união integral |A| + |B| − interseção (`iouMascaras`). A versão anterior só via B dentro do alcance da grade de A.
- [união] A translação usa arredondamento simétrico (`arredondarSimetrico`), porque com `Math.round` o meio-passo dava 2 pares assimétricos (coelho v −8 −1 × morango v +8 +1, lado 1). Isso foi conferido antes de mudar, numa auditoria em cópia sobre as 120 variantes:
  - 2512 comparações, 87 com a união recortada, diferença máxima de IoU 0,023;
  - 0 mudanças de classificação a 0,80, tanto com a união integral quanto com o arredondamento simétrico;
  - discriminação por variante idêntica; 0 assimetrias com o arredondamento novo em 36 450 pares de cortes do catálogo.
  - Limiar 0,80, pisos e dados sem mudança.

## Evidências

- quebra-cabeca-motor.test 14/14. Novos ou ampliados:
  - união integral com máscara transladada além da grade, nas bordas, vazia e simétrica;
  - semelhança simétrica para as 12 figuras × 4 cortes × 2 lados, com o par do meio-passo;
  - bandeja com área ≥ 81 unidades, sem sobreposição e com a mesma escala;
  - contraste calculado (WCAG) do contorno e do anel contra céu, lua, morros e chão, lido do tabuleiro e do CSS.
- check-quebra-cabeca: ok (dados = gerador, 4 × 15 × 2 pela matriz, cada encaixe plausível recusado, solução direta e pela dica, protótipo fora da trilha com 0 encaixe plausível). regua:niveis: portão incremental PASS, 0 novos, quebra-cabeca-clareira sem achado.
- e2e `--quebra-cabeca` no build de produção novo, animado e reduzido, PASS 2/2:
  - toque errado/certo, arraste para fora e até o encaixe com corte assimétrico, dica em 2 níveis, pausa (Como jogar e Recomeçar), teclado, rotação sem perder o progresso, saída sem conclusão e uma única conclusão;
  - a paisagem passa a exigir ≥ 44 px e áreas de peças sem sobreposição;
  - menor peça, 12 peças: 49,8 / 61,2 / 116,1 / 104,6 px em 320 / 390 / 768 / 1280, e 44,5 px (667×375) / 46,8 px (844×390); protótipo: 47 / 49,5 px na paisagem; silhuetas ≥ 55 px; sem rolagem; contagem ao lado do quadro.
- Contraste renderizado (captura local de 390×844, fase de 12 peças): nos pixels de lua junto ao contorno, a mediana foi de 4,26:1 para 8,14:1, igual em animado e reduzido. O mínimo de 2,69 é a borda da lua contra o céu (decorativa).
- Margem de 0,5 px em 667×375 (12 peças): depende da altura do HUD medido pelo palco. O e2e reprova se cair.
- Não verificado aqui: o celular real (reaceite do 14) e o E2E completo de Canais (14j).

## Portões

- QG-1: PASS 5/5 (lint, typecheck, testes-afetados, check-e4, check-e5), sha256:f316c637b0d8525354f6e154f9fc103ef2361251381021c326383413a4dc0bc6, evidência docs/esteira/evidencias/PILOTO-01/qg1-2026-12-19T19-35-19-835Z.json; fingerprint conferido. Gatilho qg2NoTicket falso: QG-2 PENDENTE_ENTREGA.
- Revisão: Padrões 0 violações (julgamentos: números da bandeja sem nome, teste de contraste lê o fonte por regex — mantidos, no estilo dos testes vizinhos). Especificação: nada incorreto; prova renderizada do contraste e registro da regressão acrescentados acima.
- QG-1 final, após regenerar a FILA (só docs): PASS 5/5, sha256:d1a7b74b18e99112ae50b1c354c223cd11ef115b2045d5eb13e958b618b7187e, evidência docs/esteira/evidencias/PILOTO-01/qg1-2026-12-19T19-46-14-340Z.json; código com os mesmos hashes.
- Verificador: PASS no código e PASS no delta só de docs (reexecutou motor 14/14, check-quebra-cabeca e e2e --quebra-cabeca 2/2; fingerprint confere).
- Último item da Entrega (devolver ao Presidente e registrar o aceite real do 14) fica aberto: é humano.

## mensagemCommit

```
fix(jogos): Quebra-cabeça com alvos de 44 px na paisagem e contorno legível na lua

Na paisagem baixa as vagas da bandeja mediam 39–41 px: as duas linhas passam a ocupar a bandeja inteira e o quadro usa a altura livre, chegando a 44,5/46,8 px sem mudar o desenho das peças. O contorno e o anel de foco ganham faixa escura (3:1 sobre a lua), e a IoU usa a união integral com translação simétrica, sem mudar classificação nem catálogo.
```
