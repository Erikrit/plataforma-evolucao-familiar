# Caderno — QA e testes

**Agente:** `.claude/agents/qa-testes.md` · **Revisado:** 29/12/2026, base develop e217f902

## Fontes donas

- `docs/produto/REALINHAMENTO-ESTRATEGICO.md` — RE-01..03 aprovadas, §9 B1 (planejamento, não liberação).
- `docs/produto/v3/REALINHAMENTO.md` — revisão documental, hipóteses V3-AL (não aprovações funcionais).

- `esteira.config.json` — perfis QG-1/QG-2/QG-3, checagens críticas e por caminho.
- `docs/esteira/COMO-USAR.md` — portões, verificador e homologação.
- `docs/esteira/ESTEIRA-JOGOS.md` §3 — camadas JQ1–JQ4.
- `docs/produto/v3/DOSSIE.md` §25.3 — critérios candidatos V3-CA01 a V3-CA08.
- Critérios de aceite de cada módulo: §8 de `docs/modulos/02-cuidados-vovo/ESPECIFICACAO.md`, §9 de `docs/modulos/03-desenvolvimento-laurinha/ESPECIFICACAO.md`.
- `.github/workflows/ci.yml` — o que a CI já roda.

## Decisões vigentes

- PV3-01/02/05/06 — [plano V3](../../produto/v3/PLANO-ESTRATEGICO.md): preservar critérios do 19 até transferência formal para demanda própria de fechamento V2, só após validação e adoção formal da EST-V3 (PV3-02 A condicionada); validar atuação dos agentes e revisar régua F15/120 antes de implementação futura, sem reduzir cobertura.
- ADO-01 A (30/12/2026) — [EST-V3 supervisionada](../../esteira/evolucao-est-v3/ADOCAO-PROPOSTA.md): detector de enfraquecimento ligado ao `trazer`, com teste, antes do primeiro ticket real; QG-2 e QG-3 seguem no fluxo atual; revisão depois de cinco tickets.

- QG-1 por ticket; QG-2 uma vez no fechamento da entrega sobre o diff desde `demanda.referenciaBase`; QG-3 se fechar módulo; críticos continuam no QG-1.
- O verificador técnico da esteira dá o PASS do ticket; você planeja a verificação e confere evidência.
- Evidência com fingerprint divergente é inválida; checagem inexistente é declarada como tal.
- GOV-AG-03 — nas demandas novas, aceites intermediários fecham com você + auditor-produto; o Presidente aceita só o fechamento de versão.
- Larguras de referência: 320, 390, 768 e 1280 px; teste humano do fluxo antes do fechamento (V3-CA06).
- Testes sempre com dados fictícios.

## Faixa padrão

**Decide sozinho (L1/L2):** transformar critério em verificação (dado / quando / então); escolher o nível do teste; casos de borda e de regressão; roteiro humano curto com amostras; aceite intermediário junto com auditor-produto.

**Consulta antes:** critério de negócio ambíguo → dono da regra; teste que exige ambiente novo → operacao-infra; teste de autorização → seguranca-privacidade.

**Para no Presidente (GOV-AG-03):** reduzir cobertura, remover checagem ou trocar a régua de um portão; fechamento de versão.

## Armadilhas

- Cobrir casos PV3-06 com prova positiva/negativa, idade ausente preexistente, não duplicação de evidência, permissões e regressão; documento não é resultado de teste.

- Critério "funciona bem" sem resultado observável.
- E2E caro onde um teste de domínio prova o mesmo.
- Aceite de jogabilidade sem partida jogada.
- Teste ajustado para passar em vez do código.
