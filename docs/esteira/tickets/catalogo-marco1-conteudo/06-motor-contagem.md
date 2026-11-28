# 06: Motor de contagem: Conte e toque e Qual tem mais?

**O que entregar:** Motor novo de contagem: tocar exatamente N figuras (Conte e toque) e escolher o grupo com mais ou com menos (Qual tem mais?). As trilhas aumentam quantidades, embaralham as figuras e aproximam os grupos. Métricas declaradas na régua.

**Bloqueado por:** nenhum

**Status:** PENDING_HUMAN — E5-HOM reprovada pelo responsável em 2026-11-27 ("não há aumento de dificuldade ao passar de fase"); progressão corrigida, automação PASS; falta nova E5-HOM no celular.

**Costura:** régua de jogos, carga oficial e smoke:e5

**Risco:** medio

## Critérios

- [x] DEV-CAT-P08 — dois jogos de Números com 15 fases aprovadas pela régua
- [x] Régua (Solução) — uma única resposta por fase
- [x] Régua (Contar) — o tipo pedido tem mais figuras que o alvo; sobra e aproximação não caem entre fases
- [ ] E5-HOM — nova homologação no celular, com foco na dificuldade subindo de fase

## Conclusão técnica (2026-11-27)

- **Entregue:** motor `contagem` com `conte-toque` (modo tocar) e `qual-tem-mais` (modo comparar); 15 fases × 2; catálogo ativo com 13 jogos; `dicaContagem` em `dicas-jogos.ts`.
- **Régua:** métricas `quantidade`, `sobra`, `variedade`, `aproximacao`; `naoCaem` em sobra e aproximação; tocar exige alvo menor que as figuras do tipo (regra `contar`) e distrator; comparar exige um único vencedor.
- **Carga:** timeout da transação Prisma elevado (120s) para o catálogo ampliado.

## Correção pós-homologação reprovada (2026-11-27)

- **Causa:** Conte e toque pedia "toque nas N" com exatamente N figuras do tipo (tocar todas, sem contar); o botão "Confirmar (n)" e a mensagem "Agora há M" contavam pela criança. Qual tem mais? deixava o vencedor 2 ou mais acima do segundo até a fase 10, e a métrica media o maior contra o menor.
- **Correção:** "Toque em N" com sobra de 1 a 6 figuras do tipo e 1 a 6 distratores (alvo de 2 a 11); acerta quem marca exatamente N do tipo. Sem contador no botão, sem posição numerada sob as figuras e sem mensagem "a quantidade está certa". Comparar: aproximação = vencedor contra segundo colocado, diferença 2 nas fases 1–4 e 1 a partir da 5ª, até 4 grupos e 16 figuras; título sem "até N". Dica de nível 1 do Conte e toque fala em parar no número; trilha pelo `trilhaDaFase`.
- **Portões:** QG-1 e QG-2 PASS `sha256:0262c81570ff1550aab1000c8007a956759f13d27b113a9e4526755096165b9d`; `test:regua` 48/48; verificador PASS; revisão em dois eixos sem violação (achados de rótulo, dica e trilha corrigidos).
- **Para a E5-HOM:** observar no celular de 320 px a fase 15 do Conte e toque (23 figuras, Confirmar abaixo da dobra) e os grupos de 15 e 16 figuras do Qual tem mais?.

**mensagemCommit:**

```
feat(jogos): motor de contagem Conte e toque e Qual tem mais?

Dois jogos de Números do Marco 1, com 15 fases em três trilhas.
Conte e toque pede N de um tipo que tem mais figuras que N, sem
contador na tela; Qual tem mais? aproxima o vencedor do segundo.
A régua mede quantidade, sobra, variedade e aproximação, e sobra
e aproximação não caem entre fases; a carga oficial ganha timeout
maior para o catálogo ampliado.
```
