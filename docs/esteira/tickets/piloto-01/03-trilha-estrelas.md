# 03 — Progressão real da Trilha das Estrelas

**O que entregar:** Variar percursos e obstáculos do Bosque do Crepúsculo com complexidade demonstrável e progressão por fase e nível, sem trocar cenário ou mecânica.

**Bloqueado por:** 01

**Status:** COMPLETED técnico — base 9dc046b1e2b7c5ea662c283df01638cc99e60d78. A sessão orquestrada estourou o prazo (15/12) e o Presidente mandou concluir no fluxo manual. QG-1 PASS 9/9 (`sha256:b60b0b82c938844655c4e14113b2a6a3d5a9b74f46044ce9f3a59d00a38dd202`), verificador PASS. O aceite no aparelho fica no ticket 19.

**QG-2:** PENDENTE_ENTREGA (fechamento no ticket 19).

**mensagemCommit:** `feat(jogos): progressão real na Trilha das Estrelas nos quatro níveis` (texto completo em `ticketAtivo.mensagemCommit`).

**Reservado:** bloco do piloto supervisionado da EST-V3 (03, 04 e 05), decisão do Presidente em 14/12/2026. Não implementar pelo fluxo atual; o próximo ticket manual segue a fila sem estes três.

**Faixa delegada:**
- Desenvolvimento decide: nomes e estrutura internos do código; organização dos testes; mensagens de log e diagnóstico; posição de pedras e obstáculos dentro da régua aprovada; ajuste de geometria com teste de resolubilidade
- Especialistas: progressão entre fases e níveis → especialista-jogos; dificuldade adequada à idade → desenvolvimento-infantil; legibilidade do percurso e do HUD → ux-ui; movimento reduzido e retrato/paisagem → inclusao-seguranca; lacuna de métrica da régua → especialista-jogos
- Presidente: aceite no aparelho; trocar cenário, personagem, mecânica ou regra de estrelas; reduzir a lista fiscalizada ou um critério deste ticket

**Costura:** `catalogo-jogos-estrelas-v2.mjs`, motor estrelas e régua; partida 2D no aparelho.

**Risco:** medio

