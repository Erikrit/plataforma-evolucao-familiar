# 03: Desativar pessoa, com histórico preservado e proteção do criador

**O que entregar:** Em Gestão da família → Pessoas, o administrador **desativa** qualquer pessoa da própria família, com ou sem conta, inclusive outro administrador. A ação pede confirmação pelo nome. A pessoa desativada **sai da lista de pessoas** e de toda navegação e seleção. Ela perde os acessos que tinha e os que outros tinham sobre ela, e não entra mais com a conta. O histórico continua preservado. O administrador que **criou a família** não pode ser desativado, nem na interface nem na API. Regras em [M01 §18](../../../modulos/01-fundacao-familiar/ESPECIFICACAO.md).

**Revisão:** em 2026-12-04 o responsável trocou a remoção (decisão 4A de 29/11) pela desativação. Nada é apagado.

**Bloqueado por:** 01 (homologação humana da Entrega 1)

**Status:** READY

**Costura:** API de pessoas/autorizações + UI de Gestão da família; `smoke:authz` e smoke novo de desativação

**Risco:** alto (autorização e sessão)

## Critérios

- [ ] DES-ACE-01 — administrador desativa pessoa sem conta, pessoa com conta e outro administrador, confirmando pelo nome
- [ ] DES-ACE-02 — o criador da família não pode ser desativado: o botão não aparece e a API recusa
- [ ] DES-ACE-03 — a pessoa desativada some da lista de pessoas, do menu, dos seletores, do resumo familiar e das telas por pessoa; URL direta responde como inexistente
- [ ] DES-ACE-04 — acessos dela e sobre ela deixam de valer e convites pendentes são revogados; com conta, o login é recusado e uma sessão aberta falha na próxima operação
- [ ] DES-ACE-05 — histórico, registros, anexos e autoria preservados; nada é apagado do banco
- [ ] DES-ACE-06 — revogar uma permissão isolada continua preservando a pessoa e os demais acessos
- [ ] DES-ACE-07 — não administrador não desativa, e uma família não desativa pessoa de outra (regressão `smoke:authz`)
- [ ] Criador identificado de forma explícita e preenchido nas famílias existentes por migração coerente do zero (o banco da VPS de testes pode ser recriado pelo responsável)
