# 05 — Jogos em DOM no palco (absorve o ticket 01a de V2-JOGOS-2D)

> **06/12/2026 · [Revisão vigente](04b-fidelidade-visual.md)** — Executar somente V2-PALCO 04B (04b-fidelidade-visual). 04 reprovado visualmente no celular. Aguardar aceite humano da implementação 04B antes de 05 e V2-JOGOS-2D 03–06. Prevalece sobre trechos anteriores sobre ordem, arte, catálogo e orçamento.

**Demanda:** `V2-PALCO` · **Status:** PENDING · **Depende de:** 04B **homologado pelo responsável no aparelho** e 01B integrado · **Risco:** médio.

**Fonte:** [spec](spec.md) e [ADR-020](../../../arquitetura/DECISOES.md).

**Entrega:** Tema, cena de borda a borda, controles imersivos e retorno em CSS/SVG por motor (PAL-07 + PAL-IM), em lotes, **sem barra superior/inferior genérica**. A tabela de motores e jogos cobertos é a do [ticket 01a](../v2-jogos-2d/01a-perfil-jogos-existentes.md), agora absorvido aqui: memória, labirinto, ordenação, sudoku, robô, escolha, cores, contagem, classificação, diferenças e traçado. Primeiro lote de referência: Ligue os pontos e Memória de figuras (o 01B terá feito a prova de encaixe; **não reimplementar o mesmo HUD/tema**). Seguir com os demais motores em **lotes de 2–3**, validação curta por motor e identidade temática própria, sem reutilizar a mesma arte genérica.

**Aceite:** PAL-07; PAL-ACE-01, 02 e 05; **J2D-VIS-ACE-01 a 03** em cada motor (transferidos do 01a); `check:e5`, `smoke:e5` e `check:peso-2d` sem regressão.

## Execução no Claude Code

Um ticket por sessão. `/implementar` este ticket (tdd, QG-1, revisao-codigo, verificador; QG-2 só se casar com qg2NoTicket). Preservar progresso, saldo e histórico. Commit e publicação são do humano.

## Complemento obrigatório — identidade própria (2026-12-05)

**Pré-requisito:** ticket 01B e portão 04B homologados. **Opção A aprovada:** não reaplicar uma casca única com a mesma cor em onze motores. Compartilhar semântica e acessibilidade de Sair, Dica, Como jogar, progresso, pausa/reinício e estados, mas desenhar **paleta, cenário, aparência de controles e resposta visual coerentes por jogo**. Usar CSS/SVG/elementos próprios ou gratuitos com licença conferida, sem Pixi desnecessário nos jogos DOM. Abrir lotes por motor com demonstração real, capturas em retrato/paisagem e PAL-IM-ACE antes de avançar. O primeiro lote de prova (Ligue os pontos e Memória) **não** representa aprovação automática dos demais.

Ordem proposta após aceite artístico por título e portão 04B, com validação por lote: Traçado (regressão) + Memória, Escolha + Contagem, Labirinto + Cores, Ordenação + Classificação, Sudoku + Robô + Diferenças. Resolver apresentação por jogo.id, compartilhar comportamento por motor.
