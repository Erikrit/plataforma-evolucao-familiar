# 04 — Trilha das Estrelas viva: biblioteca `vida`, raposa articulada, orçamento e cache

**Demanda:** `V2-PALCO` · **Status:** PENDING · **Depende de:** 02 (QG-2 concluído), 03 (COMPLETED) e 01B (imersão visual entregue) · **Risco:** alto.

**Fonte:** [spec](spec.md) e [ADR-020](../../../arquitetura/DECISOES.md).

**Entrega:** Biblioteca `vida` (PAL-06): ociosa, easing, antecipação, squash e stretch, sombra, poeira, partículas, parallax, brilho; rig da raposa a partir do módulo de arte em código do 03; governador de qualidade e medição contra PAL-10; service worker com cache das cenas e do palco (PAL-12). Absorve a leitura de movimento reduzido pendente no ticket 02 de `V2-JOGOS-2D`.

**Aceite:** PAL-06, 10 e 12; PAL-ACE-04 a 06 e 08; **aprovação do sentimento e da adequação infantil pelo responsável no aparelho (portão)**.

**Portão:** nenhum ticket de **propagação visual** (PALCO 05 e Jogos 2D 03–06) começa sem a aprovação do responsável no celular, com os itens PAL-IM-ACE-01 a 09 e as métricas técnicas registradas. A limpeza D8 independente não precisa esperar este portão. Sem aprovação, replanejar a arte (plano B da spec, sempre a custo zero) antes de seguir.

## Execução no Claude Code

Um ticket por sessão. `/implementar` este ticket com `tdd` nas costuras, QG-1, `verificador`, QG-2 e `revisao-codigo`. Preservar progresso, saldo e histórico. Commit e publicação são do humano.

## Complemento obrigatório — aprovação de imersão (2026-12-05)

**Depende também do ticket 01B para integrar HUD e cena**, sem bloquear trabalho isolado de arte no 03 ou campo no 02. Além das métricas originais, este ticket é o **portão de aprovação visual e interativa PAL-IM-ACE-01 a 09** da Trilha em celular real. Não basta FPS, tela cheia ou animação: verificar Sair/Dica/Como jogar/comemoração com linguagem do mundo da Trilha e nenhum cabeçalho/rodapé do aplicativo. Registrar explicitamente aprovação ou reprovação humana; se reprovado, não iniciar 05 nem novos jogos que dependam deste palco.
