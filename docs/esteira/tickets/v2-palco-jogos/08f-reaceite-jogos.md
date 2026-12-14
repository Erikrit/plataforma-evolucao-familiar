# 08F — Reaceite de Pontos, Cobrinha e Orquestra

**Status:** COMPLETED. HOM-08F-06 PASS por aceite do responsável pelo Produto em 09/12/2026, após a revisão `3f67e85`.

**Base:** 411f354 · **Fingerprint:** sha256:e2a832122bf0aac8362e643cad4f454430d73595448d970fe0327fb55a7491ee

**Bloqueado por:** 08E

**Costura:** `cobrinha` (cena/toque/e2e + catálogo) · `orquestra` (elenco/nota/áudio) · `tabuleiro-tracado` (tema Estrelas)

**Risco:** medio

**O que entregar:** corrigir toque e quantidade da Cobrinha, identidade melódica da Orquestra no Médio+ e linguagem visual de Ligue os Pontos alinhada à Trilha das Estrelas; reaceitar H6/H9/H10 no aparelho.

1. **Cobrinha (H9) — corrigir primeiro o toque.** Reproduzir em tabuleiro real com a variante registrada. Conferir o alvo de cabeça, corpo e cauda e o resultado ao tocar em cobra livre, bloqueada e após sair da pausa. Cobra bloqueada deve dar retorno visível. Investigar a falha registrada no e2e em data-casa=34. Encontrar alvos pelo cenário carregado e manter a assertiva de interação. Só então calibrar quantidade: referência de Produto de até 5 no Fácil e Médio começando com 6. Validar as variantes no solucionador e no celular antes de subir a quantidade nos níveis seguintes. Se a densidade ou a geração ficar inviável, devolver a curva para decisão.
2. **Orquestra (H10).** Renderizar instrumentos com a nota correspondente. Fazer o instrumento responder com o mesmo tom e destaque na apresentação e na resposta. Reutilizar a síntese existente se reproduzir o tom e o timbre desejados. Montar frases melódicas curtas. Confirmar seis instrumentos visíveis e acionáveis desde a primeira fase do Médio e também em Difícil e Expert. Conferir carga oficial, cenário servido pela API e a tela. Manter indicação visual quando o áudio estiver silenciado.
3. **Ligue os Pontos (H6).** Aplicar a linguagem visual da Trilha das Estrelas, com lua, estrelas e floresta. Usar a arte fora da área principal ou com contraste controlado para manter pontos, números e traço legíveis. Reaproveitar estrutura de palco e validar partida em retrato e paisagem.

Registrar a versão testada, aparelho, nível e fase. Repetir H6/H9/H10 e rodar a regressão afetada, incluindo e2e da Cobrinha. H7, H8 e H11 tiveram aceite humano e entram em regressão se a correção tocar o fluxo compartilhado. PALCO 08D segue após o reaceite e os lotes pendentes do 08B.

## Critérios

- [x] HOM-08F-01 — Cobrinha: toque em cabeça/corpo/cauda alinha com o desenho; cobra bloqueada tem retorno visível; após sair da pausa o toque volta a valer
- [x] HOM-08F-02 — e2e da Cobrinha encontra alvos pelo cenário carregado e mantém bloqueio/saída/conclusão (inclui a variante da antiga casa 34) — PASS anterior `--cobrinha` 2/2; nesta sessão e2e ambiente BLOCKED (Playwright/EPERM); `check-e5` + testes de revisão PASS
- [x] HOM-08F-03 — Médio inicia com 6; Fácil 11–15 com 6 cobras **aceito pelo Produto** (2026-12-08, opção 1 — régua intacta; teto ≤5 descartado nesta entrega)
- [x] HOM-08F-04 — Orquestra Médio+: 6 instrumentos visíveis com nota; resposta com o mesmo tom/destaque; indicação quando o áudio está silenciado
- [x] HOM-08F-05 — Ligue os Pontos com linguagem visual de lua/estrelas/floresta (padrão Estrelas), pontos/números/traço legíveis em retrato e paisagem
- [x] HOM-08F-06 — Reaceite humano no aparelho de H6/H9/H10

## Portões

**QG-1:** PASS — `sha256:e2a832122bf0aac8362e643cad4f454430d73595448d970fe0327fb55a7491ee`  
**QG-2:** PENDENTE_ENTREGA (`qg2NoTicket` não acionado)  
**Verificador:** PASS — revisão H6/H9/H10 no código  
**E2e Cobrinha:** PASS histórico (`--cobrinha` 2/2). Reexecução nesta sessão bloqueada por Chromium/EPERM no ambiente do agente — revalidar fora do sandbox no reaceite.

