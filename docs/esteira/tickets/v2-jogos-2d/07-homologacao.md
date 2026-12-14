# 07 — Homologação e ativação dos cinco jogos 2D

**Demanda:** `V2-JOGOS-2D` · **Status:** COMPLETED · **Risco:** alto na ativação e na preservação de dados.

**Base:** `6986644`

**Ativação:** responsável manteve a carga oficial ativa (2026-12-07).

**Homologação no aparelho:**
- Feira do Quintal — **APROVADA** (2026-12-07)
- Jardim dos Cristais — **APROVADA** (03A+03B)
- Cobrinha — correção sem explicação na tela (ajuda em Dica/Pausa); **APROVADA** no reteste (2026-12-08)
- Orquestra — **APROVADA** (2026-12-08), áudio por músico + correção do crash ao concluir (`cena.destruir` sem ler `app.canvas` após `destroy`)
- Trilha das Estrelas — **APROVADA** no reteste sem instrução na tela (2026-12-08)
- Regra geral do lote: sem explicação na tela nos cinco jogos; Dica/Pausa concentram a ajuda
- **Ativação:** responsável manteve a carga oficial ativa (2026-12-07); os cinco permanecem ativos no catálogo oficial

### Áudio Orquestra (código)

- [x] Implementar áudio curto por músico na Orquestra (apresentação e resposta), conforme [Ritmo e áudio](../../../modulos/03-desenvolvimento-laurinha/JOGOS-2D-V2.md#ritmo-e-áudio) e ORQ-ACE; silêncio do sistema e preferência de silenciar das comemorações.

**Fatia áudio + crash:** QG-1 PASS · fingerprint `sha256:232cfeb7a77e4cf64deb3ae7911e678f81152705dcc42f8efa4dd1f8ea6f1735` · revisão Padrões 0 / Espec. ok (tom só no toque válido) · **Primeira tentativa de QG-2 de entrega em FAIL** → ticket [08](08-correcao-qg2-entrega.md)

**Fecha entrega:** sim (portão revalidado no 08)

**Entrega:** [aceite integrado J2D-ACE-01 a 07](../../../modulos/03-desenvolvimento-laurinha/JOGOS-2D-V2.md#aceite-integrado). Lote ativo na carga oficial após aceite humano (2026-12-07/08).

**Referência de tela:** para a comparação com o Laboratório (J2D-ACE-06), use [as cenas 2D Animado de cada jogo](referencia-laboratorio-2d-animado.md#2-cena-por-jogo-2d-animado) e resolva antes as [divergências da §3](referencia-laboratorio-2d-animado.md#3-conferência-com-jogos-2d-v2md).

- [x] Validar as 75 fases — 15 por jogo, com conteúdo versionado e os cenários de referência do Laboratório. (`check:e5` + `test:regua` PASS no QG-1; 5×15 no lote)
- [x] Confirmar os resultados de J2D-VIS-ACE-01 a 03 do [V2-PALCO 05](../v2-palco-jogos/05-jogos-dom.md) (herdeiro do ticket 01a) ao revisar o perfil visual do lote. (perfil no código + homologação aparelho 2026-12-08; `check:peso-2d` PASS — Pixi 125 kB sob demanda, primeira abertura 322,9 kB)
- [x] Executar regressões da [spec](spec.md#costuras-da-implementação), medir build/web e registrar o resultado dos controles no celular. (`smoke:e5` PASS; E2E 31/31 no fechamento do 08; controles aprovados no reteste em aparelho registrado acima)
- [x] Homologar os cinco jogos com o responsável pelo Produto. Registrar resultado por jogo e divergências antes de autorizar a ativação na carga oficial.
- [x] Conferir que os cinco jogos aprovados se somam à base vigente pela carga oficial idempotente, preservando catálogo e registros existentes. (`qg:cat-trilhas` PASS — 14 ativos / 210 fases; carga ×2)

**QG-2:** PASS — entrega sha256:02ad171e73c1f518e6af43bfd79c13daf97a9d3cdf384bdc954f7dfb77dc18d1
