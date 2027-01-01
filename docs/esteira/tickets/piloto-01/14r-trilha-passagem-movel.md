# 14r — Trilha das Estrelas: passagem móvel, 25 casos do 14k e crescimento cedo nos quatro níveis

**Status:** PENDING

**Bloqueado por:** 14m, 14w

**Condição de liberação:** GOV-JOG-21-05: 14w concluído com escopo e dependências reconciliados.  14m concluído. Delta Trilha fatiado do 14m em 20/12/2026 pela regra do próprio 14m ("Se escopo comprovadamente excessivo, fatiar apenas delta Trilha com dono explícito, 14j/19 dependentes, sem nova demanda ou reabrir 14k"). Sem nova aprovação: a direção e o detalhamento já constam aprovados no 14m.

**Risco:** medio (motor da Trilha, render, entrada e validação da API; sem schema, autorização ou dados reais). Mudança em fase aceita pede o aceite aplicável.

**Costura:** motor puro da Trilha (simulação e colisão) → validação da API → render e entrada na web → régua estrita 14b → teste de solução/simulação do 14a/14k → amostras no 14j.

## Fonte

Os requisitos estão no 14m e não se repetem aqui; ler só os trechos:

- Achados da Trilha: [14m](14m-desafio-fiscalizados.md), seção "Achados (régua 14b, base bfaecd5)", linha `trilha-estrelas`, e o primeiro critério da seção "Critérios".
- Direção e detalhamento: [14m](14m-desafio-fiscalizados.md), seção "GOV-JOG-20-01 — Barreira móvel e desafio efetivo" inteira (escopo, progressão, UI, objetivo, evidências e critério de saída).
- Os 25 casos: [14k](14k-trilha-inicio.md), parágrafo que começa "Tocar nas estrelas a partir de onde a raposa parou na pedra".
- Restrições do GOV-JOG-19-07 no 14m: desvio e relevância reais, sem contar pedra decorativa ou distância.

## Pendências recebidas

Em `apps/api/scripts/regua-niveis-migrados.json`, dono `14r-trilha-passagem-movel`:

- `trilha-estrelas|medio|f5|v0|cresce-cedo`
- `trilha-estrelas|dificil|f5|v0|cresce-cedo`
- `trilha-estrelas|expert|f5|v0|cresce-cedo`

## Critérios

- [ ] Trilha Médio, Difícil e Expert crescem cedo (f1 → f5) em desvios obrigatórios, travessias obrigatórias ou pedras e contorno relevantes, sem precisão motora ou cronômetro; f6–15 sem regressão; provas de desvio e simulação do 14a/14k verdes.
- [ ] Os 25 casos do 14k e os achados novos da varredura das 120 variantes catalogados por id e corrigidos, com barreira móvel onde for usada, conforme GOV-JOG-20-01 (geometria, ciclo, segurança da travessia, toque/teclado, movimento reduzido, pausa, dicas).
- [ ] Objetivo por cenário conforme GOV-JOG-20-01 ("Recolha as cinco estrelas encontrando um caminho seguro." ou, com barreira, "Recolha as cinco estrelas. Atravesse a passagem quando estiver aberta."), feedback "Passagem fechada. Espere abrir.", sem subsistema novo de texto.
- [ ] Retirar os 3 ids acima de `regua-niveis-migrados.json`; régua estrita com zero achados na Trilha; tempo e estrelas com folga incluindo a espera; QG-1, revisão e verificador; amostras no 14j e aceite humano onde a fase alterada tinha aceite.

## Fatiamento

Se ainda exceder uma sessão, fatiar apenas por achado concreto (por exemplo: motor e validação primeiro, render e entrada depois), com dono explícito e 14j/19 dependentes, sem nova demanda nem reabrir 14k ou 14m.

## Deliberação posterior — GOV-JOG-21-01..04 (21/12)

Parecer consolidado em [14m](14m-desafio-fiscalizados.md). Decisões editoriais e técnicas L2 encaminhadas; evidências, ressalvas, reaceites materiais aplicáveis e calibração profissional preservados. Fatiamento ratificado; executar critérios vigentes, sem novo aceite de conceito.

## Suspensão por revisão de estratégia — GOV-JOG-21-05 (21/12/2026)

Não executar o escopo antigo antes do 14w; preservar todos os achados, mas recalibrar ou transferir os critérios de design conforme conceito aceito e [nova esteira](../../ESTEIRA-JOGOS.md). A antiga autorização de início imediato e os parâmetros rígidos deixam de valer como ordem de execução. Nenhuma deficiência, aceite ou obrigação de prova é dispensada.
