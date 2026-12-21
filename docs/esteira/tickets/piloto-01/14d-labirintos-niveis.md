# 14d — Labirinto e Entrega no Jardim: níveis próprios

**Status:** COMPLETED — 20/12/2026: técnico (QG-1 PASS, revisão, verificador PASS); base 5d745a3c04ce291b171d57f5a629dbef435db01a.

**QG-2:** PENDENTE_ENTREGA

**Bloqueado por:** 14b

**Condição de liberação:** 14b concluído (régua de desafio por mecânica vigente). Fatiado do 14a sob a autorização do próprio ticket ("fatiar em subtickets 14b, 14c etc."), sem demanda concorrente.

**Risco:** medio (catálogo/carga de jogos; sem schema, autorização ou dados reais).

**Costura:** catálogo oficial → gerador/configuração por nível → régua estrita → motor real e teste de solução → carga.

Decisões vigentes: PIL-P03-09..11 (níveis independentes, desafio real por nível, sem migração de dados fictícios). Matriz e achados de origem: [14a-matriz-desafio.md](14a-matriz-desafio.md). Um ticket por sessão; PILOTO-01 e a esteira manual.

## Achado

`labirinto` e `entrega-jardim`: deslocamento com teto; Difícil para em 15 decisões das fases 8 a 15 — repetição 90, fase 23, nível 16 em cada.

## Critérios de aceite

- [x] Labirinto e Entrega no Jardim: Médio, Difícil e Expert com configurações próprias nas 15 fases, sem repetir solução do Fácil nem de outra fase/nível (fim do deslocamento com teto); identidade do jogo preservada, sem pressão de tempo nova.
- [x] Fase 1 de cada nível com o piso do 14b para o motor labirinto; crescimento perceptível nas primeiras fases e sem regressão da métrica principal até a 15.
- [x] Título(s) passam a ser fiscalizados de forma estrita (`regua-niveis-migrados.json`) com zero achados; teste de solução do motor em todas as variantes.
- [x] Caso negativo por motor: configuração que cresce só em contagem, variante equivalente ou início trivial reprova no teste.
- [x] QG-1, revisão e verificador; QG-2 só pelo gatilho; nenhum PASS geral até o 19.

## Complemento 14n (régua, base cc813d3)

O 14n acrescentou à régua o platô depois da F5: no máximo 4 fases seguidas sem avanço da métrica ou de secundária da mesma habilidade, 5 com a métrica no teto de referência do motor (GOV-JOG-19-04; calibração do Conselho 14n, provisória até revisão profissional). Achados novos deste ticket registrados por id em `apps/api/scripts/regua-niveis-migrados.json`: 8 (labirinto 4, entrega-jardim 4). Corrigir junto com os demais, sem baixar critério: estagnação no teto se resolve com outra dimensão da mesma habilidade, não com contagem.

## Decisões de implementação

- [curva] Matriz [colunas, linhas, decisões] em `apps/api/scripts/gerar-labirintos-niveis.mjs`: as decisões do menor percurso sobem uma por fase em todo nível (Médio 4 → 18, Difícil 7 → 21, Expert 9 → 23). Os 8 platôs do 14n somem porque a métrica nunca para; a régua (`METRICAS`, `REGUA_DESAFIO`) não mudou. Saída congelada em `catalogo-jogos-labirintos-niveis-dados.mjs`, conferida em teste.
- [caminhos falsos] Ao menos metade das decisões tem caminho falso de 2 salas (4 casas) ou mais. Na Entrega, ao menos metade dos pontos fica fora da rota direta até a caixa postal, e passar de novo pela mesma bifurcação conta no máximo uma vez por entrega. Paredes únicas entre fases, níveis e os dois títulos, também espelhadas.
- [tempo] Tempo-base (um por fase, calculado do Fácil) inalterado. Mapas até 15 × 23, nunca com mais casas que a antiga cópia deslocada; onde o percurso ficou mais longo que o dela (só fases finais), a folga é de ao menos 2 s por passo. Nas primeiras fases o percurso ficou mais curto.
- [entregas] Cada fase mantém nos 4 níveis as entregas que o objetivo anuncia (1 a 4); nenhum texto da Entrega mudou.
- [textos] No Labirinto, o objetivo da fase 1 perdeu "seguindo o corredor" e o título da fase 2 passou de "Uma bifurcação" a "Para que lado?": são compartilhados pelos 4 níveis e não valiam nos de cima. **A ratificar pelo humano** (mudam também o Fácil).
- [código] `comNiveisProprios` (`prisma/niveis-catalogo.mjs`) substitui a função local da Memória e serve aos três títulos; `versao` dos jogos mantida, como no 14c.

## Conclusão

- Fingerprint QG-1: `sha256:0d4eaa5b1d4d0dcc0aabcc7e6ee0c19ee114f7ed9623247fa454b6acee71e35f` (`docs/esteira/evidencias/PILOTO-01/qg1-2026-12-20T03-39-03-524Z.json`, refeito após regenerar a FILA, único arquivo alterado desde a verificação); verificador PASS.
- Régua: `labirinto` e `entrega-jardim` estritos, 0 achados nos 4 níveis × 15 fases × 2 variantes; portão incremental PASS; diagnóstico geral segue NÃO APROVADO (achados de outros jogos), sem PASS geral.
- Solução: as 240 partidas (2 títulos × 4 níveis × 15 fases × 2 mapas) terminam com as regras e dicas reais da web.
- Pendências: ratificação humana dos dois textos do Labirinto; tela e aparelho no QG-2 de entrega e no `/homologar`; calibração provisória até a revisão profissional (19). O teste direto dos caminhos falsos cobre o Labirinto; na Entrega a garantia é a regra do gerador com os dados congelados.

**mensagemCommit:**

```
feat(jogos): Labirinto e Entrega no Jardim com mapas próprios por nível

Médio, Difícil e Expert deixam de repetir fases do Fácil: as decisões do percurso sobem uma por fase, com caminhos
falsos de verdade e sem apertar o tempo. Os mapas do Fácil ficam intactos e os dois títulos passam à régua estrita.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
```

## Deliberação posterior — GOV-JOG-21-01..04 (21/12)

Parecer consolidado em [14m](14m-desafio-fiscalizados.md). Decisões editoriais e técnicas L2 encaminhadas; evidências, ressalvas, reaceites materiais aplicáveis e calibração profissional preservados. Não reabrir este ticket técnico; correções focais no 14s conforme escopo e validação no 14j/19. Não confundir parecer com homologação.
