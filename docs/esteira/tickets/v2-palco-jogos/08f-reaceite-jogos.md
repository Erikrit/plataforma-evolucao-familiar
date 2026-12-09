# 08F — Reaceite de Pontos, Cobrinha e Orquestra

**Status:** Entrega técnica anterior reprovada em H9/H10. Protótipos corretivos aprovados. Revisão de implementação pendente. HOM-08F-06 aberto.

**Base:** 411f354 · **Fingerprint:** sha256:11ee6e725a3a723b43815004cfeb183e66fc01b8ee2cbd042aa211a735049b21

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
- [x] HOM-08F-02 — e2e da Cobrinha encontra alvos pelo cenário carregado e mantém bloqueio/saída/conclusão (inclui a variante da antiga casa 34) — `e2e:partida-2d --cobrinha` 2/2 PASS
- [x] HOM-08F-03 — Médio inicia com 6; Fácil 11–15 com 6 cobras **aceito pelo Produto** (2026-12-08, opção 1 — régua intacta; teto ≤5 descartado nesta entrega)
- [x] HOM-08F-04 — Orquestra Médio+: 6 instrumentos visíveis com nota; resposta com o mesmo tom/destaque; indicação quando o áudio está silenciado
- [x] HOM-08F-05 — Ligue os Pontos com linguagem visual de lua/estrelas/floresta (padrão Estrelas), pontos/números/traço legíveis em retrato e paisagem
- [ ] HOM-08F-06 — Reaceite humano no aparelho de H6/H9/H10

## Portões

**QG-1:** PASS — `sha256:11ee6e725a3a723b43815004cfeb183e66fc01b8ee2cbd042aa211a735049b21`  
**QG-2:** PENDENTE_ENTREGA (`qg2NoTicket` não acionado)  
**Verificador:** PASS — decisão Produto (opção 1) fecha HOM-08F-03; HOM-08F-06 PENDING_HUMAN  
**E2e Cobrinha:** PASS (`--cobrinha` 2/2). Suite integral falhou depois em Feira (`Novo pedido.` timeout) — fora do escopo 08F (H11 já PASS humano).

### Roteiro de reaceite (aparelho) — HOM-08F-06

Conta fictícia. Comparar com Sudoku/Estrelas no chrome. Registrar aparelho, nível e fase.

## 08F-H6 — Ligue os pontos (tema)
- **Passos:** Abrir Fácil; observar fundo (lua/estrelas/floresta); ligar alguns pontos; pausar.
- **Esperado:** linguagem noturna da Trilha; pontos/números/traço legíveis; HUD madeira.
- **Status:** PENDING_HUMAN

## 08F-H9 — Cobrinha (toque)
- **Passos:** Abrir fase com várias cobras; tocar cabeça/corpo/cauda; tentar saída bloqueada; pausar e continuar; liberar ordem correta.
- **Esperado:** toque acerta a cobra desenhada; bloqueio com realce visível; após pausa o toque volta.
- **Status:** PENDING_HUMAN

## 08F-H10 — Orquestra (Médio+)
- **Passos:** Abrir Médio; contar 6 instrumentos com notas; ouvir/ver sequência; silenciar som nas comemorações e repetir.
- **Esperado:** 6 alvos com nota; mesmo tom/destaque; aviso visual com som desligado.
- **Status:** PENDING_HUMAN

**mensagemCommit:** |
  fix(jogos): realinha toque da Cobrinha e tema da Orquestra/Pontos

  Corrige o desalinhamento CELULA/toque da Cobrinha, reforça notas e mute
  na Orquestra e aplica a linguagem noturna da Trilha em Ligue os Pontos.

## Retorno no aparelho e referências aprovadas

- **H9 — Cobrinha.** A saída ultrapassou a área jogável e o bloqueio desenhou vários quadros. Seguir o [protótipo aprovado](https://chatgpt.com/library?file_id=libfile_58234c1cc37c819195c0b155e662fbcf&account_id=personal). Recortar a saída no limite do tabuleiro e sinalizar o bloqueio com contorno e mensagem, sem bordas por célula. Conferir alinhamento do toque em cabeça, corpo e cauda. As quantidades do protótipo são amostras; permanece a decisão registrada em HOM-08F-03.
- **H10 — Orquestra.** Havia imagens e rótulos sobrepostos. Seguir o [protótipo aprovado](https://chatgpt.com/library?file_id=libfile_6357c866027c8191be300b7a31f741cf&account_id=personal). Exibir um instrumento, nome e nota uma vez por cartão, sem animais. Usar a mesma nota e o mesmo timbre na apresentação e no toque. Validar quatro cartões no Fácil, seis desde o Médio e feedback visual com o som desligado.
- O aceite é dos protótipos. Retestar H9/H10 na aplicação em celular após a revisão. H6 recebeu novo achado de layout: a instrução do traçado ocupava a placa do título.

- **H6 — título e instruções.** A placa de Ligue os Pontos mostra o nome do jogo e o número da fase. O texto específico do traçado fica em Dica / Como jogar. Confirmar na fase 4 e em tela estreita, verificar a abertura da ajuda e revisar os demais motores conforme a regra geral do spec. O resultado da homologação continua aberto.
