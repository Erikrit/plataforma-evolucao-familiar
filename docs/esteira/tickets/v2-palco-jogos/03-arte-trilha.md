# 03 — Arte da Trilha das Estrelas (cena e raposa)

**Demanda:** `V2-PALCO` · **Status:** PENDING · **Depende de:** só a spec; **pode correr em paralelo aos tickets 01 e 02** · **Risco:** médio.

**Fonte:** [spec](spec.md) e [ADR-020](../../../arquitetura/DECISOES.md).

**Entrega:** Produzir e aprovar as imagens conforme PAL-09: ficha da raposa; cena mestre 9:16 (1080 × 1920) e variante de paisagem; partes separadas da raposa; conversão para WebP; linhas em `CREDITOS.md`; medição contra os tetos de PAL-10. **Passo humano:** as imagens vêm do responsável (geradas e revisadas por ele); a sessão prepara os pedidos, os scripts de conversão e de medição e confere o resultado.

**Aceite:** PAL-09; PAL-ACE-09; cena ≤ 250 kB e personagem ≤ 80 kB.

**Por que paralelo:** é o item de maior prazo (depende de gerar e escolher imagens) e não depende de código. Começar cedo evita parar o 04.

## Execução no Claude Code

Um ticket por sessão. `/implementar` este ticket com `tdd` nas costuras, QG-1, `verificador`, QG-2 e `revisao-codigo`. Preservar progresso, saldo e histórico. Commit e publicação são do humano.
