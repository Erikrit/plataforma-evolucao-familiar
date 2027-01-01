# 04 — Progressão e interação simultânea válida da Cobrinha

**O que entregar:** Calibrar o raciocínio de bloqueios e permitir que saídas independentes não travem globalmente toda a partida.

**Bloqueado por:** 01

**Status:** COMPLETED técnico — 17/12/2026, fluxo manual. Base rebaseada para 283aafda90dc0430c5d14515ee2eec85345d6654 (= origin/develop, após os commits humanos 6b9991b e 283aafd; autorizado pelo Presidente); QG-1 nessa base PASS 9/9 (`sha256:6da99803eef9a85f91623dce458cef5182cdea32287fd784e042c9755b273db0`, `qg1-2026-12-17T09-57-17-288Z.json`) e verificador PASS sobre o delta. Verificação integral anterior desde a base c4183948266c19f008aa12e0e6be6d7ae545622b: Tabuleiros próprios de Médio, Difícil e Expert pela curva decidida; título migrado na régua estrita (Cobrinha com 0 achados); aviso de espera por decisão do Presidente. QG-1 PASS 9/9 (`sha256:44c3f853af3ac2916b003ba01588fdc9876d7b5cca4eddb644076a6ed07d8b85`, `docs/esteira/evidencias/PILOTO-01/qg1-2026-12-17T00-58-33-637Z.json`); e2e-partida-2d PASS com o mesmo fingerprint (`checagem-e2e-partida-2d-2026-12-17T01-02-25-154Z.json`); revisão (Padrões sem violação; Especificação corrigida) e verificador PASS. Aceite humano no ticket 19: amostras 1/8/15 por nível, incluindo Fácil f4 v1 e f9 v1, e legibilidade de até 48 segmentos.

**QG-2:** PENDENTE_ENTREGA (fechamento no ticket 19).

**mensagemCommit:** `feat(jogos): progressão real na Cobrinha e saídas que não travam a partida` (texto completo em `ticketAtivo.mensagemCommit`).

**Histórico (15/12):** Curva de Médio, Difícil e Expert decidida pelo Conselho e aprovada pelo Presidente (ver Decisões de implementação). Já está na árvore, sem commit: saídas simultâneas da Cobrinha (`partida.ts`, `tabuleiro.tsx`, `cena.ts`) com testes no `check-cobrinha.mjs` e o e2e atualizado (ainda não executado). Fácil f4 v1 e f9 v1 foram trocadas conforme a decisão do Presidente, com as mesmas métricas das repetidas: f4 com 4 cobras, bloqueios 2, profundidade 2 e 13 segmentos; f9 com 5 cobras, bloqueios 4, profundidade 3 e 18 segmentos; nas duas, 4 lados. O check-e5 passou, typecheck e lint estão limpos, e o Fácil passa inteiro em `regua:niveis`. Falta gerar os tabuleiros próprios de Médio, Difícil e Expert pela curva decidida; depois portões, revisão e verificador.

**Retomada manual (16/12/2026):** o commit `6b9991bd` contém alterações de implementação da Cobrinha. As observações de trabalho sem commit acima são históricas. Conferir o delta, escopo, critérios e testes reais antes de corrigir ou concluir; não recomeçar nem inferir PASS. Estado READY preservado.

**Reserva encerrada:** decisão do Presidente em 16/12/2026 (EST-F0-D01 A); seguir fluxo manual vigente conforme estado e fila. Tickets COMPLETED não são reabertos.

**Faixa delegada:**
- Desenvolvimento decide: nomes e estrutura internos do código; organização dos testes; mensagens de log e diagnóstico; separação do estado de saídas em andamento; ordem das animações sem mudar a regra
- Especialistas: progressão entre fases e níveis → especialista-jogos; dificuldade adequada à idade → desenvolvimento-infantil; feedback de toque bloqueado → ux-ui; teclado, movimento reduzido e alvos de toque → inclusao-seguranca
- Presidente: aceite no aparelho; trocar cenário, personagem, mecânica ou regra de estrelas; reduzir a lista fiscalizada ou um critério deste ticket; mudar o Fácil já aceito ou o Médio começando com seis

**Costura:** `catalogo-jogos-cobrinha-v2.mjs`, `jogos/cobrinha/partida.ts`, `tabuleiro.tsx`, cena e testes de solução/e2e.

**Risco:** medio

