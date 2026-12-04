# V2 — Jogos 2D do Laboratório

**Demanda:** `V2-JOGOS-2D` · **Tipo:** evolução de Jogos Digitais · **Origem:** aprovação dos cinco protótipos pelo responsável pelo Produto, com pedido de detalhamento em 2026-12-04.

**Estado:** protótipos aprovados e execução planejada. Homologação das partidas integradas pendente.

**Fontes:** [mecânicas e aceite dos cinco jogos](../../../modulos/03-desenvolvimento-laurinha/JOGOS-2D-V2.md), [M03 §13, §15 a §17](../../../modulos/03-desenvolvimento-laurinha/ESPECIFICACAO.md), [ADR-018](../../../arquitetura/DECISOES.md) e [V2-EXPERIENCIA](../v2-experiencia/spec.md). Revisão de partida para este planejamento em `develop` `512b700` e `master` `c798f73`. Reconciliar a base real no início de cada ticket.

## Ordem de integração

O pacote segue o fechamento do Marco 1 e depende de **02 Tema Família Viva** e **04 Catálogo vivo e comemorações** da V2-EXPERIENCIA. O acabamento aprovado entra pelo componente comum da V2. O pacote tem homologação própria e usa a operação de catálogo ampliado existente.

| Ticket | Entrega | Depende de |
|---|---|---|
| [01](01-integracao.md) | Integração comum do catálogo, fase versionada e carregamento 2D | Fechamento Marco 1 e V2-EXPERIENCIA 02/04 |
| [02](02-trilha-estrelas.md) | Trilha das Estrelas | 01 |
| [03](03-jardim-cristais.md) | Jardim dos Cristais | 01 |
| [04](04-cobrinha-no-saida.md) | Cobrinha · Nó de Saída | 01 |
| [05](05-orquestra-bosque.md) | Orquestra do Bosque | 01 |
| [06](06-feira-quintal.md) | Feira do Quintal | 01 |
| [07](07-homologacao.md) | Homologação e ativação do lote | 02–06 |

## Costuras da implementação

| Costura | Reaproveitamento e verificação |
|---|---|
| Catálogo oficial | Compor o lote em `apps/api/prisma/catalogos-oficiais.mjs`. Versionar configurações de cada jogo e usar `trilhas-jogos.mjs` e `carga-oficial.mjs`. O lote entra na composição que a carga e a régua usam. Preservar a regra de desativação para jogos removidos. Usar IDs estáveis e ajustar verificações de total conforme a base real e a ativação. Carga duas vezes preserva catálogo e progresso. |
| Configuração e fase | Registrar os tipos e validações no fluxo de `apps/api/src/desenvolvimento/jogos/motores-jogos.ts`. Validar configuração por motor, montar conteúdo e provar solução na régua. A confirmação do servidor preserva o contrato atual de autorização, versão e idempotência, conforme `servico-jogos.ts`. |
| Partida | Estender a associação tipo → tabuleiro existente em `apps/web/src/componentes/desenvolvimento/jogos/partida-jogo.tsx`, com carga sob demanda por jogo. Reusar `ContratoTabuleiro` para dica e `aoConcluir`. Progresso, reenvios, saída e celebração ficam no fluxo compartilhado. Usar o mecanismo vigente de partida autenticada no ambiente de teste para verificar os jogos antes da ativação. |
| Regra, desenho e entrada | Separar a lógica de jogo testável do desenho. PixiJS 8 no cliente conforme ADR-018, com desenho sob demanda e camada de controles acessíveis. Manter um único runtime montado por partida. Descartar cena, texturas não compartilhadas, listeners, timers e referências a entradas ao sair e trocar de fase. |
| VPS e rede | Servir recursos estáticos locais versionados com o build web. Usar API de início/conclusão e PostgreSQL existentes, sem tráfego de movimentos ou WebSocket. CPU de renderização fica no navegador. Medir transferência e custo de carregamento em vez de usar estimativas do Laboratório como evidência. |
| Validações | Usar `check:e5`, `test:regua`, `smoke:e5` e `smoke:authz` nos respectivos workspaces. Exercitar duas famílias, revogação, reenvio e carga duas vezes em banco descartável. Verificar telas por `verificar-tela` e build por `check:peso-2d` com referência equivalente, respeitando os 2 kB gzip das rotas existentes de ADR-018. |

## Execução no Claude Code

Um ticket por sessão seguida de `/clear`. Começar por:

```text
/implementar docs/esteira/tickets/v2-jogos-2d/01-integracao.md
```

Seguir a tabela de dependências. Registrar resultados técnicos e homologação na esteira ao executar. O estado ativo do Marco 1 continua sendo o checkpoint para retomada até sua conclusão.