**Fonte funcional:** [M03 §18](../../../modulos/03-desenvolvimento-laurinha/ESPECIFICACAO.md#18-piloto-do-conselho--progressão-ajuda-e-controles-p03). Os critérios abaixo especificam evidências de execução da fonte aprovada; não reabrem as decisões anteriores.

## Escopo técnico e limites

Praticar a métrica/solução composta do motor: trajetória efetiva, alternativas e desvio de obstáculos que realmente dificultam, não simplesmente contagem de pedras. Comparar a variante mais fácil e eliminar as repetições que simulam desafio maior. Conservar personagem e HUD; não criar mundo novo. Migrar o título na lista fiscalizada quando todos os casos passarem. Se houver lacuna de métrica ou necessidade de ajuste de geometria, ajustar com testes de resolubilidade e regressão.

## Critérios

- [x] PIL-P03-01/04 — Todas as 4×15 fases e variantes são distintas nos critérios de desafio, resolúveis, e passam progressão nos dois eixos; obstáculos relevantes e dificuldades mensuráveis sem percurso impossível. *Evidência: a régua estrita passa; o teste de relevância mostra que toda pedra fixa e a pedra que rola mudam o caminho; nenhum cenário se repete entre fases e níveis.*
- [ ] PIL-P03-04 — Bosque do Crepúsculo, personagem, regras de tempo/estrelas, controles e retomada permanecem; conferir amostras/fases de fronteira 1/8/15 por nível, incluindo movimento reduzido e retrato/paisagem. *Parte automática feita: o check-e5 simula os 4 níveis × 15 fases × 2 variantes, em retrato e paisagem, com e sem movimento reduzido. O aceite no aparelho está em PENDING_HUMAN no ticket 19. Observar lá duas pedras que mudam pouco o caminho: Médio f3 v1 e Médio f11 v1.*
- [x] PIL-P03-01 — Fiscalização estrita ativa para Trilha das Estrelas; não regressão em jogos/serviços afetados e registro de evidências reais. *Evidência: `trilha-estrelas` entrou em `regua-niveis-migrados.json`; check-e4, check-e5, regua-jogos e smoke-lan-sug passaram no QG-1.*

## Decisões de implementação

- [nomes e estrutura internos do código] Cenários com pedras saem de `apps/api/prisma/catalogo-jogos-estrelas-niveis.mjs` (`configuracaoGerada(nivel, fase)`), gerador determinístico por semente; o catálogo `catalogo-jogos-estrelas-v2.mjs` grava Médio/Difícil/Expert em `configuracao.niveis`, como Histórias no ticket 02.
- [posição de pedras e obstáculos dentro da régua aprovada] Cada pedra fixa fica no meio de um dos trechos mais longos do menor percurso de coleta; pedras fixas por trilha (fases 1–5 / 6–10 / 11–15): Fácil 0 / 1,2,3,3,3 / 3; Médio 2/3/3; Difícil 3/4/4; Expert 4/5/5. Pedra que rola só nas fases 11–15, em todos os níveis, com o alcance do Fácil (14, 18, 22, 24, 26), raio 0,045 e velocidade por fase 1,15–1,24 (antes 1,09–1,24 por cenário, dentro da mesma faixa). Raio e comprimento do percurso crescem com a posição na trilha e com o nível.
- [posição de pedras e obstáculos dentro da régua aprovada] Fácil 1–5 (clareira sem pedras) intacto; Fácil 6–15 regenerado, porque o teste de relevância achou pedras decorativas na raiz. Com isso as referências do Laboratório nas fases 8 e 13 (variante 1) deixam de existir; a da fase 1 continua. Contagem de pedras da raiz igual à anterior: tempos inalterados.
- [posição de pedras e obstáculos dentro da régua aprovada] Como no ticket 02, os níveis de cima ficam abaixo da cópia deslocada antiga (sem pedra que rola antes da fase 11), sempre acima do nível de baixo na mesma fase; registrado em `regua-niveis-migrados.json`.
- [ajuste de geometria com teste de resolubilidade] Filtros do gerador: folgas de largada, estrelas e entre pedras (passagem ≥ 0,12 além dos raios); cada pedra só corta o próprio trecho; ordem planejada melhor que as outras com folga, já somando os desvios estimados (tangente + arco) e medida na grade octil da régua; pedra cobre a faixa de caminhos de mesmo comprimento da grade. Resolubilidade conferida pela régua e pela simulação web.
- [nomes e estrutura internos do código] A saída do gerador fica congelada em `catalogo-jogos-estrelas-niveis-dados.mjs` e é regravada por `npm run estrelas:gerar -w @pef/api`. O catálogo lê só esses dados: a importação caiu de cerca de 19 s para 0,3 s, sem mudar o conteúdo (o hash do catálogo continua igual). `regua-niveis.test.mjs` confere que os dados são a saída do gerador.
- [organização dos testes] Relevância das pedras (fixas e trecho da que rola) e níveis próprios no catálogo de origem em `regua-niveis.test.mjs`; simulação web das 4×15×2 configurações em retrato/paisagem e com/sem movimento reduzido no `check-e5.mjs`.

## Decisões do Presidente (15/12/2026)

- As fases 8 e 13 do Fácil deixam de usar as Rotas e o Desafio de referência do Laboratório, porque uma pedra de cada era decorativa, o que a PIL-P03-04 proíbe. `JOGOS-2D-V2.md` (J2D-02, tabela de fases) foi ajustado. A referência da fase 1 (Exploração) continua.
- O aceite de dente de serra do ticket 02 vale também para a Trilha das Estrelas.

## Execução no Claude Code

Após as dependências internas, com PILOTO-01 ativo, seguir `/implementar` para este ticket, usando TDD conforme costura, revisão de código, verificador, QG-1 e evidências/fingerprints reais da esteira. QG-2 por ticket somente se acionar `qg2NoTicket`; do contrário QG-2 como entrega no fechamento 19. Não modificar arquitetura ou requisitos fora do recorte; preservar dados fictícios no ensaio e histórico real, sem operação destrutiva. Entregar mensagem de commit e roteiro de homologação aplicável, com publicação controlada em develop após portões; sem deploy automático.
