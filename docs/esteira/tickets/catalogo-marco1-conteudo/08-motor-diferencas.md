# 08: Motor de diferenças: Encontre as diferenças e Ache o objeto escondido

**O que entregar:** Motor novo com cenas montadas a partir das ilustrações Twemoji locais, em grade determinística por variante. Encontre as diferenças: duas cenas, de 3 a 7 diferenças conforme a trilha. Ache o objeto escondido: uma cena com o objeto pedido entre distratores parecidos. As cenas ficam legíveis em 320 px (cenas uma sobre a outra no celular).

**Bloqueado por:** nenhum

**Status:** COMPLETED — E5-HOM aprovada em 2026-11-28 (com o ticket 07); commit `3d8e326`

**Costura:** régua de jogos, carga oficial e smoke:e5

**Risco:** alto

## Critérios

- [x] Régua (Solução) — o número de diferenças declarado é o número real
- [x] Celular — cenas legíveis em 320 px, alvos de toque com pelo menos 44 px (cálculo: 5 colunas = 252 px em 256 px úteis; confirmação visual na E5-HOM)
- [x] E5-HOM — homologação no celular (aprovada pelo responsável em 2026-11-28)

## Conclusão técnica (2026-11-28)

- **Entregue:** motor `diferencas` com dois modos. `encontre-diferencas`: duas cenas, de 3 a 7 diferenças (figura troca, some ou aparece). `ache-escondido`: o objeto aparece uma só vez, entre distratores do mesmo grupo de figuras. 15 fases × 2 jogos, catálogo ativo com 17 jogos. Cenas geradas em `catalogo-jogos-diferencas-e5.mjs` com semente `jogo:fase:variante`.
- **Régua:** métricas `figuras` (principal), `alvos` e `sutis` (troca ou distrator do mesmo grupo), que não caem. Reprova número declarado diferente do real, fora de 3 a 7, mais de 5 colunas, figura sem nome ou com nome trocado, objeto ausente ou repetido, sem distrator parecido e dica que entrega a diferença. O servidor também rejeita número declarado divergente.
- **Web:** `TabuleiroDiferencas`, com casas-botão de pelo menos 44 px, rótulo com linha e coluna, cenas empilhadas no celular e dica em dois níveis (o 2º aponta a linha). Lupas Twemoji 1f50d e 1f50e baixadas para os ícones.
- **Portões (07+08):** QG-1 e QG-2 PASS `sha256:727ac0cddf672561c33918ccc45a26d7a5061ee844e90d925ee04064743dc035`; `test:regua` 60/60; verificador PASS; revisão em dois eixos sem violação nem requisito ausente.
- **Para a E5-HOM:** cenas de 5 colunas no celular de 320 px (folga de 4 px); se "parecido" pelo grupo de figuras basta (fruta entre frutas); fases 13 a 15 do Encontre as diferenças, só com trocas sutis.
- **Julgamentos levados ao ticket 13 (refatoração):** validações repetidas em `motores-jogos.ts` (dica e objeto); limite de 5 colunas em dois lugares; grupos de figuras do catálogo mantidos à parte da régua (a régua é o oráculo independente); siglas `PL`/`FMF` no catálogo de classificar.

**mensagemCommit (07+08 e documentação):**

```
feat(jogos): motores classificar e diferencas com quatro jogos novos

Separar o lixo e Animais por habitat (classificar em caixas, sem
precisar arrastar) e Encontre as diferenças e Ache o objeto escondido
(cenas Twemoji em grade determinística). A régua confere caixa única
revisada e diferenças declaradas iguais às reais; o M03 v1.10 registra
as decisões de 2026-11-27 do Marco 1.
```
