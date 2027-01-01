# 14w — Curadoria do catálogo e reconciliação dos planos de integração

**Status:** BLOCKED — adiado para depois da V3 ([GOV-JOG-28-02](../../ESTEIRA-JOGOS.md#gov-jog-28-02), 28/12/2026)

**Bloqueado por:** 14u, 14v, 14x, 14y

**Condição de liberação:** predecessores COMPLETED; decisão GOV-JOG-21-05 aprovada.

**Risco:** medio (decisão de produto/planejamento; sem implementar jogos)

Fonte obrigatória: [Esteira especializada de jogos](../../ESTEIRA-JOGOS.md). Um ticket por sessão.

## Entrega e critérios

- [ ] Consolidar o resultado dos pilotos 14u/14v conforme [GOV-JOG-22-01](../../ESTEIRA-JOGOS.md#gov-jog-22-01) e recomendar manter, ajustar ou estender o fluxo com base em custo, tempo, retrabalho e cobertura das provas.

- [ ] Conselho em atuação conjunta, liderado por Jogos/Diretor, usa evidências 14t/u/v, relatório 14a, catálogo oficial HEAD e parecer independente. Inventariar todos jogos ativos e previstos 15–18; referências positivas do Presidente: Sudoku, Canais, Do menor ao maior, Memória. Não reativar arquivados 14p/14q.
- [ ] Cada jogo recebe MANTER/AJUSTE FOCAL/REDESENHAR/RETIRAR/DEFERIR, com diferencial educativo, desafio real, acessibilidade, custo e prova ou limitação. Amostras reais focais nos casos ambíguos; não declarar PASS por configuração nem testar/reescrever integralmente todos aqui.
- [ ] Para cada jogo mantido ou novo, identificar dono de JQ1–JQ4 e critérios não triviais; gerar/amendar tickets de integração somente para conceitos aprovados; se necessário novo conceito, criar ticket bloqueante de protótipo antes de expansão. Aplicar método aos quatro novos jogos, sem confundir protótipo antigo com prova nova.
- [ ] Reconciliar 14r e 14s com achados e conceitos; consolidar pendências sem perder responsáveis (inclusive 14s e 25 casos da Trilha). Para Cobrinha (somente com o novo conceito de 14x aceito) e Trilha aprovadas, criar/amendar ticket explícito de integração 120 variantes, JQ3/JQ4; ligar 14j e 19 a ambos. Se conceito rejeitado, retirar/deferir ou planejar substituição dentro da autoridade; documentar destino de critérios e dependências. Não liberar escopo antigo automaticamente.
- [ ] Analisar Quebra-cabeça 14 reprovado/pendente e determinar encaminhamento pelo novo método; não inventar reaceite humano nem marcar COMPLETED. Manter condições de aceite aplicável; se decisão material pendente, apresentar uma única pergunta consolidada ao Presidente.
- [ ] Atualizar matriz, critérios canônicos por jogo, spec, dependências e FILA oficial de forma atômica; preservar base imutável e 19 único fechamento; nenhum ticket sem caminho para conclusão. Reusar evidências válidas, não repetir portões integrais. Auditor independente verifica plano e Guardião confirma pilares; validação documental/portões aplicáveis e publicação controlada.
- [ ] Tratar as seis pendências do [perfil mínimo, §5](../../../modulos/03-desenvolvimento-laurinha/PERFIL-MINIMO.md): (1) a calibração dos quatro níveis de cada um dos 16 jogos pela idade do nível (GOV-JOG-28-03), com teto e **mínimo** de desafio, como **decisão de curadoria** jogo a jogo, sem recalibrar nenhum jogo antes dela; (2) público no catálogo; (3) tema e linguagem para 13–15, no Expert; (4) instruções de 3 frases; (5) erros de toque na Cobrinha; (6) mostrar ou não a idade ao lado do nível. A revisão do início de Do menor ao maior entra aqui, com os demais jogos (decisão 4 do perfil).

## Evidência para a curadoria (GOV-JOG-28-02)

- **Teste informal, uma criança de 7 anos:** as primeiras fases foram fáceis e, a partir da 8, ficou difícil. Vale para Trilha das Estrelas, Canais do Jardim e Sudoku. Nível jogado: não informado.
- **Leitura:** pela [GOV-JOG-28-03](../../ESTEIRA-JOGOS.md#gov-jog-28-03), Fácil e Médio são inteiros de 7–9 anos. Se o teste foi no Fácil, a dificuldade na F8 **não era esperada**: é sinal de calibração errada.
- **Saltos medidos no Fácil que coincidem:** no Sudoku, a grade vai de 4×4 para 6×6 na F6; em Canais, a primeira armadilha surge na F8. Detalhes no [perfil mínimo, §5](../../../modulos/03-desenvolvimento-laurinha/PERFIL-MINIMO.md#5-situação-do-catálogo-publicado-medida-em-28122026-04b2c51a).
- **Limite da amostra:** no laboratório do 14v só existem F1, F4, F8 e F15 no Fácil; ali o salto é da amostra.
- **Simulação do 14v, F8 e F15 dos 4 níveis:** com limite de 3 estrelas por tempo (melhor ordem + 15%, 0,4 s por toque), quem sorteia a ordem e toca sem demora ganha em 12% a 93% das partidas; com limite por caminho andado, em 2% a 12%. Avaliar só na curadoria: até lá, vale a regra atual.
- **Trilha das Estrelas:** o conceito de abrir e fechar passagens está a rever; o aceite L2 do 14v não autoriza levá-lo ao catálogo.
