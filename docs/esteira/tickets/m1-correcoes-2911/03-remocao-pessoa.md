# 03: Desativar pessoa, com histórico preservado e proteção do criador

**O que entregar:** Em Gestão da família → Pessoas, o administrador **desativa** qualquer pessoa da própria família, com ou sem conta, inclusive outro administrador. A ação pede confirmação pelo nome. A pessoa desativada **sai da lista de pessoas** e de toda navegação e seleção. Ela perde os acessos que tinha e os que outros tinham sobre ela, e não entra mais com a conta. O histórico continua preservado. O administrador que **criou a família** não pode ser desativado, nem na interface nem na API. Regras em [M01 §18](../../../modulos/01-fundacao-familiar/ESPECIFICACAO.md).

**Revisão:** em 2026-12-04 o responsável trocou a remoção (decisão 4A de 29/11) pela desativação. Nada é apagado.

**Bloqueado por:** 01 (homologação humana da Entrega 1)

**Status:** COMPLETED — 2026-12-04; homologação humana PASS em 2026-12-04, junto com a Entrega 1 e 01b

**Costura:** API de pessoas/autorizações + UI de Gestão da família; `smoke:authz` e smoke novo de desativação

**Risco:** alto (autorização e sessão)

## Critérios

- [x] DES-ACE-01 — administrador desativa pessoa sem conta, pessoa com conta e outro administrador, confirmando pelo nome
- [x] DES-ACE-02 — o criador da família não pode ser desativado: o botão não aparece e a API recusa
- [x] DES-ACE-03 — a pessoa desativada some da lista de pessoas, do menu, dos seletores, do resumo familiar e das telas por pessoa; URL direta responde como inexistente
- [x] DES-ACE-04 — acessos dela e sobre ela deixam de valer e convites pendentes são revogados; com conta, o login é recusado e uma sessão aberta falha na próxima operação
- [x] DES-ACE-05 — histórico, registros, anexos e autoria preservados; nada é apagado do banco
- [x] DES-ACE-06 — revogar uma permissão isolada continua preservando a pessoa e os demais acessos
- [x] DES-ACE-07 — não administrador não desativa, e uma família não desativa pessoa de outra (regressão `smoke:authz`)
- [x] Criador identificado de forma explícita e preenchido nas famílias existentes por migração coerente do zero (o banco da VPS de testes pode ser recriado pelo responsável)

## Conclusão (2026-12-04)

- **Fingerprint:** sha256:c0ddd9078e91fb15d5cf08af3c32d6a0f12ea354bc6b940df4caaadba0daf53a
- **QG-1:** PASS (lint, typecheck, authz, check-e1-03, check-e2, lan-apr, lan-sug).
- **QG-2:** PASS em build, authz, smoke-des (30 checagens), ff-nasc, e1-ent, e1-03, e2, histórico, lan-apr, lan-sug e carga-trilhas. `verificar-tela` em FAIL por contraste do texto `dimmed`, que já existia na tela; o responsável aceitou como fora do escopo e o achado virou o ticket proposto 05.
- **Verificador:** NEEDS_DECISION só por esse FAIL antigo; critérios ok. Decisão do responsável em 2026-12-04: aceitar.
- **Migração do zero:** aplicada num banco temporário, com o criador preenchido pelo primeiro administrador; `migrate diff` sem diferença.
- **Observação:** endpoints de área (cuidados, desenvolvimento, jogos, anexos) respondem 403 para pessoa desativada; as telas mostram “Pessoa não encontrada” porque consultam o perfil primeiro.

**mensagemCommit:**

```
feat(fundacao): desativa pessoa preservando o histórico

Administrador desativa pessoa da família com confirmação pelo nome (M01 §18):
acessos, convites, login e sessão deixam de valer, nada é apagado e quem
criou a família fica protegido na interface e na API.
```
