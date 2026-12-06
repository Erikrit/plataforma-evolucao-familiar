# 05 — Jogos em DOM no palco (absorve o ticket 01a de V2-JOGOS-2D)

04B aprovado pelo responsável no celular em 06/12/2026. Próximo trabalho: V2-PALCO 05 por lotes com DIF-01 a 10.

**Dificuldade progressiva · decisão L3 de 06/12/2026 · DIF-01 a 10 (A/A/A/C/B/A/B/A/A/B).** Esta revisão prevalece sobre regras anteriores de mundos e tempo. Um cenário por título, 15 fases iniciais e dificuldade crescente. Bosque do Crepúsculo nas 15 fases da Trilha, com obstáculos e percursos existentes. Vale da Lua e Reino dos Cristais ficam para expansão. O catálogo exibe apenas conclusão. A seleção e a retomada ficam no jogo.

- Tempo obrigatório em todos os jogos desde a fase 1, inclusive repetições, sem opção de desativar. Usar a mesma regra em todos os motores, com tempo-base calibrado por fase. Iniciar na primeira ação válida. Suspender em pausa, dica, instruções, carregamento ou segundo plano, sem descontar duas vezes pausas sobrepostas. Indicador circular discreto com segundos legíveis, contraste, texto acessível e movimento reduzido.
- Ao zerar, encerrar a tentativa e oferecer nova tentativa ou saída. Sem avanço, bônus ou perda de progresso anterior. Objetivo atingido antes do limite congela o tempo até a confirmação, inclusive em reenvio. Após cada par de expirações consecutivas na mesma fase e pessoa, somar 20% do tempo-base até +60% (2/4/6 expirações). Reinício manual não conta como expiração. Limpar a ajuda após sucesso.
- DIF-07 usa estrelas visuais por fase. Aplicar EST-01 a EST-05 conforme E5-F06 e E5-F04 da especificação de Desenvolvimento.
- DIF-10: desenvolver a contagem compartilhada junto aos lotes visuais do 05. Incluir a Trilha na integração e regressão da mesma entrega. Testar primeira e última fase, limite exato, pausas sobrepostas, 2/4/6/8 expirações, retomada, teclado e confirmação tardia. Homologar tempos e dificuldade por jogo antes de liberar.


> **06/12/2026 · [Revisão vigente](04b-fidelidade-visual.md)** — Executar somente V2-PALCO 04B (04b-fidelidade-visual). 04 reprovado visualmente no celular. Aguardar aceite humano da implementação 04B antes de 05 e V2-JOGOS-2D 03–06. Prevalece sobre trechos anteriores sobre ordem, arte, catálogo e orçamento.

**Demanda:** `V2-PALCO` · **Status:** PENDING · **Depende de:** 04B **homologado pelo responsável no aparelho** e 01B integrado · **Risco:** médio.

**Fonte:** [spec](spec.md) e [ADR-020](../../../arquitetura/DECISOES.md).

**Entrega:** Tema, cena de borda a borda, controles imersivos e retorno em CSS/SVG por motor (PAL-07 + PAL-IM), em lotes, **sem barra superior/inferior genérica**. A tabela de motores e jogos cobertos é a do [ticket 01a](../v2-jogos-2d/01a-perfil-jogos-existentes.md), agora absorvido aqui: memória, labirinto, ordenação, sudoku, robô, escolha, cores, contagem, classificação, diferenças e traçado. Primeiro lote de referência: Ligue os pontos e Memória de figuras (o 01B terá feito a prova de encaixe; **não reimplementar o mesmo HUD/tema**). Seguir com os demais motores em **lotes de 2–3**, validação curta por motor e identidade temática própria, sem reutilizar a mesma arte genérica.

**Aceite:** PAL-07; PAL-ACE-01, 02 e 05; **J2D-VIS-ACE-01 a 03** em cada motor (transferidos do 01a); `check:e5`, `smoke:e5` e `check:peso-2d` sem regressão.

### Aceite de EST-01 a EST-05

- Validar resultados exatamente em 50% e 75% do tempo-base e logo acima de cada limiar. Com tempo extra, confirmar uma estrela ao concluir acima do tempo-base e dentro do limite adaptado.
- Validar conclusão rápida após dica, expiração, abandono e reinício. O limite de dica vale para a tentativa que a usou.
- Repetir com desempenho menor, igual e maior. Conferir melhor avaliação persistida, primeira descoberta única e saldo resgatável intacto, inclusive em reenvios e conclusões concorrentes. Cobrir a exibição no jogo e a distinção dos itens coletados na Trilha.

## Execução no Claude Code

Um ticket por sessão. `/implementar` este ticket (tdd, QG-1, revisao-codigo, verificador; QG-2 só se casar com qg2NoTicket). Preservar progresso, saldo e histórico. Commit e publicação são do humano.

## Complemento obrigatório — identidade própria (2026-12-05)

**Pré-requisito:** ticket 01B e portão 04B homologados. **Opção A aprovada:** não reaplicar uma casca única com a mesma cor em onze motores. Compartilhar semântica e acessibilidade de Sair, Dica, Como jogar, progresso, pausa/reinício e estados, mas desenhar **paleta, cenário, aparência de controles e resposta visual coerentes por jogo**. Usar CSS/SVG/elementos próprios ou gratuitos com licença conferida, sem Pixi desnecessário nos jogos DOM. Abrir lotes por motor com demonstração real, capturas em retrato/paisagem e PAL-IM-ACE antes de avançar. O primeiro lote de prova (Ligue os pontos e Memória) **não** representa aprovação automática dos demais.

Ordem proposta após aceite artístico por título e portão 04B, com validação por lote: Traçado (regressão) + Memória, Escolha + Contagem, Labirinto + Cores, Ordenação + Classificação, Sudoku + Robô + Diferenças. Resolver apresentação por jogo.id, compartilhar comportamento por motor.
