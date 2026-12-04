# 11: Correção do relato de dose na Rotina

**O que entregar:** Na Rotina, ao reabrir um medicamento já relatado, a pessoa vê só a opção de **corrigir** para a outra situação (se tomou → só “Informou que não tomou”; se não tomou → só “Informou que tomou”). A correção usa o PATCH já existente e preserva o registro anterior. Sem confirmação continua mostrando as duas opções e o POST de registro. Regras em CUI-F03 e fluxo 3 (§4).

**Bloqueado por:** nenhum (achado da homologação humana do ticket 03)

**Status:** READY

**Costura:** smoke de Cuidados (ou teste da Rotina) com registro + correção; não chamar POST quando já há `registroId`

**Risco:** medio (persistência de dose / saúde)

## Critérios

- [ ] CUI-RELATO-ACE-01 — com `sem_confirmacao`, o painel oferece “Informou que tomou” e “Informou que não tomou” e o POST registra
- [ ] CUI-RELATO-ACE-02 — com relato “tomou”, o painel oferece só “Informou que não tomou”; com “não tomou”, só “Informou que tomou”
- [ ] CUI-RELATO-ACE-03 — a correção chama PATCH `/registros-doses/:registroId`, atualiza a Rotina e não mostra o erro de “já existe registro ativo”
- [ ] CUI-RELATO-ACE-04 — o registro anterior permanece no histórico (versão inativa), com autoria da correção
