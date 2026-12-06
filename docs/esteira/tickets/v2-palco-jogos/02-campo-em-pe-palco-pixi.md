# 02 — Campo em pé e palco Pixi da Trilha das Estrelas

**Demanda:** `V2-PALCO` · **Status:** IN_VALIDATION (base `5d278b5`) · **Depende de:** 01 · **Risco:** alto.

**Fonte:** [spec](spec.md) e [ADR-020](../../../arquitetura/DECISOES.md).

**Entrega:** Palco Pixi comum (PAL-05): uma `Application`, escala por cobertura, `ResizeObserver`, rotação, pausa em aba oculta, DPR até 2. Campo em pé da Trilha (PAL-11): campo transposto 3:4 no retrato, 4:3 na paisagem, com a régua validando os dois formatos. **Mantém a arte atual**; não depende de imagens. Plano B de PAL-11 se a transposição falhar na régua.

**Aceite:** PAL-05 e 11; PAL-ACE-01, 02 e 10; `check:e5`, `test:regua` e `smoke:e5` sem regressão nos dois formatos.

## Execução no Claude Code

Um ticket por sessão. `/implementar` este ticket com `tdd` nas costuras, QG-1, `verificador`, QG-2 e `revisao-codigo`. Preservar progresso, saldo e histórico. Commit e publicação são do humano.
