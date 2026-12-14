# 03B — Jardim dos Cristais: fidelidade visual ao protótipo / Trilha

**Status:** COMPLETED (base `52c7681`) · **Homologação humana:** PASS — responsável em 07/12/2026 · **QG-2:** PASS — entrega sha256:02ad171e73c1f518e6af43bfd79c13daf97a9d3cdf384bdc954f7dfb77dc18d1 · **Fingerprint:** `sha256:43622f5754503272ce26d10ab7a3f1d272f1653726c57388c24006ceb8a909e1`

**Origem:** homologação humana 07/12/2026 — jogo ok, layout antigo.

[Protótipo aprovado](referencia-03a/Jardim-dos-Cristais-v2.html) · [03A](03a-jardim-cristais-hud-arraste.md) · [Trilha-v2](../v2-palco-jogos/referencia-04b/Trilha-v2.html)

## Entrega e aceite

- [x] Composição do palco igual à Trilha homologada: cenário até as bordas, Sair + placa + pausa no alto, Dica em folha embaixo à direita, tabuleiro central na janela livre do HUD.
- [x] Visual do protótipo aprovado: fundo de cenário (webp do protótipo), tabuleiro com borda dourada e fundo escuro, peças com símbolo + gradiente (◆ ⬢ ▲ ✦ ● ■), não o desenho geométrico antigo.
- [x] Controles no estilo madeira da Trilha/protótipo (gradiente claro, sombra), com arte própria só no tabuleiro/cenário — sem voltar ao HUD em faixas do ticket 03.
- [x] Preservar arraste, toque, teclado, contador ✦ coletados/meta e pausa própria já feitos no 03A.
- [x] Homologar de novo no aparelho (URL e PWA) com comparação lado a lado ao protótipo.

## Resultado

- **Cenário:** `arte/cristais/jardim.webp` extraído do protótipo; Sprite Pixi em cover + fallback CSS.
- **Tabuleiro/gemas:** `#0b302e` / borda `#c19961`; tipos com símbolos e cores do protótipo; brilho sobre gema (aproximação do gradiente 145°).
- **HUD:** chrome de madeira e Dica em folha iguais à Trilha (`palco.module.css` + `temas-palco` CRISTAIS).
- **QG-1:** PASS — `sha256:43622f5754503272ce26d10ab7a3f1d272f1653726c57388c24006ceb8a909e1`.
- **e2e:** jardim-cristais completo + reduzido PASS; suite completa flaky fora do escopo (`medirAbertura` / SW Trilha).
- **Revisão:** Padrões 0 violações. Especificação L9–L12 ok; L13 PENDING_HUMAN.
- **Verificador:** PASS.

**mensagemCommit:**

```text
fix(jogos): alinhar visual do Jardim ao protótipo e à Trilha

Troca o desenho geométrico antigo por cenário webp, gemas com símbolo
e chrome de madeira no estilo da Trilha das Estrelas.
```