### Roteiro de reaceite (aparelho) — HOM-08F-06

Conta fictícia. Comparar com Sudoku/Estrelas no chrome. Registrar aparelho, nível e fase.

## 08F-H6 — Ligue os pontos (tema)
- **Passos:** Abrir Fácil; observar fundo (lua/estrelas/floresta); ligar alguns pontos; pausar. Conferir placa (nome + fase) e abertura de Como jogar.
- **Esperado:** linguagem noturna da Trilha; pontos/números/traço legíveis; HUD madeira; instrução só na ajuda.
- **Status:** PASS — coberto pelo aceite geral do 08F em 09/12/2026

## 08F-H9 — Cobrinha (toque)
- **Passos:** Abrir fase com várias cobras; tocar cabeça/corpo/cauda; tentar saída bloqueada; pausar e continuar; liberar ordem correta. Observar saída recortada na borda.
- **Esperado:** toque acerta a cobra desenhada; bloqueio com contorno + mensagem (sem quadros por célula); saída não vaza do tabuleiro; após pausa o toque volta.
- **Status:** PASS — coberto pelo aceite geral do 08F em 09/12/2026

## 08F-H10 — Orquestra (Médio+)
- **Passos:** Abrir Médio; contar 6 cartões com nota/instrumento/nome (sem animal); ouvir/ver sequência; silenciar som nas comemorações e repetir.
- **Esperado:** 6 alvos com nota uma vez; mesmo tom/destaque; aviso visual com som desligado.
- **Status:** PASS — coberto pelo aceite geral do 08F em 09/12/2026

**mensagemCommit:** |
  fix(jogos): alinha Cobrinha e Orquestra aos protótipos do 08F

  Recorta a saída da Cobrinha, troca o bloqueio por contorno e mensagem,
  e deixa a Orquestra com nota/instrumento/nome uma vez por cartão.

## Retorno no aparelho e referências aprovadas

- **H9 — Cobrinha.** A saída ultrapassou a área jogável e o bloqueio desenhou vários quadros. Seguir o [protótipo aprovado](https://chatgpt.com/library?file_id=libfile_58234c1cc37c819195c0b155e662fbcf&account_id=personal). Recortar a saída no limite do tabuleiro e sinalizar o bloqueio com contorno e mensagem, sem bordas por célula. Conferir alinhamento do toque em cabeça, corpo e cauda. As quantidades do protótipo são amostras; permanece a decisão registrada em HOM-08F-03. **Revisão aplicada no código** (`overflow: hidden`, mensagem `data-bloqueio`).
- **H10 — Orquestra.** Havia imagens e rótulos sobrepostos. Seguir o [protótipo aprovado](https://chatgpt.com/library?file_id=libfile_6357c866027c8191be300b7a31f741cf&account_id=personal). Exibir um instrumento, nome e nota uma vez por cartão, sem animais. Usar a mesma nota e o mesmo timbre na apresentação e no toque. Validar quatro cartões no Fácil, seis desde o Médio e feedback visual com o som desligado. **Revisão aplicada no código** (Pixi só fundo; HTML com nota/instrumento/nome).
- O aceite é dos protótipos. Retestar H9/H10 na aplicação em celular após a revisão. H6 recebeu novo achado de layout: a instrução do traçado ocupava a placa do título.

- **H6 — título e instruções.** A placa de Ligue os Pontos mostra o nome do jogo e o número da fase. O texto específico do traçado fica em Dica / Como jogar. Confirmar na fase 4 e em tela estreita, verificar a abertura da ajuda e revisar os demais motores conforme a regra geral do spec. **Código alinhado**; resultado da homologação continua aberto.

### Novo retorno do aparelho

- H9: toque e retorno de bloqueio aprovados. Fases 1 e 8 ainda exibiam cabeças e segmentos cortados em repouso. Ajustado o desenho para o centro de cada célula e reduzida a cabeça conforme a referência. Revalidar repouso nas bordas e saída em movimento.
- H10: reprovado por ausência de imagens e som. Restaurados os ícones, nomes de instrumentos e timbres do protótipo. A sequência aguarda a retomada do Web Audio e informa indisponibilidade. Revalidar apresentação e resposta com som habilitado e confirmar o comportamento silenciado.
