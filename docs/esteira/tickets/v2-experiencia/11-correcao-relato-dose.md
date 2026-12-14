# 11: Correção do relato de dose na Rotina

**O que entregar:** Na Rotina, ao reabrir um medicamento já relatado, a pessoa vê só a opção de **corrigir** para a outra situação (se tomou → só “Informou que não tomou”; se não tomou → só “Informou que tomou”). A correção usa o PATCH já existente e preserva o registro anterior. Sem confirmação continua mostrando as duas opções e o POST de registro. Regras em CUI-F03 e fluxo 3 (§4).

**Bloqueado por:** nenhum (achado da homologação humana do ticket 03)

**Status:** COMPLETED (homologação humana do painel PASS em 2026-12-04)

**QG-2:** PASS — entrega sha256:021a4aff06db356321ab788b5ba434c95819f39ec72851f80bf3acc463d45b21 (07, 2026-12-09, qg2-2026-12-09T23-09-34-183Z.json)

**Costura:** smoke de Cuidados (ou teste da Rotina) com registro + correção; não chamar POST quando já há `registroId`

**Risco:** medio (persistência de dose / saúde)

**Fingerprint:** sha256:ef96a54e8bbde61056e8950737972fff9ba9efeb14b7d78a1cdedfb1b772c576

**mensagemCommit:** |
  fix(cuidados): corrige relato de dose em vez de registrar de novo

  Ao reabrir um medicamento já relatado, a Rotina chamava o POST e caía em
  "já existe registro ativo"; agora oferece só a outra situação e corrige
  pelo PATCH, preservando a versão anterior e a autoria.

## Critérios

- [x] CUI-RELATO-ACE-01 — com `sem_confirmacao`, o painel oferece “Informou que tomou” e “Informou que não tomou” e o POST registra
- [x] CUI-RELATO-ACE-02 — com relato “tomou”, o painel oferece só “Informou que não tomou”; com “não tomou”, só “Informou que tomou”
- [x] CUI-RELATO-ACE-03 — a correção chama PATCH `/registros-doses/:registroId`, atualiza a Rotina e não mostra o erro de “já existe registro ativo”
- [x] CUI-RELATO-ACE-04 — o registro anterior permanece no histórico (versão inativa), com autoria da correção
