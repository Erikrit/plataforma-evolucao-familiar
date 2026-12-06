# 04 — Trilha das Estrelas viva: biblioteca `vida`, raposa articulada, orçamento e cache

> **06/12/2026 · [Revisão vigente](04b-fidelidade-visual.md)** — Executar somente V2-PALCO 04B (04b-fidelidade-visual). 04 reprovado visualmente no celular. Aguardar aceite humano da implementação 04B antes de 05 e V2-JOGOS-2D 03–06. Prevalece sobre trechos anteriores sobre ordem, arte, catálogo e orçamento.

**Demanda:** `V2-PALCO` · **Status:** BLOCKED (reprovação visual de 06/12, correção em 04B) (base dfcbdc2; portão PAL-IM-ACE-09) · **Depende de:** 02 COMPLETED, 03 (COMPLETED) e 01B (imersão visual entregue) · **Risco:** alto.

**Fonte:** [spec](spec.md) e [ADR-020](../../../arquitetura/DECISOES.md).

**Entrega:** Biblioteca `vida` (PAL-06): ociosa, easing, antecipação, squash e stretch, sombra, poeira, partículas, parallax, brilho; rig da raposa a partir do módulo de arte em código do 03; governador de qualidade e medição contra PAL-10; service worker com cache das cenas e do palco (PAL-12). Absorve a leitura de movimento reduzido pendente no ticket 02 de `V2-JOGOS-2D`.

**Aceite:** PAL-06, 10 e 12; PAL-ACE-04 a 06 e 08; **aprovação do sentimento e da adequação infantil pelo responsável no aparelho (portão)**.

**Portão:** nenhum ticket de **propagação visual** (PALCO 05 e Jogos 2D 03–06) começa sem a aprovação do responsável no celular, com os itens PAL-IM-ACE-01 a 09 e as métricas técnicas registradas. A limpeza D8 independente não precisa esperar este portão. Sem aprovação, replanejar a arte (plano B da spec, sempre a custo zero) antes de seguir.

## Execução no Claude Code

Um ticket por sessão. `/implementar` este ticket (tdd, QG-1, revisao-codigo, verificador; QG-2 só se casar com qg2NoTicket). Preservar progresso, saldo e histórico. Commit e publicação são do humano.

## Complemento obrigatório — aprovação de imersão (2026-12-05)

**Depende também do ticket 01B para integrar HUD e cena**, sem bloquear trabalho isolado de arte no 03 ou campo no 02. Além das métricas originais, este ticket é o **portão de aprovação visual e interativa PAL-IM-ACE-01 a 09** da Trilha em celular real. Não basta FPS, tela cheia ou animação: verificar Sair/Dica/Como jogar/comemoração com linguagem do mundo da Trilha e nenhum cabeçalho/rodapé do aplicativo. Registrar explicitamente aprovação ou reprovação humana; se reprovado, não iniciar 05 nem novos jogos que dependam deste palco.

## Execução (2026-12-06)

- **Feito:** `vida` (pose da raposa, partículas, cintilar, paralaxe, vaga-lumes), rig articulado, governador de qualidade, medição `?medir`, cenário do 03 integrado em volta do campo, service worker só para `/_next/static/`.
- **QG-1:** PASS — `sha256:48f5813a3c86ccf5b2e8cf1750e38aa3aeb1a40431bc9b6ff9244614889db9e9`. **QG-2:** PENDENTE_ENTREGA. **Verificador:** PASS na parte automatizada (depois da decisão do PAL-ACE-08); portão humano pendente.
- **Evidência:** web 122/122; e2e:partida-2d 26/26; abertura fria 308,3 kB e quente 7,2 kB da rede; check:peso-2d máx +617 B.
- **Decisão (2026-12-06, responsável):** PAL-ACE-08 — o tempo até o controle vale só medido no aparelho; registrado na [spec](spec.md). O script mede 4,1 s frio / 3,6 s quente em Chromium sem GPU com CPU 4× (base: 3,9 s a frio) e informa sem reprovar.
- **Transferido ao 04B:** PAL-IM-ACE-01 a 09 no celular, PAL-ACE-06 com `?medir` na fase 13, comparação com o Laboratório e memória de texturas.
- **mensagemCommit:** `feat(jogos): Trilha das Estrelas viva, com raposa articulada e cache do palco` (texto completo no estado).
