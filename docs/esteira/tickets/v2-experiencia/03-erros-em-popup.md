# 03: Erros de validação em pop-up e horários repetidos

**O que entregar:** Um componente reutilizável de erro de validação em pop-up (painel inferior no celular, diálogo no desktop), aplicado aos formulários de Cuidados: Medicamentos, Programações, Consultas e exames. Duas doses no mesmo horário são avisadas antes do envio com a mensagem "Dois remédios na mesma hora", e a API recusa com essa mesma mensagem antes da checagem de quantidade. As mensagens de validação de Cuidados ganham título e correção no tom do guia. Regras em M02 §12 (CUI-V2-01 a 04) e no Guia §5.

**Bloqueado por:** 02

**Status:** COMPLETED

**QG-2:** PASS — entrega sha256:021a4aff06db356321ab788b5ba434c95819f39ec72851f80bf3acc463d45b21 (07, 2026-12-09, qg2-2026-12-09T23-09-34-183Z.json)

**Costura:** smoke de Cuidados com caso de horário repetido; `verificar-tela` em Remédios e Consultas e exames

**Risco:** medio

**Fingerprint:** sha256:05c495a34db223d906a0deacec1090838ae7a66dff4883b9714147da1907a4b7

**mensagemCommit:** |
  feat(cuidados): mostra erros de validação em pop-up

  Pop-up Drawer/Modal com título e correção em Medicamentos e Consultas;
  horários repetidos avisados antes do envio e recusados pela API com
  "Dois remédios na mesma hora", sem mudar as regras clínicas.

## Critérios

- [x] CUI-V2-ACE-01 — erro de validação em pop-up visível sem rolar a página, em 320 px e no desktop; ao fechar, o foco vai para o campo marcado
- [x] CUI-V2-ACE-02 — horário repetido avisado antes do envio; a API recusa com a mesma mensagem específica
- [x] CUI-V2-ACE-03 — mensagens com título e correção, sem alterar nenhuma regra; tabela "antes → depois" registrada no ticket
- [x] CUI-V2-ACE-04 — falha de rede ou de servidor mantém o formulário e mostra aviso
- [x] CUI-V2-ACE-05 — `alertdialog`, foco preso, Esc fecha, contraste ≥ 4,5:1

## Mensagens — antes → depois (CUI-V2-ACE-03)

| Antes (API/UI) | Título | Correção |
|---|---|---|
| Nome do medicamento é obrigatório. | Falta o nome | Digite o nome do remédio. |
| Informe ao menos um horário. | Falta o horário | Informe pelo menos um horário. |
| Informe o primeiro horário. | Primeiro horário | Informe o primeiro horário da programação. |
| Quantidade de doses ao dia inválida. | Doses ao dia | Informe quantas doses ao dia, entre 1 e 24. |
| Confira os horários: a quantidade deve coincidir com as doses ao dia. | Horários e doses | A quantidade de horários precisa ser a mesma das doses ao dia. |
| O primeiro horário conferido deve ser o mesmo informado no cadastro. | Primeiro horário | O primeiro horário precisa ser o mesmo do cadastro. |
| Informe a quantidade de dias da programação. | Duração em dias | Informe por quantos dias dura a programação. |
| Intervalo em horas inválido. | Intervalo em horas | Informe o intervalo em horas, entre 1 e 24. |
| Confira os horários com a orientação vigente antes de ativar. | Confirme os horários | Marque que conferiu os horários com a orientação vigente. |
| (deduplicava e caía na mensagem de quantidade) | Dois remédios na mesma hora | Indica quais doses repetem + dica de distribuição |
| dataHora é obrigatória. | Data e horário | Informe a data e o horário da consulta. |
| categoria de consulta inválida. | Categoria da consulta | Escolha uma categoria válida para a consulta. |
| categoria de exame inválida. | Categoria do exame | Escolha uma categoria válida para o exame. |
| Selecione a categoria da consulta. | Categoria da consulta | Selecione a categoria da consulta. |
| Selecione a categoria do exame. | Categoria do exame | Selecione a categoria do exame. |
