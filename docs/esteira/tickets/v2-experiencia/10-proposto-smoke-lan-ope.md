# 10 (proposto): smoke-lan-ope independente de outros smokes

**O que entregar:** `apps/api/scripts/smoke-lan-ope.mjs` passa mesmo com sugestões gravadas por outro smoke pouco antes.

**Origem:** QG-1 e QG-2 do ticket 02 da V2 (2026-12-04). O smoke cria três sugestões com `criadaEm` de agora −60 s, −30 s e agora (`smoke-lan-ope.mjs:166-200`) e espera que sejam as mais recentes da lista. O `smoke-lan-sug`, que roda logo antes no portão, grava sugestões com o horário real, que passam à frente. Falham `LAN-OPE-01-ordem-e-pagina`, `LAN-OPE-01-pagina-2` e `LAN-OPE-03-projecao-fechada`. Rodado isolado, passa. O responsável aceitou tratar como ticket proposto em 2026-12-04.

**Bloqueado por:** nenhum.

**Status:** PENDING: proposto.

**Costura:** o próprio smoke, rodado no QG-1 logo depois do `smoke-lan-sug`

**Risco:** baixo (só teste)

## Critérios

- [ ] `smoke-lan-ope` PASS no QG-1 e no QG-2 completos, sem rodar isolado.
- [ ] A ordem e a projeção continuam conferidas (sem enfraquecer LAN-OPE-01 e LAN-OPE-03); por exemplo, datas no futuro para as sugestões do smoke ou um filtro pelos ids dele.
