# V2 — Jogos 2D do Laboratório

> **06/12/2026 · [Revisão vigente](../v2-palco-jogos/04b-fidelidade-visual.md)** — Executar somente V2-PALCO 04B (04b-fidelidade-visual). 04 reprovado visualmente no celular. Aguardar aceite humano da implementação 04B antes de 05 e V2-JOGOS-2D 03–06. Prevalece sobre trechos anteriores sobre ordem, arte, catálogo e orçamento.

**Demanda:** `V2-JOGOS-2D` · **Tipo:** evolução de Jogos Digitais · **Origem:** aprovação dos cinco protótipos pelo responsável pelo Produto, com pedido de detalhamento em 2026-12-04.

**Estado reconciliado em 2026-12-05:** **01 integração COMPLETED** e **02 Trilha COMPLETED**, 01a **SUPERSEDED** por V2-PALCO 05; **03–06 PENDING**, 07 homologação/ativação PENDING. A interface imersiva própria de cada jogo (Opção A) está aprovada e é especificada em V2-PALCO 01B/ADR-020. [Ordem vigente](../../PLANO-UNIFICADO-V2.md).

**Fontes:** [mecânicas e aceite dos cinco jogos](../../../modulos/03-desenvolvimento-laurinha/JOGOS-2D-V2.md), [referência de tela do Laboratório, 2D Animado](referencia-laboratorio-2d-animado.md) (observação, não regra), [M03 §13, §15 a §17](../../../modulos/03-desenvolvimento-laurinha/ESPECIFICACAO.md), [ADR-018](../../../arquitetura/DECISOES.md) e [V2-EXPERIENCIA](../v2-experiencia/spec.md). Revisão de partida para este planejamento em `develop` `512b700` e `master` `c798f73`. Reconciliar a base real no início de cada ticket.

## Ordem de integração

