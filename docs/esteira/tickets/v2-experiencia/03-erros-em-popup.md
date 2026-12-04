# 03: Erros de validação em pop-up e horários repetidos

**O que entregar:** Um componente reutilizável de erro de validação em pop-up (painel inferior no celular, diálogo no desktop), aplicado aos formulários de Cuidados: Medicamentos, Programações, Consultas e exames. Duas doses no mesmo horário são avisadas antes do envio com a mensagem "Dois remédios na mesma hora", e a API recusa com essa mesma mensagem antes da checagem de quantidade. As mensagens de validação de Cuidados ganham título e correção no tom do guia. Regras em M02 §12 (CUI-V2-01 a 04) e no Guia §5.

**Bloqueado por:** 02

**Status:** READY

**Costura:** smoke de Cuidados com caso de horário repetido; `verificar-tela` em Remédios e Consultas e exames

**Risco:** medio

## Critérios

- [ ] CUI-V2-ACE-01 — erro de validação em pop-up visível sem rolar a página, em 320 px e no desktop; ao fechar, o foco vai para o campo marcado
- [ ] CUI-V2-ACE-02 — horário repetido avisado antes do envio; a API recusa com a mesma mensagem específica
- [ ] CUI-V2-ACE-03 — mensagens com título e correção, sem alterar nenhuma regra; tabela "antes → depois" registrada no ticket
- [ ] CUI-V2-ACE-04 — falha de rede ou de servidor mantém o formulário e mostra aviso
- [ ] CUI-V2-ACE-05 — `alertdialog`, foco preso, Esc fecha, contraste ≥ 4,5:1
