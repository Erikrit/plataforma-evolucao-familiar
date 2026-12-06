# 07 — Homologação e ativação dos cinco jogos 2D

**Demanda:** `V2-JOGOS-2D` · **Status:** aguarda 02–06 e [V2-PALCO 07](../v2-palco-jogos/07-homologacao-higiene.md) · **Risco:** alto na ativação e na preservação de dados.

**Fecha entrega:** sim

**Entrega:** [aceite integrado J2D-ACE-01 a 07](../../../modulos/03-desenvolvimento-laurinha/JOGOS-2D-V2.md#aceite-integrado). Preparar a carga do lote em ambiente controlado com dados fictícios e manter os cinco inativos na carga distribuída até o aceite humano. Para ensaiar as partidas, ativá-las somente na carga de teste em banco descartável, usando as rotas normais de catálogo e partida.

**Referência de tela:** para a comparação com o Laboratório (J2D-ACE-06), use [as cenas 2D Animado de cada jogo](referencia-laboratorio-2d-animado.md#2-cena-por-jogo-2d-animado) e resolva antes as [divergências da §3](referencia-laboratorio-2d-animado.md#3-conferência-com-jogos-2d-v2md).

- [ ] Validar as 75 fases — 15 por jogo, com conteúdo versionado e os cenários de referência do Laboratório.
- [ ] Confirmar os resultados de J2D-VIS-ACE-01 a 03 do [V2-PALCO 05](../v2-palco-jogos/05-jogos-dom.md) (herdeiro do ticket 01a) ao revisar o perfil visual do lote.
- [ ] Executar regressões da [spec](spec.md#costuras-da-implementação), medir build/web e registrar o resultado dos controles no celular.
- [ ] Homologar os cinco jogos com o responsável pelo Produto. Registrar resultado por jogo e divergências antes de autorizar a ativação na carga oficial.
- [ ] Conferir que os cinco jogos aprovados se somam à base vigente pela carga oficial idempotente, preservando catálogo e registros existentes.
