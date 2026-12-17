# 11c — Integração e regressão da modernização visual

**Status:** PENDING.

**Bloqueado por:** 11b

**Condição de liberação:** 11b concluído (sequência 09 → 10 → 11 → 11a → 11b).

**Referência:** [modernização visual](../pos-v2/modernizacao-visual.md), PIL-P02-01 a PIL-P02-04.

**O que entregar:** verificar a aplicação integrada da modernização e consolidar as evidências por rota/módulo. Corrigir desvios visuais demonstrados dentro do escopo aprovado; encaminhar conflitos de padrão/regra ao dono, sem modificar regras constitucionais, permissões ou escopo. Não criar segundo fechamento integrado: o resultado segue como insumo do ticket 19 do PILOTO-01.

**Costura:** comparação com referência V2 e protótipo aprovado, `verificar-tela` nas rotas afetadas, revisão manual de teclado e movimento reduzido, evidências por perfil, testes funcionais e smokes de autorização aplicáveis. Comparar recursos e desempenho na mesma configuração de build/dispositivo/rede.

**Risco:** médio.

## Critérios

- [ ] PIL-P02-01/02 — revisão coerente com o protótipo aceito e fonte de verdade única de tema/componentes; sem bibliotecas ou atualizações major não justificadas/aprovadas.
- [ ] PIL-P02-03 — regressão dos módulos e permissões sem alteração de fluxo/regras; sem interferir na experiência de jogo.
- [ ] PIL-P02-04 — capturas 320/390/768/1280 px; evidências de contraste, foco, alvos, teclado, leitor de tela, ampliação de texto, movimento reduzido e estados vazio/carregando/erro; sem achados impeditivos abertos.
- [ ] PIL-P02-04 — inventário de recursos/atribuições e tabela comparativa de JS/CSS inicial, recursos, tempos de carregamento e estabilidade visual, com método reproduzível; sem regressões injustificadas.
- [ ] Registrar limitações e resultados reais, anexar roteiro comparativo para homologação final do piloto no 19; não simular portões nem aceite.
