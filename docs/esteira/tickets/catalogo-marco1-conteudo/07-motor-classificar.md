# 07: Motor classificar em caixas: Separar o lixo e Animais por habitat

**O que entregar:** Motor novo: arrastar ou tocar a figura e depois a caixa certa (com alternativa por toque e teclado). Separar o lixo (cores da coleta seletiva com rótulo e símbolo) e Animais por habitat. As trilhas aumentam caixas e itens e trazem casos menos óbvios, sempre com uma classificação defensável.

**Bloqueado por:** nenhum

**Status:** COMPLETED — E5-HOM aprovada em 2026-11-28 (com o ticket 08); commit `3d8e326`

**Costura:** régua de jogos, carga oficial e smoke:e5

**Risco:** medio

## Critérios

- [x] Régua (Solução) — cada item tem uma só caixa correta, revisada pela curadoria (tabela `CLASSIFICACAO_REVISADA`; confirmação humana na E5-HOM)
- [x] E5-ACE-10 — funciona sem arrastar (toque em dois passos e teclado)
- [x] E5-HOM — homologação no celular (aprovada pelo responsável em 2026-11-28)

## Execução

- **QG-1 (2026-11-28):** PASS — lint, typecheck, authz, check-e4, check-e5, régua de jogos 54/54. Fingerprint `sha256:4ff44894…`.
- **QG-2 (2026-11-28):** FAIL — `npm run build` e `npm run smoke:e5 -w @pef/api` com exit 1; causa não investigada.
- **Decisão do responsável (2026-11-28):** seguir para o ticket 08 sem corrigir agora. A implementação do 08 roda QG-2 completo e verificador sobre o diff acumulado de 07 e 08, e corrige as falhas acima antes de concluir. Os critérios deste ticket continuam abertos até lá.
- **Com o ticket 08 (2026-11-28):** QG-1 e QG-2 PASS sobre 07+08 (build e smoke-e5 incluídos; a falha anterior era de ambiente: `.next/trace` travado pelo servidor de desenvolvimento e banco sem a carga nova). Verificador PASS. Fingerprint `sha256:727ac0cd…`. Falta a E5-HOM.
- **Para a E5-HOM:** confirmar a curadoria (Folha de caderno × Folhas secas; Leão na Savana com a Floresta na fase; Caixa de entrega no Papel) e se o marcador de forma (●♦▲■✿✕) basta como símbolo da lixeira.
- **mensagemCommit:** a mesma do ticket 08 (commit único 07+08).
