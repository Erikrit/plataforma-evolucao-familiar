# Perfil de homologação

| Natureza | Status possível | Evidência |
|---|---|---|
| Automatizada executável | `PASS`, `FAIL`, `PENDING`, `BLOCKED` | JSON do `qg.mjs` |
| Pessoa, aparelho real, família | `PENDING_HUMAN` até haver retorno | Quem, quando, aparelho, resultado |
| Produção ou dados reais | Fora da esteira local | Declarar o limite |

Antes do roteiro: `node scripts/esteira/qg.mjs --verificar-entrega --demanda <id>`. Exit diferente de 0 recusa o roteiro até o fechamento de entrega passar; demanda sem código fora dos ignorados sai com exit 0 e motivo.

Se fechamento já registrou QG-3 PASS integral de entrega, mesma base e fingerprint válido (`--verificar-fingerprint --demanda <id> --perfil qg3`), reutilizar; não executar de novo. Quando obrigatório e não válido, realizar no fechamento `node scripts/esteira/qg.mjs --perfil qg3 --entrega --integral --demanda <id>`. `--integral` inclui críticos e áreas mesmo com diff vazio.

Relatar evidência válida e achados reais; não repetir perfis sem mudança, evidência inválida ou requisito de cobertura. Aceite intermediário não é homologação integral. Achado vira correção pela triagem; sucessão autorizada transfere fechamento sem exigir aceite antigo.

A evidência humana registrada precisa de origem citável, como a confirmação do responsável na conversa. Ausência de resposta mantém `PENDING_HUMAN`.
