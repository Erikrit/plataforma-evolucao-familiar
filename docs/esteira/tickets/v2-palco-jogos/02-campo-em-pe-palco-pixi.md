# 02 — Campo em pé e palco Pixi da Trilha das Estrelas

**Demanda:** `V2-PALCO` · **Status:** COMPLETED (base `5d278b5`, código em `6bbd2f3`) · **Depende de:** 01 · **Risco:** alto.

**Fonte:** [spec](spec.md) e [ADR-020](../../../arquitetura/DECISOES.md).

**Entrega:** Palco Pixi comum (PAL-05): uma `Application`, escala por cobertura, `ResizeObserver`, rotação, pausa em aba oculta, DPR até 2. Campo em pé da Trilha (PAL-11): campo transposto 3:4 no retrato, 4:3 na paisagem, com a régua validando os dois formatos. **Mantém a arte atual**; não depende de imagens. Plano B de PAL-11 se a transposição falhar na régua.

**Aceite:** PAL-05 e 11; PAL-ACE-01, 02 e 10; `check:e5`, `test:regua` e `smoke:e5` sem regressão nos dois formatos.

## Execução no Claude Code

Um ticket por sessão. `/implementar` este ticket com `tdd` nas costuras, QG-1, `verificador`, QG-2 e `revisao-codigo`. Preservar progresso, saldo e histórico. Commit e publicação são do humano.

## Conclusão (2026-12-05)

- **QG-1:** PASS — lint, typecheck, check-e4, check-e5 (régua da Trilha nos dois formatos) · `sha256:ccb7b0bed5664d8d942300910991502d13472ebe95a61b568f03d5d30fde0bc4`
- **QG-2:** PASS no ticket (spec §Tickets 02) — build, smoke-e5, verificar-tela, mesmo fingerprint; o QG-2 de entrega da demanda segue PENDENTE_ENTREGA. A primeira execução falhou no smoke-e5 porque o banco local tinha a Trilha ativada à mão; o responsável autorizou reaplicar a carga oficial local.
- **Testes:** web 83/83 (inclui `campo-estrelas.test.mjs`); `test:regua` 71/71; `e2e:partida-2d` 17/17: palco nos 6 tamanhos (PAL-ACE-01), campo em pé 3:4 com 71/62/60% da altura (PAL-ACE-10), destino 0 quadro após o `pointerdown` e sem realce de toque (PAL-ACE-02).
- **Revisão:** Padrões sem violação; julgamentos leves para o 04: dimensões do campo por formato repetidas em `renderizador-pixi.ts` e `cena-estrelas.ts`, números mágicos no fundo. Especificação: PAL-05 e 11 atendidos; Plano B não foi necessário.
- **Verificador:** PASS.
- **PENDING_HUMAN:** PAL-ACE-02, realce de toque num Android real por depuração remota (roteiro do 04/07).
- **mensagemCommit:**

  ```
  docs(esteira): conclui V2-PALCO 02 e libera o 01B

  Campo em pé e palco Pixi da Trilha passaram em QG-1, QG-2 do ticket,
  e2e e verificador; o realce de toque em Android real fica para a homologação.
  ```
