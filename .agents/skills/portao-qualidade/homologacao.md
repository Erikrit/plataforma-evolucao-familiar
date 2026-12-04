# Perfil de homologação

| Natureza | Status possível | Evidência |
|---|---|---|
| Automatizada executável | `PASS`, `FAIL`, `PENDING`, `BLOCKED` | JSON do `qg.mjs` |
| Pessoa, aparelho real, família | `PENDING_HUMAN` até haver retorno | Quem, quando, aparelho, resultado |
| Produção ou dados reais | Fora da esteira local | Declarar o limite |

Antes do roteiro: `node scripts/esteira/qg.mjs --verificar-entrega --demanda <id>`. Exit diferente de 0 recusa o roteiro até o fechamento de entrega passar; demanda sem código fora dos ignorados sai com exit 0 e motivo.

Comando: `node scripts/esteira/qg.mjs --perfil qg3 --integral --demanda <id>`. O `--integral` inclui críticos e áreas mesmo com diff vazio.

Sem alteração de código, rodar só este perfil e relatar achados. Achado vira demanda pela `triagem`; a implementação depende de aprovação.

A evidência humana registrada precisa de origem citável, como a confirmação do responsável na conversa. Ausência de resposta mantém `PENDING_HUMAN`.
