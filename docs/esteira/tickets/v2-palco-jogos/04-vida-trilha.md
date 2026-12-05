# 04 — Trilha das Estrelas viva: biblioteca `vida`, raposa articulada, orçamento e cache

**Demanda:** `V2-PALCO` · **Status:** PENDING · **Depende de:** 02 e 03 · **Risco:** alto.

**Fonte:** [spec](spec.md) e [ADR-020](../../../arquitetura/DECISOES.md).

**Entrega:** Biblioteca `vida` (PAL-06): ociosa, easing, antecipação, squash e stretch, sombra, poeira, partículas, parallax, brilho; rig da raposa a partir do módulo de arte em código do 03; governador de qualidade e medição contra PAL-10; service worker com cache das cenas e do palco (PAL-12). Absorve a leitura de movimento reduzido pendente no ticket 02 de `V2-JOGOS-2D`.

**Aceite:** PAL-06, 10 e 12; PAL-ACE-04 a 06 e 08; **aprovação do sentimento e da adequação infantil pelo responsável no aparelho (portão)**.

**Portão:** nenhum ticket depois deste começa sem a aprovação do responsável no celular. Sem aprovação, replanejar a arte (plano B da spec, sempre a custo zero) antes de seguir.

## Execução no Claude Code

Um ticket por sessão. `/implementar` este ticket com `tdd` nas costuras, QG-1, `verificador`, QG-2 e `revisao-codigo`. Preservar progresso, saldo e histórico. Commit e publicação são do humano.