**Fonte funcional:** [M03 §18](../../../modulos/03-desenvolvimento-laurinha/ESPECIFICACAO.md#18-piloto-do-conselho--progressão-ajuda-e-controles-p03). Os critérios abaixo especificam evidências de execução da fonte aprovada; não reabrem as decisões anteriores.

## Escopo técnico e limites

Preservar HOM-08F-03, o Médio começando com seis, o Fácil já aceito e as validações de toque/cena. Medir dependências, profundidade, opções livres e geometria da solução. Investigar o bloqueio global `emSaida`: separar estado de saídas em andamento da presença/colisão e do clique; implementar uma solução que permita aceitar outra saída independente sem atravessar cobra presente/obstáculo ou concluir prematuramente. Toque não pode se perder por esperar só o término de animação; se houver conflito real, devolver feedback específico. Checar pausa/reinício/conclusão única, alvos em cabeça/corpo/cauda e recorte. Não usar concorrência indiscriminada de animações sem testar a consistência lógica.

## Critérios

- [ ] PIL-P03-01/05 — Os 4×15 casos e variantes passam solução, dependências e progressão (Médio começa com seis; Difícil não volta a ser mais fácil na mesma fase); amostras no aparelho em 1/8/15 por nível; título migrado para fiscalização estrita.
- [ ] PIL-P03-08 — Reproduzir e automatizar saída A em animação seguida de toque em B com escape livre e distinto: B é atendida sem aguardar saída visual de A. Cobra bloqueada real não atravessa obstáculo; toques repetidos na mesma não removem duas vezes nem contabilizam duas conclusões.
- [ ] PIL-P03-08 — Pausar/reiniciar durante saídas, testar movimento reduzido, toque cabeça/corpo/cauda, teclado, bloqueio/feedback, saída recortada e conclusão única após servidor. Preservar progresso/estrelas; atualizar e2e afetado sem enfraquecer asserts.

## Decisões de implementação

- [mudar o Fácil já aceito ou o Médio começando com seis] Presidente, 15/12/2026 (opção 1): trocar só as 2 variantes repetidas do Fácil, nas fases 4 e 9, por tabuleiros novos e distintos, com a mesma quantidade de cobras e métricas iguais ou maiores; confirmar pela régua qual variante repete (o diagnóstico registrou v1, a pergunta v2). O restante do Fácil e o Médio começando com seis ficam intactos. As variantes trocadas entram nas amostras do aceite em aparelho do ticket 19.
- [separação do estado de saídas em andamento] `partida.ts`: o `emSaida` único virou o mapa `saindo`. A cobra que está saindo continua no tabuleiro até `finalizar`, não aceita novo toque e deixa de bloquear. Se o caminho de outra cobra cruza o corpo ou o trajeto dela, a outra é aceita com `aguarda` e começa quando ela sair, sem texto novo. Cobra parada no caminho continua sendo bloqueio real, com o aviso de hoje. Pausa, dica e aba oculta desfazem todas as saídas em andamento.
- [ordem das animações sem mudar a regra] `tabuleiro.tsx`: um só laço de quadros para todas as saídas, cada uma no próprio tempo (102 ms por passo). A que espera começa no quadro em que é liberada. No movimento reduzido a saída termina no mesmo toque. O foco só passa a outra cobra se estava na que saiu.
- [nomes e estrutura internos do código] `trajeto`, `liberada` e `emSaida` em `partida.ts`; `cena.pintar` recebe o mapa de avanços por cobra; atributo `data-saindo` nos botões para o e2e.
- [organização dos testes] Regras de simultaneidade, espera, bloqueio real, pausa, reinício e conclusão única no `check-cobrinha.mjs` (roda no `check-e5`), junto com a troca do Fácil f4/f9. O e2e sem movimento reduzido cobre A e B simultâneas, toque repetido, bloqueio real e espera; com movimento reduzido mantém a sequência.
- [progressão entre fases e níveis] Conselho, 15/12/2026 (pareceres especialista-jogos e desenvolvimento-infantil divergentes; síntese diretor-produto), aprovado pelo Presidente: opção 2 com salvaguardas, para os tabuleiros próprios de Médio, Difícil e Expert (6 cobras, grade 8x8). Verificável pela régua, por trilha e fase: profundidade e bloqueios não caem entre fases; profundidade sobe no máximo +1 por fase, e o início de um nível fica igual ou +1 ao fim do anterior; na mesma fase, profundidade e bloqueios crescem estritamente de nível a nível; faixas de profundidade Médio 3–4, Difícil 4–5, Expert 5; profundidade 6 vetada (com 6 cobras vira ordem única e contradiz "opções livres"); Expert com `livres` ≥ 2; segmentos entre 26 e 48 (≤ 75% da grade), sem obrigação de crescer; 4 lados e `maxBloqueios` ≥ 2; Médio f1 ≥ Fácil f15 (bloqueios 8, profundidade 3). Descartadas: opção 1 (+4 segmentos por nível levaria o Expert f13 a ~62/64 casas, alvos ilegíveis) e opção 3 (cadeia única). Se a geração provar inviabilidade na grade aprovada, encaminhar só essa decisão ao Presidente. Pendente, não bloqueante: legibilidade de 48 segmentos no aparelho, junto das amostras 1/8/15.

- [feedback de toque bloqueado] Presidente, 16/12/2026, na revisão de especificação (M03 §18 pede "feedback de bloqueio ou de espera específica"): a espera deixa de ser silenciosa. Aviso curto na mesma faixa de status do bloqueio (`role="status"`, `data-espera`), por exemplo "A laranja espera a roxa sair.", que some quando a cobra começa a andar ou quando pausa, dica ou reinício desfazem as saídas. O aviso de bloqueio tem prioridade na faixa. Substitui o "sem texto novo" da decisão de separação do estado.
- [progressão entre fases e níveis] Leitura adotada na implementação (16/12/2026): o crescimento estrito na mesma fase vale entre Médio, Difícil e Expert. O Fácil f12/f14 tem profundidade 4, e incluí-lo tornaria a curva inviável. A ligação com o Fácil fica em "Médio f1 ≥ Fácil f15" e na régua. Com o Expert fixo em 5, a profundidade fica 3 no Médio, 4 no Difícil e 5 no Expert em todas as fases. Bloqueios: 8→10 no Médio, 9→11 no Difícil e 10→12 no Expert. Os segmentos (27–48) crescem dentro de cada bloco de bloqueios iguais.

## Execução no Claude Code

Após as dependências internas, com PILOTO-01 ativo, seguir `/implementar` para este ticket, usando TDD conforme costura, revisão de código, verificador, QG-1 e evidências/fingerprints reais da esteira. QG-2 por ticket somente se acionar `qg2NoTicket`; do contrário QG-2 como entrega no fechamento 19. Não modificar arquitetura ou requisitos fora do recorte; preservar dados fictícios no ensaio e histórico real, sem operação destrutiva. Entregar mensagem de commit e roteiro de homologação aplicável, com publicação controlada em develop após portões; sem deploy automático.