**Atualização 2026-12-05:** a demanda [V2-PALCO](../v2-palco-jogos/spec.md) (partida em tela cheia, toque e vida, ADR-020, aprovada) vem antes. O ticket 01a foi **absorvido** pelo V2-PALCO 05. Os tickets 03 a 06 só começam depois do portão do V2-PALCO 04 e já nascem no palco; o 07 só ativa o lote depois do V2-PALCO 07. A ordem de execução está na [spec do V2-PALCO](../v2-palco-jogos/spec.md#tickets-um-por-sessão).

Por decisão do responsável em 2026-12-05, o pacote é desenvolvido **antes** da homologação da V2: o fechamento do Marco 1 (QG-3 integral e aceite na VPS) está no [ticket 07 da V2-EXPERIENCIA](../v2-experiencia/07-homologacao.md), que passa a aguardar os tickets 01 a 06 daqui. A ordem histórica V2-EXPERIENCIA 05 → 06 → 08 **já foi concluída tecnicamente**. A sequência atual é **fechar V2-PALCO 02, 01B, 04, 05 e 07 → este pacote 03–06 → homologação/ativação 07 → V2-EXPERIENCIA 07**. Não executar novamente os tickets 01 e 02. Referência [PLANO-UNIFICADO-V2](../../PLANO-UNIFICADO-V2.md). A homologação humana do catálogo do Marco 1 já foi aprovada em 2026-11-28. O pacote depende de **02 Tema Família Viva** e **04 Catálogo vivo e comemorações** da V2-EXPERIENCIA. O acabamento aprovado entra pelo componente comum da V2. O pacote tem homologação própria e usa a operação de catálogo ampliado existente. O ticket 01a **não entra na fila**: foi absorvido por PALCO 05 e não pode iniciar em paralelo. A homologação humana de jogos novos é própria do ticket 07 deste pacote; o QG-3 global permanece no V2-EXPERIENCIA 07. O [perfil visual comum](../../../modulos/03-desenvolvimento-laurinha/JOGOS-2D-V2.md#perfil-visual-e-de-animação-2d) orienta tanto 01a quanto os cinco títulos novos.

| Ticket | Entrega | Depende de |
|---|---|---|
| [01](01-integracao.md) | Integração comum do catálogo/fase versionada — **COMPLETED** | Já concluído; não reimplementar |
| [01a](01a-perfil-jogos-existentes.md) | ~~Perfil visual 2D Animado nos jogos já ativos~~ **absorvido por [V2-PALCO 05](../v2-palco-jogos/05-jogos-dom.md)** em 2026-12-05 | n/a |
| [02](02-trilha-estrelas.md) | Trilha das Estrelas — **COMPLETED** no motor/conteúdo; visual vivo será refinado no PALCO 04 | Já concluído; não reimplementar |
| [03](03-jardim-cristais.md) | Jardim dos Cristais | 01 e [V2-PALCO 04](../v2-palco-jogos/04-vida-trilha.md) aprovado |
| [04](04-cobrinha-no-saida.md) | Cobrinha · Nó de Saída | 01 e [V2-PALCO 04](../v2-palco-jogos/04-vida-trilha.md) aprovado |
| [05](05-orquestra-bosque.md) | Orquestra do Bosque | 01 e [V2-PALCO 04](../v2-palco-jogos/04-vida-trilha.md) aprovado |
| [06](06-feira-quintal.md) | Feira do Quintal | 01 e [V2-PALCO 04](../v2-palco-jogos/04-vida-trilha.md) aprovado |
| [07](07-homologacao.md) | Homologação e ativação do lote (sem QG-3 global) | 03–06, 02 já concluído, **portão V2-PALCO 04** e regressão V2-PALCO 07 |

## Costuras da implementação

| Costura | Reaproveitamento e verificação |
|---|---|
| Catálogo oficial | Compor o lote em `apps/api/prisma/catalogos-oficiais.mjs`. Versionar configurações de cada jogo e usar `trilhas-jogos.mjs` e `carga-oficial.mjs`. O lote entra na composição que a carga e a régua usam. Preservar a regra de desativação para jogos removidos. Usar IDs estáveis e ajustar verificações de total conforme a base real e a ativação. Carga duas vezes preserva catálogo e progresso. |
| Configuração e fase | Registrar os tipos e validações no fluxo de `apps/api/src/desenvolvimento/jogos/motores-jogos.ts`. Validar configuração por motor, montar conteúdo e provar solução na régua. A confirmação do servidor preserva o contrato atual de autorização, versão e idempotência, conforme `servico-jogos.ts`. |
| Partida | Estender a associação tipo → tabuleiro existente em `apps/web/src/componentes/desenvolvimento/jogos/partida-jogo.tsx`, com carga sob demanda por jogo. Reusar `ContratoTabuleiro` para dica e `aoConcluir`. Progresso, reenvios, saída e celebração ficam no fluxo compartilhado. Usar o mecanismo vigente de partida autenticada no ambiente de teste para verificar os jogos antes da ativação. |
| Regra, desenho e entrada | Separar a lógica de jogo testável do desenho. Os cinco novos jogos usam PixiJS 8 no cliente conforme ADR-018, com desenho sob demanda e camada de controles acessíveis. Os jogos existentes aplicam o perfil 2D Animado com seus renderizadores atuais. Manter um único runtime montado por partida. Descartar cena, texturas não compartilhadas, listeners, timers e referências a entradas ao sair e trocar de fase. |
| VPS e rede | Servir recursos estáticos locais versionados com o build web. Usar API de início/conclusão e PostgreSQL existentes, sem tráfego de movimentos ou WebSocket. CPU de renderização fica no navegador. Medir transferência e custo de carregamento em vez de usar estimativas do Laboratório como evidência. |
| Validações | Usar `check:e5`, `test:regua`, `smoke:e5` e `smoke:authz` nos respectivos workspaces. Exercitar duas famílias, revogação, reenvio e carga duas vezes em banco descartável. Verificar telas por `verificar-tela` e build por `check:peso-2d` com referência equivalente, respeitando os 2 kB gzip das rotas existentes de ADR-018. |

## Execução no Claude Code

Um ticket por sessão seguida de `/clear`. Começar por:

```text
/implementar docs/esteira/tickets/v2-jogos-2d/03-jardim-cristais.md
```

A integração (01), a Trilha base (02) e o perfil 01a já foram resolvidos: os dois primeiros estão concluídos e o último foi absorvido pelo V2-PALCO 05. **Não executar 03 até o portão humano do PALCO 04 e a estabilização dos HUDs em 05/07.** Depois seguir 03, 04, 05, 06, 07; o QG-3 integrado da V2 ocorre somente em V2-EXPERIENCIA 07.
