# 11e — Medicamentos e Consultas limpos ao trocar de pessoa

**Status:** READY

**Bloqueado por:** 11c

**Condição de liberação:** 11c concluído. Achado do verificador no 11c, anterior a ele; ticket aberto pelo humano em 18/12/2026.

**Referência:** [relatório 11c](regressao-11c/RELATORIO.md) (seção "Ticket proposto"), PIL-P02-03.

**O que entregar:** ao passar de uma pessoa para outra sem recarregar a página, Medicamentos e Consultas não mostram dados de saúde da pessoa anterior em momento algum. Enquanto a nova pessoa carrega, aparece o carregamento; se a carga falhar, aparece só o erro.

**Costura:** `apps/web/src/app/f/[slug]/pessoas/[pessoaId]/cuidados/medicamentos/page.tsx` e `.../consultas/page.tsx`: listas (`lista`, `consultas`, `exames`) e a marca `listaCarregada` voltam ao estado inicial quando `pessoaId` muda, e uma resposta atrasada da pessoa anterior não sobrescreve a atual. Teste de componente trocando `pessoaId` com a segunda carga falhando e com a primeira resposta chegando depois.

**Risco:** alto (dados de saúde e isolamento entre pessoas). Não mudar chamadas, permissões nem regras de cuidado.

## Critérios

- [ ] PIL-P02-03 — Trocar de pessoa com falha na carga da nova: nenhum medicamento, consulta ou exame da pessoa anterior na tela; só o erro.
- [ ] PIL-P02-03 — Trocar de pessoa com a resposta da anterior chegando depois: a tela mostra só os dados da pessoa atual.
- [ ] PIL-P02-03 — Fluxo normal sem mudança: carregar, cadastrar e atualizar continuam iguais; mesmas chamadas de API.

## Execução no Claude Code

Um ticket por sessão. /implementar este ticket (tdd, QG-1, revisao-codigo, verificador). Commit/push controlados para develop após portões; PR, merge e deploy humanos.
