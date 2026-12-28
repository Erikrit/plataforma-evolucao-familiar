# 14v — Piloto de conceito — Trilha das Estrelas

**Status:** COMPLETED — 28/12/2026: técnico (QG-1 PASS, revisão, verificador PASS); conceito aceito com ressalvas pelo Diretor (L2). Base 68a32b8dfdbb0a90e56f37d61fa3484624746ae7.

**Conceito a rever ([GOV-JOG-28-02](../../ESTEIRA-JOGOS.md#gov-jog-28-02), 28/12/2026):** o Presidente vai rever a ideia de abrir e fechar passagens; o aceite L2 não autoriza levá-la ao catálogo. O limite de 3 estrelas fica sem mudança, o que responde à recomendação 2 abaixo.

**Bloqueado por:** 14t

**Condição de liberação:** predecessores COMPLETED; decisão GOV-JOG-21-05 aprovada.

**Risco:** medio (experimento isolado, sem integrar catálogo)

Fonte obrigatória: [Esteira especializada de jogos](../../ESTEIRA-JOGOS.md) e [GOV-JOG-22-01](../../ESTEIRA-JOGOS.md#gov-jog-22-01). Um ticket por sessão.

## Entrega e critérios

- [x] Ficha de 1 página ([perfil mínimo, §4](../../../modulos/03-desenvolvimento-laurinha/PERFIL-MINIMO.md#4-ficha-obrigatória-antes-do-protótipo-1-página)) aprovada pelo Presidente antes do protótipo, com o bloco de cada trilha do Fácil e os blocos não atendidos, com motivo. Pedagogia e Desenvolvimento Infantil só nos casos do [§6](../../../modulos/03-desenvolvimento-laurinha/PERFIL-MINIMO.md#6-regra-de-consulta).
- [x] Especialista em Jogos entrega o parecer consolidado na ficha, com consultas conforme GOV-JOG-22-01: objetivo, perfil, mecânica, alternativas, medidas relevantes e comparação com HEAD. Escolhas efetivas de percurso, obstáculos que alteram caminho, [passagem por estrela](jogos/trilha-estrelas.md#5-mecânica) (cada estrela recolhida abre uma passagem e fecha a outra) e travessia deliberada. Não vencer só tocando nas estrelas; não confundir esperar com dificuldade. Incorporar achados dos 14k/14m/14r à ficha.
- [x] Criar apenas protótipo local jogável (12 amostras representativas, F1/F8/F15 nos 4 níveis, variante alternável; incluir F3/F5 quando necessário), sem gerar catálogo nem alterar fluxo público; usar motor/interface reais e fixtures de laboratório. Testes focais JQ2 a cada alteração.
- [x] Auditor independente do autor joga via navegador, registra diferenças, estratégia deliberada versus ingênua, erro/recuperação, acessibilidade, solução e progressão; evidência rastreável JQ1/JQ2. Sem navegador = BLOCKED, não PASS.
- [x] Diretor registra aceite delegado do conceito ou ajuste/rejeição/deferimento fundamentado, limitações, custo e próximos passos; até três tentativas pela causa. Conceito rejeitado fundamentado pode fechar avaliação técnica, nunca liberar geração. Escalar só L3 ou impasse real. Não solicitar aceite presidencial rotineiro do conceito; a aprovação da ficha, antes do protótipo, é a única exceção.
- [x] Registrar ficha e relatório comparável com referência positiva, medições previstas em GOV-JOG-22-01 e recomendações ao 14w; QG-1/revisão/verificador aplicáveis. Sem expansão 120, mudança em catálogo, migração ou deploy.

## Decisão do Presidente (28/12/2026) — GOV-JOG-28-01

[Ficha da Trilha](jogos/trilha-estrelas.md) **aprovada com ajustes**, já gravados nela: passagem por estrela (B), só a F1 do Fácil aberta, mesmo visual no Bloco 3 com linguagem sóbria, par de passagens na F4 e na F5, medição do tocador que sorteia a ordem e prova de que ninguém fica preso. O limite de 20% é hipótese.

## Resultado (28/12/2026)

**Diretor: conceito ACEITO com ressalvas (L2), na 2ª de até 3 tentativas.** Auditor: PASS COM RESSALVAS. Não libera catálogo, 120 variantes, PR nem deploy.

**O que existe:** 13 amostras (F1, F8 e F15 nos 4 níveis, mais a F4 do Fácil), 2 variantes cada, só no laboratório. O catálogo não usa cercas; a mesma partida simulada no código da base e no novo deu o mesmo resultado nos 120 cenários publicados (6.000 comparações, script local).

**Medição por script** (valores das variantes 0 / 1; tempos em segundos; teste `test:lab-trilha`; medição final em `14v/medicao-final/`, depois da troca dos mapas de F15 do Fácil e do Médio)

| Amostra | Pares | Sorteia a ordem e ganha 3 estrelas | Melhor ordem, limite de 3 estrelas | Mediana | Pior | Desvios | Toques na melhor |
|---|---|---|---|---|---|---|---|
| Fácil F1 | 0 / 0 | 100% / 100% | 6 / 6 de 21.5 | 7 / 8 | 10 / 9 | 0 / 0 | 5 / 5 |
| Fácil F4 | 1 / 1 | 100% / 100% | 9 / 11 de 28.5 | 15 / 16 | 25 / 20 | 1 / 1 | 6 / 10 |
| Fácil F8 | 1 / 1 | 15% / 12% | 24 / 25 de 39.5 | 48 / 52 | 68 / 66 | 2 / 2 | 24 / 23 |
| Fácil F15 | 2 / 2 | 17% / 18% | 20 / 27 de 50 | 62 / 55 | 99 / 88 | 3 / 2 | 24 / 29 |
| Médio F1 | 1 / 1 | 38% / 32% | 13 / 13 de 21.5 | 24 / 26 | 30 / 30 | 3 / 1 | 11 / 10 |
| Médio F8 | 1 / 1 | 10% / 12% | 24 / 24 de 39.5 | 52 / 50 | 83 / 64 | 2 / 3 | 27 / 23 |
| Médio F15 | 2 / 2 | 15% / 20% | 22 / 22 de 50 | 62 / 57 | 78 / 75 | 3 / 3 | 21 / 23 |
| Difícil F1 | 1 / 1 | 20% / 25% | 15 / 13 de 21.5 | 26 / 23 | 37 / 31 | 2 / 2 | 15 / 12 |
| Difícil F8 | 2 / 2 | 13% / 12% | 29 / 29 de 39.5 | 46 / 49 | 65 / 72 | 4 / 4 | 29 / 31 |
| Difícil F15 | 2 / 2 | 20% / 17% | 22 / 20 de 50 | 56 / 61 | 71 / 95 | 4 / 4 | 23 / 24 |
| Expert F1 | 2 / 2 | 12% / 10% | 14 / 14 de 21.5 | 27 / 24 | 38 / 30 | 4 / 2 | 14 / 14 |
| Expert F8 | 2 / 2 | 10% / 10% | 28 / 28 de 39.5 | 51 / 46 | 68 / 70 | 5 / 4 | 31 / 33 |
| Expert F15 | 2 / 2 | 20% / 20% | 35 / 24 de 50 | 58 / 59 | 78 / 80 | 4 / 4 | 37 / 27 |

- **O limite de 20% só vale supondo 0,4 s por toque** (hipótese do autor, igual para todos os tocadores). Sem esse custo, a ordem sorteada ganha 3 estrelas em 90% a 100% das partidas de F8 e F15 (modelo do Auditor: 60% e 68% na F15 do Fácil). A regra de tempo atual não separa ordem boa de ruim para quem toca depressa. O tempo-base conta pedras, não cercas.
- **Ninguém fica preso:** nas 120 ordens e, por busca direta, da largada e de cada estrela até todas as outras, nos dois estados.
- **Só tocar nas estrelas:** 0 a 5% desde a F4, também trocando a cada 0,5 s e a cada 2 s. O de 0,5 s perde até no campo aberto, então não prova nada sozinho.
- **Passos à frente:** 1 na F8 e na F15 do Fácil. Ir à estrela de caminho mais curto já ganha 3; ir à que parece mais perto ganha 3 na F8 e perde na F15.
- **Na F4 a ordem muda o caminho, não a nota** (100% ganham 3 estrelas).

**Auditoria no navegador** (toque e teclado, 320 a 390 px, movimento reduzido; evidência local em `docs/esteira/evidencias/PILOTO-01/lab-jogos/14v/`)

| Tentativa | Veredito | Causa e correção |
|---|---|---|
| 1 | AJUSTE | Aviso da passagem fechada demorava mais de 2,5 s; F15 do Fácil dava 3 estrelas nos 3 sorteios, nos 2 ritmos de toque. Aviso corrigido com teste; F15 refeita |
| 2 | PASS COM RESSALVAS | F15: melhor ordem 24 a 30 s (35 a 43 s com mais 0,5 s por toque) e 3 estrelas; a que parece mais perto, 62 a 63 s e 2 (88 a 90 s e 1); sorteadas no ritmo rápido, 1 de 6 com 3. Aviso em 0,30 a 0,43 s |

**Comparação com o jogo publicado (F8 do Fácil):** qualquer ordem ganha 3 estrelas; o Auditor venceu em 11 s, com 8 toques.

**Mapas repetidos entre níveis:** a F15 do Fácil (variante 0) usa as mesmas cercas, passagens e largada da F15 do Difícil (variante 1), com uma estrela movida; o mesmo vale para a F15 do Médio (variante 1) e a do Difícil (variante 0). Por isso o piloto **não prova progressão entre níveis na F15**. Informado disso, o Diretor manteve o aceite, restrito ao conceito e à F15 do Fácil auditada.

**Limitações:** sem criança, aparelho físico nem leitor de tela real; F1 e F15 do Médio, F1 e F8 do Difícil e F1 e F15 do Expert não foram jogadas pelo Auditor; ordem ruim na F15 pede até 85 toques e pode cansar; um aviso repetido e idêntico pode não ser relido pelo leitor de tela.

**Revisão de código:** Padrões, nenhuma violação, 1 defeito menor corrigido (fase sem amostra dava erro confuso) e 4 julgamentos (2 aplicados: Como jogar volta a dizer como andar e o leitor de tela fala a estrela de caminho mais curto; ficam a frase da regra repetida na fixture e a região de aviso antiga, vazia desde antes). Especificação, 8 achados: testes frouxos corrigidos (controle positivo, impaciente de 2 s, prova direta de caminho) e o restante registrado acima.

**Recomendações ao 14w, antes de qualquer expansão:**

1. Refazer a F8: na variante 1, a estrela que parece mais perto quase empata com a melhor ordem.
2. Testar no laboratório um tempo-base que conte cercas. **Depende do Presidente:** calibrar o limite de 3 estrelas da Trilha pelo melhor caminho com cercas (o Diretor recomenda autorizar).
3. Jogar a F15 do Médio e as amostras de Difícil e Expert que faltam; manter folga de 15% na melhor ordem.
4. **Obrigatório antes das 120 (condição do Diretor):** mapas próprios por nível, diferença jogada no navegador e teste que barre cercas repetidas, inclusive com estrela movida.
5. Comparar com Labirintos na curadoria: mapas densos ficam parecidos.
6. Antes do catálogo: ADR do campo `cercas`, comportamento de cliente antigo e geração de mapas com orçamento (a busca levou a maior parte do tempo).

**Registro GOV-JOG-22-01 (28/12/2026)**

| Chamada | Tokens reportados | Tempo |
|---|---|---|
| Arquitetura (consulta) | 28.808 | 12 s |
| UX/UI (consulta) | 29.875 | 24 s |
| Revisor de padrões | 73.413 | 54 s |
| Revisor de especificação | 86.157 | 7 min |
| Auditor, 1ª rodada | 171.488 | 68 min |
| Auditor, 2ª rodada (mesma sessão) | 193.726 | 16 min |
| Diretor | 42.721 | 43 s |
| Verificador, 1ª passagem (FAIL no relatório) | 148.549 | 92 s |

Verificador, 2ª passagem: ver a conclusão. Sessão principal: tokens indisponíveis; tempo desde 09:09. Tokens da 2ª rodada do Auditor como reportados, sem saber se acumulam a 1ª. **Retrabalho:** ficha gravada duas vezes (a primeira edição falhou), busca de mapas refeita cerca de 10 vezes, F15 do Fácil e do Médio trocadas após a auditoria, QG-1 repetido (teste antigo exigia 12 amostras; Docker desligado).

## Conclusão

- QG-1 PASS: `sha256:3ecdd93f499b92f0ab5aadc937773d9543e5cc1ce8998866635d76f428c5f27c` (`docs/esteira/evidencias/PILOTO-01/qg1-2026-12-28T16-33-42-639Z.json`). Gatilho de QG-2 no ticket: não; `qg2: PENDENTE_ENTREGA`.
- Verificador: FAIL no relatório na 1ª passagem, PASS na 2ª, sem mudança de código. Sem commit, por ordem do Presidente; `apps/web/tsconfig.json` não faz parte da entrega.
- Pendências humanas: criança real, aparelho físico e leitor de tela.

**mensagemCommit:**

```
feat(jogos): Trilha das Estrelas testa passagens que mudam a cada estrela

Piloto só no laboratório: a ordem das estrelas passa a mudar o caminho, com 13 amostras. Catálogo e fluxo público não mudam.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
```

## Preparação da ficha (23/12/2026)

**Consultas pelo §6 do perfil mínimo:** Pedagogia e Desenvolvimento Infantil não acionados.

| Gatilho | Resultado |
|---|---|
| Medida fora do limite da faixa | Não na proposta. A instrução atual, de 3 frases, passa a leitura do Bloco 1; a proposta a reduz |
| Dimensão sem limite no perfil | Não com B. Com A, a duração da janela não tem limite e o gatilho passa a valer |
| Faixa não atendida | Não declarada. Vale se o Bloco 3 for retirado |
| Objetivo educativo novo | Não: segue sendo planejar o caminho |

**Medição:** script local fora do repositório, com a régua e a simulação reais, sobre F1, F6, F8, F11 e F15 do Fácil. Tocador ingênuo: 300 partidas por variante; impaciente: 200. Sem teste com criança. F5 e F10 não foram medidas.

**Limitações do parecer:** os limites de 5%, 30–80%, 0,5 altura e 48 px de vão são hipóteses sem fonte; "passos à frente" ainda não tem medida no motor; a regra do recanto não foi testada; com tempo folgado, uma volta de poucos segundos pode ser pouco para 13–15 anos.

**Registro GOV-JOG-22-01 (só esta etapa)**

| Medida | Valor |
|---|---|
| Chamadas de agentes | 1 (especialista-jogos) |
| Tokens reportados | 53.414 pelo agente; sessão principal: indisponível |
| Tempo do agente | 78 s |
| Tempo total da sessão | cerca de 8 min |
| Tempo de medição | cerca de 3 min (duas execuções) |
| Tempo de leitura/revisão | não medido em separado |
| Retrabalho | medição refeita em parte: a primeira execução passou do limite de tempo na F15 |
