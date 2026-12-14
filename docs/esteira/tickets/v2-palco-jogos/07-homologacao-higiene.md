# 07 — Higienização do repositório

**Status:** COMPLETED (base c7a7a2c) · **Depende de:** PALCO 05A, 05 e 05B concluídos.

**Fecha entrega:** não.

## Escopo atual

- Remover a cópia duplicada de `.claude/worktrees` versionada (D8) e impedir reincidência. Revisar arquivos gerados, duplicados, protótipos e imagens sem função, documentação obsoleta e referências atuais aos jogos desativados.
- Rastrear usos antes de remover. Preservar código e licenças compartilhados, créditos de recursos em uso, migrações aplicadas, evidências necessárias e referências canônicas da curadoria e dos títulos ativos. Manter informações históricas úteis no Git.
- Conferir configuração, scripts e links remanescentes. Rodar QG-1 e as verificações afetadas pela limpeza.

A regressão integral em aparelho e o QG-2 de entrega passam para o fechamento após reposições e PALCO 08. Os resets de banco seguem a ordem do [plano unificado](../../PLANO-UNIFICADO-V2.md).

## Conclusão (07/12/2026)

**QG-1:** PASS — `sha256:7f388a622eed1dc15a3f895e6a5cbad82b9d223d15287506568af4b19348b864` ([evidência](../../evidencias/V2-PALCO/qg1-2026-12-07T16-40-15-645Z.json)); fingerprint conferido.
**QG-2:** PASS — entrega `sha256:91ac0dc47b8c26e2059579fea56f5ffa22612dcab273aa4b2fb2ba2d5d09500f` (fechada no 08B). **Verificador:** PASS. **Revisão:** Padrões sem violação; Especificação sem ausência.

- [x] D8: `.claude/worktrees/base-v2-jogos-02/` (440 arquivos) saiu do Git. `.claude/worktrees/` agora está em `.gitignore` e em `.dockerignore`.
- [x] Removido `verificar-preparacao-lancamento.sh`, script avulso da LAN-PREPARACAO (encerrada em 04/12), sem chamadores.
- [x] Jogos desativados: o glossário marca Caminho de cores como arquivado. Motores, catálogos, CREDITOS e a ESPECIFICAÇÃO ficaram como estavam, porque são histórico acessível ou fonte canônica.
- [x] Mantidos depois do rastreamento: pastas `referencia-*` e as cópias WebP (protótipos aprovados e fontes de créditos). Também ficou `arquivo.webp`, arte de Adivinha pela pista preservada pelo 05A. As pastas de tickets encerradas ficaram porque STATUS-E-ESCOPO, ESPECIFICAÇÃO e DECISOES as citam; a remoção fica proposta para o fechamento da V2.
- [x] Links relativos em `.md` sem quebra; scripts npm sem alvo inexistente. Testes da esteira 51/51.
- Riscos e pendências:
  - `validar-esteira` sai com exit 1 por haver tickets abertos sem `Fecha entrega: sim`. Isso já acontecia na base e vem do fechamento adiado.
  - `apps/api/scripts/horarios-programacao.test.mjs` não está em script npm (proposta de ticket).
  - A sobra local não rastreada de `base-v2-jogos-02` (`.next`, `node_modules`) e as worktrees ativas `ticket-01/04/10` ficaram no disco para o responsável decidir.

**mensagemCommit:**

```
chore(repo): remove cópia de worktree versionada e script obsoleto

Tira do Git a cópia .claude/worktrees/base-v2-jogos-02 (D8), ignora .claude/worktrees/ no Git e no Docker e remove o script avulso da LAN-PREPARACAO. O glossário marca Caminho de cores como arquivado.
```
