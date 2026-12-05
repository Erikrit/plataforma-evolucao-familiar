# 01 — Integração dos jogos 2D com catálogo e partida

**Demanda:** `V2-JOGOS-2D` · **Status:** PENDING — começa depois de V2-EXPERIENCIA 05, 06 e 08 (ordem definida pelo responsável em 2026-12-05: V2-EXPERIENCIA 05 → 06 → 08 → V2-JOGOS-2D 01 a 06 → V2-EXPERIENCIA 07); V2-EXPERIENCIA 02/04 COMPLETED; o fechamento do Marco 1 não bloqueia (vai para a homologação da V2) · **Risco:** alto nas fronteiras de autorização e persistência.

**Entrega:** preparar a integração comum conforme [J2D-01 a J2D-05](../../../modulos/03-desenvolvimento-laurinha/JOGOS-2D-V2.md#regras-comuns) e a [spec da demanda](spec.md#costuras-da-implementação). Reusar catálogo, início, dica, confirmação, progresso e celebração. Associar o carregamento 2D sob demanda à partida nas costuras existentes, extraindo infraestrutura comum só onde houver uso concreto. Coordenar com o ticket 02 para exercitar a costura com o primeiro tabuleiro real.

- [ ] Conferir a V2 no fluxo compartilhado, incluindo saída, filtros, erro de rede e confirmação.
- [ ] Validar os contratos de carga, versão e progresso já existentes com jogos atuais. Preservar permissões em servidor, histórico e saldo. Cobrir início sem nascimento para Desenvolvimento autorizado.
- [ ] Confirmar que as rotas iniciais não baixam o runtime 2D. Usar a régua e a verificação de peso da spec.
