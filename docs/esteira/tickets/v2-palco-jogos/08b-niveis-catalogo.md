# 08B — Aplicar níveis e variantes ao catálogo

**Demanda:** V2-PALCO · **Status:** COMPLETED · **Depende de:** 08A com aceite do piloto (homologado 2026-12-08).
**Fecha entrega:** sim
**Base:** 256c62c · **Costura:** `niveis-catalogo` (calibração) + catálogo composto + check/smoke E5.

Completar os quatro níveis e as 15 fases da Cobrinha. Estender o contrato do 08A a todos os jogos ativos DOM e 2D em lotes por motor. Reutilizar mapa, seletor, regras de progressão, persistência e testes comuns. Cada motor fornece as variantes e a calibração por nível. Manter um único mapa por título, com sua identidade visual.

Cada novo jogo, inclusive uma reposição da Curadoria, integra o contrato desde seu ticket de implementação. Os protótipos independentes podem seguir em paralelo e já mostram a referência visual quando incluem navegação de fases. A integração operacional de cada reposição depende do contrato validado em 08A e é validada junto da sua homologação. Jogos arquivados ficam fora da migração de jogabilidade, com histórico preservado.

## Aceite

Inventariar os títulos efetivamente ativos e registrar cobertura por jogo e motor. Validar quatro níveis, 15 fases, variantes jogáveis, progressão de dificuldade, bloqueios, estrelas e retomada. Conferir retrato, paisagem e teclado. Cobrir os novos títulos no aceite integrado de V2-EXPERIENCIA 07.

### Cobertura técnica (14 ativos)

| Jogo | Motor | Fases × níveis |
|---|---|---|
| memoria | memoria | 15 × facil,medio,dificil,expert |
| labirinto | labirinto | 15 × facil,medio,dificil,expert |
| entrega-jardim | labirinto | 15 × facil,medio,dificil,expert |
| historias-cenas | ordenacao | 15 × facil,medio,dificil,expert |
| sudoku-figuras | sudoku | 15 × facil,medio,dificil,expert |
| forme-palavra | ordenacao | 15 × facil,medio,dificil,expert |
| menor-maior | ordenacao | 15 × facil,medio,dificil,expert |
| letra-inicial | escolha | 15 × facil,medio,dificil,expert |
| ligue-pontos | tracado | 15 × facil,medio,dificil,expert |
| trilha-estrelas | estrelas | 15 × facil,medio,dificil,expert |
| jardim-cristais | cristais | 15 × facil,medio,dificil,expert |
| cobrinha-no-saida | cobrinha | 15 × facil,medio,dificil,expert |
| orquestra-bosque | orquestra | 15 × facil,medio,dificil,expert |
| feira-quintal | feira | 15 × facil,medio,dificil,expert |

Calibração: deslocamento de fase Médio +5, Difícil +8, Expert +10 (teto 15); Fácil na raiz. atalho único até homologação pedir por motor.

## Execução no Claude Code

Executar /implementar após o piloto. Usar os critérios compartilhados de 08 e 08A. Homologar em lotes e consolidar as evidências na entrega existente.

**QG-1:** PASS — `sha256:91ac0dc47b8c26e2059579fea56f5ffa22612dcab273aa4b2fb2ba2d5d09500f` ([evidência](../../evidencias/V2-PALCO/qg1-2026-12-08T22-12-36-537Z.json))

**QG-2:** PASS — entrega `sha256:91ac0dc47b8c26e2059579fea56f5ffa22612dcab273aa4b2fb2ba2d5d09500f` ([evidência](../../evidencias/V2-PALCO/qg2-2026-12-08T22-18-38-777Z.json))

**Verificador:** PASS — inventário 14 ativos, REJ-01/02/03, smoke-e5 85/85 com cadeia até Expert.

**Homologação:** PARCIAL — retornos 2026-12-08; lotes H6–H11 REPROVADOS → [08E](08e-correcao-homologacao-08b.md). H1–H3, H5, H12–H14 ainda PENDING_HUMAN. Consolidar no EXPERIENCIA 07.

### Roteiro (aparelho)

Por lote: abrir o jogo com conta fictícia → seletor Fácil/Médio/Difícil/Expert → jogar 1–2 fases no Fácil e 1 no Médio → conferir bloqueio dos níveis ainda fechados, estrelas e retomada. Amostra em paisagem e teclado em pelo menos um lote 2D e um DOM.

| ID | Lote | Status | Retorno |
|---|---|---|---|
| 08B-H1 | Memória | PENDING_HUMAN | |
| 08B-H2 | Labirintos + Entrega | PENDING_HUMAN | |
| 08B-H3 | Histórias + Palavras + Números | PENDING_HUMAN | |
| 08B-H4 | Sudoku | PASS | Responsável 2026-12-08 — pausa/fluxo ok (referência para 08E) |
| 08B-H5 | Letras | PENDING_HUMAN | |
| 08B-H6 | Pontos | REPROVADO | Responsável 2026-12-08 — layout antigo |
| 08B-H7 | Estrelas | REPROVADO | Responsável 2026-12-08 — pausar + Ver trilha: painel de opções não some |
| 08B-H8 | Jardim | REPROVADO | Responsável 2026-12-08 — pausa: fundo branco, botões desorganizados |
| 08B-H9 | Cobrinha (além do piloto 08A: Expert + 15 fases) | REPROVADO | Responsável 2026-12-08 — pausa quebrada; pedir mais cobrinha a cada 5 fases, menor |
| 08B-H10 | Orquestra | REPROVADO | Responsável 2026-12-08 — pausa quebrada; Médio+: 6 imagens + notas dó–ré–mi… em melodia |
| 08B-H11 | Feira | REPROVADO | Responsável 2026-12-08 — pausa quebrada; Conferir pedido deve ir à próxima fase |
| 08B-H12 | Calibração única (+5/+8/+10) — dificuldade “sobe” de verdade? | PENDING_HUMAN | |
| 08B-H13 | Acesso negado sem autorização na criança | PENDING_HUMAN | |
| 08B-H14 | Falha de rede sem falso sucesso | PENDING_HUMAN | |

**Fingerprint:** `sha256:91ac0dc47b8c26e2059579fea56f5ffa22612dcab273aa4b2fb2ba2d5d09500f`

**mensagemCommit:** |
  feat(jogos): quatro níveis em todos os títulos ativos

  Enriquece o catálogo composto com Médio, Difícil e Expert por
  deslocamento de fase, completa a Cobrinha e fecha a entrega do V2-PALCO.
