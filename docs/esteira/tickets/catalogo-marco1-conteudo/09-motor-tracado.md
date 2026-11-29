# 09: Motor de traçado: Ligue os pontos

**O que entregar:** Motor novo: ligar pontos numerados em ordem para revelar uma figura. As trilhas aumentam a quantidade de pontos (de 5 a 30) e passam a contar de 2 em 2 nos Grandes. Toque em cada ponto (sem exigir traço contínuo) e teclado.

**Bloqueado por:** nenhum

**Status:** COMPLETED — E5-HOM aprovada em 2026-11-28; commit `3315486`

**Costura:** régua de jogos, carga oficial e smoke:e5

**Risco:** medio

## Critérios

- [x] Régua (Solução) — sequência sem pontos sobrepostos e figura reconhecível (distância mínima, contorno simples, tamanho e nome × figura; reconhecimento visual confirmado na E5-HOM)
- [x] E5-ACE-10 — funciona por toque ponto a ponto e por teclado (confirmação no aparelho na E5-HOM)
- [x] E5-HOM — homologação no celular (aprovada pelo responsável em 2026-11-28)

## Conclusão técnica (2026-11-28)

- **Entregue:** motor `tracado` e o jogo Ligue os pontos (Coordenação, 15 fases × 2 variantes; catálogo com 18 jogos ativos). As figuras são contornos de retas e arcos num quadro de 100 × 100: os cantos sempre viram pontos e os demais se distribuem pelo comprimento, de forma determinística. São 5 a 30 pontos (5, 6, 7, 8, 9 | 10, 12, 14, 16, 18 | 20, 22, 25, 27, 30). Nos Grandes a contagem vai de 2 em 2, a partir do 2. O último ponto fecha a figura, e a figura Twemoji aparece com o nome.
- **Régua:** de 5 a 30 pontos, passo 1 ou 2, distância mínima de 9 entre pontos, traço que não se cruza nem passa a menos de 5 de outro ponto, maior medida ≥ 60, nome × figura, e enunciado e dica que não entregam a figura. A métrica principal são os pontos; o passo desempata e não cai.
- **Web:** `TabuleiroTracado` em SVG. No toque, vale o ponto esperado num alvo de 44 px (sem traço contínuo). No teclado, Tab percorre os pontos por posição (para não entregar a sequência) e Enter ou Espaço liga o ponto. Dica em dois níveis: o 1º diz o número, o 2º diz o lado e acende um anel. A revelação respeita o movimento reduzido.
- **Portões:** QG-1 e QG-2 PASS `sha256:e2f08c47059d9f47329a886eceafcdfaec12d0e7bf6364ab70b0200c457d8c5e`; `test:regua` 65/65; smoke-e5 55/55 (depois de aplicar a carga oficial no banco local); verificador PASS. Revisão: Padrões sem violação; Especificação sem requisito ausente (comentário da distância mínima corrigido para ~21 px).
- **Para a E5-HOM:**
  - legibilidade dos números com 30 pontos (fonte de ~11 px em 320 px);
  - se tocar perto do esperado, mesmo mais perto do vizinho, deve contar;
  - números sobre o traço nas figuras côncavas (Cacto, Camiseta, Estrela, Lua, Tulipa);
  - se Pipa e Casa com 5 pontos são reconhecíveis;
  - visibilidade do foco no teclado;
  - figuras repetidas entre fases (Estrela nas fases 6, 12 e 15).
- **Julgamentos levados ao ticket 13:** o quadro de 100 também fica sem nome no web (vista e terços da dica); `100 + 2 * MARGEM` e a string de pontos montadas duas vezes em `tabuleiro-tracado.tsx`; faixa de 10 sem nome na ordem do Tab; limites do servidor mais largos que os da régua (padrão dos motores anteriores).

**mensagemCommit:**

```
feat(jogos): motor de traçado com Ligue os pontos

Ligar números em ordem revela uma figura Twemoji, de 5 a 30 pontos e
de 2 em 2 nos Grandes, por toque ponto a ponto ou teclado. A régua
reprova pontos sobrepostos e traço que se cruza; registra também a
E5-HOM aprovada dos tickets 07 e 08.
```
