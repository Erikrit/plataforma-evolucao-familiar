# 03A — Jardim dos Cristais: palco, arraste e progresso

**Status:** COMPLETED técnico (base `52c7681`) · **Homologação humana:** PENDING — aparelho via URL e PWA · **QG-2:** PASS — entrega sha256:02ad171e73c1f518e6af43bfd79c13daf97a9d3cdf384bdc954f7dfb77dc18d1 · **Fingerprint:** `sha256:7338b277c5671232070a152dc096d11e11ba8356fe1196f8086775b2639e0e82`

**Base técnica:** `c466c71`. **Origem:** homologação reprovada em 07/12/2026. Protótipo aprovado em 07/12/2026.

[Protótipo jogável de referência](referencia-03a/Jardim-dos-Cristais-v2.html) · [Ticket 03](03-jardim-cristais.md)

## Entrega e aceite

- [x] Replicar a composição homologada da Trilha com cenário até as bordas, Sair, placa superior e pausa junto ao HUD, dica no canto inferior direito e tabuleiro central. Integrar a arte própria do Jardim respeitando safe areas, retrato, paisagem e sobreposição do cronômetro.
- [x] Exibir sempre na partida o contador **coletados / meta**, legível na placa superior e anunciado de forma acessível. Conferir 5×5 e 6×6, abertura, troca, cascata e conclusão.
- [x] Implementar troca por arraste entre vizinhos ortogonais com Pointer Events. Distinguir toque de arraste, tratar soltura e cancelamento e evitar troca duplicada. Preservar seleção em dois toques e teclado. Conferir arraste válido, inválido, diagonal, interrupção e ausência de rolagem indevida no tabuleiro.
- [ ] Homologar toque e arraste separadamente em aparelho real via URL e PWA instalada. Registrar o resultado observado em cada modo. Cobrir progresso/persistência, dica, expiração e estrelas com a infraestrutura já existente.
- [x] Usar o protótipo aprovado como referência da correção. Jardim fica inativo até o aceite e a ativação do lote. Desenhar e aprovar o protótipo de cada jogo 04–06 antes da sua implementação.

## Resultado

- **Palco:** tema `cristais` espelha a Trilha (placa + pausa no alto, Dica à direita embaixo); cenário full-bleed; grade centrada em `gradeNoPalco` + `janelaNoAlvo` (PAL-IM-02).
- **Contador:** `✦ coletados / meta` na placa + anúncio `aria-live`.
- **Arraste:** Pointer Events com capture; limiar 12 px como o protótipo; `classificarGesto` / `aplicarGesto`; teclado e dois toques mantidos; trava em `resolvendo`.
- **Pausa própria:** painel no estilo Trilha; tempo parado via `aoMudarPausa`.
- **QG-1:** PASS — `sha256:7338b277c5671232070a152dc096d11e11ba8356fe1196f8086775b2639e0e82` (lint, typecheck, testes-afetados, check-e4, check-e5).
- **e2e:** PASS — `e2e-partida-2d` (HUD, toque, arraste, dica, teclado).
- **Revisão:** Padrões 0 violações. Especificação: L9–L11 e L13 ok; L12 PENDING_HUMAN.
- **Verificador:** PASS.

**mensagemCommit:**

```text
fix(jogos): alinhar Jardim ao palco da Trilha com arraste e contador

Corrige composição, HUD e safe areas reprovados no aparelho; troca por
arraste com Pointer Events e contador ✦ coletados/meta na placa.
```
