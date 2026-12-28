# 06 — Ajuda sob demanda e coerência dos controles nos jogos ativos

**O que entregar:** Retirar orientações procedimentais fixas, manter o conteúdo essencial do desafio e tornar controles (especialmente Entrega no Jardim) ágeis e coerentes com o padrão.

**Bloqueado por:** 02, 03, 04, 05

**Status:** COMPLETED técnico — 17/12/2026, base 3c1be19a1fbe53290b59893bcefaf18ee4300df6; QG-1 PASS (sha256:af4090cc76e8f0fdd0dcecaf51e0143ef106e096d07d53ac8e696ffe8f6c8d97); verificador PASS.

**QG-2:** PENDENTE_ENTREGA

**Pendências:** aparelho 320 px retrato/paisagem (PENDING_HUMAN); e2e:tempo-jogos e e2e:partida-2d na entrega 19.

**Costura:** `partida-jogo.tsx`, HUD/pausa, tabuleiros ativos, `direcoes-grade.ts`, `tabuleiro-labirinto.tsx`, `labirinto.module.css`.

**Risco:** medio

**Fonte funcional:** [M03 §18](../../../modulos/03-desenvolvimento-laurinha/ESPECIFICACAO.md#18-piloto-do-conselho--progressão-ajuda-e-controles-p03). Os critérios abaixo especificam evidências de execução da fonte aprovada; não reabrem as decisões anteriores.

## Escopo técnico e limites

Inventariar todos os títulos ativos e motor de cada um. Registrar os textos/estados que são instrução permanente, enunciado, feedback ou acessibilidade antes de remover. Mover orientação procedimental para ajuda sem retirar informação indispensável (ex.: pedido, história, alvo). Corrigir dicas antecipadas; manter feedback/estado e leitor de tela. Usar Dica/Como jogar com instrução básica e ajuda gradual do estado, pausa/retomada e consequência de estrelas vigentes.

Na Entrega, revisar setas, contraste, alvos, hitbox, toque e teclado em retrato/paisagem; reutilizar tokens/componentes do HUD quando pertinentes à interação, sem descaracterizar tema. Testar sequências rápidas válidas, parede, chegada/entrega, sem perder ação, progresso ou permitir movimento ilegal; avaliar Labirintos pelo reaproveitamento. Regressão de Cobrinha do 04 e controles comuns. Corrigir outras divergências objetivas encontradas na inspeção de ativos ou documentar impedimento/decisão real; não exigir redesign dos conformes. Novos jogos P04 seguem o mesmo padrão nos tickets de integração.

## Critérios

- [x] PIL-P03-07 — Inventário verificável todos ativos por motor com status; instruções/ajudas procedimentais somente sob demanda, enunciado indispensável e feedback/estado/acessibilidade úteis preservados. Capturar exemplos iniciais e durante partida, Dica/Como jogar e retorno.
- [x] PIL-P03-07 — Dica reage ao estado atual e não revela solução no primeiro pedido, instruções não consomem progresso; pausa/retomada de tempo, movimento reduzido e regras de estrelas vigentes preservados pelos testes.
- [x] PIL-P03-08 — Entrega no Jardim e Labirintos com setas coerentes, legíveis e acionáveis em 320 px/retrato/paisagem, teclado e sequência rápida válida; colidir com parede não atravessa, completar entrega conclui uma vez. Conferir os demais ativos e regressão Cobrinha.
- [x] PIL-P03-01/08 — Roteiro técnico e no aparelho com versão, fase, nível, variante, cobertura, evidências e lacunas reais; cinco jogos corrigidos permanecem com fiscalização estrita. Não antecipar portão integral do ticket 19.

## Inventário dos ativos (PIL-P03-07/08) — base 3c1be19

Fonte da lista: `ativos(CATALOGO_JOGOS_E5)` = 14 jogos. "Palco" = texto visível durante a partida; "Ajuda" = Dica gradual (1º pedido orienta, 2º aponta) e Como jogar.

| Jogo | Motor | Palco: antes → depois | Dica | Controles | Status |
|---|---|---|---|---|---|
| memoria | memoria | "Vire duas cartas e encontre os pares." fixo no início → removido; ficam pares N/M e feedback | gradual por estado | toque/teclado nas cartas | corrigido |
| labirinto | labirinto | "Encontre o portão." fixo → removido; ficam feedback de sebe, resumo ao leitor | 1º pedido já dava o passo → 1º lado do alvo, 2º passo com seta | setas SVG no traço do HUD, estado por referência (toques rápidos), `:active` | corrigido |
| entrega-jardim | labirinto | "Passe pelas entregas e chegue à caixa postal." fixo → contagem "Faltam N entregas." | idem labirinto, alvo = próxima entrega, depois caixa postal | idem; chegada cedo "Ainda falta N entrega(s)."; conclusão única | corrigido |
| historias-cenas, forme-palavra, menor-maior | ordenacao | enunciado e aviso de intrusas (essenciais) mantidos; sem instrução fixa | gradual por estado | conforme (sem alteração) | conforme |
| sudoku-figuras | sudoku | "Complete o mosaico sem repetir…" (regra repetida) fixo → removido | gradual por estado | conforme | corrigido |
| letra-inicial | escolha | "Escolha uma figura." fixo → removido; cartaz da letra (enunciado) mantido | gradual | conforme | corrigido |
| ligue-pontos | tracado | já limpo (08F); enunciado em Como jogar | gradual | conforme | conforme |
| trilha-estrelas | estrelas | aviso vazio no início; Como jogar na pausa própria | gradual por estrelas coletadas | conforme (V2-PALCO 04B) | conforme |
| jardim-cristais | cristais | aviso vazio; Como jogar na pausa própria | gradual | conforme | conforme |
| cobrinha-no-saida | cobrinha | só avisos de bloqueio/espera | gradual | regressão do 04: `cobrinha-revisao-08f.test.mjs` e `check-cobrinha` em PASS | conforme |
| orquestra-bosque | orquestra | aviso de som (estado) mantido | gradual | conforme | conforme |
| feira-quintal | feira | pedido (enunciado) e cesta mantidos; aviso vazio no início | gradual (`partida.dica`) | conforme | conforme |

Divergência transversal corrigida: **Como jogar** da pausa dos jogos DOM chamava a dica (marcava `usouDica`, limitando a uma estrela, e avançava o nível da dica). Agora abre só as instruções, com o tempo suspenso, sem consumir dica. Nos cinco jogos de pausa própria o Como jogar já era independente da dica.

Fora do ativo e sem alteração: Caminho de cores (`tabuleiro-cores.tsx`, dica de um nível) — inativo; não reativar.

## Roteiro técnico e no aparelho

- Técnico (feito): `apps/web/scripts/ajuda-controles-p03.test.mjs` (sequência rápida, sebe/borda, chegada cedo, conclusão única, dica 1º/2º nível, Como jogar sem dica, palco sem instrução fixa); suíte web, `check:e5`, `check-cobrinha`, lint e typecheck no QG-1.
- Pendente na entrega (19): `npm run e2e:tempo-jogos -w @pef/web` (Entrega no jardim nas fases 1 e 15 em seis telas, mensagens já atualizadas) e `e2e:partida-2d` (Como jogar com o tempo parado) — exigem web, API e banco locais.
- PENDING_HUMAN (aparelho, dados fictícios): Entrega no jardim e Caminhos e labirintos, Fácil fase 1, Médio fase 8 e Expert fase 15, retrato 320 px e paisagem: (1) palco sem instrução fixa; (2) toques rápidos nas setas sem passo perdido; (3) esbarrar na sebe não atravessa; (4) Dica 1× mostra só o lado do alvo, 2× destaca a seta; (5) Pausa → Como jogar → fechar → Continuar: tempo parado e, ao concluir sem Dica, avaliação de 3 estrelas possível; (6) Memória, Sudoku e Letra inicial: início sem placa de instrução; (7) leitor de tela anuncia posição/passagens; movimento reduzido ativo.

## mensagemCommit

```
feat(jogos): ajuda sob demanda e setas ágeis na Entrega no jardim

Como jogar da pausa deixa de consumir a dica e limitar as estrelas; palco sem instrução fixa
em Memória, Sudoku, Letra inicial e Labirintos; dica gradual e passos sem perda nas setas.
```

## Execução no Claude Code

Após as dependências internas, com PILOTO-01 ativo, seguir `/implementar` para este ticket, usando TDD conforme costura, revisão de código, verificador, QG-1 e evidências/fingerprints reais da esteira. QG-2 por ticket somente se acionar `qg2NoTicket`; do contrário QG-2 como entrega no fechamento 19. Não modificar arquitetura ou requisitos fora do recorte; preservar dados fictícios no ensaio e histórico real, sem operação destrutiva. Entregar mensagem de commit e roteiro de homologação aplicável, com publicação controlada em develop após portões; sem deploy automático.
