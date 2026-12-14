# Medir o consumo da esteira

Repetir a medição depois de 2 ou 3 tickets rodados com as Fases 1–3 (um ticket por sessão, revisores em Sonnet, verificador único, menor mudança completa, verificar-tela). A linha de base é `reports/consumo-esteira.local.md`, de 2026-11-27: local e ignorado pelo Git, como o relatório novo.

## Como pedir

Numa sessão nova, sem `/implementar`:

> Análise somente leitura. Compare as sessões de `/implementar` posteriores a 2026-12-03 em `~/.claude/projects/<este repositório>` com `reports/consumo-esteira.local.md`, no mesmo método, e grave `reports/consumo-esteira-<data>.local.md`.

## Mesmo método do relatório anterior

- Só sessões que rodaram `/implementar`, com os tickets de cada uma.
- Tokens deduplicados pelo id da mensagem, separados em principal e cada subagente (entrada, saída, escrita e leitura de cache, chamadas). O modelo de cada subagente vem do `.meta.json`.
- Custo relativo com pesos fixos (entrada 1, saída 5, escrita de cache 2, leitura de cache 0,1). Com revisores em Sonnet, registrar o modelo por linha e calcular também o custo com o preço real de cada modelo.
- Por sessão: contexto médio relido por chamada do principal, voltas ao QG-1 depois da revisão, comandos por agente, caracteres gravados (estado, REGISTRO, tickets), maiores resultados de ferramenta e arquivos lidos mais de uma vez.

## O que comparar

| Medida | Linha de base (27/11) | Esperado agora |
|---|---|---|
| Contexto médio relido pelo principal | 142 mil a 472 mil tokens | perto do menor valor, com um ticket por sessão |
| Voltas ao QG-1 depois da revisão | 1, 6 e 6 | no máximo 1 por ticket |
| Custo dos subagentes | 15–23% | menor, com revisores em Sonnet e verificador único |
| Verificador reexecutando lint, typecheck ou build | presente | ausente quando o fingerprint confere |
| Leitura do JSON de evidência em `PASS` | 2–4% dos resultados | zero |
| Capturas abertas pelo verificar-tela | — (novo) | até `limiteCapturasVistas` por ticket |

Fechar com uma tabela por hipótese (H0–H7 e o custo novo do verificar-tela): confirmada, quanto mudou e o próximo corte. Hipótese sem dados fica "sem dados", sem estimativa.
