# 14k — Trilha das Estrelas: desafio inicial do Fácil

**Status:** COMPLETED — 20/12/2026: técnico (QG-1 PASS, revisão, verificador PASS); base 1c61fb34217834c4a1775325a18f6cdc3055785d.

**QG-2:** PENDENTE_ENTREGA

**Bloqueado por:** 14b

**Condição de liberação:** 14b concluído; decisão L2 GOV-JOG-19-02, parecer no 14a.

**Risco:** medio (catálogo e testes focais, sem schema ou autorização).

**Costura:** catálogo próprio da Trilha → régua de desvios/solubilidade → simulação real → amostras 14j.

## Entrega

Ajustar exclusivamente as fases 3–5 do Fácil conforme RAP-04 atualizado e M03 PIL-P03-04/10. Manter F1 de referência e F2 área aberta para aprender o controle; F3 apresenta desvio simples real, F4–5 crescem cedo por posição, rota ou decisões. Não trocar conceito, cenário, personagem, cinco estrelas, física, trilha, tempo/estrelas, controles/acessibilidade ou níveis independentes. Não modificar fases 6–15 e M/D/E sem regressão concreta.

## Critérios

- [x] Ambas variantes F3–5 possuem obstáculo fixo relevante, partida solucionável e ao menos um desvio obrigatório escolhido pelo jogador; nenhum percurso de coleta integral pode ser concluído só tocando diretamente nas estrelas. Garantir passagens amplas, leitura de obstáculos e saída segura.
- [x] Piso inicial acolhedor: F1–2 livres; crescimento F3→5 demonstrado pelo medidor 14b e exemplos reais, não somente distância ou quantidade. O mesmo desafio funciona com toque e teclado, sem precisão excessiva nem cronômetro punitivo.
- [x] Reexecutar provas de catálogo/controlador do 14a, solução, variedade e regressão do resto da Trilha; reproduzir negativo antigo de cinco toques e mostrar resultado novo. QG-1, críticos e verificador; QG-2 apenas se gatilho. Registrar matriz/limitações, sem inferir homologação de aparelho. Amostras integradas no 14j.
- [x] Sem dados reais, migração, mudança de schema, reset ou deploy; não reabrir 03/14a. 19 depende deste ticket e da prova 14j.

## Decisões de implementação

- [curva] Uma pedra fixa e um desvio obrigatório nas fases 3–5. O desvio não pode passar de um porque a fase 6, fora do escopo, também tem um; o que cresce é o peso da ordem de coleta.

| Fase | Situação | Ordens em que basta um desvio (de 120) | Desvios em média | Contorno | Percurso v1/v2 |
|---|---|---|---|---|---|
| 3 | a pedra fica entre a saída e todas as estrelas | 120 | 1,0 | 2 | 200/197 |
| 4 | a pedra separa uma estrela das outras: buscar primeiro ou por último | 48 | 1,6 | 2 | 210/206 |
| 5 | a pedra separa dois grupos: terminar um lado antes de atravessar | 24 | 2,4 | 3 | 218/206 |

- [percurso] Mais curto que na clareira antiga (208 a 236), sem queda da f1 à f5. O contorno para em 3 porque o da fase 6 é 4 e a régua reprova queda na passagem.
- [tempo] A regra não mudou; ela já soma 5 s por pedra, então as fases 3–5 passam de 49/52/55 s para 54/57/60 s.
- [textos] O objetivo das fases 3–5 vira “Recolha as cinco estrelas contornando as pedras.”, o mesmo das fases 6–10. Vale nos 4 níveis; Médio, Difícil e Expert já tinham pedras ali. **A ratificar pelo humano.**

## Evidências e limites

- Negativo antigo: na fase 3 v1 de antes, cinco toques nas estrelas concluíam. Agora, só tocando nas estrelas, a busca na simulação do jogo não conclui em nenhuma das seis variantes, nem trocando de estrela com a raposa parada na pedra ou no meio do trajeto.
- Correção após o verificador: a primeira f4 v2 era vencida trocando de estrela numa janela de cerca de 0,1 s. A variante foi trocada e o teste agora cobre a troca no trajeto, com três amostragens (toque a cada 0,1, 0,05 e 0,03 s) e a pedra também 0,003 menor. É busca amostrada, não prova formal.
- Um toque a mais resolve, pelos dois lados da pedra, com erro de até 0,05 da altura. Passagem de ao menos 0,16 (duas raposas) até cada borda. Só com as setas, conclui em menos de 30 s.
- Fases 1–2 e 6–15 do Fácil e os outros níveis: dados idênticos aos da base.
- Não verificado: tela, aparelho e criança. A leitura da pedra na tela fica para o 14j e o QG-2 de entrega.
- Limite: no início da trilha seguinte (fase 6), o peso da ordem volta a 48 ordens e o percurso cai; isso já existia.

## Achado fora do escopo (ticket proposto)

Tocar nas estrelas a partir de onde a raposa parou na pedra é mais rígido que a régua. Com essa busca, 25 variantes existentes ainda podem ser concluídas só tocando nas estrelas, sem contar a pedra que rola nem a troca no meio do trajeto (que pode aumentar o número): Fácil f7 v2, f8, f9 v2, f10 v1, f14 e f15; Médio f1, f2 v2, f3 v1, f4 v1, f5 v1 e f12 v2; Difícil f7 v2, f9 v1 e f10 v2; Expert f8 v2, f12, f14 e f15 v1. A régua e o teste do 14a as aprovam porque medem trechos de estrela a estrela. Decidir se o critério do 14k deve valer para elas (candidato ao 14m).

## Conclusão

- Fingerprint QG-1: `sha256:cc4e01724e622e00ca699f611b6206ab8fb09538c25a06ed84a5907ef61b810f` (`docs/esteira/evidencias/PILOTO-01/qg1-2026-12-20T16-26-01-379Z.json`); verificador PASS após corrigir a f4 v2.

**mensagemCommit:**

```
feat(jogos): Trilha das Estrelas com desvio real desde a fase 3 do Fácil

As fases 3 a 5 do Fácil se resolviam com cinco toques nas estrelas. Agora têm uma pedra no caminho e a ordem de coleta pesa
cada vez mais, sem exigir precisão: um toque a mais, por qualquer lado, contorna a pedra. Fases 1, 2 e 6 a 15 não mudam.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
```

## Deliberação posterior (GOV-JOG-20-01, 20/12)

Os 25 casos relatados foram autorizados para correção no [14m](14m-desafio-fiscalizados.md) (delta Trilha fatiado ao [14r](14r-trilha-passagem-movel.md) em 20/12/2026), com varredura integral e barreira móvel/passagem efetiva conforme direção do Presidente. O texto do objetivo será reconciliado no 14m conforme cenário (comum neutro; menção à abertura só quando houver barreira); não se ratifica isoladamente a redação antiga. F1–2 Fácil abertas e F3–5 desvio estático permanecem, com regressões. 14k continua COMPLETED técnico histórico; nenhum novo aceite ou PASS.
